import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdminRequest } from "@/lib/adminAuth";
import { PRODUCTS } from "@/constant/products";

export async function GET() {
    try {
        if (!prisma) {
            // No DB — return static products
            return NextResponse.json({ products: PRODUCTS.map(p => ({ ...p, active: true })) });
        }
        const products = await prisma.product.findMany({
            where: { active: true },
            orderBy: { id: "asc" },
        });
        return NextResponse.json({ products });
    } catch (err) {
        console.error("[GET /api/products]", err);
        return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    if (!isAdminRequest(req)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!prisma) return NextResponse.json({ error: "Database not configured" }, { status: 503 });

    try {
        const body = await req.json();
        const { name, description, price, discount, category, imageSrc } = body;

        if (!name?.trim()) return NextResponse.json({ error: "Name required" }, { status: 400 });
        if (!price || Number(price) <= 0) return NextResponse.json({ error: "Valid price required" }, { status: 400 });
        if (!imageSrc?.trim()) return NextResponse.json({ error: "Image required" }, { status: 400 });

        const product = await prisma.product.create({
            data: {
                name: name.trim(),
                description: description?.trim() || "",
                price: Number(price),
                discount: Number(discount) || 0,
                category: category?.trim() || "Uncategorized",
                imageSrc: imageSrc.trim(),
            },
        });

        return NextResponse.json({ success: true, product }, { status: 201 });
    } catch (err) {
        console.error("[POST /api/products]", err);
        return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
    }
}
