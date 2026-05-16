import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdminRequest } from "@/lib/adminAuth";
import { PRODUCTS } from "@/constant/products";

const DHAKA_CHARGE = 60;
const OUTSIDE_DHAKA_CHARGE = 120;

interface OrderItem {
    id: number;
    quantity: number;
}

interface CreateOrderBody {
    customer: {
        fullName: string;
        phone: string;
        address1: string;
        address2: string;
        address3: string;
        email?: string;
        zone: "dhaka" | "outside";
        note?: string;
    };
    items: OrderItem[];
    userId?: string | null;
}

function generateOrderId(): string {
    const ts = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `NRICH-${ts}-${rand}`;
}

function validatePhone(phone: string): boolean {
    return phone.replace(/\s/g, "").length >= 10;
}

export async function POST(req: NextRequest) {
    try {
        const body: CreateOrderBody = await req.json();
        const { customer, items, userId } = body;

        if (!customer?.fullName?.trim())
            return NextResponse.json({ error: "পূর্ণ নাম প্রয়োজন" }, { status: 400 });
        if (!customer?.phone || !validatePhone(customer.phone))
            return NextResponse.json({ error: "সঠিক মোবাইল নম্বর দিন" }, { status: 400 });
        if (!customer?.address1?.trim() || !customer?.address2?.trim() || !customer?.address3?.trim())
            return NextResponse.json({ error: "সম্পূর্ণ ঠিকানা প্রয়োজন" }, { status: 400 });
        if (!items || items.length === 0)
            return NextResponse.json({ error: "কার্টে কোনো পণ্য নেই" }, { status: 400 });

        // Server-side price validation — never trust client prices
        const validatedItems = items.map((item) => {
            const product = PRODUCTS.find((p) => p.id === item.id);
            if (!product) throw new Error(`Product ${item.id} not found`);
            return {
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: Math.max(1, Math.floor(item.quantity)),
                imageSrc: product.imageSrc,
            };
        });

        const subtotal = validatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
        const deliveryCharge = customer.zone === "dhaka" ? DHAKA_CHARGE : OUTSIDE_DHAKA_CHARGE;
        const grandTotal = subtotal + deliveryCharge;
        const orderId = generateOrderId();

        const orderBase = {
            id: orderId,
            date: new Date().toISOString(),
            customer: {
                fullName: customer.fullName,
                phone: customer.phone,
                address1: customer.address1,
                address2: customer.address2,
                address3: customer.address3,
                email: customer.email ?? "",
                zone: customer.zone,
                note: customer.note ?? "",
            },
            items: validatedItems,
            subtotal,
            deliveryCharge,
            grandTotal,
            paymentMethod: "Cash on Delivery",
            status: "Pending",
        };

        // Save to DB if DATABASE_URL is configured, otherwise skip (dev/demo mode)
        let order = orderBase;
        if (process.env.DATABASE_URL && prisma) {
            const saved = await prisma.order.create({
                data: {
                    id: orderId,
                    customerName: customer.fullName,
                    customerPhone: customer.phone,
                    address1: customer.address1,
                    address2: customer.address2,
                    address3: customer.address3,
                    customerEmail: customer.email || null,
                    zone: customer.zone,
                    note: customer.note || null,
                    subtotal,
                    deliveryCharge,
                    grandTotal,
                    userId: userId || null,
                    items: validatedItems,
                },
            });
            order = {
                ...orderBase,
                id: saved.id,
                date: saved.createdAt.toISOString(),
                paymentMethod: saved.paymentMethod,
                status: saved.status,
            };
        }

        return NextResponse.json({ success: true, order }, { status: 201 });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Order failed";
        console.error("[POST /api/orders]", err);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    if (!isAdminRequest(req)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const status = searchParams.get("status");
        const search = searchParams.get("search") || "";
        const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
        const limit = Math.min(100, parseInt(searchParams.get("limit") || "50"));

        const where: Record<string, unknown> = {};
        if (status && status !== "All") where.status = status;
        if (search) {
            where.OR = [
                { id: { contains: search, mode: "insensitive" } },
                { customerName: { contains: search, mode: "insensitive" } },
                { customerPhone: { contains: search } },
            ];
        }

        if (!prisma) {
            return NextResponse.json({ orders: [], total: 0, page, limit });
        }

        const [rows, total] = await Promise.all([
            prisma.order.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * limit,
                take: limit,
            }),
            prisma.order.count({ where }),
        ]);

        const orders = rows.map((o) => ({
            id: o.id,
            date: o.createdAt.toISOString(),
            customer: {
                fullName: o.customerName,
                phone: o.customerPhone,
                address1: o.address1,
                address2: o.address2,
                address3: o.address3,
                zone: o.zone,
            },
            items: o.items,
            subtotal: o.subtotal,
            deliveryCharge: o.deliveryCharge,
            grandTotal: o.grandTotal,
            paymentMethod: o.paymentMethod,
            status: o.status,
        }));

        return NextResponse.json({ orders, total, page, limit });
    } catch (err) {
        console.error("[GET /api/orders]", err);
        return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
    }
}
