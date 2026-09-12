import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';

const errorMessages: Record<string, string> = {
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/operation-not-allowed': 'Email/password accounts are not enabled.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/user-not-found': 'No account found with this email.',
  'auth/wrong-password': 'Incorrect password. Please try again.',
  'auth/invalid-credential': 'Invalid email or password. Please try again.',
  'auth/too-many-requests': 'Too many attempts. Please try again later.',
  'auth/network-request-failed': 'Network error. Please check your connection.',
};

function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code: string }).code;
    return errorMessages[code] || 'Something went wrong. Please try again.';
  }
  return 'Something went wrong. Please try again.';
}

export function createMockUser(email: string, displayName: string): User {
  return {
    uid: 'demo-user-101',
    email: email || 'demo@habitflow.app',
    displayName: displayName || 'HabitFlow Explorer',
    emailVerified: true,
    isAnonymous: false,
    metadata: {},
    providerData: [],
    refreshToken: '',
    tenantId: null,
    delete: async () => {},
    getIdToken: async () => 'mock-token',
    getIdTokenResult: async () => ({} as any),
    reload: async () => {},
    toJSON: () => ({}),
    phoneNumber: null,
    photoURL: null,
    providerId: 'firebase',
  } as unknown as User;
}

export async function signUp(email: string, password: string, displayName: string) {
  if (!isFirebaseConfigured || !auth) {
    const mock = createMockUser(email, displayName);
    localStorage.setItem('habitflow_demo_user', JSON.stringify({ email, displayName }));
    window.dispatchEvent(new CustomEvent('habitflow_auth_changed'));
    return { user: mock, error: null };
  }

  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName });
    if (db) {
      await setDoc(doc(db, 'users', credential.user.uid), {
        displayName,
        email,
        createdAt: serverTimestamp(),
      });
    }
    return { user: credential.user, error: null };
  } catch (error) {
    return { user: null, error: getErrorMessage(error) };
  }
}

export async function logIn(email: string, password: string) {
  if (!isFirebaseConfigured || !auth) {
    const mock = createMockUser(email, email.split('@')[0]);
    localStorage.setItem('habitflow_demo_user', JSON.stringify({ email, displayName: email.split('@')[0] }));
    window.dispatchEvent(new CustomEvent('habitflow_auth_changed'));
    return { user: mock, error: null };
  }

  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return { user: credential.user, error: null };
  } catch (error) {
    return { user: null, error: getErrorMessage(error) };
  }
}

export async function logOut() {
  if (!isFirebaseConfigured || !auth) {
    localStorage.removeItem('habitflow_demo_user');
    window.dispatchEvent(new CustomEvent('habitflow_auth_changed'));
    return { error: null };
  }

  try {
    await signOut(auth);
    return { error: null };
  } catch (error) {
    return { error: getErrorMessage(error) };
  }
}

export async function resetPassword(email: string) {
  if (!isFirebaseConfigured || !auth) {
    return { error: null };
  }

  try {
    await sendPasswordResetEmail(auth, email);
    return { error: null };
  } catch (error) {
    return { error: getErrorMessage(error) };
  }
}
