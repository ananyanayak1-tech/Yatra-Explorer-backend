const { ObjectId } = require('mongodb');
const { getPlacesCollection } = require('../models/Place');
const { getReviewsCollection } = require('../models/Review');
const { getCategoriesCollection } = require('../models/Category');

// Helper to escape regex special characters to prevent Regular Expression Denial of Service (ReDoS)
function escapeRegex(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Helper to get average rating for a single place
async function getAverageRatingForPlace(placeIdStr) {
    try {
        const reviews = getReviewsCollection();
        const result = await reviews.aggregate([
            { $match: { placeId: placeIdStr } },
            { $group: { _id: null, averageRating: { $avg: "$rating" } } }
        ]).toArray();
        if (result.length > 0) {
            return Number(result[0].averageRating.toFixed(1));
        }
        return 0;
    } catch (error) {
        console.error("Error calculating average rating for place:", error);
        return 0;
    }
}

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
        console.error("Error calculating average ratings map:", error);
        return {};
    }
}

// 1. Add Tourist Place
async function addPlace(request, response) {
    try {
        const places = getPlacesCollection();
        // Whitelist allowed fields from validated request.body
        const { name, state, city, image, description, bestTime, entryFee, location, category, budget, latitude, longitude } = request.body;

        if (!name || !state || !image || !description || !bestTime || entryFee === undefined || !category || !budget) {
            return response.status(400).send({ message: "All required fields must be provided" });
        }

        const categoriesCollection = getCategoriesCollection();
        const existingCategories = await categoriesCollection.find().toArray();
        const validCategories = existingCategories.map(c => c.name);
        if (!validCategories.includes(category)) {
            return response.status(400).send({ message: `Invalid category. Must be one of: ${validCategories.join(', ')}` });
        }

        const validBudgets = ["Low", "Medium", "Luxury"];
        if (!validBudgets.includes(budget)) {
            return response.status(400).send({ message: `Invalid budget. Must be one of: ${validBudgets.join(', ')}` });
        }

        const numLat = (latitude !== undefined && latitude !== null && latitude !== "") ? Number(latitude) : null;
        const numLng = (longitude !== undefined && longitude !== null && longitude !== "") ? Number(longitude) : null;

        // Explicitly whitelisted document insertion
        const placeDoc = {
            name: String(name).trim(),
            state: String(state).trim(),
            city: city ? String(city).trim() : null,
            image: String(image).trim(),
            description: String(description).trim(),
            bestTime: String(bestTime).trim(),
            entryFee: Number(entryFee),
            location: location ? String(location).trim() : null,
            category: String(category).trim(),
            budget: String(budget).trim(),
            latitude: numLat,
            longitude: numLng,
            createdAt: new Date()
        };

        const result = await places.insertOne(placeDoc);
        response.status(201).send({ message: "Tourist Place Added Successfully", placeId: result.insertedId });
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 2. Get All Tourist Places
async function getAllPlaces(request, response) {
    try {
        const places = getPlacesCollection();
        const data = await places.find().toArray();
        
        const ratingsMap = await getAverageRatingsMap();
        const updatedData = data.map(place => ({
            ...place,
            rating: ratingsMap[place._id.toString()] || 0
        }));

        response.send(updatedData);
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 3. Search Tourist Place
async function searchPlaces(request, response) {
    try {
        const places = getPlacesCollection();
        const rawKeyword = request.query.name;

        // If input is empty or non-string, return [] immediately without querying database
        if (!rawKeyword || typeof rawKeyword !== 'string') {
            return response.send([]);
        }

        const trimmed = rawKeyword.trim();
        // If input contains only spaces, return [] immediately
        if (trimmed === "") {
            return response.send([]);
        }

        // Cap keyword length to 100 characters max
        const capped = trimmed.slice(0, 100);

        // Escape regex special characters to prevent ReDoS
        const safeRegex = escapeRegex(capped);

        const data = await places.find({
            name: { $regex: safeRegex, $options: "i" }
        }).toArray();

        const ratingsMap = await getAverageRatingsMap();
        const updatedData = data.map(place => ({
            ...place,
            rating: ratingsMap[place._id.toString()] || 0
        }));

        response.send(updatedData);
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 4. Filter by State
async function getPlacesByState(request, response) {
    try {
        const places = getPlacesCollection();
        const data = await places.find({ state: request.params.state }).toArray();

        const ratingsMap = await getAverageRatingsMap();
        const updatedData = data.map(place => ({
            ...place,
            rating: ratingsMap[place._id.toString()] || 0
        }));

        response.send(updatedData);
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 5. Get Tourist Place by ID
async function getPlaceById(request, response) {
    try {
        const places = getPlacesCollection();
        const { id } = request.params;

        if (!ObjectId.isValid(id)) {
            return response.status(400).send({ message: "Invalid place ID format" });
        }

        const place = await places.findOne({ _id: new ObjectId(id) });

        if (!place) {
            return response.status(404).send({ message: "Tourist Place Not Found" });
        }

        const rating = await getAverageRatingForPlace(place._id.toString());
        place.rating = rating;

        response.send(place);
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 6. Update Tourist Place
async function updatePlace(request, response) {
    try {
        const places = getPlacesCollection();
        const { id } = request.params;

        if (!ObjectId.isValid(id)) {
            return response.status(400).send({ message: "Invalid place ID format" });
        }

        const allowedFields = [
            'name', 'state', 'city', 'image', 'description', 
            'bestTime', 'entryFee', 'location', 'category', 'budget', 
            'latitude', 'longitude'
        ];

        // Validate category if provided
        if (request.body.category) {
            const categoriesCollection = getCategoriesCollection();
            const existingCategories = await categoriesCollection.find().toArray();
            const validCategories = existingCategories.map(c => c.name);
            if (!validCategories.includes(request.body.category)) {
                return response.status(400).send({ message: `Invalid category. Must be one of: ${validCategories.join(', ')}` });
            }
        }

        // Validate budget if provided
        if (request.body.budget) {
            const validBudgets = ["Low", "Medium", "Luxury"];
            if (!validBudgets.includes(request.body.budget)) {
                return response.status(400).send({ message: `Invalid budget. Must be one of: ${validBudgets.join(', ')}` });
            }
        }

        // Whitelist only allowed fields to prevent arbitrary field injection
        const updates = {};
        for (const field of allowedFields) {
            if (request.body[field] !== undefined) {
                if (field === 'entryFee') {
                    updates[field] = Number(request.body[field]);
                } else if (field === 'latitude' || field === 'longitude') {
                    updates[field] = request.body[field] !== null ? Number(request.body[field]) : null;
                } else if (typeof request.body[field] === 'string') {
                    updates[field] = request.body[field].trim();
                } else {
                    updates[field] = request.body[field];
                }
            }
        }
        updates.updatedAt = new Date();

        const result = await places.updateOne(
            { _id: new ObjectId(id) },
            { $set: updates }
        );

        if (result.matchedCount === 0) {
            return response.status(404).send({ message: "Tourist Place Not Found" });
        }

        response.send({ message: "Tourist Place Updated Successfully" });
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 7. Delete Tourist Place
async function deletePlace(request, response) {
    try {
        const places = getPlacesCollection();
        const { id } = request.params;

        if (!ObjectId.isValid(id)) {
            return response.status(400).send({ message: "Invalid place ID format" });
        }

        const result = await places.deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 0) {
            return response.status(404).send({ message: "Tourist Place Not Found" });
        }

        response.send({ message: "Tourist Place Deleted Successfully" });
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 8. Get All Tourist Places (Paginated and Searchable)
async function getAllPlacesPaginated(request, response) {
    try {
        const places = getPlacesCollection();
        const { page, limit, search } = request.query;

        const pageNum = parseInt(page) || 1;
        const limitNum = parseInt(limit) || 12;
        const skipNum = (pageNum - 1) * limitNum;

        const filter = {};
        if (search && typeof search === 'string') {
            const trimmedSearch = search.trim();
            if (trimmedSearch !== "") {
                const safeSearch = escapeRegex(trimmedSearch.slice(0, 100));
                filter.$or = [
                    { name: { $regex: safeSearch, $options: 'i' } },
                    { state: { $regex: safeSearch, $options: 'i' } }
                ];
            }
        }

        const data = await places.find(filter).skip(skipNum).limit(limitNum).toArray();
        const total = await places.countDocuments(filter);

        const ratingsMap = await getAverageRatingsMap();
        const updatedPlaces = data.map(place => ({
            ...place,
            rating: ratingsMap[place._id.toString()] || 0
        }));

        response.send({ places: updatedPlaces, total });
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

module.exports = {
    addPlace,
    getAllPlaces,
    searchPlaces,
    getPlacesByState,
    getPlaceById,
    updatePlace,
    deletePlace,
    getAllPlacesPaginated
};