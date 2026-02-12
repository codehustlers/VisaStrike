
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
