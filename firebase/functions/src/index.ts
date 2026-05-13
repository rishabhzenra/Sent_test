import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

const db = admin.firestore();
const messaging = admin.messaging();

// ── On new user created: initialize Firestore profile ────────
export const onUserCreated = functions.auth.user().onCreate(async (user) => {
  try {
    await db.collection('users').doc(user.uid).set({
      uid: user.uid,
      email: user.email || null,
      displayName: user.displayName || null,
      photoURL: user.photoURL || null,
      fcmToken: null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    functions.logger.info(`✅ User profile created for ${user.uid}`);
  } catch (error) {
    functions.logger.error('Error creating user profile:', error);
  }
});

// ── On user deleted: clean up Firestore data ─────────────────
export const onUserDeleted = functions.auth.user().onDelete(async (user) => {
  try {
    await db.collection('users').doc(user.uid).delete();
    functions.logger.info(`✅ User profile deleted for ${user.uid}`);
  } catch (error) {
    functions.logger.error('Error deleting user profile:', error);
  }
});

// ── Callable: send push notification ─────────────────────────
export const sendNotification = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
  }

  const { targetUid, title, body, payload } = data;

  if (!targetUid || !title || !body) {
    throw new functions.https.HttpsError('invalid-argument', 'targetUid, title, and body are required');
  }

  const userDoc = await db.collection('users').doc(targetUid).get();
  const fcmToken = userDoc.data()?.fcmToken;

  if (!fcmToken) {
    throw new functions.https.HttpsError('not-found', 'User FCM token not found');
  }

  await messaging.send({
    token: fcmToken,
    notification: { title, body },
    data: payload || {},
  });

  return { success: true };
});
