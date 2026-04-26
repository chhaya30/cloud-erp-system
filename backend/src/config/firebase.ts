import * as admin from 'firebase-admin';

// Initialize Firebase Admin based on whether we have credentials available
// If running locally without credentials, we might mock DB operations or rely on the client directly.
// We'll attempt to initialize normally. You need to download serviceAccountKey.json from Firebase Project Settings -> Service Accounts.
// For the sake of this system working immediately, if it fails, some features will log warnings.

try {
  let cert: admin.credential.Credential | undefined;
  if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    const serviceAccount = require(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
    cert = admin.credential.cert(serviceAccount);
  }
  
  if (admin.apps.length === 0) {
    admin.initializeApp({
      credential: cert || admin.credential.applicationDefault()
    });
    console.log('Firebase Admin Initialized successfully.');
  }
} catch (error) {
  console.error('Firebase Admin initialization error. Be sure to provide the GOOGLE_APPLICATION_CREDENTIALS env var or FIREBASE_SERVICE_ACCOUNT_PATH if you face database auth issues.', error);
}

export const db = admin.firestore();
export const auth = admin.auth();
