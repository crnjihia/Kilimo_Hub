import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { Profile } from "@shared/schema";
import { getUser, saveUser, clearUser, generateId } from "./storage";

interface AuthContextType {
  user: Profile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (updates: Partial<Profile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const savedUser = getUser();
    if (savedUser) {
      setUser(savedUser);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      // In a real app, this would validate against a backend
      // For now, we check localStorage for the user
      const savedUser = getUser();
      if (savedUser && savedUser.email === email && savedUser.password === password) {
        setUser(savedUser);
        return { success: true };
      }
      return { success: false, error: "Invalid email or password" };
    } catch (error) {
      return { success: false, error: "An error occurred during login" };
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    try {
      // Check if user already exists
      const existingUser = getUser();
      if (existingUser && existingUser.email === email) {
        return { success: false, error: "An account with this email already exists" };
      }

      const newUser: Profile = {
        id: generateId(),
        name,
        email,
        password,
        farmSize: null,
        primaryCrops: null,
        location: null,
        createdAt: new Date(),
      };

      saveUser(newUser);
      setUser(newUser);
      return { success: true };
    } catch (error) {
      return { success: false, error: "An error occurred during registration" };
    }
  }, []);

  const logout = useCallback(() => {
    clearUser();
    setUser(null);
  }, []);

  const updateProfile = useCallback((updates: Partial<Profile>) => {
    if (!user) return;
    const updatedUser = { ...user, ...updates };
    saveUser(updatedUser);
    setUser(updatedUser);
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
