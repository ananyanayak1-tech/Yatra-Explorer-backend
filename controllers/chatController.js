const { getPlacesCollection } = require('../models/Place');
const { getReviewsCollection } = require('../models/Review');

// Helper to get map of placeId string to average rating
async function getAverageRatingsMap() {
    try {
        const reviews = getReviewsCollection();
        const result = await reviews.aggregate([
            {
                $group: {
                    _id: "$placeId",
                    averageRating: { $avg: "$rating" }
                }
            }
        ]).toArray();
        
        const ratingsMap = {};
        for (const item of result) {
            ratingsMap[item._id] = Number(item.averageRating.toFixed(1));
        }
        return ratingsMap;
    } catch (error) {
        console.error("Error generating ratings map in chatController:", error);
        return {};
    }
}

// POST /api/chat
async function handleChat(request, response) {
    try {
        const { message } = request.body;

        if (!message) {
            return response.status(400).send({ message: "Message is required in request body" });
        }

        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey) {
            return response.status(500).send({ 
                message: "GROQ_API_KEY is not set. Please obtain a key from Groq Console and configure it in your .env file." 
            });
        }

        // Fetch destinations and ratings for system context
        const placesCollection = getPlacesCollection();
        const data = await placesCollection.find().toArray();
        const ratingsMap = await getAverageRatingsMap();

        const contextPlaces = data.map(p => ({
            name: p.name,
            state: p.state,
            category: p.category,
            budget: p.budget,
            description: p.description,
            rating: ratingsMap[p._id.toString()] || 0
        }));

        const placesContext = contextPlaces.map(p => 
            `- ${p.name} (State: ${p.state}, Category: ${p.category}, Budget: ${p.budget}, Rating: ${p.rating}/5): ${p.description}`
        ).join('\n');

        const systemPrompt = `You are a helpful travel assistant for a tourist places application.
Your goal is to recommend travel destinations in India based on the user's request.
You must ONLY recommend or mention destinations that exist in our database list below. If the user asks for suggestions outside of this list, politely explain that you can only recommend places from our database.

Available database destinations:
${placesContext}

Please respond in a friendly, conversational, and tourist-friendly manner. Keep the response relatively concise, and recommend relevant destinations matching their desired budget, category, or state if mentioned.`;

        // Native fetch request to Groq OpenAI-compatible completions endpoint
        const groqUrl = 'https://api.groq.com/openai/v1/chat/completions';
        const apiResponse = await fetch(groqUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: message }
                ]
            })
        });

        console.log("Groq API response status:", apiResponse.status);

        if (!apiResponse.ok) {
            const errorData = await apiResponse.json().catch(() => ({}));
            return response.status(apiResponse.status).send({ 
                message: "Failed to communicate with Groq API", 
                details: errorData 
            });
        }

        const resData = await apiResponse.json();
        const reply = resData.choices?.[0]?.message?.content || "I'm sorry, I couldn't process that request at this time.";

        response.send({ reply });
    } catch (error) {
        console.error("Chat error:", error);
        response.status(500).send({ message: error.message });
    }
}

module.exports = {
    handleChat
};
