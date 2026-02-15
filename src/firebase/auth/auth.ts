
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type Auth,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp, getDoc, type Firestore } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { getReferralCodeFromCookie } from '@/hooks/use-referral-tracking';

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

/**
 * Looks up an agent's user ID from a given referral code.
 * This function securely reads from the public `referralCodes` collection.
 * @param firestore - The Firestore instance.
 * @param code - The referral code to look up.
 * @returns The agent's user ID (UID) or null if not found.
 */
async function getAgentIdByReferralCode(firestore: Firestore, code: string): Promise<string | null> {
    if (!code) return null;
    const codeRef = doc(firestore, 'referralCodes', code);
    try {
        const docSnap = await getDoc(codeRef);
        if (docSnap.exists()) {
            return docSnap.data().agentId;
        }
    } catch (error) {
        console.error("Error getting agent by referral code:", error);
    }
    return null;
}

export async function agentSignUp(auth: Auth, firestore: Firestore, data: AgentSignUpData) {
  const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
  const user = userCredential.user;

  await updateProfile(user, { displayName: data.name });

  // Generate unique codes
  const referral_code = Math.random().toString(36).substring(2, 8).toUpperCase();
  const coupon_code = data.name.replace(/\s+/g, '').toUpperCase() + '10';

  const userProfileData: { [key: string]: any } = {
    name: data.name,
    email: user.email,
    createdAt: serverTimestamp(),
    role: 'referral_agent',
    whatsapp_phone: data.whatsapp_phone,
    agent_status: 'pending_approval',
    referral_code,
    coupon_code,
  };

  const referralCodeFromCookie = getReferralCodeFromCookie();
  if (referralCodeFromCookie) {
    const agentId = await getAgentIdByReferralCode(firestore, referralCodeFromCookie);
    if (agentId) {
        userProfileData.referredBy = agentId;
    }
  }

  const userDocRef = doc(firestore, 'users', user.uid);

  // Use a separate try-catch for the Firestore operation to avoid breaking signup flow
  try {
    await setDoc(userDocRef, userProfileData);
  } catch (serverError: any) {
    const permissionError = new FirestorePermissionError({
      path: userDocRef.path,
      operation: 'create',
      requestResourceData: userProfileData,
    });
    errorEmitter.emit('permission-error', permissionError);
  }

  // Create the public referral code mapping
  const referralCodeMapData = { agentId: user.uid };
  const referralCodeRef = doc(firestore, 'referralCodes', referral_code);
  
  try {
    await setDoc(referralCodeRef, referralCodeMapData);
  } catch (serverError: any) {
    const permissionError = new FirestorePermissionError({
        path: referralCodeRef.path,
        operation: 'create',
        requestResourceData: referralCodeMapData,
    });
    errorEmitter.emit('permission-error', permissionError);
  }

  return user;
}


export async function signUp(auth: Auth, firestore: Firestore, data: SignUpData) {
  const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
  const user = userCredential.user;

  // Update the user's profile in Firebase Auth
  await updateProfile(user, { displayName: data.name });

  const userProfileData: { [key: string]: any } = {
    name: data.name,
    email: user.email,
    createdAt: serverTimestamp(),
    role: 'user',
  };

  // Check for a referral cookie and attribute the signup if found
  const referralCode = getReferralCodeFromCookie();
  if (referralCode) {
    const agentId = await getAgentIdByReferralCode(firestore, referralCode);
    if (agentId) {
        userProfileData.referredBy = agentId;
    }
  }

  const userDocRef = doc(firestore, 'users', user.uid);

  // Set the user document in Firestore, but don't block the return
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
