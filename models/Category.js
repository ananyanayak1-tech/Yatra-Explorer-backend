const { getDB } = require('../config/db');

function getCategoriesCollection() {
    return getDB().collection("categories");
}

module.exports = { getCategoriesCollection };
