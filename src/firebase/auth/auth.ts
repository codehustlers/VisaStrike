
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type Auth,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp, type Firestore } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export interface SignUpData {
  name: string;
  email: string;
  password: string;
}
export interface SignInData {
  email: string;
  password: string;
}

export interface AgentSignUpData {
  name: string;
  email: string;
  password: string;
  whatsapp_phone: string;
}

export async function agentSignUp(auth: Auth, firestore: Firestore, data: AgentSignUpData) {
  const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
  const user = userCredential.user;

  await updateProfile(user, { displayName: data.name });

  // Generate unique codes
  const referral_code = Math.random().toString(36).substring(2, 8).toUpperCase();
  const coupon_code = data.name.replace(/\s+/g, '').toUpperCase() + '10';

  const userProfileData = {
    name: data.name,
    email: user.email,
    createdAt: serverTimestamp(),
    role: 'referral_agent',
    whatsapp_phone: data.whatsapp_phone,
    agent_status: 'pending_approval',
    referral_code,
    coupon_code,
  };

  const userDocRef = doc(firestore, 'users', user.uid);

  setDoc(userDocRef, userProfileData)
    .catch((serverError) => {
      const permissionError = new FirestorePermissionError({
        path: userDocRef.path,
        operation: 'create',
        requestResourceData: userProfileData,
      });
      errorEmitter.emit('permission-error', permissionError);
    });

  return user;
}


export async function signUp(auth: Auth, firestore: Firestore, data: SignUpData) {
  const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
  const user = userCredential.user;

  // Update the user's profile in Firebase Auth
  await updateProfile(user, { displayName: data.name });

  const userProfileData = {
    name: data.name,
    email: user.email,
    createdAt: serverTimestamp(),
    role: 'user',
  };

  const userDocRef = doc(firestore, 'users', user.uid);

  // Set the user document in Firestore without awaiting, and catch errors
  setDoc(userDocRef, userProfileData)
    .catch((serverError) => {
      const permissionError = new FirestorePermissionError({
        path: userDocRef.path,
        operation: 'create',
        requestResourceData: userProfileData,
      });
      // This will be caught by the FirebaseErrorListener and shown in the dev overlay
      errorEmitter.emit('permission-error', permissionError);
    });

  return user;
}

export async function signIn(auth: Auth, data: SignInData) {
  const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
  return userCredential.user;
}

export async function signOut(auth: Auth) {
  await firebaseSignOut(auth);
}
