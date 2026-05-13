import { Router, Response } from 'express';
import { verifyFirebaseToken, AuthRequest } from '../middleware/auth.middleware';
import { messaging, db } from '../config/firebase.config';

const router = Router();

router.use(verifyFirebaseToken);

/**
 * POST /api/notifications/send
 * Send a push notification to a specific user by FCM token
 */
router.post('/send', async (req: AuthRequest, res: Response) => {
  const { fcmToken, title, body, data } = req.body;

  if (!fcmToken || !title || !body) {
    return res.status(400).json({ success: false, message: 'fcmToken, title, and body are required' });
  }

  try {
    const message = {
      token: fcmToken,
      notification: { title, body },
      data: data || {},
      android: { priority: 'high' as const },
      apns: { payload: { aps: { sound: 'default' } } },
    };

    const response = await messaging().send(message);
    res.json({ success: true, messageId: response });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send notification' });
  }
});

export default router;
