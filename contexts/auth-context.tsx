// contexts/auth-context.tsx
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Update the User interface to match your Prisma schema
interface User {
  id: string;
  email: string;
  name: string; // Changed from firstName + lastName
  role: string;
  branchId?: string;
  // Remove 'initials' since it's not in your schema
  branch?: {
    id: string;
    name: string;
    location: string; // Changed from 'code' to 'location'
    phone: string;
    email?: string;
  };
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  hasPermission: (roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem("token");
      const userData = localStorage.getItem("user");

      if (token && userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      const { user, token } = data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      setUser(user);

      // Redirect based on role
      const redirectPath = getRedirectPath(user.role);
      router.push(redirectPath);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    router.push("/login");
  };

  const hasPermission = (roles: string[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  const getRedirectPath = (role: string) => {
    switch (role) {
      case "MANAGING_DIRECTOR":
        return "/management/admin/dashboard";
      case "BRANCH_MANAGER":
        return "/management/manager/dashboard";
      case "CASHIER":
        return "/pos/cashier/sales/dashboard";
      case "ACCOUNTANT":
        return "/reports";
      case "HR":
        return "/employees";
      case "ADMIN":
        return "/management/admin/dashboard";
      default:
        return "/dashboard";
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isLoading,
        hasPermission,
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