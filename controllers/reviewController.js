const { ObjectId } = require('mongodb');
const { getReviewsCollection } = require('../models/Review');

// 1. Submit a new review
async function addReview(request, response) {
    try {
        const reviews = getReviewsCollection();
        const { placeId, name, rating, comment, reviewerEmail } = request.body;

        if (!placeId || !name || rating === undefined || !comment || !reviewerEmail) {
            return response.status(400).send({ message: "All fields are required" });
        }

        const ratingNum = Number(rating);
        if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
            return response.status(400).send({ message: "Rating must be a number between 1 and 5" });
        }

        const result = await reviews.insertOne({
            placeId: String(placeId),
            name,
            rating: ratingNum,
            comment,
            reviewerEmail,
            createdAt: new Date()
        });

        response.status(201).send({ message: "Review Submitted Successfully", reviewId: result.insertedId });
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 2. Get all reviews for a specific place
async function getReviewsByPlace(request, response) {
    try {
        const reviews = getReviewsCollection();
        const { placeId } = request.params;

        const data = await reviews.find({ placeId: String(placeId) }).toArray();
        response.send(data);
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 3. Delete a specific review by its own _id
async function deleteReview(request, response) {
    try {
        const reviews = getReviewsCollection();
        const { id } = request.params;

        const result = await reviews.deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 0) {
            return response.status(404).send({ message: "Review Not Found" });
        }

        response.send({ message: "Review Deleted Successfully" });
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 4. Get all reviews submitted by a specific reviewerEmail
async function getReviewsByUser(request, response) {
    try {
        const reviews = getReviewsCollection();
        const { email } = request.params;

        const data = await reviews.find({ reviewerEmail: email }).toArray();
        response.send(data);
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

module.exports = {
    addReview,
    getReviewsByPlace,
    deleteReview,
    getReviewsByUser
};
