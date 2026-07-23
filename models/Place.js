const { getDB } = require('../config/db');

function getPlacesCollection() {
    return getDB().collection("places");
}

module.exports = { getPlacesCollection };