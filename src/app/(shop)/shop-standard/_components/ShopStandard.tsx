"use client";
import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Modal, Collapse } from "react-bootstrap";
import CommanBanner from "@/components/CommanBanner";
import IMAGES from "@/constant/theme";
import ShopGridCard from "@/elements/Shop/ShopGridCard";
import ShopListCard from "@/elements/Shop/ShopListCard";
import BasicModalData from "@/components/BasicModalData";
import ShopSidebar from "@/elements/Shop/ShopSidebar";
import { PRODUCTS, CATEGORIES, Product } from "@/constant/products";

type SortKey = "latest" | "price-low" | "price-high" | "discount";
type ViewMode = "grid4" | "grid3" | "list";

const SORT_LABELS: Record<SortKey, string> = {
    "latest": "Latest",
    "price-low": "Price: Low to High",
    "price-high": "Price: High to Low",
    "discount": "Biggest Discount",
};

export default function ShopStandard() {
    const [activeCategories, setActiveCategories] = useState<string[]>([]);
    const [sortKey, setSortKey] = useState<SortKey>("latest");
    const [viewMode, setViewMode] = useState<ViewMode>("grid4");
    const [filterOpen, setFilterOpen] = useState(false);
    const [sortOpen, setSortOpen] = useState(false);
    const [detailModal, setDetailModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | undefined>(undefined);

    const toggleCategory = (cat: string) => {
        setActiveCategories(prev =>
            prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
        );
    };

    const removeCategory = (cat: string) => {
        setActiveCategories(prev => prev.filter(c => c !== cat));
    };

    const filtered = useMemo(() => {
        let list = activeCategories.length > 0
            ? PRODUCTS.filter(p => activeCategories.includes(p.category))
            : PRODUCTS;

        switch (sortKey) {
            case "price-low":  return [...list].sort((a, b) => a.price - b.price);
            case "price-high": return [...list].sort((a, b) => b.price - a.price);
            case "discount":   return [...list].sort((a, b) => b.discount - a.discount);
            default:           return list;
        }
    }, [activeCategories, sortKey]);

    const openQuickView = (product: Product) => {
        setSelectedProduct(product);
        setDetailModal(true);
    };

    return (
        <div className="page-content bg-light">
            <CommanBanner parentText="Home" currentText="Shop" mainText="Shop" image={IMAGES.BackBg1.src} />

            <section className="content-inner-3 pt-3 z-index-unset">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-xl-12">
                            {/* ── Filter Bar ── */}
                            <div className="filter-wrapper">
                                <div className="filter-left-area">
                                    {activeCategories.length > 0 && (
                                        <ul className="filter-tag">
                                            {activeCategories.map(cat => (
                                                <li key={cat}>
                                                    <button className="tag-btn" onClick={() => removeCategory(cat)}
                                                        style={{ background: "none", border: "1px solid #ccc", borderRadius: 20, padding: "4px 12px", cursor: "pointer", fontSize: 13 }}>
                                                        {cat.toUpperCase()}
                                                        <i className="icon feather icon-x tag-close ms-1" />
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    <span>Showing 1–{filtered.length} of {filtered.length} Results</span>
                                </div>

                                <div className="filter-right-area">
                                    {/* Filter toggle */}
                                    <div className="form-group border-0">
                                        <button
                                            className="filter-top-btn"
                                            onClick={() => setFilterOpen(o => !o)}
                                            style={{ background: "none", border: "none", display: "flex", alignItems: "center", cursor: "pointer", gap: 6, fontSize: 14 }}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 25 25" width="18" height="18"><g><path d="M2.54,5H15v.5A1.5,1.5,0,0,0,16.5,7h2A1.5,1.5,0,0,0,20,5.5V5h2.33a.5.5,0,0,0,0-1H20V3.5A1.5,1.5,0,0,0,18.5,2h-2A1.5,1.5,0,0,0,15,3.5V4H2.54a.5.5,0,0,0,0,1ZM16,3.5a.5.5,0,0,1,.5-.5h2a.5.5,0,0,1,.5.5v2a.5.5,0,0,1-.5.5h-2a.5.5,0,0,1-.5-.5Z"/><path d="M22.4,20H18v-.5A1.5,1.5,0,0,0,16.5,18h-2A1.5,1.5,0,0,0,13,19.5V20H2.55a.5.5,0,0,0,0,1H13v.5A1.5,1.5,0,0,0,14.5,23h2A1.5,1.5,0,0,0,18,21.5V21h4.4a.5.5,0,0,0,0-1ZM17,21.5a.5.5,0,0,1-.5.5h-2a.5.5,0,0,1-.5-.5v-2a.5.5,0,0,1,.5-.5h2a.5.5,0,0,1,.5.5Z"/><path d="M8.5,15h2A1.5,1.5,0,0,0,12,13.5V13H22.45a.5.5,0,1,0,0-1H12v-.5A1.5,1.5,0,0,0,10.5,10h-2A1.5,1.5,0,0,0,7,11.5V12H2.6a.5.5,0,1,0,0,1H7v.5A1.5,1.5,0,0,0,8.5,15ZM8,11.5a.5.5,0,0,1,.5-.5h2a.5.5,0,0,1,.5.5v2a.5.5,0,0,1-.5.5h-2a.5.5,0,0,1-.5-.5Z"/></g></svg>
                                            Filter
                                        </button>
                                    </div>

                                    {/* Sort dropdown */}
                                    <div className="form-group" style={{ position: "relative" }}>
                                        <button
                                            onClick={() => setSortOpen(o => !o)}
                                            className="select-dropdown dropdown-inner"
                                            style={{ background: "none", border: "1px solid #ddd", borderRadius: 4, padding: "6px 14px", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}
                                        >
                                            {SORT_LABELS[sortKey]} <i className="fa-solid fa-angle-down" />
                                        </button>
                                        {sortOpen && (
                                            <ul className="dropdown-menu show" style={{ display: "block", position: "absolute", top: "100%", left: 0, zIndex: 999, minWidth: 180 }}>
                                                {(Object.entries(SORT_LABELS) as [SortKey, string][]).map(([key, label]) => (
                                                    <li key={key}>
                                                        <button className={`dropdown-item ${sortKey === key ? "active" : ""}`}
                                                            onClick={() => { setSortKey(key); setSortOpen(false); }}
                                                            style={{ background: "none", border: "none", width: "100%", textAlign: "left" }}>
                                                            {label}
                                                        </button>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                    {/* View mode toggles */}
                                    <div className="shop-tab">
                                        <ul className="nav" style={{ gap: 4, listStyle: "none", padding: 0, margin: 0 }}>
                                            <li>
                                                <button
                                                    className={`nav-link ${viewMode === "list" ? "active" : ""}`}
                                                    onClick={() => setViewMode("list")}
                                                    title="List View"
                                                    style={{ background: "none", border: "none", padding: "4px 8px" }}
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
                                                </button>
                                            </li>
                                            <li>
                                                <button
                                                    className={`nav-link ${viewMode === "grid3" ? "active" : ""}`}
                                                    onClick={() => setViewMode("grid3")}
                                                    title="3-Column Grid"
                                                    style={{ background: "none", border: "none", padding: "4px 8px" }}
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="5" height="5" rx="1"/><rect x="10" y="3" width="5" height="5" rx="1"/><rect x="17" y="3" width="5" height="5" rx="1"/><rect x="3" y="10" width="5" height="5" rx="1"/><rect x="10" y="10" width="5" height="5" rx="1"/><rect x="17" y="10" width="5" height="5" rx="1"/><rect x="3" y="17" width="5" height="5" rx="1"/><rect x="10" y="17" width="5" height="5" rx="1"/><rect x="17" y="17" width="5" height="5" rx="1"/></svg>
                                                </button>
                                            </li>
                                            <li>
                                                <button
                                                    className={`nav-link ${viewMode === "grid4" ? "active" : ""}`}
                                                    onClick={() => setViewMode("grid4")}
                                                    title="4-Column Grid"
                                                    style={{ background: "none", border: "none", padding: "4px 8px" }}
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="4" height="4" rx="0.5"/><rect x="8" y="2" width="4" height="4" rx="0.5"/><rect x="14" y="2" width="4" height="4" rx="0.5"/><rect x="20" y="2" width="4" height="4" rx="0.5"/><rect x="2" y="8" width="4" height="4" rx="0.5"/><rect x="8" y="8" width="4" height="4" rx="0.5"/><rect x="14" y="8" width="4" height="4" rx="0.5"/><rect x="20" y="8" width="4" height="4" rx="0.5"/><rect x="2" y="14" width="4" height="4" rx="0.5"/><rect x="8" y="14" width="4" height="4" rx="0.5"/><rect x="14" y="14" width="4" height="4" rx="0.5"/><rect x="20" y="14" width="4" height="4" rx="0.5"/><rect x="2" y="20" width="4" height="4" rx="0.5"/><rect x="8" y="20" width="4" height="4" rx="0.5"/><rect x="14" y="20" width="4" height="4" rx="0.5"/><rect x="20" y="20" width="4" height="4" rx="0.5"/></svg>
                                                </button>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            {/* ── Collapsible Filter Panel ── */}
                            <Collapse in={filterOpen}>
                                <div className="shop-top-filter">
                                    <div className="shop-filter mt-xl-2 mt-0 d-block">
                                        <aside>
                                            <div className="mb-3">
                                                <h6 className="fw-bold mb-2">Category</h6>
                                                <div className="d-flex flex-wrap gap-2">
                                                    {CATEGORIES.map(cat => (
                                                        <button
                                                            key={cat}
                                                            onClick={() => toggleCategory(cat)}
                                                            className={`btn btn-sm ${activeCategories.includes(cat) ? "btn-dark" : "btn-outline-secondary"}`}
                                                            style={{ borderRadius: 20, fontSize: 13 }}
                                                        >
                                                            {cat}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            <ShopSidebar />
                                            {activeCategories.length > 0 && (
                                                <button className="btn btn-sm btn-secondary btn-sharp mt-2"
                                                    onClick={() => setActiveCategories([])}>
                                                    RESET FILTERS
                                                </button>
                                            )}
                                        </aside>
                                    </div>
                                </div>
                            </Collapse>

                            {/* ── Product Grid ── */}
                            {filtered.length === 0 ? (
                                <div className="text-center py-5">
                                    <p className="text-muted mb-3">এই category তে কোনো পণ্য নেই।</p>
                                    <button className="btn btn-secondary btn-sm" onClick={() => setActiveCategories([])}>
                                        সব পণ্য দেখুন
                                    </button>
                                </div>
                            ) : viewMode === "list" ? (
                                <div className="row">
                                    {filtered.map(product => (
                                        <div className="col-md-12 col-sm-12 col-xxxl-6" key={product.id}>
                                            <ShopListCard
                                                id={product.id}
                                                image={product.imageSrc}
                                                title={product.name}
                                                price={`৳${product.price}`}
                                                inputtype={`fav-${product.id}`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className={`row gx-xl-4 g-3`}>
                                    {filtered.map(product => (
                                        <div
                                            key={product.id}
                                            className={viewMode === "grid4"
                                                ? "col-6 col-xl-3 col-lg-4 col-md-4 col-sm-6 m-b30"
                                                : "col-6 col-xl-4 col-lg-6 col-md-6 col-sm-6 m-b30"}
                                        >
                                            <ShopGridCard
                                                id={product.id}
                                                image={product.imageSrc}
                                                title={product.name}
                                                price={`৳${product.price}`}
                                                discount={product.discount > 0 ? String(product.discount) : undefined}
                                                showdetailModal={openQuickView}
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Pagination info */}
                            <div className="row page mt-0">
                                <div className="col-12">
                                    <p className="page-text">Showing 1–{filtered.length} of {filtered.length} Results</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Quick View Modal ── */}
            <Modal className="quick-view-modal" centered show={detailModal} onHide={() => setDetailModal(false)}>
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
        </div>
    );
}
