
'use client';

import React from 'react';
import { FirebaseProvider } from './provider';
import { initializeFirebase } from './index';

// This ensures Firebase is initialized only once on the client.
const firebaseInstance = initializeFirebase();

export function FirebaseClientProvider({ children }: { children: React.ReactNode }) {
  return <FirebaseProvider value={firebaseInstance}>{children}</FirebaseProvider>;
}
