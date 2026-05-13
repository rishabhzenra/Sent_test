// Expo environment config - fill in your Firebase values
export default {
  // ── Firebase ────────────────────────────────────────────────
  FIREBASE_API_KEY: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  FIREBASE_AUTH_DOMAIN: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  FIREBASE_PROJECT_ID: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  FIREBASE_STORAGE_BUCKET: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  FIREBASE_MESSAGING_SENDER_ID: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  FIREBASE_APP_ID: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',

  // ── Backend APIs ────────────────────────────────────────────
  NODE_API_URL: process.env.EXPO_PUBLIC_NODE_API_URL || 'http://localhost:3000/api',
  LARAVEL_API_URL: process.env.EXPO_PUBLIC_LARAVEL_API_URL || 'http://localhost:8000/api',
  CODEIGNITER_API_URL: process.env.EXPO_PUBLIC_CODEIGNITER_API_URL || 'http://localhost:8080/api',
};
