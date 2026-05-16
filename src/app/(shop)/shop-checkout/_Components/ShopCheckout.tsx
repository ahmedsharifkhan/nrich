"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import CommanBanner from "@/components/CommanBanner";
import IMAGES from "@/constant/theme";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { track } from "@/lib/tracking";

const DHAKA_CHARGE = 60;
const OUTSIDE_DHAKA_CHARGE = 120;

interface FormData {
    fullName: string;
    phone: string;
    address1: string;
    address2: string;
    address3: string;
    email: string;
    zone: "dhaka" | "outside";
    note: string;
}

export default function ShopCheckout() {
    const { items, total, clearCart } = useCart();
    const { user } = useAuth();
    const router = useRouter();
    const formStarted = useRef(false);

    const [form, setForm] = useState<FormData>({
        fullName: user?.name || "",
        phone: user?.phone || "",
        address1: "",
        address2: "",
        address3: "",
        email: user?.email || "",
        zone: "dhaka",
        note: "",
    });
    const [errors, setErrors] = useState<Partial<FormData>>({});
    const [placing, setPlacing] = useState(false);
    const formRef = useRef<HTMLFormElement>(null);

    const deliveryCharge = form.zone === "dhaka" ? DHAKA_CHARGE : OUTSIDE_DHAKA_CHARGE;
    const grandTotal = total + deliveryCharge;

    useEffect(() => {
        if (items.length > 0) {
            track.initiateCheckout(
                items.map(i => ({ id: String(i.id), name: i.name, price: i.price, quantity: i.quantity })),
                total
            );
        }
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: "" }));
        if (!formStarted.current) {
            formStarted.current = true;
            track.formStart("checkout");
        }
    };

    const validate = () => {
        const newErrors: Partial<FormData> = {};
        if (!form.fullName.trim()) newErrors.fullName = "পূর্ণ নাম দিন";
        if (!form.phone.trim() || form.phone.replace(/\s/g, "").length < 10)
            newErrors.phone = "সঠিক মোবাইল নম্বর দিন";
        if (!form.address1.trim()) newErrors.address1 = "বাড়ি/রাস্তার ঠিকানা দিন";
        if (!form.address2.trim()) newErrors.address2 = "এলাকা/উপজেলা দিন";
        if (!form.address3.trim()) newErrors.address3 = "জেলা/শহর দিন";
        if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
            newErrors.email = "সঠিক ইমেইল দিন";
        return newErrors;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length > 0) { setErrors(errs); return; }

        setPlacing(true);
        track.addPaymentInfo(grandTotal, "Cash on Delivery");

        try {
            // Server-side validation & price calculation via API
            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    customer: form,
                    items: items.map(i => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity })),
                    userId: user?.id || null,
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                setErrors({ fullName: data.error || "অর্ডার দিতে সমস্যা হয়েছে।" });
                setPlacing(false);
                return;
            }

            const order = data.order;

            // Persist to localStorage (client-side store)
            const raw = window.localStorage.getItem("nrich_orders");
            const orders = JSON.parse(raw || "[]");
            orders.unshift(order);
            window.localStorage.setItem("nrich_orders", JSON.stringify(orders));
            window.localStorage.setItem("nrich_last_order", JSON.stringify(order));

            // Fire purchase tracking ONLY after confirmed server response
            track.purchase(
                order.id,
                order.grandTotal,
                order.items.map((i: { id: number; name: string; price: number; quantity: number }) => ({
                    id: String(i.id), name: i.name, price: i.price, quantity: i.quantity
                }))
            );
            track.leadSubmit("checkout");

            clearCart();
            router.push("/order-confirmation");
        } catch {
            setErrors({ fullName: "নেটওয়ার্ক সমস্যা। আবার চেষ্টা করুন।" });
            setPlacing(false);
        }
    };

    if (items.length === 0) {
        return (
            <div className="page-content bg-light">
                <CommanBanner parentText="Home" mainText="Checkout" currentText="Checkout" image={IMAGES.BackBg1.src} />
                <div className="content-inner-1">
                    <div className="container text-center py-5">
                        <h4>আপনার কার্ট খালি!</h4>
                        <Link href="/shop-standard" className="btn btn-primary mt-3">শপিং করুন</Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-content bg-light">
            <CommanBanner parentText="Home" mainText="Checkout" currentText="Checkout" image={IMAGES.BackBg1.src} />
            <div className="content-inner-1">
                <div className="container">
                    <div className="row shop-checkout">
                        {/* Left: Billing Form */}
                        <div className="col-xl-8">
                            <h4 className="title m-b15">ডেলিভারি তথ্য</h4>
                            <form ref={formRef} className="row" onSubmit={handleSubmit} noValidate>
                                {/* Full Name */}
                                <div className="col-md-12">
                                    <div className="form-group m-b25">
                                        <label className="label-title">পূর্ণ নাম <span className="text-danger">*</span></label>
                                        <input
                                            name="fullName"
                                            value={form.fullName}
                                            onChange={handleChange}
                                            className={`form-control ${errors.fullName ? "is-invalid" : ""}`}
                                            placeholder="আপনার পূর্ণ নাম"
                                        />
                                        {errors.fullName && <div className="invalid-feedback">{errors.fullName}</div>}
                                    </div>
                                </div>

                                {/* Phone */}
                                <div className="col-md-12">
                                    <div className="form-group m-b25">
                                        <label className="label-title">মোবাইল নম্বর <span className="text-danger">*</span></label>
                                        <input
                                            name="phone"
                                            type="tel"
                                            value={form.phone}
                                            onChange={handleChange}
                                            className={`form-control ${errors.phone ? "is-invalid" : ""}`}
                                            placeholder="01XXXXXXXXX"
                                        />
                                        {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                                    </div>
                                </div>

                                {/* Address 1 */}
                                <div className="col-md-12">
                                    <div className="form-group m-b25">
                                        <label className="label-title">বাড়ি নং / রাস্তা <span className="text-danger">*</span></label>
                                        <input
                                            name="address1"
                                            value={form.address1}
                                            onChange={handleChange}
                                            className={`form-control ${errors.address1 ? "is-invalid" : ""}`}
                                            placeholder="বাড়ি নং, রাস্তার নাম"
                                        />
                                        {errors.address1 && <div className="invalid-feedback">{errors.address1}</div>}
                                    </div>
                                </div>

                                {/* Address 2 */}
                                <div className="col-md-12">
                                    <div className="form-group m-b25">
                                        <label className="label-title">এলাকা / উপজেলা <span className="text-danger">*</span></label>
                                        <input
                                            name="address2"
                                            value={form.address2}
                                            onChange={handleChange}
                                            className={`form-control ${errors.address2 ? "is-invalid" : ""}`}
                                            placeholder="এলাকা বা উপজেলার নাম"
                                        />
                                        {errors.address2 && <div className="invalid-feedback">{errors.address2}</div>}
                                    </div>
                                </div>

                                {/* Address 3 */}
                                <div className="col-md-12">
                                    <div className="form-group m-b25">
                                        <label className="label-title">জেলা / শহর <span className="text-danger">*</span></label>
                                        <input
                                            name="address3"
                                            value={form.address3}
                                            onChange={handleChange}
                                            className={`form-control ${errors.address3 ? "is-invalid" : ""}`}
                                            placeholder="জেলা বা শহরের নাম"
                                        />
                                        {errors.address3 && <div className="invalid-feedback">{errors.address3}</div>}
                                    </div>
                                </div>

                                {/* Email (optional) */}
                                <div className="col-md-12">
                                    <div className="form-group m-b25">
                                        <label className="label-title">ইমেইল <small className="text-muted">(ঐচ্ছিক)</small></label>
                                        <input
                                            name="email"
                                            type="email"
                                            value={form.email}
                                            onChange={handleChange}
                                            className={`form-control ${errors.email ? "is-invalid" : ""}`}
                                            placeholder="example@email.com"
                                        />
                                        {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                                    </div>
                                </div>

                                {/* Delivery Zone */}
                                <div className="col-md-12">
                                    <div className="form-group m-b25">
                                        <label className="label-title">ডেলিভারি এলাকা <span className="text-danger">*</span></label>
                                        <div className="d-flex gap-4 mt-2">
                                            <div className="form-check">
                                                <input
                                                    type="radio"
                                                    className="form-check-input"
                                                    name="zone"
                                                    id="zoneDhaka"
                                                    value="dhaka"
                                                    checked={form.zone === "dhaka"}
                                                    onChange={handleChange}
                                                />
                                                <label className="form-check-label" htmlFor="zoneDhaka">
                                                    ঢাকার ভেতরে — ৳{DHAKA_CHARGE}
                                                </label>
                                            </div>
                                            <div className="form-check">
                                                <input
                                                    type="radio"
                                                    className="form-check-input"
                                                    name="zone"
                                                    id="zoneOutside"
                                                    value="outside"
                                                    checked={form.zone === "outside"}
                                                    onChange={handleChange}
                                                />
                                                <label className="form-check-label" htmlFor="zoneOutside">
                                                    ঢাকার বাইরে — ৳{OUTSIDE_DHAKA_CHARGE}
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Note */}
                                <div className="col-md-12 m-b25">
                                    <div className="form-group">
                                        <label className="label-title">অর্ডার নোট <small className="text-muted">(ঐচ্ছিক)</small></label>
                                        <textarea
                                            name="note"
                                            value={form.note}
                                            onChange={handleChange}
                                            className="form-control"
                                            rows={3}
                                            placeholder="বিশেষ কোনো নির্দেশনা..."
                                        />
                                    </div>
                                </div>

                                {/* Submit Button (visible on mobile bottom) */}
                                <div className="col-md-12 d-xl-none">
                                    <button
                                        type="submit"
                                        className="btn btn-secondary w-100"
                                        disabled={placing}
                                        onClick={() => track.ctaClick("place_order", "checkout_mobile")}
                                    >
                                        {placing ? "অর্ডার দেওয়া হচ্ছে..." : "অর্ডার দিন"}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Right: Order Summary */}
                        <div className="col-xl-4 side-bar">
                            <h4 className="title m-b15">আপনার অর্ডার</h4>
                            <div className="order-detail sticky-top">
                                {items.map((item) => (
                                    <div key={item.id} className="cart-item style-1">
                                        <div className="dz-media">
                                            <Image src={item.image} alt={item.name} width={80} height={80} style={{ objectFit: "cover" }} />
                                        </div>
                                        <div className="dz-content">
                                            <h6 className="title mb-0">{item.name}</h6>
                                            <span className="text-muted">x{item.quantity}</span>
                                            <span className="price"> ৳{(item.price * item.quantity).toFixed(0)}</span>
                                        </div>
                                    </div>
                                ))}

                                <table className="w-100">
                                    <tbody>
                                        <tr className="subtotal">
                                            <td>সাবটোটাল</td>
                                            <td className="price">৳{total.toFixed(0)}</td>
                                        </tr>
                                        <tr>
                                            <td>ডেলিভারি চার্জ</td>
                                            <td className="price">৳{deliveryCharge}</td>
                                        </tr>
                                        <tr className="total">
                                            <td><strong>মোট</strong></td>
                                            <td className="price"><strong>৳{grandTotal.toFixed(0)}</strong></td>
                                        </tr>
                                    </tbody>
                                </table>

                                {/* Payment Method: COD only */}
                                <div className="mt-3 p-3" style={{ background: "#f8f9fa", borderRadius: 8, border: "1px solid #dee2e6" }}>
                                    <div className="d-flex align-items-center gap-2">
                                        <input type="radio" defaultChecked readOnly id="cod" />
                                        <label htmlFor="cod" className="fw-bold mb-0">ক্যাশ অন ডেলিভারি</label>
                                    </div>
                                    <p className="text-muted small mt-1 mb-0">পণ্য হাতে পেয়ে টাকা দিন।</p>
                                </div>

                                <p className="text mt-3" style={{ fontSize: 12 }}>
                                    আপনার ব্যক্তিগত তথ্য অর্ডার প্রক্রিয়াকরণে ব্যবহৃত হবে।{" "}
                                    <Link href="#">প্রাইভেসি পলিসি</Link> দেখুন।
                                </p>

                                <button
                                    className="btn btn-secondary w-100 d-none d-xl-block"
                                    disabled={placing}
                                    onClick={() => {
                                        track.ctaClick("place_order", "checkout_sidebar");
                                        formRef.current?.requestSubmit();
                                    }}
                                    type="button"
                                >
                                    {placing ? "অর্ডার দেওয়া হচ্ছে..." : "অর্ডার দিন"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
