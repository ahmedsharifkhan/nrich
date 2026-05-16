"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/MainLayout";
import CommanBanner from "@/components/CommanBanner";
import IMAGES from "@/constant/theme";
import { PRODUCTS, getOriginalPrice, Product } from "@/constant/products";
import { useCart } from "@/context/CartContext";
import { track } from "@/lib/tracking";

interface Props {
    product: Product;
}

const SPECS: Record<string, { lens: string; frame: string; size: string; uv: string }> = {
    "Classic":    { lens: "G-15 / Crystal Green", frame: "Metal", size: "58-14-135mm", uv: "UV400" },
    "Polarized":  { lens: "Polarized Green",        frame: "Metal", size: "58-14-135mm", uv: "UV400 Polarized" },
    "Large Metal":{ lens: "G-15 Green",             frame: "Large Metal 62mm", size: "62-14-140mm", uv: "UV400" },
    "Premium":    { lens: "Gradient Premium",        frame: "Gold-Plated Metal", size: "58-14-135mm", uv: "UV400" },
    "Aviator":    { lens: "Crystal Green",           frame: "Metal", size: "58-14-135mm", uv: "UV400" },
    "Heritage":   { lens: "G-15 Green",             frame: "Heritage Metal", size: "58-14-135mm", uv: "UV400" },
};

export default function ProductDetailClient({ product }: Props) {
    const router = useRouter();
    const { addItem } = useCart();
    const [quantity, setQuantity] = useState(1);
    const [added, setAdded] = useState(false);

    const originalPrice = getOriginalPrice(product);
    const spec = SPECS[product.category] || SPECS["Classic"];
    const relatedProducts = PRODUCTS.filter(p => p.id !== product.id && p.category === product.category).slice(0, 4);
    const fallbackRelated = PRODUCTS.filter(p => p.id !== product.id).slice(0, 4);
    const related = relatedProducts.length >= 2 ? relatedProducts : fallbackRelated;

    const isGold = product.imageSrc.includes("919648");

    const handleAddToCart = () => {
        addItem({ id: product.id, name: product.name, price: product.price, image: product.imageSrc, quantity });
        track.addToCart({ id: String(product.id), name: product.name, price: product.price, quantity });
        setAdded(true);
        setTimeout(() => setAdded(false), 2500);
    };

    const handleOrderNow = () => {
        addItem({ id: product.id, name: product.name, price: product.price, image: product.imageSrc, quantity });
        track.addToCart({ id: String(product.id), name: product.name, price: product.price, quantity });
        track.ctaClick("order_now", "product_page");
        router.push("/shop-checkout");
    };

    return (
        <MainLayout>
            <div className="page-content bg-light">
                <CommanBanner parentText="Sunglasses" mainText={product.name} currentText={product.name} image={IMAGES.BackBg1.src} />

                <section className="content-inner py-5">
                    <div className="container">
                        <div className="row g-5 align-items-center">

                            {/* Product Image */}
                            <div className="col-lg-6">
                                <div style={{ background: "#f5f5f5", borderRadius: 20, padding: "40px 20px", display: "flex", alignItems: "center", justifyContent: "center", minHeight: 380, boxShadow: "0 4px 32px rgba(0,0,0,0.08)" }}>
                                    <Image
                                        src={product.imageSrc}
                                        alt={product.name}
                                        width={700}
                                        height={420}
                                        style={{ width: "100%", height: "auto", objectFit: "contain", maxHeight: 380 }}
                                        priority
                                        unoptimized
                                    />
                                </div>

                                {/* Color variant chips */}
                                <div className="d-flex gap-2 mt-3 flex-wrap">
                                    <span className="badge px-3 py-2" style={{ background: isGold ? "#c9a84c" : "#eee", color: isGold ? "#fff" : "#555", fontSize: 12 }}>
                                        Gold / Arista
                                    </span>
                                    <span className="badge px-3 py-2" style={{ background: !isGold ? "#222" : "#eee", color: !isGold ? "#fff" : "#555", fontSize: 12 }}>
                                        Shiny Black
                                    </span>
                                </div>
                            </div>

                            {/* Product Info */}
                            <div className="col-lg-6">
                                <div className="ps-lg-3">
                                    {product.discount > 0 && (
                                        <span className="badge bg-danger mb-3" style={{ fontSize: 13 }}>
                                            {product.discount}% OFF — সীমিত সময়ের অফার
                                        </span>
                                    )}
                                    {product.category === "Heritage" && (
                                        <span className="badge bg-warning text-dark mb-3 ms-2" style={{ fontSize: 12 }}>LIMITED EDITION</span>
                                    )}

                                    <h1 className="title mb-2" style={{ fontSize: "1.6rem", lineHeight: 1.3 }}>{product.name}</h1>

                                    {/* Rating */}
                                    <div className="d-flex align-items-center gap-2 mb-3">
                                        <div className="d-flex">
                                            {[1, 2, 3, 4, 5].map(i => (
                                                <i key={i} className={`flaticon-star-1 ${i <= 5 ? "text-warning" : "text-muted"}`} />
                                            ))}
                                        </div>
                                        <span className="text-muted small">(4.9) · 128 reviews</span>
                                    </div>

                                    {/* Price */}
                                    <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
                                        <h2 style={{ color: "#e63946", margin: 0, fontWeight: 700 }}>৳{product.price.toLocaleString()}</h2>
                                        {product.discount > 0 && (
                                            <>
                                                <span className="text-muted text-decoration-line-through fs-5">৳{originalPrice.toLocaleString()}</span>
                                                <span className="badge bg-success fs-6">৳{(originalPrice - product.price).toLocaleString()} সাশ্রয়</span>
                                            </>
                                        )}
                                    </div>

                                    {/* Description */}
                                    <p className="mb-4" style={{ lineHeight: 1.9, color: "#555" }}>{product.description}</p>

                                    {/* Specs */}
                                    <div className="mb-4 p-3" style={{ background: "#fff", borderRadius: 12, border: "1px solid #eee" }}>
                                        <h6 className="fw-bold mb-3" style={{ color: "#333" }}>স্পেসিফিকেশন</h6>
                                        <div className="row g-2" style={{ fontSize: 13 }}>
                                            <div className="col-6"><span className="text-muted">ফ্রেম:</span> <strong>{spec.frame}</strong></div>
                                            <div className="col-6"><span className="text-muted">লেন্স:</span> <strong>{spec.lens}</strong></div>
                                            <div className="col-6"><span className="text-muted">সাইজ:</span> <strong>{spec.size}</strong></div>
                                            <div className="col-6"><span className="text-muted">UV সুরক্ষা:</span> <strong style={{ color: "#06d6a0" }}>{spec.uv} ✓</strong></div>
                                        </div>
                                    </div>

                                    {/* Quantity */}
                                    <div className="mb-4">
                                        <label className="form-label fw-bold">পরিমাণ</label>
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="d-flex align-items-center gap-2">
                                                <button className="btn btn-outline-secondary btn-sm px-3"
                                                    onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                                                <span className="px-3 fw-bold fs-5">{quantity}</span>
                                                <button className="btn btn-outline-secondary btn-sm px-3"
                                                    onClick={() => setQuantity(q => q + 1)}>+</button>
                                            </div>
                                            <small className="text-success">✓ স্টকে আছে</small>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="d-flex flex-column gap-3">
                                        <button
                                            className={`btn ${added ? "btn-success" : "btn-outline-dark"} w-100`}
                                            onClick={handleAddToCart}
                                            style={{ padding: "13px", fontSize: 15, fontWeight: 600, transition: "all 0.3s", borderRadius: 10 }}
                                        >
                                            {added ? "✓ কার্টে যোগ হয়েছে!" : "🕶️ কার্টে যোগ করুন"}
                                        </button>

                                        <button
                                            className="btn w-100 order-now-pulse"
                                            onClick={handleOrderNow}
                                            style={{
                                                padding: "15px", fontSize: 16, fontWeight: 700, letterSpacing: 0.5,
                                                background: "linear-gradient(135deg, #0f3460, #e63946)",
                                                color: "#fff", border: "none", borderRadius: 10,
                                                position: "relative", overflow: "hidden",
                                                animation: "pulseGlow 2s infinite",
                                            }}
                                        >
                                            🛒 এখনই অর্ডার করুন
                                            <style>{`
                                                @keyframes pulseGlow {
                                                    0%   { box-shadow: 0 0 0 0 rgba(230,57,70,0.55); transform: scale(1); }
                                                    50%  { box-shadow: 0 0 20px 8px rgba(230,57,70,0.18); transform: scale(1.01); }
                                                    100% { box-shadow: 0 0 0 0 rgba(230,57,70,0); transform: scale(1); }
                                                }
                                                .order-now-pulse::before {
                                                    content: ""; position: absolute; top: 0; left: -100%;
                                                    width: 60%; height: 100%;
                                                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent);
                                                    animation: shine 2.5s infinite;
                                                }
                                                @keyframes shine { 0% { left: -100%; } 100% { left: 200%; } }
                                            `}</style>
                                        </button>
                                    </div>

                                    {/* Delivery & Payment */}
                                    <div className="mt-4 pt-3 border-top d-flex flex-column gap-1" style={{ fontSize: 13 }}>
                                        <div className="d-flex align-items-center gap-2">
                                            <span>🚚</span>
                                            <span><strong>ডেলিভারি:</strong> ঢাকা ৳৬০ · ঢাকার বাইরে ৳১২০</span>
                                        </div>
                                        <div className="d-flex align-items-center gap-2">
                                            <span>💵</span>
                                            <span><strong>পেমেন্ট:</strong> ক্যাশ অন ডেলিভারি</span>
                                        </div>
                                        <div className="d-flex align-items-center gap-2">
                                            <span>🛡️</span>
                                            <span><strong>গ্যারান্টি:</strong> ১০০% অরিজিনাল পণ্য</span>
                                        </div>
                                        <div className="d-flex align-items-center gap-2">
                                            <span>📦</span>
                                            <span><strong>ক্যাটাগরি:</strong> {product.category}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Related Products */}
                        <div className="mt-5 pt-5 border-top">
                            <h4 className="mb-4">আরও দেখুন</h4>
                            <div className="row g-3">
                                {related.map(p => (
                                    <div key={p.id} className="col-6 col-md-3">
                                        <Link href={`/product/${p.id}`} className="text-decoration-none text-dark">
                                            <div className="card border-0 h-100" style={{ borderRadius: 14, overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.07)", transition: "transform 0.2s" }}>
                                                <div style={{ background: "#f5f5f5", padding: "20px 12px", display: "flex", justifyContent: "center" }}>
                                                    <Image src={p.imageSrc} alt={p.name} width={260} height={156}
                                                        style={{ width: "100%", height: "auto", objectFit: "contain", maxHeight: 120 }}
                                                        unoptimized />
                                                </div>
                                                <div className="card-body p-2 text-center">
                                                    <p className="mb-0 small fw-bold" style={{ fontSize: 12, lineHeight: 1.3 }}>{p.name}</p>
                                                    <p className="mb-0 text-danger fw-bold mt-1">৳{p.price.toLocaleString()}</p>
                                                    {p.discount > 0 && <span className="badge bg-danger" style={{ fontSize: 9 }}>{p.discount}% OFF</span>}
                                                </div>
                                            </div>
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </MainLayout>
    );
}
