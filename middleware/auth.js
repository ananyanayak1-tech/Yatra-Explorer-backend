const admin = require('../config/firebaseAdmin');

/**
 * Verifies the Firebase ID Bearer token in the Authorization header.
 * Attaches the decoded token payload to req.user.
 */
async function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ 
            message: "Authentication required: Missing or malformed Bearer token in Authorization header" 
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decodedToken = await admin.auth().verifyIdToken(token);
        req.user = decodedToken;
        next();
    } catch (error) {
        console.error("Token verification failed:", error.message);
        return res.status(401).json({ 
            message: "Authentication failed: Invalid, revoked, or expired token" 
        });
    }
}

/**
 * Verifies that the authenticated user has the `admin: true` custom claim.
 * Must be placed after requireAuth middleware.
 */
function requireAdmin(req, res, next) {
    if (!req.user || req.user.admin !== true) {
        return res.status(403).json({ 
            message: "Access forbidden: Administrator privileges required" 
        });
    }
    next();
}

module.exports = {
    requireAuth,
    requireAdmin
};
