import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdminRequest } from "@/lib/adminAuth";

export async function GET(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!prisma) return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    try {
        const { id } = await params;
        const product = await prisma.product.findUnique({ where: { id: parseInt(id) } });
        if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });
        return NextResponse.json({ product });
    } catch (err) {
        console.error("[GET /api/products/[id]]", err);
        return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
    }
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!isAdminRequest(req)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!prisma) return NextResponse.json({ error: "Database not configured" }, { status: 503 });

    try {
        const { id } = await params;
        const body = await req.json();
        const { name, description, price, discount, category, imageSrc, active } = body;

        const data: Record<string, unknown> = {};
        if (name !== undefined) data.name = String(name).trim();
        if (description !== undefined) data.description = String(description).trim();
        if (price !== undefined) data.price = Number(price);
        if (discount !== undefined) data.discount = Number(discount);
        if (category !== undefined) data.category = String(category).trim();
        if (imageSrc !== undefined) data.imageSrc = String(imageSrc).trim();
        if (active !== undefined) data.active = Boolean(active);

        const product = await prisma.product.update({
            where: { id: parseInt(id) },
            data,
        });

        return NextResponse.json({ success: true, product });
    } catch (err) {
        console.error("[PATCH /api/products/[id]]", err);
        return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!isAdminRequest(req)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!prisma) return NextResponse.json({ error: "Database not configured" }, { status: 503 });

    try {
        const { id } = await params;
        await prisma.product.update({
            where: { id: parseInt(id) },
            data: { active: false },
        });
        return NextResponse.json({ success: true });
    } catch (err) {
        console.error("[DELETE /api/products/[id]]", err);
        return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
    }
}
