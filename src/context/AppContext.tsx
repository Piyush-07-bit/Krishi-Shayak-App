import React, { createContext, useContext, useEffect, useState } from 'react';
import { Language, UserProfile } from '../types';

interface AppContextValue {
  user: UserProfile | null;
  lang: Language;
  lowBandwidth: boolean;
  setLang: (lang: Language) => void;
  setLowBandwidth: (val: boolean) => void;
  loginUser: (user: UserProfile) => void;
  logoutUser: () => void;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_USER_KEY = 'krishi_sahayak_user';
const STORAGE_LANG_KEY = 'krishi_sahayak_lang';
const STORAGE_LOW_BW_KEY = 'krishi_sahayak_low_bw';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    return saved === 'hi' ? 'hi' : 'en';
  });

  const [lowBandwidth, setLowBandwidthState] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_LOW_BW_KEY) === 'true';
  });

  useEffect(() => {
    if (lowBandwidth) {
      document.documentElement.classList.add('low-bandwidth');
    } else {
      document.documentElement.classList.remove('low-bandwidth');
    }
  }, [lowBandwidth]);

  const setLang = (next: Language) => {
    setLangState(next);
    localStorage.setItem(STORAGE_LANG_KEY, next);
  };

  const setLowBandwidth = (val: boolean) => {
    setLowBandwidthState(val);
    localStorage.setItem(STORAGE_LOW_BW_KEY, String(val));
  };

  const loginUser = (nextUser: UserProfile) => {
    setUser(nextUser);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nextUser));
    if (nextUser.language === 'hi' || nextUser.language === 'en') {
      setLang(nextUser.language);
    }
    setLowBandwidth(Boolean(nextUser.lowBandwidth));
  };

  const logoutUser = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_USER_KEY);
  };

  const updateUserProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const res = await fetch(`/api/profile/${user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error('Failed to update profile');
    const data = await res.json();
    loginUser(data.user);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        lang,
        lowBandwidth,
        setLang,
        setLowBandwidth,
        loginUser,
        logoutUser,
        updateUserProfile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
