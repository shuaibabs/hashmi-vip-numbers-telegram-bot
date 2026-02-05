
import * as admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY || '{}');

if (Object.keys(serviceAccount).length === 0) {
  console.error('Firebase service account key not found in environment variables.');
} else {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: process.env.FIREBASE_DATABASE_URL,
  });
  console.log('Firebase Admin SDK initialized successfully.');
}

export const db = admin.firestore();
export const auth = admin.auth();
