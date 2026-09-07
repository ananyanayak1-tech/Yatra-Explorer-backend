const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { connectDB } = require('./config/db');
const placeRoutes = require('./routes/placeRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const chatRoutes = require('./routes/chatRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const ttsRoutes = require('./routes/ttsRoutes');

const app = express();

// 1. Security Headers via Helmet
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// 2. Body Parser
app.use(express.json({ limit: '1mb' }));

// 3. CORS configuration restricted to authorized frontend origins
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
    .split(",")
    .map(origin => origin.trim());

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (mobile/curl), explicit allowed list, or any Vercel deployment (*.vercel.app)
        if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
            return callback(null, true);
        }
        return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// 4. General Rate Limiter: 1000 requests per 15-minute window per IP on all routes
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many requests from this IP, please try again after 15 minutes"
    }
});
app.use(generalLimiter);

// 5. Stricter Rate Limiter on mutation routes: 100 requests per 15-minute window for POST/PUT/DELETE
const mutationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many modification requests from this IP, please try again after 15 minutes"
    }
});

const applyMutationLimiter = (req, res, next) => {
    if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
        return mutationLimiter(req, res, next);
    }
    next();
};

app.use('/api/places', applyMutationLimiter, placeRoutes);
app.use('/api/categories', applyMutationLimiter, categoryRoutes);
app.use('/api/bookings', applyMutationLimiter, bookingRoutes);
app.use('/api/reviews', applyMutationLimiter, reviewRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/tts', ttsRoutes);

async function main() {
    await connectDB();

    app.listen(5000, () => {
        console.log('App is running in port 5000');
    });
}

main();