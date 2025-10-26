// app/(protected)/management/layout.tsx

import { ProtectedRoute } from "@/components/auth/protected-route";

export default function ManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute requiredRoles={["MANAGING_DIRECTOR", "ADMIN"]}>
      {children}
    </ProtectedRoute>
  );
}