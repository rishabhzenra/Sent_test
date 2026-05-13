import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { firestore } from './firebase';

export interface SOSEvent {
  id: string;
  userId: string;
  timestamp: string;
  latitude: number | null;
  longitude: number | null;
  status: 'active' | 'resolved';
}

export const saveSOS = async (
  userId: string,
  latitude: number | null,
  longitude: number | null
): Promise<SOSEvent> => {
  const timestamp = new Date().toISOString();

  const docRef = await addDoc(collection(firestore, 'sos_events'), {
    userId,
    timestamp,
    latitude,
    longitude,
    status: 'active',
    createdAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    userId,
    timestamp,
    latitude,
    longitude,
    status: 'active',
  };
};

export const getRecentSOS = async (userId: string, count = 5): Promise<SOSEvent[]> => {
  const q = query(
    collection(firestore, 'sos_events'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(count)
  );

  const snap = await getDocs(q);
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as SOSEvent));
};
