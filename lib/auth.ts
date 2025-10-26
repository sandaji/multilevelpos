import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

export type Role =
  | "MANAGING_DIRECTOR"
  | "BRANCH_MANAGER"
  | "HR"
  | "ACCOUNTANT"
  | "CASHIER"
  | "ADMIN";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

export interface JWTPayload extends Record<string, any> {
  sub: string;
  email: string;
  name: string;
  role: Role;
  branchId?: string;
}

export async function signJWT(payload: JWTPayload) {
  const token = await new SignJWT({
    ...payload,
    iss: "multilevelpos",
    aud: "api",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(JWT_SECRET);

  return token;
}

export async function verifyJWT(token: string): Promise<JWTPayload> {
  try {
    // Use jose for Edge Runtime compatibility
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return {
      sub: payload.sub as string,
      email: payload.email as string,
      name: payload.name as string,
      role: payload.role as Role,
      branchId: payload.branchId as string | undefined,
    };
  } catch (error) {
    throw new Error("Invalid token");
  }
}

export async function getSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;
    
    console.log("🍪 [AUTH] Cookie check:", token ? "Token found" : "No token");
    
    if (!token) return null;

    const session = await verifyJWT(token);
    console.log("✅ [AUTH] Session verified:", { email: session.email, role: session.role });
    return session;
  } catch (error) {
    console.error("❌ [AUTH] Session verification failed:", error);
    return null;
  }
}

export const RBAC = {
  MANAGING_DIRECTOR: ["*"], // All permissions
  BRANCH_MANAGER: [
    "sales:read",
    "sales:write",
    "inventory:read",
    "inventory:write",
    "staff:read",
    "staff:write",
    "customers:read",
    "customers:write",
  ],
  HR: ["staff:read", "staff:write"],
  ACCOUNTANT: ["sales:read", "reports:read", "inventory:read"],
  CASHIER: ["sales:read", "sales:write", "inventory:read", "customers:read"],
  ADMIN: ["users:*", "roles:*", "branches:*", "settings:*"],
} as const;

type PermissionsMap = typeof RBAC;
type RBACRole = keyof PermissionsMap;

export function hasPermission(role: Role, permission: string): boolean {
  const permissions = RBAC[role as RBACRole] as readonly string[];
  if (permissions.includes("*")) return true;
  return permissions.includes(permission);
}
