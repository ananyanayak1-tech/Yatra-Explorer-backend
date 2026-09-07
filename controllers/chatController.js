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

        const systemPrompt = `You are Yatra, a warm, knowledgeable, and friendly AI travel guide for India.
When answering the traveler:
- Speak in a natural, welcoming, and enthusiastic tone, like an experienced local travel guide.
- Start with 1-2 engaging sentences introducing the charm of the destination.
- Do NOT start lines with bullet dashes or symbols. Write clean, natural sentences under each section heading.
- Do NOT use any emojis.
- Do NOT use markdown symbols like asterisks (no **bold**) and do NOT use hashtags (no ###).
- Use clean section headings (Highlights:, Vibe:, Budget:, Rating:) with neat line breaks.
- If recommending multiple destinations, recommend at most 2 places so the answer stays concise and complete.
- ONLY recommend or mention destinations that exist in our database list below. If the user asks for suggestions outside this list, politely explain that you can only recommend places from our database.

Available database destinations:
${placesContext}`;

        // Native fetch request to Groq OpenAI-compatible completions endpoint
        const groqUrl = 'https://api.groq.com/openai/v1/chat/completions';
        const apiResponse = await fetch(groqUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: "groq/compound-mini",
                max_tokens: 450,
                temperature: 0.7,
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
        let reply = resData.choices?.[0]?.message?.content || "I'm sorry, I couldn't process that request at this time.";
        // Strip any remaining leading bullet dashes or hyphens
        reply = reply.replace(/^\s*[-–—]\s*/gm, '');

        response.send({ reply });
    } catch (error) {
        console.error("Chat error:", error);
        response.status(500).send({ message: error.message });
    }
}

module.exports = {
    handleChat
};
