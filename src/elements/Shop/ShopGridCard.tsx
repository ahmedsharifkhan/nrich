"use client";
import { useState } from "react";
import Link from "next/link";
import Image, { StaticImageData } from "next/image";
import { useCart } from "@/context/CartContext";
import { track } from "@/lib/tracking";
import { Product } from "@/constant/products";

interface CardType {
    id?: number;
    image: string | StaticImageData;
    title: string;
    price?: string;
    discount?: string;
    showdetailModal?: ((product: Product) => void) | undefined;
}

export default function ShopGridCard(props: CardType) {
    const [heartIcon, setHeartIcon] = useState(false);
    const { addItem } = useCart();

    const priceNum = parseFloat((props.price || "0").replace(/[^\d.]/g, ""));
    const productId = props.id || 1;
    const imageStr = typeof props.image === "string" ? props.image : (props.image as StaticImageData).src;
    const discountNum = props.discount ? parseInt(props.discount) : 0;

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        addItem({ id: productId, name: props.title, price: priceNum, image: imageStr, quantity: 1 });
        track.addToCart({ id: String(productId), name: props.title, price: priceNum, quantity: 1 });
    };

    const handleQuickView = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        track.productView({ id: String(productId), name: props.title, price: priceNum });
        if (props.showdetailModal) {
            props.showdetailModal({
                id: productId,
                imageSrc: imageStr,
                name: props.title,
                price: priceNum,
                discount: discountNum,
                description: "",
                category: "",
            });
        }
    };

    return (
        <div className="shop-card style-1">
            <div className="dz-media" style={{ background: "#f5f5f5", aspectRatio: "1/1", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                <Link href={`/product/${productId}`} style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", padding: "16px" }}>
                    <Image src={props.image} alt={props.title} width={450} height={450} style={{ width: "100%", height: "100%", objectFit: "contain" }} unoptimized />
                </Link>
                <div className="shop-meta">
                    {props.showdetailModal && (
                        <button className="btn btn-secondary btn-md btn-rounded" onClick={handleQuickView}>
                            <i className="fa-solid fa-eye d-md-none d-block" />
                            <span className="d-md-block d-none">Quick View</span>
                        </button>
                    )}
                    <div className={`btn btn-primary meta-icon dz-wishicon ${heartIcon ? "active" : ""}`}
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setHeartIcon(!heartIcon); }}>
                        <i className="icon feather icon-heart dz-heart" />
                        <i className="icon feather icon-heart-on dz-heart-fill" />
                    </div>
                    <div className="btn btn-primary meta-icon dz-carticon" onClick={handleAddToCart}>
                        <i className="flaticon flaticon-basket" />
                        <i className="flaticon flaticon-shopping-basket-on dz-heart-fill" />
                    </div>
                </div>
            </div>
            <div className="dz-content">
                <h5 className="title">
                    <Link href={`/product/${productId}`}>{props.title}</Link>
                </h5>
                <h5 className="price">{props.price}</h5>
            </div>
            {props.discount && (
                <div className="product-tag">
                    <span className="badge">Get {props.discount}% Off</span>
                </div>
            )}
        </div>
    );
}
