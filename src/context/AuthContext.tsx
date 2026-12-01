import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { firebaseAuth, isFirebaseConfigured } from '../services/firebase';
import { loadLocalAccounts, loadSavedUser, saveLocalAccount, saveUser } from '../services/storage';
import type { FarmerUser } from '../types';

interface AuthContextValue {
  user: FarmerUser | null;
  loading: boolean;
  authMode: 'firebase' | 'local';
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    name: string;
    email: string;
    mobile?: string;
    password: string;
    location: string;
    mainCrop: string;
  }) => Promise<void>;
  resetPassword: (email: string) => Promise<string>;
  loginAsDemo: () => void;
  updateUserProfile: (patch: Partial<FarmerUser>) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEFAULT_PROFILE_EXTRAS = {
  location: 'New Delhi',
  mainCrop: 'Wheat',
  season: 'Rabi' as const,
  language: 'hi' as const,
  consentToStore: true,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FarmerUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && firebaseAuth) {
      const unsub = onAuthStateChanged(firebaseAuth, (fbUser) => {
        if (fbUser) {
          const saved = loadSavedUser();
          const profile: FarmerUser = {
            uid: fbUser.uid,
            name: fbUser.displayName || saved?.name || 'Farmer',
            email: fbUser.email || '',
            mobile: saved?.mobile,
            location: saved?.location || DEFAULT_PROFILE_EXTRAS.location,
            mainCrop: saved?.mainCrop || DEFAULT_PROFILE_EXTRAS.mainCrop,
            season: saved?.season || DEFAULT_PROFILE_EXTRAS.season,
            language: saved?.language || DEFAULT_PROFILE_EXTRAS.language,
            consentToStore: saved?.consentToStore ?? true,
          };
          saveUser(profile);
          setUser(profile);
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return () => unsub();
    }

    const saved = loadSavedUser();
    setUser(saved);
    setLoading(false);
  }, []);

  async function login(email: string, password: string) {
    const cleanEmail = email.trim().toLowerCase();
    if (isFirebaseConfigured && firebaseAuth) {
      await signInWithEmailAndPassword(firebaseAuth, cleanEmail, password);
      return;
    }

    const accounts = loadLocalAccounts();
    const record = accounts[cleanEmail];
    if (!record) {
      throw new Error('No account found with this email. Please create an account first.');
    }
    if (record.password !== password) {
      throw new Error('Incorrect password. Please try again or reset your password.');
    }
    saveUser(record.profile);
    setUser(record.profile);
  }

  async function register(data: {
    name: string;
    email: string;
    mobile?: string;
    password: string;
    location: string;
    mainCrop: string;
  }) {
    const cleanEmail = data.email.trim().toLowerCase();
    const profile: FarmerUser = {
      uid: `local-${Date.now()}`,
      name: data.name.trim(),
      email: cleanEmail,
      mobile: data.mobile?.trim(),
      location: data.location.trim() || 'New Delhi',
      mainCrop: data.mainCrop.trim() || 'Wheat',
      season: 'Rabi',
      language: 'hi',
      consentToStore: true,
    };

    if (isFirebaseConfigured && firebaseAuth) {
      const cred = await createUserWithEmailAndPassword(firebaseAuth, cleanEmail, data.password);
      await updateProfile(cred.user, { displayName: profile.name });
      profile.uid = cred.user.uid;
      saveUser(profile);
      setUser(profile);
      return;
    }

    const accounts = loadLocalAccounts();
    if (accounts[cleanEmail]) {
      throw new Error('An account with this email already exists. Please log in.');
    }
    saveLocalAccount({ email: cleanEmail, password: data.password, profile });
    saveUser(profile);
    setUser(profile);
  }

  async function resetPassword(email: string): Promise<string> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) throw new Error('Please enter your email address first.');

    if (isFirebaseConfigured && firebaseAuth) {
      await sendPasswordResetEmail(firebaseAuth, cleanEmail);
      return `Password reset link sent to ${cleanEmail} via Firebase.`;
    }

    return `Local mode: Password reset simulated for ${cleanEmail}. You can also use Demo Farmer login.`;
  }

  function loginAsDemo() {
    const demoUser: FarmerUser = {
      uid: 'demo-farmer-01',
      name: 'Ramesh Farmer',
      email: 'farmer@example.com',
      mobile: '9876543210',
      location: 'New Delhi',
      mainCrop: 'Wheat',
      season: 'Rabi',
      language: 'hi',
      consentToStore: true,
    };
    saveUser(demoUser);
    setUser(demoUser);
  }

  function updateUserProfile(patch: Partial<FarmerUser>) {
    if (!user) return;
    const updated = { ...user, ...patch };
    setUser(updated);
    saveUser(updated);
    const accounts = loadLocalAccounts();
    if (accounts[updated.email]) {
      saveLocalAccount({ ...accounts[updated.email], profile: updated });
    }
  }

  async function logout() {
    if (isFirebaseConfigured && firebaseAuth) {
      await signOut(firebaseAuth);
    }
    saveUser(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authMode: isFirebaseConfigured ? 'firebase' : 'local',
        login,
        register,
        resetPassword,
        loginAsDemo,
        updateUserProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
