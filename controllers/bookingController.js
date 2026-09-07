const { ObjectId } = require('mongodb');
const { getBookingsCollection } = require('../models/Booking');

// 1. Create a new booking
async function addBooking(request, response) {
    try {
        const bookings = getBookingsCollection();
        const { 
            placeId, 
            placeName, 
            checkInDate, 
            numberOfDays, 
            numberOfTravelers,
            totalEstimatedCost,
            bookingRefId
        } = request.body;

        // Derive user identity securely from verified token
        const userId = request.user.uid;
        const userEmail = request.user.email || request.body.userEmail;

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
            userId: userId,
            placeId: String(placeId),
            placeName,
            userEmail,
            checkInDate: new Date(checkInDate),
            numberOfDays: days,
            numberOfTravelers: travelers,
            totalEstimatedCost: Number(totalEstimatedCost) || 0,
            bookingRefId: bookingRefId || ("YTR-" + String(placeId).slice(-4).toUpperCase() + "-" + Math.floor(1000 + Math.random() * 9000)),
            status: "Confirmed",
            createdAt: new Date()
        });

        response.status(201).send({ message: "Booking Created Successfully", bookingId: result.insertedId });
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 2. Get current authenticated user's bookings (Derived from token, RLS enforced)
async function getMyBookings(request, response) {
    try {
        const bookings = getBookingsCollection();
        const userId = request.user.uid;
        const userEmail = request.user.email;

        const query = {
            $or: [
                { userId: userId },
                ...(userEmail ? [{ userEmail: userEmail }] : [])
            ]
        };

        const data = await bookings.find(query).toArray();
        response.send(data);
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 3. Get all bookings for a specific email (RLS: self or admin only)
async function getBookingsByUser(request, response) {
    try {
        const bookings = getBookingsCollection();
        const { email } = request.params;

        const isAdmin = request.user && request.user.admin === true;
        const isSelf = request.user && request.user.email && request.user.email.toLowerCase() === email.toLowerCase();

        if (!isAdmin && !isSelf) {
            return response.status(403).send({ 
                message: "Access forbidden: You can only view your own bookings" 
            });
        }

        const data = await bookings.find({ userEmail: email }).toArray();
        response.send(data);
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 4. Get all bookings across the platform (Admin only)
async function getAllBookings(request, response) {
    try {
        const bookings = getBookingsCollection();
        const data = await bookings.find().toArray();
        response.send(data);
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 5. Cancel/Delete a booking (RLS: owner or admin only)
async function cancelBooking(request, response) {
    try {
        const bookings = getBookingsCollection();
        const { id } = request.params;

        if (!ObjectId.isValid(id)) {
            return response.status(400).send({ message: "Invalid booking ID format" });
        }

        const booking = await bookings.findOne({ _id: new ObjectId(id) });
        if (!booking) {
            return response.status(404).send({ message: "Booking Not Found" });
        }

        const isAdmin = request.user && request.user.admin === true;
        const isOwner = (booking.userId && booking.userId === request.user.uid) || 
                        (booking.userEmail && request.user.email && booking.userEmail.toLowerCase() === request.user.email.toLowerCase());

        if (!isAdmin && !isOwner) {
            return response.status(403).send({ 
                message: "Access forbidden: You can only cancel your own bookings" 
            });
        }

        await bookings.deleteOne({ _id: new ObjectId(id) });
        response.send({ message: "Booking Cancelled Successfully" });
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

// 6. Update a booking (RLS: owner or admin only)
async function updateBooking(request, response) {
    try {
        const bookings = getBookingsCollection();
        const { id } = request.params;

        if (!ObjectId.isValid(id)) {
            return response.status(400).send({ message: "Invalid booking ID format" });
        }

        const booking = await bookings.findOne({ _id: new ObjectId(id) });
        if (!booking) {
            return response.status(404).send({ message: "Booking Not Found" });
        }

        const isAdmin = request.user && request.user.admin === true;
        const isOwner = (booking.userId && booking.userId === request.user.uid) || 
                        (booking.userEmail && request.user.email && booking.userEmail.toLowerCase() === request.user.email.toLowerCase());

        if (!isAdmin && !isOwner) {
            return response.status(403).send({ 
                message: "Access forbidden: You can only modify your own bookings" 
            });
        }

        const updates = {};
        if (request.body.numberOfDays !== undefined) updates.numberOfDays = Number(request.body.numberOfDays);
        if (request.body.numberOfTravelers !== undefined) updates.numberOfTravelers = Number(request.body.numberOfTravelers);
        if (request.body.checkInDate !== undefined) updates.checkInDate = new Date(request.body.checkInDate);
        if (request.body.status !== undefined) updates.status = String(request.body.status);
        updates.updatedAt = new Date();

        await bookings.updateOne({ _id: new ObjectId(id) }, { $set: updates });
        response.send({ message: "Booking Updated Successfully" });
    } catch (error) {
        response.status(500).send({ message: error.message });
    }
}

module.exports = {
    addBooking,
    getMyBookings,
    getBookingsByUser,
    getAllBookings,
    cancelBooking,
    updateBooking
};
