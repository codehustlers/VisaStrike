
import { initializeApp, getApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

import { firebaseConfig } from './config';

export function initializeFirebase(): { app: FirebaseApp, auth: Auth, firestore: Firestore, storage: FirebaseStorage } {
  if (getApps().length) {
    const app = getApp();
    return { app, auth: getAuth(app), firestore: getFirestore(app), storage: getStorage(app) };
  }
  const app = initializeApp(firebaseConfig);
  return { app, auth: getAuth(app), firestore: getFirestore(app), storage: getStorage(app) };
}

// Re-export providers and hooks for client components
export * from './provider';
export * from './client-provider';
export * from './auth/use-user';
export * from './firestore/use-collection';
export * from './firestore/use-doc';

// Re-export auth functions
export * from './auth/auth';
