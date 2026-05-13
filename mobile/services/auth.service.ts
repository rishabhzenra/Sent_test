import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { firestore } from './firebase';

const SESSION_KEY = 'sentinel_session';
const STATIC_OTP = '123456';

export interface SentinelUser {
  phone: string;
  displayName: string;
  createdAt: string;
  verified: boolean;
}

// Simple reversible encode — acceptable for this demo MVP
const encode = (value: string) => Buffer.from(value).toString('base64');
const decode = (value: string) => Buffer.from(value, 'base64').toString('utf-8');

// ── Registration ─────────────────────────────────────────────
export const registerUser = async (
  phone: string,
  password: string,
  displayName: string
): Promise<void> => {
  const ref = doc(firestore, 'users', phone);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    throw new Error('This mobile number is already registered.');
  }

  await setDoc(ref, {
    phone,
    displayName,
    passwordHash: encode(password),
    verified: false,
    createdAt: new Date().toISOString(),
  });
};

// ── Phone existence check for login ──────────────────────────
export const checkPhoneExists = async (phone: string): Promise<void> => {
  const snap = await getDoc(doc(firestore, 'users', phone));
  if (!snap.exists()) {
    throw new Error('No account found for this number. Please register first.');
  }
};

// ── OTP Verification ─────────────────────────────────────────
export const verifyOTP = async (
  phone: string,
  otp: string
): Promise<SentinelUser> => {
  if (otp !== STATIC_OTP) {
    throw new Error('Invalid OTP. Please try again.');
  }

  const ref = doc(firestore, 'users', phone);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    throw new Error('User not found.');
  }

  const data = snap.data();

  await updateDoc(ref, { verified: true });

  const user: SentinelUser = {
    phone: data.phone,
    displayName: data.displayName,
    createdAt: data.createdAt,
    verified: true,
  };

  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
};

// ── Session helpers ───────────────────────────────────────────
export const getStoredSession = async (): Promise<SentinelUser | null> => {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  return JSON.parse(raw) as SentinelUser;
};

export const clearSession = async (): Promise<void> => {
  await AsyncStorage.removeItem(SESSION_KEY);
};
