// here is my @/components/auth/user-auth-form.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Icons } from "@/components/icons";
import { cn } from "@/lib/utils";

// Try to import Alert, but provide fallback if it doesn't exist
let Alert: any = null;
let AlertDescription: any = null;

try {
  const alertModule = require("@/components/ui/alert");
  Alert = alertModule.Alert;
  AlertDescription = alertModule.AlertDescription;
} catch (error) {
  // Fallback components if Alert is not available
  Alert = ({ variant, className, children, ...props }: any) => (
    <div
      className={cn(
        "relative w-full rounded-lg border p-4",
        variant === "destructive" 
          ? "border-red-200 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
          : "bg-background text-foreground",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );

  AlertDescription = ({ className, children, ...props }: any) => (
    <div className={cn("text-sm", className)} {...props}>
      {children}
    </div>
  );
}

interface AuthResponse {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    branchId?: string;
    initials: string;
    branch?: {
      id: string;
      name: string;
      code: string;
    };
  };
  token: string;
}

export function UserAuthForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    console.log("🔐 Login attempt started", { email: formData.email });

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      console.log("📡 Response received", { status: response.status, ok: response.ok });

      const data = await response.json();
      console.log("📦 Response data", { hasUser: !!data.user, hasToken: !!data.token, error: data.error });

      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      const { user, token }: AuthResponse = data;

      // Store token and user data in localStorage for client-side access
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      console.log("💾 Data stored in localStorage", { role: user.role });

      // Cookie is set by the API, so we need a hard redirect to ensure middleware picks it up
      const redirectPath = getRedirectPath(user.role);
      console.log("🚀 Redirecting to", redirectPath);
      
      window.location.href = redirectPath;
    } catch (error: any) {
      console.error("❌ Login error", error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getRedirectPath = (role: string) => {
    switch (role) {
      case "MANAGING_DIRECTOR":
        return "/management/admin/dashboard";
      case "BRANCH_MANAGER":
        return "/management/branchmanager/dashboard";
      case "CASHIER":
        return "/sales";
      case "ACCOUNTANT":
        return "/reports";
      case "HR":
        return "/employees";
      case "ADMIN":
        return "/admin";
      default:
        return "/dashboard";
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <div className="grid gap-6">
      <form onSubmit={handleSubmit}>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              placeholder="name@example.com"
              type="email"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect="off"
              disabled={isLoading}
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              disabled={isLoading}
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button disabled={isLoading} type="submit">
            {isLoading && (
              <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
            )}
            Sign In
          </Button>
        </div>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Multi-Branch POS System
          </span>
        </div>
      </div>
    </div>
  );
}