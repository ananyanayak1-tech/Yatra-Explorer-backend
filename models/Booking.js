const { getDB } = require('../config/db');

function getBookingsCollection() {
    return getDB().collection("bookings");
}

module.exports = { getBookingsCollection };
