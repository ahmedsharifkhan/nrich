"use client";
import Link from "next/link";
import { useState } from "react";
import { Modal } from "react-bootstrap";
import Image from "next/image";
import { headfilterData } from "../../constant/Alldata";
import BasicModalData from "../../components/BasicModalData";
import { PRODUCTS, Product } from "@/constant/products";
import { useCart } from "@/context/CartContext";
import { track } from "@/lib/tracking";

const ALL_CATEGORIES = ["ALL", "Tops", "Bottoms", "Outerwear", "Sportswear", "Accessories", "Suits"];

const ProductSection = () => {
    const [activeMenu, setActiveMenu] = useState(0);
    const [activeCategory, setActiveCategory] = useState("ALL");
    const [detailModal, setDetailModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | undefined>(undefined);
    const [heartMap, setHeartMap] = useState<Record<number, boolean>>({});
    const { addItem } = useCart();

    const filtered = activeCategory === "ALL"
        ? PRODUCTS
        : PRODUCTS.filter(p => p.category === activeCategory);

    const openQuickView = (product: Product) => {
        setSelectedProduct(product);
        setDetailModal(true);
        track.productView({ id: String(product.id), name: product.name, price: product.price });
    };

    const handleAddToCart = (e: React.MouseEvent, product: Product) => {
        e.preventDefault();
        e.stopPropagation();
        addItem({ id: product.id, name: product.name, price: product.price, image: product.imageSrc, quantity: 1 });
        track.addToCart({ id: String(product.id), name: product.name, price: product.price, quantity: 1 });
    };

    return (
        <>
            <div className="row justify-content-md-between align-items-start">
                <div className="col-lg-6 col-md-12">
                    <div className="section-head style-1 m-b30">
                        <div className="left-content">
                            <h2 className="title">Most popular products</h2>
                        </div>
                    </div>
                </div>
                <div className="col-lg-6 col-md-12">
                    <div className="site-filters clearfix style-1 align-items-center ms-lg-auto">
                        <ul className="filters">
                            {ALL_CATEGORIES.map((cat, ind) => (
                                <li
                                    className={`btn ${activeCategory === cat ? "active" : ""}`}
                                    key={ind}
                                    onClick={() => { setActiveCategory(cat); setActiveMenu(ind); }}
                                >
                                    <input type="radio" readOnly checked={activeCategory === cat} />
                                    <Link href={"#"}>{cat}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
            <div className="clearfix">
                <ul id="masonry" className="row g-xl-4 g-3">
                    {filtered.map((product) => (
                        <div className="card-container col-6 col-xl-3 col-lg-3 col-md-4 col-sm-6 wow fadeInUp" data-wow-delay="0.6s" key={product.id}>
                            <div className="shop-card">
                                <div className="dz-media">
                                    <Link href={`/product/${product.id}`}>
                                        <Image src={product.imageSrc} alt={product.name} width={300} height={380} style={{ width: "100%", height: "auto", objectFit: "cover" }} />
                                    </Link>
                                    <div className="shop-meta">
                                        <button
                                            className="btn btn-secondary btn-md btn-rounded"
                                            onClick={() => openQuickView(product)}
                                        >
                                            <i className="fa-solid fa-eye d-md-none d-block" />
                                            <span className="d-md-block d-none">Quick View</span>
                                        </button>
                                        <div
                                            className={`btn btn-primary meta-icon dz-wishicon ${heartMap[product.id] ? "active" : ""}`}
                                            onClick={() => setHeartMap(prev => ({ ...prev, [product.id]: !prev[product.id] }))}
                                        >
                                            <i className="icon feather icon-heart dz-heart" />
                                            <i className="icon feather icon-heart-on dz-heart-fill" />
                                        </div>
                                        <div className="btn btn-primary meta-icon dz-carticon" onClick={(e) => handleAddToCart(e, product)}>
                                            <i className="flaticon flaticon-basket" />
                                            <i className="flaticon flaticon-shopping-basket-on dz-heart-fill" />
                                        </div>
                                    </div>
                                </div>
                                <div className="dz-content">
                                    <h5 className="title"><Link href={`/product/${product.id}`}>{product.name}</Link></h5>
                                    <h5 className="price">৳{product.price}</h5>
                                </div>
                                {product.discount > 0 && (
                                    <div className="product-tag">
                                        <span className="badge">Get {product.discount}% Off</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </ul>
            </div>

            <Modal className="quick-view-modal" show={detailModal} onHide={() => setDetailModal(false)} centered>
                <button type="button" className="btn-close" onClick={() => setDetailModal(false)}>
                    <i className="icon feather icon-x" />
                </button>
                <div className="modal-body">
                    <div className="row g-xl-4 g-3">
                        <div className="col-xl-6 col-md-6">
                            <div className="dz-product-detail mb-0">
                                {selectedProduct && (
                                    <div style={{ borderRadius: 12, overflow: "hidden" }}>
                                        <Image
                                            src={selectedProduct.imageSrc}
                                            alt={selectedProduct.name}
                                            width={500}
                                            height={600}
                                            style={{ width: "100%", height: "auto", objectFit: "cover" }}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="col-xl-6 col-md-6">
                            <BasicModalData product={selectedProduct} />
                        </div>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default ProductSection;
