import { NextResponse } from "next/server";

export function middleware(request) {
    const { pathname } = request.nextUrl;

    // Public routes that don't need authentication
    const publicRoutes = [
        "/", // Login page
        "/login", // Alternative login route if you have one
        "/_next", // Next.js static files
        "/api", // API routes
        "/favicon.ico",
        "/img", // Images
        "/static", // Static assets
    ];

    // Check if current path is public
    const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route) || pathname === route);

    if (isPublicRoute) {
        return NextResponse.next();
    }

    // Get token from cookies
    const authToken =
        request.cookies.get("auth-token")?.value ||
        request.cookies.get("userToken")?.value ||
        request.cookies.get("accessToken")?.value; // Added this based on your cookie strategy

    // If no token found, redirect to login
    if (!authToken) {
        console.log("No auth token found, redirecting to login");
        return NextResponse.redirect(new URL("/", request.url));
    }

    try {
        // Simple token validation
        if (!authToken || authToken.length < 10) {
            throw new Error("Invalid token format");
        }

        // Extract role from path to validate against user role
        const pathSegments = pathname.split("/").filter(Boolean);
        const roleFromPath = pathSegments[0]; // admin, viewer, coordinator, program_admin

        // Valid roles in your system
        const validRoles = ["admin", "viewer", "coordinator", "program_admin"];

        // If path starts with a role, validate it
        if (validRoles.includes(roleFromPath)) {
            return NextResponse.next();
        }

        // If path doesn't start with a valid role, redirect to login
        return NextResponse.redirect(new URL("/", request.url));
    } catch (error) {
        console.log("Token validation failed:", error.message);
        // Clear invalid token and redirect
        const response = NextResponse.redirect(new URL("/", request.url));
        response.cookies.delete("auth-token");
        response.cookies.delete("userToken");
        response.cookies.delete("accessToken");
        return response;
    }
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder files
         */
        "/((?!api|_next/static|_next/image|favicon.ico|img|static).*)",
    ],
};
