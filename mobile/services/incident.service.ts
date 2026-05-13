import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { firestore, storage } from './firebase';

export const INCIDENT_TYPES = [
  'Theft',
  'Fire',
  'Medical Emergency',
  'Accident',
  'Harassment',
  'Vandalism',
  'Other',
] as const;

export type IncidentType = (typeof INCIDENT_TYPES)[number];

export interface Incident {
  id: string;
  userId: string;
  type: IncidentType;
  description: string;
  imageUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  createdAt: string;
}

export const uploadIncidentImage = async (
  uri: string,
  userId: string
): Promise<string> => {
  const response = await fetch(uri);
  const blob = await response.blob();

  const filename = `incidents/${userId}/${Date.now()}.jpg`;
  const storageRef = ref(storage, filename);

  await new Promise<void>((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, blob);
    task.on('state_changed', undefined, reject, resolve);
  });

  return getDownloadURL(storageRef);
};

export const saveIncident = async (data: {
  userId: string;
  type: IncidentType;
  description: string;
  imageUri: string | null;
  latitude: number | null;
  longitude: number | null;
}): Promise<Incident> => {
  let imageUrl: string | null = null;

  if (data.imageUri) {
    try {
      imageUrl = await uploadIncidentImage(data.imageUri, data.userId);
    } catch {
      // Save incident without image if upload fails
    }
  }

  const createdAt = new Date().toISOString();

  const docRef = await addDoc(collection(firestore, 'incidents'), {
    userId: data.userId,
    type: data.type,
    description: data.description,
    imageUrl,
    latitude: data.latitude,
    longitude: data.longitude,
    createdAt,
    serverCreatedAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    userId: data.userId,
    type: data.type,
    description: data.description,
    imageUrl,
    latitude: data.latitude,
    longitude: data.longitude,
    createdAt,
  };
};

export const getMyIncidents = async (userId: string): Promise<Incident[]> => {
  const q = query(
    collection(firestore, 'incidents'),
    where('userId', '==', userId),
    orderBy('serverCreatedAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Incident));
};
