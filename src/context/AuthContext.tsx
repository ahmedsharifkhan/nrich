"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface NrichUser {
    id: string;
    name: string;
    email: string;
    phone?: string;
    role: "customer" | "admin";
}

interface AuthContextType {
    user: NrichUser | null;
    isAdmin: boolean;
    login: (email: string, password: string) => { success: boolean; message: string };
    register: (name: string, email: string, password: string, phone?: string) => { success: boolean; message: string };
    logout: () => void;
    updateProfile: (data: Partial<NrichUser>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "admin@nrich.com";
const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "nrich@admin2024";

function lsGet(key: string): string | null {
    if (typeof window === "undefined" || typeof window.localStorage?.getItem !== "function") return null;
    try { return window.localStorage.getItem(key); } catch { return null; }
}
function lsSet(key: string, value: string): void {
    if (typeof window === "undefined" || typeof window.localStorage?.setItem !== "function") return;
    try { window.localStorage.setItem(key, value); } catch {}
}
function lsRemove(key: string): void {
    if (typeof window === "undefined" || typeof window.localStorage?.removeItem !== "function") return;
    try { window.localStorage.removeItem(key); } catch {}
}

function setSessionCookie(user: NrichUser): void {
    if (typeof document === "undefined") return;
    const session = encodeURIComponent(JSON.stringify({ id: user.id, role: user.role }));
    // 7-day expiry
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie = `nrich_session=${session}; path=/; expires=${expires}; SameSite=Lax`;
}

function clearSessionCookie(): void {
    if (typeof document === "undefined") return;
    document.cookie = "nrich_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<NrichUser | null>(null);

    useEffect(() => {
        const stored = lsGet("nrich_user");
        if (stored) {
            try { setUser(JSON.parse(stored)); } catch {}
        }
    }, []);

    const login = (email: string, password: string) => {
        if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
            const adminUser: NrichUser = { id: "admin", name: "Admin", email, role: "admin" };
            setUser(adminUser);
            lsSet("nrich_user", JSON.stringify(adminUser));
            setSessionCookie(adminUser);
            return { success: true, message: "Admin login successful" };
        }
        try {
            const users: (NrichUser & { password: string })[] = JSON.parse(lsGet("nrich_users") || "[]");
            const found = users.find(u => u.email === email && u.password === password);
            if (found) {
                const { password: _, ...userWithoutPass } = found;
                setUser(userWithoutPass);
                lsSet("nrich_user", JSON.stringify(userWithoutPass));
                setSessionCookie(userWithoutPass);
                return { success: true, message: "Login successful" };
            }
            return { success: false, message: "Invalid email or password" };
        } catch {
            return { success: false, message: "Login failed. Please try again." };
        }
    };

    const register = (name: string, email: string, password: string, phone?: string) => {
        try {
            const users: (NrichUser & { password: string })[] = JSON.parse(lsGet("nrich_users") || "[]");
            if (users.find(u => u.email === email)) {
                return { success: false, message: "Email already registered" };
            }
            const newUser: NrichUser & { password: string } = {
                id: Date.now().toString(), name, email, phone, role: "customer", password,
            };
            users.push(newUser);
            lsSet("nrich_users", JSON.stringify(users));
            const { password: _, ...userWithoutPass } = newUser;
            setUser(userWithoutPass);
            lsSet("nrich_user", JSON.stringify(userWithoutPass));
            setSessionCookie(userWithoutPass);
            return { success: true, message: "Registration successful" };
        } catch {
            return { success: false, message: "Registration failed. Please try again." };
        }
    };

    const logout = () => {
        setUser(null);
        lsRemove("nrich_user");
        clearSessionCookie();
    };

    const updateProfile = (data: Partial<NrichUser>) => {
        if (!user) return;
        const updated = { ...user, ...data };
        setUser(updated);
        lsSet("nrich_user", JSON.stringify(updated));
    };

    return (
        <AuthContext.Provider value={{ user, isAdmin: user?.role === "admin", login, register, logout, updateProfile }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}
