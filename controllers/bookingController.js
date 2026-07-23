const { ObjectId } = require('mongodb');
const { getBookingsCollection } = require('../models/Booking');

// 1. Create a new booking
async function addBooking(request, response) {
    try {
        const bookings = getBookingsCollection();
        const { placeId, placeName, userEmail, checkInDate, numberOfDays, numberOfTravelers } = request.body;

        if (!placeId || !placeName || !userEmail || !checkInDate || numberOfDays === undefined || numberOfTravelers === undefined) {
            return response.status(400).send({ message: "All fields are required" });
        }

        const days = Number(numberOfDays);
        const travelers = Number(numberOfTravelers);

        if (isNaN(days) || days <= 0) {
            return response.status(400).send({ message: "Number of days must be a positive number" });
        }

        if (isNaN(travelers) || travelers <= 0) {
            return response.status(400).send({ message: "Number of travelers must be a positive number" });
        }

        const result = await bookings.insertOne({
            placeId: String(placeId),
            placeName,
            userEmail,
            checkInDate: new Date(checkInDate),
            numberOfDays: days,
            numberOfTravelers: travelers,
            status: "Confirmed",
            createdAt: new Date()
        });

        response.status(201).send({ message: "Booking Created Successfully", bookingId: result.insertedId });
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 2. Get all bookings for a specific user
async function getBookingsByUser(request, response) {
    try {
        const bookings = getBookingsCollection();
        const { email } = request.params;

        const data = await bookings.find({ userEmail: email }).toArray();
        response.send(data);
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 3. Cancel/Delete a booking
async function cancelBooking(request, response) {
    try {
        const bookings = getBookingsCollection();
        const { id } = request.params;

        const result = await bookings.deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 0) {
            return response.status(404).send({ message: "Booking Not Found" });
        }

        response.send({ message: "Booking Cancelled Successfully" });
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

module.exports = {
    addBooking,
    getBookingsByUser,
    cancelBooking
};
