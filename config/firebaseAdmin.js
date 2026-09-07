const { initializeApp, cert, getApps, getApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

let app;
if (!getApps().length) {
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH 
        ? path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT_PATH)
        : path.resolve(__dirname, '../serviceAccountKey.json');

    if (fs.existsSync(serviceAccountPath)) {
        const serviceAccount = require(serviceAccountPath);
        app = initializeApp({
            credential: cert(serviceAccount)
        });
        console.log("Firebase Admin initialized with Service Account file.");
    } else if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
        app = initializeApp({
            credential: cert({
                projectId: process.env.FIREBASE_PROJECT_ID || "tourist-places-explorer",
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
            })
        });
        console.log("Firebase Admin initialized with environment variables.");
    } else {
        const projectId = process.env.FIREBASE_PROJECT_ID || "tourist-places-explorer";
        app = initializeApp({
            projectId: projectId
        });
        console.log("Firebase Admin initialized with Project ID:", projectId);
    }
} else {
    app = getApp();
}

const auth = getAuth(app);

const admin = {
    app,
    auth: () => auth
};

module.exports = admin;
