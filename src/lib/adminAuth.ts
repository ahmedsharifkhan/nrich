import { NextRequest } from "next/server";

/**
 * Returns true if the request carries a valid admin session cookie.
 * The nrich_session cookie is set on login and contains {id, role}.
 * Middleware already guards /admin/* pages; this function protects API routes.
 */
export function isAdminRequest(req: NextRequest): boolean {
    const cookie = req.cookies.get("nrich_session");
    if (!cookie) return false;
    try {
        const session = JSON.parse(decodeURIComponent(cookie.value));
        return session?.role === "admin";
    } catch {
        return false;
    }
}
