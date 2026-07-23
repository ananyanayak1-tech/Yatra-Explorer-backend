const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const placeRoutes = require('./routes/placeRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const chatRoutes = require('./routes/chatRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();

app.use(express.json());
app.use(cors());

app.use('/api/places', placeRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/bookings', bookingRoutes);

async function main() {
    await connectDB();

    app.listen(5000, () => {
        console.log('App is running in port 5000');
    });
}

main();