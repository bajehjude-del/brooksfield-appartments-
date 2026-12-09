"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User, UserRole } from "@/types";
import { DEMO_USERS } from "@/lib/mock-data";

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  login: (email: string, role?: UserRole) => void;
  signup: (name: string, email: string, role?: UserRole) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  updateProfile: (updates: Partial<User>) => void;
  favorites: string[];
  toggleFavorite: (propertyId: string) => void;
  isFavorited: (propertyId: string) => boolean;
  isAuthModalOpen: boolean;
  authModalMode: "login" | "signup" | "forgot";
  openAuthModal: (mode?: "login" | "signup" | "forgot") => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>("guest");
  const [user, setUser] = useState<User | null>(DEMO_USERS.guest);
  const [favorites, setFavorites] = useState<string[]>(["prop_01", "prop_03", "prop_06"]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "signup" | "forgot">("login");

  // Load state from localStorage on client mount if available
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const savedRole = localStorage.getItem("brooksfield_user_role") as UserRole | null;
        if (savedRole && DEMO_USERS[savedRole]) {
          setRole(savedRole);
          setUser(DEMO_USERS[savedRole]);
        }
        const savedFavs = localStorage.getItem("brooksfield_favorites");
        if (savedFavs) {
          setFavorites(JSON.parse(savedFavs));
        }
      } catch {
        // ignore
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const switchRole = (newRole: UserRole) => {
    setRole(newRole);
    const demoUser = DEMO_USERS[newRole] || DEMO_USERS.guest;
    setUser(demoUser);
    try {
      localStorage.setItem("brooksfield_user_role", newRole);
    } catch {}
  };

  const login = (email: string, selectedRole: UserRole = "guest") => {
    setRole(selectedRole);
    const demoUser = DEMO_USERS[selectedRole];
    setUser({
      ...demoUser,
      email,
    });
    try {
      localStorage.setItem("brooksfield_user_role", selectedRole);
    } catch {}
    setIsAuthModalOpen(false);
  };

  const signup = (name: string, email: string, selectedRole: UserRole = "guest") => {
    setRole(selectedRole);
    const newUser: User = {
      id: `usr_${Date.now()}`,
      name,
      email,
      role: selectedRole,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
      joinedDate: "Today",
      isVerified: true,
    };
    setUser(newUser);
    try {
      localStorage.setItem("brooksfield_user_role", selectedRole);
    } catch {}
    setIsAuthModalOpen(false);
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem("brooksfield_user_role");
    } catch {}
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
  };

  const toggleFavorite = (propertyId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(propertyId)
        ? prev.filter((id) => id !== propertyId)
        : [...prev, propertyId];
      try {
        localStorage.setItem("brooksfield_favorites", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const isFavorited = (propertyId: string) => favorites.includes(propertyId);

  const openAuthModal = (mode: "login" | "signup" | "forgot" = "login") => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => setIsAuthModalOpen(false);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
        switchRole,
        updateProfile,
        favorites,
        toggleFavorite,
        isFavorited,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
