import { Router, Response } from 'express';
import { verifyFirebaseToken, AuthRequest } from '../middleware/auth.middleware';
import { db } from '../config/firebase.config';

const router = Router();

// All user routes require authentication
router.use(verifyFirebaseToken);

/**
 * GET /api/users/me
 * Get the current user's profile from Firestore
 */
router.get('/me', async (req: AuthRequest, res: Response) => {
  try {
    const doc = await db().collection('users').doc(req.uid!).get();
    if (!doc.exists) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: { id: doc.id, ...doc.data() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch user' });
  }
});

/**
 * PATCH /api/users/me
 * Update the current user's profile
 */
router.patch('/me', async (req: AuthRequest, res: Response) => {
  try {
    const allowedFields = ['displayName', 'photoURL', 'fcmToken'];
    const updates: Record<string, unknown> = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    updates.updatedAt = new Date().toISOString();

    await db().collection('users').doc(req.uid!).set(updates, { merge: true });
    res.json({ success: true, message: 'Profile updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user' });
  }
});

export default router;
