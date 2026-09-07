const { z } = require('zod');

/**
 * Validation Middleware Factory.
 * Validates req.body against a Zod schema.
 * Returns 400 with structured field-level error messages if invalid.
 * Strips unwhitelisted fields and assigns sanitized data back to req.body.
 */
function validateBody(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const rawIssues = result.error.issues || result.error.errors || [];
            const errors = rawIssues.map(err => ({
                field: err.path.join('.') || 'body',
                message: err.message
            }));
            return res.status(400).json({
                message: "Validation failed: Invalid request body",
                errors
            });
        }
        req.body = result.data;
        next();
    };
}

// 1. Place Schemas (POST & PUT)
const createPlaceSchema = z.object({
    name: z.string().trim().min(1, "Place name is required").max(150, "Place name cannot exceed 150 characters"),
    state: z.string().trim().min(1, "State is required").max(100, "State cannot exceed 100 characters"),
    city: z.string().trim().max(100).optional().nullable(),
    image: z.string().trim().min(1, "Image URL is required").max(2048, "Image URL cannot exceed 2048 characters"),
    description: z.string().trim().min(1, "Description is required").max(5000, "Description cannot exceed 5000 characters"),
    bestTime: z.string().trim().min(1, "Best time to visit is required").max(200, "Best time cannot exceed 200 characters"),
    entryFee: z.coerce.number().min(0, "Entry fee must be 0 or greater"),
    location: z.string().trim().max(300).optional().nullable(),
    category: z.string().trim().min(1, "Category is required").max(100, "Category cannot exceed 100 characters"),
    budget: z.enum(["Low", "Medium", "Luxury"], {
        errorMap: () => ({ message: "Budget must be one of: Low, Medium, Luxury" })
    }),
    latitude: z.coerce.number()
        .min(-90, "Latitude must be between -90 and 90")
        .max(90, "Latitude must be between -90 and 90")
        .optional()
        .nullable(),
    longitude: z.coerce.number()
        .min(-180, "Longitude must be between -180 and 180")
        .max(180, "Longitude must be between -180 and 180")
        .optional()
        .nullable()
}).strip();

const updatePlaceSchema = createPlaceSchema.partial().strip();

// 2. Category Schema (POST)
const createCategorySchema = z.object({
    name: z.string().trim().min(1, "Category name is required").max(50, "Category name cannot exceed 50 characters")
}).strip();

// 3. Booking Schema (POST)
const createBookingSchema = z.object({
    placeId: z.string().trim().min(1, "Place ID is required").max(100),
    placeName: z.string().trim().min(1, "Place name is required").max(200),
    checkInDate: z.string().refine(val => !isNaN(Date.parse(val)), {
        message: "checkInDate must be a valid date"
    }),
    numberOfDays: z.coerce.number().int("Number of days must be an integer").positive("Number of days must be greater than 0").max(365, "Number of days cannot exceed 365"),
    numberOfTravelers: z.coerce.number().int("Number of travelers must be an integer").positive("Number of travelers must be greater than 0").max(50, "Number of travelers cannot exceed 50"),
    totalEstimatedCost: z.coerce.number().min(0, "Total estimated cost cannot be negative").optional().default(0),
    bookingRefId: z.string().max(100).optional(),
    userEmail: z.string().email("Invalid email format").optional()
}).strip();

// 4. Review Schemas (POST & PUT)
const createReviewSchema = z.object({
    placeId: z.string().trim().min(1, "Place ID is required"),
    rating: z.coerce.number().int("Rating must be an integer").min(1, "Rating must be at least 1").max(5, "Rating cannot exceed 5"),
    comment: z.string().trim().min(1, "Comment is required").max(1000, "Comment cannot exceed 1000 characters"),
    name: z.string().trim().max(100).optional(),
    reviewerEmail: z.string().email("Invalid email format").optional()
}).strip();

const updateReviewSchema = z.object({
    rating: z.coerce.number().int("Rating must be an integer").min(1, "Rating must be at least 1").max(5, "Rating cannot exceed 5").optional(),
    comment: z.string().trim().min(1, "Comment cannot be empty").max(1000, "Comment cannot exceed 1000 characters").optional()
}).strip();

module.exports = {
    validateBody,
    createPlaceSchema,
    updatePlaceSchema,
    createCategorySchema,
    createBookingSchema,
    createReviewSchema,
    updateReviewSchema
};