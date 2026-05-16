"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { track } from "@/lib/tracking";
import { Product } from "@/constant/products";

interface Props {
    product?: Product;
}

export default function BasicModalData({ product }: Props) {
    const { addItem } = useCart();
    const router = useRouter();
    const [quantity, setQuantity] = useState(1);
    const [added, setAdded] = useState(false);

    const id = product?.id || 1;
    const name = product?.name || "Cozy Knit Cardigan Sweater";
    const price = product?.price || 125;
    const discount = product?.discount || 20;
    const imageSrc = product?.imageSrc || "/assets/images/shop/product/1.png";
    const originalPrice = Math.round(price / (1 - discount / 100));

    const handleAddToCart = () => {
        addItem({ id, name, price, image: imageSrc, quantity });
        track.addToCart({ id: String(id), name, price, quantity });
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
    };

    const handleOrderNow = () => {
        addItem({ id, name, price, image: imageSrc, quantity });
        track.addToCart({ id: String(id), name, price, quantity });
        track.ctaClick("order_now", "quick_view_modal");
        router.push("/shop-checkout");
    };

    return (
        <div className="dz-product-detail style-2 ps-xl-3 ps-0 pt-2 mb-0">
            <div className="dz-content">
                <div className="dz-content-footer">
                    <div className="dz-content-start">
                        {discount > 0 && (
                            <span className="badge bg-secondary mb-2">SALE {discount}% OFF</span>
                        )}
                        <h4 className="title mb-1">
                            <Link href={`/product/${id}`}>{name}</Link>
                        </h4>
                        <div className="review-num">
                            <ul className="dz-rating me-2">
                                {[1,2,3,4,5].map(i => (
                                    <li key={i} className={i <= 3 ? "star-fill" : ""}>
                                        <i className="flaticon-star-1" />
                                    </li>
                                ))}
                            </ul>
                            <span className="text-secondary me-2">4.7 Rating</span>
                            <Link href="#">(5 customer reviews)</Link>
                        </div>
                    </div>
                </div>

                <div className="meta-content m-b20 d-flex align-items-end gap-3 mt-2">
                    <div>
                        <span className="form-label d-block">Price</span>
                        <span className="price" style={{ color: "#e63946", fontSize: 20, fontWeight: 700 }}>
                            ৳{price}
                        </span>
                        {discount > 0 && (
                            <del className="ms-2 text-muted" style={{ fontSize: 14 }}>৳{originalPrice}</del>
                        )}
                    </div>
                    <div className="btn-quantity light">
                        <label className="form-label">Qty</label>
                        <div className="d-flex align-items-center gap-2">
                            <button className="btn btn-outline-secondary btn-sm px-2"
                                onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                            <span className="px-2 fw-bold">{quantity}</span>
                            <button className="btn btn-outline-secondary btn-sm px-2"
                                onClick={() => setQuantity(q => q + 1)}>+</button>
                        </div>
                    </div>
                </div>

                {/* Buttons */}
                <div className="cart-btn d-flex flex-column gap-2">
                    {/* Add to Cart */}
                    <div className="d-flex gap-2">
                        <button
                            className={`btn ${added ? "btn-success" : "btn-secondary"} flex-grow-1`}
                            onClick={handleAddToCart}
                            style={{ transition: "all 0.3s" }}
                        >
                            {added ? "✓ কার্টে যোগ হয়েছে!" : "ADD TO CART"}
                        </button>
                    </div>

                    {/* Order Now — animated */}
                    <button
                        className="btn btn-dark w-100 order-now-btn"
                        onClick={handleOrderNow}
                        style={{
                            position: "relative",
                            overflow: "hidden",
                            fontWeight: 700,
                            fontSize: 15,
                            letterSpacing: 1,
                            animation: "orderNowPulse 2s infinite",
                            background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
                            border: "none",
                            borderRadius: 8,
                        }}
                    >
                        <span style={{ position: "relative", zIndex: 1 }}>
                            🛒 এখনই অর্ডার করুন
                        </span>
                        <style>{`
                            @keyframes orderNowPulse {
                                0%   { box-shadow: 0 0 0 0 rgba(230,57,70,0.7); }
                                40%  { box-shadow: 0 0 0 12px rgba(230,57,70,0); }
                                100% { box-shadow: 0 0 0 0 rgba(230,57,70,0); }
                            }
                            .order-now-btn::before {
                                content: "";
                                position: absolute;
                                top: 0; left: -100%;
                                width: 60%;
                                height: 100%;
                                background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
                                animation: shimmer 2.5s infinite;
                            }
                            @keyframes shimmer {
                                0%   { left: -100%; }
                                100% { left: 200%; }
                            }
                        `}</style>
                    </button>
                </div>

                <div className="dz-info mt-3 mb-0">
                    <ul>
                        <li><strong>Category:</strong></li>
                        <li><Link href="/shop-standard">{product?.category || "Fashion"}</Link></li>
                    </ul>
                </div>
                <div className="mt-2">
                    <Link href={`/product/${id}`} className="btn btn-link p-0 text-secondary" style={{ fontSize: 13 }}>
                        View Full Details →
                    </Link>
                </div>
            </div>
        </div>
    );
}
