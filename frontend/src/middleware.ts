import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

/**
 * Public paths that don't require authentication
 * Note: /tasks is included because we use localStorage for auth tokens,
 * which middleware can't access. Auth is enforced client-side.
 */
const publicPaths = [
  "/",
  "/signin",
  "/signup",
  "/auth",
  "/api",
  "/tasks",
];

/**
 * Check if a path is public
 */
function isPublicPath(pathname: string): boolean {
  return publicPaths.some((path) => {
    if (path === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(path);
  });
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths
  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  // Check for access token cookie
  const token = request.cookies.get("access_token")?.value;

  if (!token) {
    // No token - redirect to signin
    const signinUrl = new URL("/signin", request.url);
    signinUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signinUrl);
  }

  try {
    // Verify JWT token
    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET || "dev-secret-key"
    );

    const { payload } = await jwtVerify(token, secret);

    // Check token type
    if (payload.type !== "access") {
      throw new Error("Invalid token type");
    }

    // Token is valid - continue
    return NextResponse.next();
  } catch {
    // Token invalid or expired - redirect to signin
    const signinUrl = new URL("/signin", request.url);
    signinUrl.searchParams.set("callbackUrl", pathname);

    // Clear invalid cookies
    const response = NextResponse.redirect(signinUrl);
    response.cookies.delete("access_token");
    response.cookies.delete("refresh_token");

    return response;
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|public).*)",
  ],
};
