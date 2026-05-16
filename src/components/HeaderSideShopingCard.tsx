"use client";
import { Tab, Nav } from "react-bootstrap";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { track } from "@/lib/tracking";

interface propType {
    tabactive: string;
}

export default function HeaderSideShoppingCard({ tabactive }: propType) {
    const { items, total, removeItem, updateQty, count } = useCart();

    return (
        <div className="dz-tabs">
            <Tab.Container defaultActiveKey={tabactive}>
                <Nav as="ul" className="nav nav-tabs center">
                    <Nav.Item as="li">
                        <Nav.Link as="button" className="nav-link" eventKey="ShoppingCart">
                            Shopping Cart
                            {count > 0 && <span className="badge badge-light">{count}</span>}
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item as="li">
                        <Nav.Link as="button" eventKey="Wishlist">Wishlist</Nav.Link>
                    </Nav.Item>
                </Nav>
                <Tab.Content className="pt-4" id="dz-shopcart-sidebar">
                    <Tab.Pane eventKey="ShoppingCart">
                        <div className="shop-sidebar-cart">
                            {items.length === 0 ? (
                                <div className="text-center py-4">
                                    <p className="text-muted mb-3">আপনার কার্ট খালি</p>
                                    <Link href="/shop-standard" className="btn btn-secondary btn-sm">
                                        কেনাকাটা করুন
                                    </Link>
                                </div>
                            ) : (
                                <>
                                    <ul className="sidebar-cart-list">
                                        {items.map((item) => (
                                            <li key={`${item.id}-${item.size}`}>
                                                <div className="cart-widget">
                                                    <div className="dz-media me-3">
                                                        <Link href={`/product/${item.id}`}>
                                                            <Image
                                                                src={item.image}
                                                                alt={item.name}
                                                                width={60}
                                                                height={60}
                                                                style={{ objectFit: "cover", borderRadius: 6 }}
                                                            />
                                                        </Link>
                                                    </div>
                                                    <div className="cart-content">
                                                        <h6 className="title">
                                                            <Link href={`/product/${item.id}`}>{item.name}</Link>
                                                        </h6>
                                                        {item.size && <small className="text-muted">সাইজ: {item.size}</small>}
                                                        <div className="d-flex align-items-center mt-1">
                                                            <div className="btn-quantity light quantity-sm me-3">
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
                                                            <h6 className="dz-price mb-0">৳{(item.price * item.quantity).toFixed(0)}</h6>
                                                        </div>
                                                    </div>
                                                    <button
                                                        className="dz-close btn p-0 border-0"
                                                        onClick={() => removeItem(item.id)}
                                                        title="Remove"
                                                    >
                                                        <i className="ti-close" />
                                                    </button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="cart-total">
                                        <h5 className="mb-0">সাবটোটাল:</h5>
                                        <h5 className="mb-0">৳{total.toFixed(0)}</h5>
                                    </div>
                                    <div className="mt-auto">
                                        <div className="shipping-time">
                                            <div className="dz-icon">
                                                <i className="flaticon flaticon-ship" />
                                            </div>
                                            <div className="shipping-content">
                                                <h6 className="title pe-4">ক্যাশ অন ডেলিভারি — ঢাকা ৳60 / বাইরে ৳120</h6>
                                            </div>
                                        </div>
                                        <Link
                                            href="/shop-checkout"
                                            className="btn btn-outline-secondary btn-block m-b20"
                                            onClick={() => track.ctaClick("checkout", "sidebar_cart")}
                                        >
                                            Checkout
                                        </Link>
                                        <Link href="/shop-cart" className="btn btn-secondary btn-block">View Cart</Link>
                                    </div>
                                </>
                            )}
                        </div>
                    </Tab.Pane>
                    <Tab.Pane eventKey="Wishlist">
                        <div className="shop-sidebar-cart">
                            <div className="text-center py-4">
                                <p className="text-muted mb-3">Wishlist এ কোনো পণ্য নেই।</p>
                                <Link href="/shop-standard" className="btn btn-secondary btn-sm">
                                    Shop করুন
                                </Link>
                            </div>
                        </div>
                    </Tab.Pane>
                </Tab.Content>
            </Tab.Container>
        </div>
    );
}
