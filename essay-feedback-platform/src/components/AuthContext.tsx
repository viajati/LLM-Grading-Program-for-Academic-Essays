import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../firebaseAuth';
import { User as FirebaseUser, onAuthStateChanged, signOut } from 'firebase/auth';
import { signInWithEmail, signInWithGoogle } from '../firebaseAuth';

interface AuthContextType {
  user: FirebaseUser | null;
  login: (email: string, password: string) => Promise<FirebaseUser | null>;
  loginWithGoogle: () => Promise<FirebaseUser | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const result = await signInWithEmail(email, password);
      setUser(result.user);
      return result.user;
    } catch {
      return null;
    }
  };

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithGoogle();
      setUser(result.user);
      return result.user;
    } catch {
      return null;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};