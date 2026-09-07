const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { validateBody, createReviewSchema, updateReviewSchema } = require('../middleware/validate');

const {
    addReview,
    getReviewsByPlace,
    deleteReview,
    updateReview,
    getReviewsByUser,
    getAllReviews
} = require('../controllers/reviewController');

// Read all reviews (for Admin dashboard)
router.get('/', getAllReviews);

// Public read reviews for a place
router.get('/:placeId', getReviewsByPlace);

// Protected routes (requireAuth + RLS + Input Validation)
router.post('/', requireAuth, validateBody(createReviewSchema), addReview);
router.put('/:id', requireAuth, validateBody(updateReviewSchema), updateReview);
router.delete('/:id', requireAuth, deleteReview);
router.get('/user/:email', requireAuth, getReviewsByUser);

module.exports = router;
