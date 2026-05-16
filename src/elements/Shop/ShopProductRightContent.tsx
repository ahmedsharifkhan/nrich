"use client";
import { useState } from "react";
import Link from "next/link";
import StarRating from "./StarRating";
import ShopCardColour from "./ShopCardColour";
import { useCart } from "@/context/CartContext";
import { track } from "@/lib/tracking";
import SocialShareButtons from "@/components/SocialShareButtons";

interface Props {
    product?: {
        id?: number;
        name?: string;
        price?: number;
        originalPrice?: number;
        image?: string;
        discount?: number;
    };
}

export default function ShopProductRightContent({ product }: Props) {
    const { addItem } = useCart();
    const [quantity, setQuantity] = useState(1);
    const [size, setSize] = useState("M");
    const [added, setAdded] = useState(false);

    const productId = product?.id || 1;
    const name = product?.name || "Cozy Knit Cardigan Sweater";
    const price = product?.price || 125.75;
    const discount = product?.discount || 20;
    const image = product?.image || "";

    const handleAddToCart = () => {
        addItem({ id: productId, name, price, image, quantity, size });
        track.addToCart({ id: String(productId), name, price, quantity });
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
    };

    return (
        <div className="dz-product-detail style-2 p-t20 ps-0">
            <div className="dz-content">
                <div className="dz-content-footer">
                    <div className="dz-content-start">
                        {discount > 0 && <span className="badge bg-secondary mb-2">SALE {discount}% OFF</span>}
                        <h4 className="title mb-1">{name}</h4>
                        <div className="review-num">
                            <ul className="dz-rating me-2"><StarRating /></ul>
                            <span className="text-secondary me-2">4.7 Rating</span>
                            <Link href={"#"}>(5 customer reviews)</Link>
                        </div>
                        <div className="d-flex align-items-center gap-3 mt-2">
                            <h4 className="mb-0" style={{ color: "#e63946" }}>৳{price.toFixed(2)}</h4>
                            {discount > 0 && <span className="text-muted text-decoration-line-through">৳{(price * (1 + discount / 100)).toFixed(2)}</span>}
                        </div>
                    </div>
                </div>

                {/* Quantity */}
                <div className="product-num mt-3">
                    <div className="btn-quantity light">
                        <label className="form-label">Quantity</label>
                        <div className="d-flex align-items-center gap-2">
                            <button className="btn btn-outline-secondary btn-sm" onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                            <span className="px-3">{quantity}</span>
                            <button className="btn btn-outline-secondary btn-sm" onClick={() => setQuantity(q => q + 1)}>+</button>
                        </div>
                    </div>
                    <div className="mt-3">
                        <label className="form-label">Size</label>
                        <div className="btn-group product-size m-0">
                            {["S", "M", "L", "XL"].map(s => (
                                <span key={s}>
                                    <input type="radio" className="btn-check" name="sizeRadio" id={`size-${s}`} checked={size === s} onChange={() => setSize(s)} />
                                    <label className="btn" htmlFor={`size-${s}`}>{s}</label>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Add to Cart */}
                <div className="d-flex gap-3 mt-3">
                    <button
                        className={`btn ${added ? "btn-success" : "btn-secondary"} flex-grow-1`}
                        onClick={handleAddToCart}
                        style={{ transition: "all 0.3s" }}
                    >
                        {added ? "✓ কার্টে যোগ হয়েছে!" : "ADD TO CART"}
                    </button>
                    <Link href="/shop-cart" className="btn btn-outline-secondary">
                        <i className="flaticon flaticon-basket" />
                    </Link>
                </div>

                {/* Social Share */}
                <SocialShareButtons productId={String(productId)} productName={name} />

                {/* Product Info */}
                <div className="dz-info mt-3">
                    <ul>
                        <li><strong>Category:</strong></li>
                        <li><Link href="/shop-standard">Dresses,</Link></li>
                        <li><Link href="/shop-standard">Fashion,</Link></li>
                        <li><Link href="/shop-standard">Clothing</Link></li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
