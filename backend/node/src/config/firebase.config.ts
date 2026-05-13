import admin from 'firebase-admin';

export const initFirebaseAdmin = () => {
  if (admin.apps.length > 0) return;

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    }),
  });

  console.log('✅ Firebase Admin initialized');
};

export const db = () => admin.firestore();
export const auth = () => admin.auth();
export const messaging = () => admin.messaging();
