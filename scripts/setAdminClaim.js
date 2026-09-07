/**
 * One-off Bootstrap Script to grant `admin: true` custom claim to a Firebase user.
 * 
 * Requirements:
 *   Requires a Firebase Service Account key (serviceAccountKey.json placed in backend root,
 *   or FIREBASE_SERVICE_ACCOUNT_PATH / FIREBASE_PRIVATE_KEY configured in backend/.env).
 * 
 * Usage:
 *   node scripts/setAdminClaim.js <email-or-uid>
 * 
 * Example:
 *   node scripts/setAdminClaim.js admin@example.com
 */
const admin = require('../config/firebaseAdmin');

async function setAdminClaim() {
    const target = process.argv[2];

    if (!target) {
        console.error("\n❌ Error: Please specify a user email or UID.");
        console.log("Usage: node scripts/setAdminClaim.js <user-email-or-uid>");
        console.log("Example: node scripts/setAdminClaim.js admin@example.com\n");
        process.exit(1);
    }

    try {
        let userRecord;
        if (target.includes('@')) {
            console.log(`Looking up Firebase user by email: ${target}...`);
            userRecord = await admin.auth().getUserByEmail(target.trim());
        } else {
            console.log(`Looking up Firebase user by UID: ${target}...`);
            userRecord = await admin.auth().getUser(target.trim());
        }

        console.log(`✓ User found: ${userRecord.email || "No email"} (UID: ${userRecord.uid})`);
        
        // Preserve existing claims if any, and set admin to true
        const currentClaims = userRecord.customClaims || {};
        await admin.auth().setCustomUserClaims(userRecord.uid, {
            ...currentClaims,
            admin: true
        });

        console.log("\n========================================================");
        console.log(`🎉 SUCCESS: Granted { admin: true } claim to user:`);
        console.log(`   Email : ${userRecord.email}`);
        console.log(`   UID   : ${userRecord.uid}`);
        console.log("========================================================");
        console.log("IMPORTANT: The user must sign out and sign back in (or refresh their ID token)");
        console.log("for the new custom claim to take effect in their session token.\n");

        process.exit(0);
    } catch (error) {
        console.error("\n❌ Failed to set admin claim:", error.message);
        if (error.code === 'auth/user-not-found') {
            console.error(`   No Firebase user found with identifier: "${target}"`);
        } else if (error.message.includes('credential') || error.message.includes('permission')) {
            console.error("\nℹ️  To set custom claims, Firebase Admin requires a service account key.");
            console.error("   1. Go to Firebase Console -> Project Settings -> Service accounts.");
            console.error("   2. Click 'Generate new private key'.");
            console.error("   3. Save the downloaded file as 'serviceAccountKey.json' in the backend root directory.");
        }
        process.exit(1);
    }
}

setAdminClaim();
