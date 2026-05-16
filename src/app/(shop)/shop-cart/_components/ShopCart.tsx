"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import CommanBanner from "@/components/CommanBanner";
import IMAGES from "@/constant/theme";
import { useCart } from "@/context/CartContext";
import { track } from "@/lib/tracking";

export default function ShopCart() {
    const { items, total, removeItem, updateQty } = useCart();
    const router = useRouter();
    const [coupon, setCoupon] = useState("");
    const [couponMsg, setCouponMsg] = useState("");

    const deliveryCharge = total > 0 ? 60 : 0;
    const grandTotal = total + deliveryCharge;

    const handleCoupon = (e: React.FormEvent) => {
        e.preventDefault();
        setCouponMsg("কুপন কোড প্রযোজ্য নয় বা মেয়াদ শেষ।");
    };

    if (items.length === 0) {
        return (
            <div className="page-content bg-light">
                <CommanBanner parentText="Home" currentText="Cart" mainText="Shopping Cart" image={IMAGES.BackBg1.src} />
                <section className="content-inner shop-account">
                    <div className="container text-center py-5">
                        <div style={{ fontSize: 64, marginBottom: 16 }}>🛒</div>
                        <h4 className="mb-3">আপনার কার্ট খালি!</h4>
                        <p className="text-muted mb-4">পছন্দের পণ্য কার্টে যোগ করুন এবং অর্ডার করুন।</p>
                        <Link href="/shop-standard" className="btn btn-secondary btn-lg">
                            কেনাকাটা শুরু করুন
                        </Link>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="page-content bg-light">
            <CommanBanner parentText="Home" currentText="Cart" mainText="Shopping Cart" image={IMAGES.BackBg1.src} />
            <section className="content-inner shop-account">
                <div className="container">
                    <div className="row">
                        {/* Cart Items Table */}
                        <div className="col-lg-8">
                            <div className="table-responsive">
                                <table className="table check-tbl">
                                    <thead>
                                        <tr>
                                            <th>পণ্য</th>
                                            <th></th>
                                            <th>মূল্য</th>
                                            <th>পরিমাণ</th>
                                            <th>মোট</th>
                                            <th></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map((item) => (
                                            <tr key={`${item.id}-${item.size}`}>
                                                <td className="product-item-img">
                                                    <Link href={`/product/${item.id}`}>
                                                        <Image
                                                            src={item.image}
                                                            alt={item.name}
                                                            width={80}
                                                            height={80}
                                                            style={{ objectFit: "cover", borderRadius: 8 }}
                                                        />
                                                    </Link>
                                                </td>
                                                <td className="product-item-name">
                                                    <Link href={`/product/${item.id}`} className="text-dark text-decoration-none fw-bold">
                                                        {item.name}
                                                    </Link>
                                                    {item.size && <div className="text-muted small">সাইজ: {item.size}</div>}
                                                </td>
                                                <td className="product-item-price">৳{item.price}</td>
                                                <td className="product-item-quantity">
                                                    <div className="quantity btn-quantity style-1 me-3">
                                                        <div className="input-group bootstrap-touchspin">
                                                            <input
                                                                type="text"
                                                                value={item.quantity}
                                                                className="form-control"
                                                                style={{ display: "block" }}
                                                                readOnly
                                                            />
                                                            <span className="input-group-btn-vertical">
                                                                <button
                                                                    className="btn btn-default bootstrap-touchspin-up"
                                                                    type="button"
                                                                    onClick={() => updateQty(item.id, item.quantity + 1)}
                                                                >
                                                                    <i className="fa-solid fa-plus" />
                                                                </button>
                                                                <button
                                                                    className="btn btn-default bootstrap-touchspin-down"
                                                                    type="button"
                                                                    onClick={() => updateQty(item.id, Math.max(1, item.quantity - 1))}
                                                                >
                                                                    <i className="fa-solid fa-minus" />
                                                                </button>
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="product-item-totle">৳{(item.price * item.quantity).toFixed(0)}</td>
                                                <td className="product-item-close">
                                                    <button
                                                        className="btn p-0 border-0"
                                                        onClick={() => {
                                                            removeItem(item.id);
                                                            track.ctaClick("remove_from_cart", "cart_page");
                                                        }}
                                                        title="Remove item"
                                                    >
                                                        <i className="ti-close" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Coupon + Continue Shopping */}
                            <div className="row shop-form m-t30">
                                <div className="col-md-6">
                                    <form onSubmit={handleCoupon}>
                                        <div className="form-group">
                                            <div className="input-group mb-0">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Coupon Code"
                                                    value={coupon}
                                                    onChange={e => { setCoupon(e.target.value); setCouponMsg(""); }}
                                                />
                                                <div className="input-group-addon">
                                                    <button type="submit" className="btn coupon">Apply Coupon</button>
                                                </div>
                                            </div>
                                            {couponMsg && <small className="text-muted mt-1 d-block">{couponMsg}</small>}
                                        </div>
                                    </form>
                                </div>
                                <div className="col-md-6 text-end">
                                    <Link href="/shop-standard" className="btn btn-outline-secondary">
                                        কেনাকাটা চালিয়ে যান
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* Cart Summary */}
                        <div className="col-lg-4">
                            <h4 className="title mb15">অর্ডার সামারি</h4>
                            <div className="cart-detail">
                                {/* Free delivery badge */}
                                <div className="icon-bx-wraper style-4 m-b15">
                                    <div className="icon-bx">
                                        <i className="flaticon flaticon-ship" />
                                    </div>
                                    <div className="icon-content">
                                        <span className="font-14 text-success">ক্যাশ অন ডেলিভারি</span>
                                        <h6 className="dz-title">পণ্য হাতে পেয়ে টাকা দিন</h6>
                                    </div>
                                </div>

                                <table className="w-100">
                                    <tbody>
                                        <tr>
                                            <td className="py-2">সাবটোটাল</td>
                                            <td className="py-2 text-end">৳{total.toFixed(0)}</td>
                                        </tr>
                                        <tr>
                                            <td className="py-2">ডেলিভারি চার্জ</td>
                                            <td className="py-2 text-end">
                                                <small className="text-muted">চেকআউটে নির্বাচন করুন</small>
                                            </td>
                                        </tr>
                                        <tr className="total">
                                            <td className="py-2"><h6 className="mb-0">সর্বনিম্ন মোট</h6></td>
                                            <td className="py-2 text-end price">৳{total.toFixed(0)}</td>
                                        </tr>
                                    </tbody>
                                </table>

                                <div className="mt-2 mb-3">
                                    <small className="text-muted">
                                        🚚 ঢাকার ভেতরে ৳60 · ঢাকার বাইরে ৳120 (চেকআউটে বেছে নিন)
                                    </small>
                                </div>

                                <Link
                                    href="/shop-checkout"
                                    className="btn btn-secondary w-100 mb-2"
                                    onClick={() => track.ctaClick("proceed_to_checkout", "cart_page")}
                                    style={{ padding: "14px", fontSize: 15, fontWeight: 700 }}
                                >
                                    চেকআউট করুন
                                </Link>
                                <Link href="/shop-standard" className="btn btn-outline-secondary w-100" style={{ padding: "12px" }}>
                                    কেনাকাটা চালিয়ে যান
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
