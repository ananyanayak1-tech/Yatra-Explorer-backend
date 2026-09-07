const { ObjectId } = require('mongodb');
const { getReviewsCollection } = require('../models/Review');

// 1. Submit a new review (requireAuth)
async function addReview(request, response) {
    try {
        const reviews = getReviewsCollection();
        const { placeId, name, rating, comment } = request.body;

        // Derive reviewer identity securely from verified token
        const userId = request.user.uid;
        const reviewerEmail = request.user.email || request.body.reviewerEmail;
        const reviewerName = name || request.user.name || (reviewerEmail ? reviewerEmail.split('@')[0] : "Traveler");

        if (!placeId || rating === undefined || !comment || !reviewerEmail) {
            return response.status(400).send({ message: "All fields are required" });
        }

        const ratingNum = Number(rating);
        if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
            return response.status(400).send({ message: "Rating must be a number between 1 and 5" });
        }

        const result = await reviews.insertOne({
            userId: userId,
            placeId: String(placeId),
            name: reviewerName,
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

// 2. Get all reviews for a specific place (Public)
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

// 3. Delete a specific review (RLS: owner or admin only)
async function deleteReview(request, response) {
    try {
        const reviews = getReviewsCollection();
        const { id } = request.params;

        if (!ObjectId.isValid(id)) {
            return response.status(400).send({ message: "Invalid review ID format" });
        }

        const review = await reviews.findOne({ _id: new ObjectId(id) });
        if (!review) {
            return response.status(404).send({ message: "Review Not Found" });
        }

        const isAdmin = request.user && request.user.admin === true;
        const isOwner = (review.userId && review.userId === request.user.uid) || 
                        (review.reviewerEmail && request.user.email && review.reviewerEmail.toLowerCase() === request.user.email.toLowerCase());

        if (!isAdmin && !isOwner) {
            return response.status(403).send({ 
                message: "Access forbidden: You can only delete your own reviews" 
            });
        }

        await reviews.deleteOne({ _id: new ObjectId(id) });
        response.send({ message: "Review Deleted Successfully" });
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 4. Update a specific review (RLS: owner only)
async function updateReview(request, response) {
    try {
        const reviews = getReviewsCollection();
        const { id } = request.params;

        if (!ObjectId.isValid(id)) {
            return response.status(400).send({ message: "Invalid review ID format" });
        }

        const review = await reviews.findOne({ _id: new ObjectId(id) });
        if (!review) {
            return response.status(404).send({ message: "Review Not Found" });
        }

        const isOwner = (review.userId && review.userId === request.user.uid) || 
                        (review.reviewerEmail && request.user.email && review.reviewerEmail.toLowerCase() === request.user.email.toLowerCase());

        if (!isOwner) {
            return response.status(403).send({ 
                message: "Access forbidden: You can only edit your own reviews" 
            });
        }

        const updates = {};
        if (request.body.rating !== undefined) {
            const ratingNum = Number(request.body.rating);
            if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
                return response.status(400).send({ message: "Rating must be a number between 1 and 5" });
            }
            updates.rating = ratingNum;
        }
        if (request.body.comment !== undefined) {
            updates.comment = String(request.body.comment);
        }
        updates.updatedAt = new Date();

        await reviews.updateOne({ _id: new ObjectId(id) }, { $set: updates });
        response.send({ message: "Review Updated Successfully" });
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 5. Get all reviews submitted by a specific reviewerEmail (RLS: self or admin only)
async function getReviewsByUser(request, response) {
    try {
        const reviews = getReviewsCollection();
        const { email } = request.params;

        const isAdmin = request.user && request.user.admin === true;
        const isSelf = request.user && request.user.email && request.user.email.toLowerCase() === email.toLowerCase();

        if (!isAdmin && !isSelf) {
            return response.status(403).send({ 
                message: "Access forbidden: You can only view your own reviews" 
            });
        }

        const data = await reviews.find({ reviewerEmail: email }).toArray();
        response.send(data);
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 6. Get all reviews (for Admin overview and aggregations)
async function getAllReviews(request, response) {
    try {
        const reviews = getReviewsCollection();
        const data = await reviews.find().sort({ createdAt: -1 }).toArray();
        response.send(data);
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

module.exports = {
    addReview,
    getReviewsByPlace,
    deleteReview,
    updateReview,
    getReviewsByUser,
    getAllReviews
};
