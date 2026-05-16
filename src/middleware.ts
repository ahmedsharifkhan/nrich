import { NextRequest, NextResponse } from "next/server";

// Routes that require admin authentication
const ADMIN_ROUTES = ["/admin"];

// Routes that require any authentication
const AUTH_ROUTES = ["/account-dashboard", "/account-orders", "/account-profile"];

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Protect admin routes
    const isAdminRoute = ADMIN_ROUTES.some((route) => pathname.startsWith(route));
    const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

    if (isAdminRoute || isAuthRoute) {
        // Check for session cookie (set on login)
        const sessionCookie = request.cookies.get("nrich_session");

        if (!sessionCookie) {
            const loginUrl = new URL("/login", request.url);
            loginUrl.searchParams.set("redirect", pathname);
            return NextResponse.redirect(loginUrl);
        }

        try {
            const session = JSON.parse(decodeURIComponent(sessionCookie.value));

            // Admin routes require admin role
            if (isAdminRoute && session.role !== "admin") {
                return NextResponse.redirect(new URL("/account-dashboard", request.url));
            }
        } catch {
            // Invalid session cookie
            const loginUrl = new URL("/login", request.url);
            return NextResponse.redirect(loginUrl);
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/admin/:path*",
        "/account-dashboard/:path*",
        "/account-orders/:path*",
        "/account-profile/:path*",
    ],
};
