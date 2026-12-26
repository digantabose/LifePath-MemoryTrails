import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { DEFAULT_PROFILE } from '../data/seedData';
import { UserProfile } from '../types';
import {
  createUserProfile,
  fetchUserProfile,
  updateUserProfileFields,
} from '../services/firestoreService';

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfile;
  isSigningIn: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const existing = await fetchUserProfile(firebaseUser.uid);
          if (existing) {
            setProfile(existing);
          } else {
            const displayName = firebaseUser.displayName || 'Traveler';
            const handleBase = displayName.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 18) || 'traveler';
            const newProfile: UserProfile = {
              uid: firebaseUser.uid,
              displayName,
              handle: `@${handleBase}`,
              email: firebaseUser.email || 'traveler@lifepath.app',
              bio: DEFAULT_PROFILE.bio,
              avatarUrl: firebaseUser.photoURL || DEFAULT_PROFILE.avatarUrl,
              tierLabel: 'Globetrotter Tier 4',
              autoSync: true,
              renderQuality: 'High',
              lowPowerGps: true,
              storeHighResLocally: true,
              backgroundBreadcrumbs: true,
              interests: ['Solo Travel', 'Road Trips'],
            };
            await createUserProfile(newProfile);
            setProfile(newProfile);
          }
        } catch (err) {
          console.error('Could not load traveler profile:', err);
          setProfile({
            ...DEFAULT_PROFILE,
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || DEFAULT_PROFILE.displayName,
            email: firebaseUser.email || DEFAULT_PROFILE.email,
            avatarUrl: firebaseUser.photoURL || DEFAULT_PROFILE.avatarUrl,
          });
        }
      } else {
        setProfile(DEFAULT_PROFILE);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      setAuthError(msg.replace('Firebase: ', ''));
      return false;
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setProfile(DEFAULT_PROFILE);
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      setProfile((prev) => ({ ...prev, ...patch }));
      if (user) {
        await updateUserProfileFields(user.uid, patch);
      }
    },
    [user],
  );

  return (
    <AuthContext.Provider
      value={{
        authReady,
        user,
        profile,
        isSigningIn,
        authError,
        signInWithGoogle,
        signOutUser,
        updateProfile,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
