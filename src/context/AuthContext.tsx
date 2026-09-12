import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import { logOut as authLogOut, createMockUser } from '../lib/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  logOut: () => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAuthenticated: false,
  isDemoMode: false,
  logOut: async () => ({ error: null }),
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        setUser(firebaseUser);
        setLoading(false);
      });
      return unsubscribe;
    }

    // Demo Mode: read or initialize demo user
    const checkDemoUser = () => {
      const saved = localStorage.getItem('habitflow_demo_user');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setUser(createMockUser(parsed.email, parsed.displayName));
        } catch {
          setUser(createMockUser('alex@habitflow.app', 'Alex Morgan'));
        }
      } else {
        // Automatically default to demo user for instantaneous interactive preview
        const defaultUser = { email: 'alex@habitflow.app', displayName: 'Alex Morgan' };
        localStorage.setItem('habitflow_demo_user', JSON.stringify(defaultUser));
        setUser(createMockUser(defaultUser.email, defaultUser.displayName));
      }
      setLoading(false);
    };

    checkDemoUser();
    window.addEventListener('habitflow_auth_changed', checkDemoUser);
    return () => window.removeEventListener('habitflow_auth_changed', checkDemoUser);
  }, []);

  const handleLogOut = async () => {
    const res = await authLogOut();
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isDemoMode: !isFirebaseConfigured,
        logOut: handleLogOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
