// src/config/firebase.js
// Firebase Admin SDK — server-side only.
// Uses Service Account credentials (not the browser SDK keys).

import "dotenv/config";
import admin from "firebase-admin";

const projectId = process.env.FIREBASE_PROJECT_ID || process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL || process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY || process.env.FIREBASE_ADMIN_PRIVATE_KEY;

const missing = [];
if (!projectId) missing.push("FIREBASE_PROJECT_ID");
if (!clientEmail) missing.push("FIREBASE_CLIENT_EMAIL");
if (!privateKey) missing.push("FIREBASE_PRIVATE_KEY");

if (missing.length > 0) {
  console.error(`❌ Missing Firebase Admin environment variables: ${missing.join(", ")}`);
  console.error("👉 Ensure your backend/.env file exists and contains the Service Account credentials.");
  process.exit(1);
}

// Handle literal \n characters and trim whitespace/accidental quotes
const formattedKey = privateKey.trim().replace(/^["']+|["']+$/g, "").replace(/\\n/g, "\n");

// Validate that the key looks like a PEM format certificate
if (!formattedKey.includes("-----BEGIN PRIVATE KEY-----")) {
  console.error("❌ Invalid FIREBASE_PRIVATE_KEY format.");
  console.error("👉 Ensure you are using the 'private_key' from your Service Account JSON file.");
  console.error("👉 It should start with '-----BEGIN PRIVATE KEY-----' and end with '-----END PRIVATE KEY-----'.");
  process.exit(1);
}

// Prevent re-initialisation during hot-reload
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey: formattedKey,
    }),
  });
}

export const db    = admin.firestore();
export const auth  = admin.auth();
export const storage = admin.storage();
export default admin;
