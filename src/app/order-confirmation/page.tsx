"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import MainLayout from "@/components/MainLayout";
import CommanBanner from "@/components/CommanBanner";
import IMAGES from "@/constant/theme";

interface OrderItem {
    id: number;
    name: string;
    price: number;
    image: string;
    quantity: number;
}

interface Order {
    id: string;
    date: string;
    customer: { fullName: string; phone: string; address1: string; address2: string; address3: string; email: string; zone: string; note: string };
    items: OrderItem[];
    subtotal: number;
    deliveryCharge: number;
    grandTotal: number;
    paymentMethod: string;
    status: string;
}

export default function OrderConfirmationPage() {
    const [order, setOrder] = useState<Order | null>(null);

    useEffect(() => {
        try {
            const stored = typeof window !== "undefined" && typeof window.localStorage?.getItem === "function" ? window.localStorage.getItem("nrich_last_order") : null;
            if (stored) setOrder(JSON.parse(stored));
        } catch {}
    }, []);

    if (!order) {
        return (
            <MainLayout>
                <div className="page-content bg-light">
                    <CommanBanner parentText="Home" mainText="Order Confirmation" currentText="Order Confirmation" image={IMAGES.BackBg1.src} />
                    <div className="container text-center py-5">
                        <h4>কোনো অর্ডার পাওয়া যায়নি</h4>
                        <Link href="/" className="btn btn-primary mt-3">হোমে যান</Link>
                    </div>
                </div>
            </MainLayout>
        );
    }

    return (
        <MainLayout>
            <div className="page-content bg-light">
                <CommanBanner parentText="Home" mainText="Order Confirmation" currentText="Order Confirmation" image={IMAGES.BackBg1.src} />
                <div className="content-inner-1">
                    <div className="container">
                        <div className="row justify-content-center">
                            <div className="col-lg-8">
                                {/* Success Banner */}
                                <div className="text-center mb-4 p-4" style={{ background: "#e8f5e9", borderRadius: 12, border: "2px solid #4caf50" }}>
                                    <div style={{ fontSize: 60 }}>✅</div>
                                    <h3 className="mt-3" style={{ color: "#2e7d32" }}>অর্ডার সফলভাবে দেওয়া হয়েছে!</h3>
                                    <p className="text-muted mb-1">অর্ডার আইডি: <strong>{order.id}</strong></p>
                                    <p className="text-muted">আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।</p>
                                </div>

                                {/* Customer Info */}
                                <div className="card mb-3 p-4">
                                    <h5 className="mb-3">ডেলিভারি তথ্য</h5>
                                    <div className="row">
                                        <div className="col-6"><strong>নাম:</strong> {order.customer.fullName}</div>
                                        <div className="col-6"><strong>ফোন:</strong> {order.customer.phone}</div>
                                        <div className="col-12 mt-2">
                                            <strong>ঠিকানা:</strong> {order.customer.address1}, {order.customer.address2}, {order.customer.address3}
                                        </div>
                                        <div className="col-6 mt-2"><strong>ডেলিভারি:</strong> {order.customer.zone === "dhaka" ? "ঢাকার ভেতরে" : "ঢাকার বাইরে"}</div>
                                        <div className="col-6 mt-2"><strong>পেমেন্ট:</strong> {order.paymentMethod}</div>
                                        {order.customer.note && (
                                            <div className="col-12 mt-2"><strong>নোট:</strong> {order.customer.note}</div>
                                        )}
                                    </div>
                                </div>

                                {/* Items */}
                                <div className="card mb-3 p-4">
                                    <h5 className="mb-3">অর্ডার আইটেম</h5>
                                    {order.items.map((item) => (
                                        <div key={item.id} className="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
                                            <Image src={item.image} alt={item.name} width={70} height={70} style={{ objectFit: "cover", borderRadius: 8 }} />
                                            <div className="flex-grow-1">
                                                <h6 className="mb-0">{item.name}</h6>
                                                <small className="text-muted">x{item.quantity}</small>
                                            </div>
                                            <strong>৳{(item.price * item.quantity).toFixed(0)}</strong>
                                        </div>
                                    ))}
                                    <table className="w-100">
                                        <tbody>
                                            <tr><td>সাবটোটাল</td><td className="text-end">৳{order.subtotal.toFixed(0)}</td></tr>
                                            <tr><td>ডেলিভারি চার্জ</td><td className="text-end">৳{order.deliveryCharge}</td></tr>
                                            <tr><td><strong>মোট</strong></td><td className="text-end"><strong>৳{order.grandTotal.toFixed(0)}</strong></td></tr>
                                        </tbody>
                                    </table>
                                </div>

                                <div className="d-flex gap-3 justify-content-center mt-4">
                                    <Link href="/" className="btn btn-outline-secondary">হোমে যান</Link>
                                    <Link href="/shop-standard" className="btn btn-secondary">আরও কেনাকাটা করুন</Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
