// components/auth/protected-route.tsx
"use client";

import { useAuth } from "@/contexts/auth-context";
import { Icons } from "@/components/icons";
import { redirect } from "next/navigation";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
}

export function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Icons.spinner className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    redirect("/login");
  }

  if (requiredRoles && !requiredRoles.includes(user.role)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Icons.settings className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-6">
            You don't have permission to access this page.
          </p>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>Your role: <span className="font-medium capitalize">{user.role.replace(/_/g, " ").toLowerCase()}</span></p>
            <p>Required roles: {requiredRoles.map(role => role.replace(/_/g, " ").toLowerCase()).join(", ")}</p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}