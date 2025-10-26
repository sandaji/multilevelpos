import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSession } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  
  console.log("🔍 [MIDDLEWARE] Checking:", pathname);
  
  // Public paths that don't require authentication
  const publicPaths = ["/login", "/register"];
  const isPublicPath = publicPaths.some((path) =>
    pathname.startsWith(path)
  );

  // Get user session
  const session = await getSession();
  
  console.log("🔑 [MIDDLEWARE] Session:", session ? `Found (${session.role})` : "None");

  // Redirect to login if accessing protected route without session
  if (!session && !isPublicPath) {
    console.log("⛔ [MIDDLEWARE] No session, redirecting to /login");
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Redirect to dashboard if accessing public route with session
  if (session && isPublicPath) {
    console.log("➡️ [MIDDLEWARE] Has session on public path, redirecting to /sales");
    return NextResponse.redirect(new URL("/sales", request.url));
  }
  
  console.log("✅ [MIDDLEWARE] Allowing request to:", pathname);

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
