const { ObjectId } = require('mongodb');
const { getPlacesCollection } = require('../models/Place');
const { getReviewsCollection } = require('../models/Review');
const { getCategoriesCollection } = require('../models/Category');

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

        await places.insertOne({
            name,
            state,
            city,
            image,
            description,
            bestTime,
            entryFee: Number(entryFee),
            location,
            category,
            budget,
            latitude: (latitude !== undefined && latitude !== null && latitude !== "") ? Number(latitude) : undefined,
            longitude: (longitude !== undefined && longitude !== null && longitude !== "") ? Number(longitude) : undefined,
            createdAt: new Date()
        });

        response.send({ message: "Tourist Place Added Successfully" });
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
        const keyword = request.query.name;

        if (!keyword) {
            return response.send([]);
        }

        const data = await places.find({
            name: { $regex: keyword, $options: "i" }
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
        const place = await places.findOne({ _id: new ObjectId(request.params.id) });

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

        const result = await places.updateOne(
            { _id: new ObjectId(request.params.id) },
            {
                $set: {
                    name,
                    state,
                    city,
                    image,
                    description,
                    bestTime,
                    entryFee: Number(entryFee),
                    location,
                    category,
                    budget,
                    latitude: (latitude !== undefined && latitude !== null && latitude !== "") ? Number(latitude) : undefined,
                    longitude: (longitude !== undefined && longitude !== null && longitude !== "") ? Number(longitude) : undefined
                }
            }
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
        const result = await places.deleteOne({ _id: new ObjectId(request.params.id) });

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
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { state: { $regex: search, $options: 'i' } }
            ];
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