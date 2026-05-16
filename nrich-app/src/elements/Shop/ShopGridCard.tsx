"use client";
import { useState } from "react";
import Link from "next/link";
import Image, { StaticImageData } from "next/image";
import { useCart } from "@/context/CartContext";
import { track } from "@/lib/tracking";

interface CardType {
    id?: number;
    image: string | StaticImageData;
    title: string;
    price?: string;
    discount?: string;
    showdetailModal?: (() => void | undefined) | undefined;
}

export default function ShopGridCard(props: CardType) {
    const [heartIcon, setHeartIcon] = useState(false);
    const { addItem } = useCart();

    const priceNum = parseFloat((props.price || "0").replace(/[^\d.]/g, ""));
    const productId = props.id || Math.floor(Math.random() * 10000);
    const imageStr = typeof props.image === "string" ? props.image : (props.image as StaticImageData).src;

    const handleAddToCart = () => {
        addItem({ id: productId, name: props.title, price: priceNum, image: imageStr, quantity: 1 });
        track.addToCart({ id: String(productId), name: props.title, price: priceNum, quantity: 1 });
    };

    const handleQuickView = () => {
        track.productView({ id: String(productId), name: props.title, price: priceNum });
        props.showdetailModal?.();
    };

    return (
        <div className="shop-card style-1">
            <div className="dz-media">
                <Image src={props.image} alt={props.title} />
                <div className="shop-meta">
                    <button className="btn btn-secondary btn-md btn-rounded" onClick={handleQuickView}>
                        <i className="fa-solid fa-eye d-md-none d-block" />
                        <span className="d-md-block d-none">Quick View</span>
                    </button>
                    <div className={`btn btn-primary meta-icon dz-wishicon ${heartIcon ? "active" : ""}`} onClick={() => setHeartIcon(!heartIcon)}>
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
                <h5 className="title"><Link href="/shop-list">{props.title}</Link></h5>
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
