import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged,
  signOut,
  User
} from "firebase/auth";
import { auth } from "./firebase";

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatar?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 🔥 Sync Firebase user with your custom UserProfile
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: User | null) => {
      if (firebaseUser) {
        const formattedUser: UserProfile = {
          id: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || 'User',
          avatar: firebaseUser.photoURL || undefined
        };
        setUser(formattedUser);
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  // 🔥 Login
  const login = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      if (err.code === "auth/user-not-found") {
        throw new Error("No account found with this email");
      }
      if (err.code === "auth/wrong-password") {
        throw new Error("Incorrect password");
      }
      throw new Error(err.message);
    }
  };

  // 🔥 Signup
  const signup = async (email: string, password: string, displayName: string) => {
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);

      if (res.user) {
        await updateProfile(res.user, {
          displayName: displayName,
        });
      }
    } catch (err: any) {
      if (err.code === "auth/email-already-in-use") {
        throw new Error("Email already exists");
      }
      throw new Error(err.message);
    }
  };

  // 🔥 Logout
  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// 🔥 Hook
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}