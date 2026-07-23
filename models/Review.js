const { getDB } = require('../config/db');

function getReviewsCollection() {
    return getDB().collection("reviews");
}

module.exports = { getReviewsCollection };
