import { PrismaClient } from "@prisma/client";

declare global {
    // eslint-disable-next-line no-var
    var __prisma: PrismaClient | undefined;
}

let prisma: PrismaClient | null = null;

if (process.env.DATABASE_URL) {
    prisma =
        globalThis.__prisma ??
        new PrismaClient({
            log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
        });

    if (process.env.NODE_ENV !== "production") {
        globalThis.__prisma = prisma;
    }
}

export { prisma };
