import { NextResponse } from "next/server";

// Pages anyone can open. The whole path must match.
const PUBLIC_PAGES = ["/", "/login"];

// Files anyone can load. /env.js holds the runtime configuration, which the app needs before sign-in.
const PUBLIC_FILES = ["/env.js", "/favicon.ico"];

const PUBLIC_FOLDERS = ["/_next/", "/img/", "/sample-files/"];

const ROLE_AREAS = ["admin", "program_admin", "coordinator", "viewer"];

/**
 * Sends visitors without a session cookie to the home page.
 * It does not validate the token or check the user's role. The backend must enforce permissions.
 */
export function proxy(request) {
    const { pathname } = request.nextUrl;

    const isPublic =
        PUBLIC_PAGES.includes(pathname) ||
        PUBLIC_FILES.includes(pathname) ||
        PUBLIC_FOLDERS.some((folder) => pathname.startsWith(folder));

    if (isPublic) {
        return NextResponse.next();
    }

    // Set by AuthenticationManager.saveUser
    const authToken = request.cookies.get("auth-token")?.value || request.cookies.get("userToken")?.value;
    const isRoleArea = ROLE_AREAS.includes(pathname.split("/")[1]);

    if (authToken && isRoleArea) {
        return NextResponse.next();
    }

    return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
    // Skip Next.js build assets and images
    matcher: ["/((?!_next/static|_next/image|favicon.ico|img/).*)"],
};
