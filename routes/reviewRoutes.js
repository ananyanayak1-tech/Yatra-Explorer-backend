const express = require('express');
const router = express.Router();

const {
    addReview,
    getReviewsByPlace,
    deleteReview,
    getReviewsByUser
} = require('../controllers/reviewController');

router.post('/', addReview);
router.get('/:placeId', getReviewsByPlace);
router.delete('/:id', deleteReview);
router.get('/user/:email', getReviewsByUser);

module.exports = router;
