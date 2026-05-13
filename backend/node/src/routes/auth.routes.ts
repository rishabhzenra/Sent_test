import { Router, Request, Response } from 'express';
import { verifyFirebaseToken, AuthRequest } from '../middleware/auth.middleware';
import { auth } from '../config/firebase.config';

const router = Router();

/**
 * POST /api/auth/verify
 * Verify Firebase ID token and return user info
 */
router.post('/verify', verifyFirebaseToken, (req: AuthRequest, res: Response) => {
  res.json({
    success: true,
    uid: req.uid,
    email: req.userEmail,
  });
});

/**
 * POST /api/auth/logout
 * Revoke all refresh tokens for the user
 */
router.post('/logout', verifyFirebaseToken, async (req: AuthRequest, res: Response) => {
  try {
    await auth().revokeRefreshTokens(req.uid!);
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Logout failed' });
  }
});

export default router;
