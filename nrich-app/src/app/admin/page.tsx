"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface Order {
    id: string;
    date: string;
    customer: { fullName: string; phone: string; address1: string; address2: string; address3: string; zone: string };
    items: { name: string; quantity: number; price: number }[];
    subtotal: number;
    deliveryCharge: number;
    grandTotal: number;
    status: string;
    paymentMethod: string;
}

const STATUS_OPTIONS = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"];

export default function AdminDashboard() {
    const { user, isAdmin, logout } = useAuth();
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [filter, setFilter] = useState("All");
    const [search, setSearch] = useState("");
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    useEffect(() => {
        if (!user || !isAdmin) { router.push("/login"); return; }
        loadOrders();
    }, [user, isAdmin]);

    const loadOrders = () => {
        try {
            const raw = typeof window !== "undefined" ? window.localStorage.getItem("nrich_orders") : null;
            setOrders(JSON.parse(raw || "[]"));
        } catch {}
    };

    const updateStatus = (orderId: string, status: string) => {
        const updated = orders.map(o => o.id === orderId ? { ...o, status } : o);
        setOrders(updated);
        if (typeof window !== "undefined") window.localStorage.setItem("nrich_orders", JSON.stringify(updated));
        if (selectedOrder?.id === orderId) setSelectedOrder(prev => prev ? { ...prev, status } : null);
    };

    const filtered = orders.filter(o => {
        const matchFilter = filter === "All" || o.status === filter;
        const matchSearch = !search || o.id.toLowerCase().includes(search.toLowerCase()) || o.customer.phone.includes(search) || o.customer.fullName.toLowerCase().includes(search.toLowerCase());
        return matchFilter && matchSearch;
    });

    const stats = {
        total: orders.length,
        pending: orders.filter(o => o.status === "Pending").length,
        delivered: orders.filter(o => o.status === "Delivered").length,
        revenue: orders.filter(o => o.status === "Delivered").reduce((s, o) => s + o.grandTotal, 0),
    };

    if (!isAdmin) return null;

    return (
        <div style={{ minHeight: "100vh", background: "#f8f9fa" }}>
            {/* Admin Header */}
            <header style={{ background: "#1a1a2e", color: "white", padding: "12px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div className="d-flex align-items-center gap-3">
                    <h5 className="mb-0" style={{ color: "white" }}>NRICH Admin</h5>
                    <span style={{ color: "#aaa", fontSize: 13 }}>Dashboard</span>
                </div>
                <div className="d-flex align-items-center gap-3">
                    <span style={{ color: "#ccc", fontSize: 13 }}>👤 {user?.name}</span>
                    <Link href="/" style={{ color: "#ccc", fontSize: 13 }}>Site</Link>
                    <button onClick={() => { logout(); router.push("/login"); }} className="btn btn-sm btn-outline-light">Logout</button>
                </div>
            </header>

            <div className="container-fluid py-4">
                {/* Stats */}
                <div className="row g-3 mb-4">
                    {[
                        { label: "মোট অর্ডার", value: stats.total, color: "#4361ee" },
                        { label: "পেন্ডিং", value: stats.pending, color: "#f77f00" },
                        { label: "ডেলিভার্ড", value: stats.delivered, color: "#06d6a0" },
                        { label: "মোট রেভিনিউ", value: `৳${stats.revenue.toFixed(0)}`, color: "#e63946" },
                    ].map((s, i) => (
                        <div key={i} className="col-6 col-md-3">
                            <div className="card p-3 text-center h-100" style={{ borderLeft: `4px solid ${s.color}` }}>
                                <h2 className="mb-0" style={{ color: s.color }}>{s.value}</h2>
                                <small className="text-muted">{s.label}</small>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="row g-4">
                    {/* Orders List */}
                    <div className={selectedOrder ? "col-md-7" : "col-12"}>
                        <div className="card p-3">
                            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                                <h5 className="mb-0">অর্ডার ম্যানেজমেন্ট</h5>
                                <div className="d-flex gap-2 flex-wrap">
                                    <input type="text" placeholder="নাম / ফোন / ID দিয়ে খুঁজুন" className="form-control form-control-sm" style={{ width: 200 }} value={search} onChange={e => setSearch(e.target.value)} />
                                    <select className="form-select form-select-sm" style={{ width: 130 }} value={filter} onChange={e => setFilter(e.target.value)}>
                                        <option value="All">সব স্ট্যাটাস</option>
                                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="table-responsive">
                                <table className="table table-hover table-sm">
                                    <thead className="table-dark">
                                        <tr>
                                            <th>অর্ডার আইডি</th>
                                            <th>গ্রাহক</th>
                                            <th>ফোন</th>
                                            <th>মোট</th>
                                            <th>স্ট্যাটাস</th>
                                            <th>তারিখ</th>
                                            <th></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filtered.length === 0 && (
                                            <tr><td colSpan={7} className="text-center text-muted py-4">কোনো অর্ডার নেই</td></tr>
                                        )}
                                        {filtered.map((order) => (
                                            <tr key={order.id} style={{ cursor: "pointer" }} onClick={() => setSelectedOrder(order)}>
                                                <td><small style={{ fontFamily: "monospace" }}>{order.id.slice(-12)}</small></td>
                                                <td>{order.customer.fullName}</td>
                                                <td>{order.customer.phone}</td>
                                                <td>৳{order.grandTotal.toFixed(0)}</td>
                                                <td>
                                                    <select
                                                        className="form-select form-select-sm"
                                                        value={order.status}
                                                        onClick={e => e.stopPropagation()}
                                                        onChange={e => updateStatus(order.id, e.target.value)}
                                                        style={{ width: 110, fontSize: 11 }}
                                                    >
                                                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                                    </select>
                                                </td>
                                                <td><small>{new Date(order.date).toLocaleDateString("bn-BD")}</small></td>
                                                <td>
                                                    <button className="btn btn-sm btn-outline-primary py-0" onClick={e => { e.stopPropagation(); setSelectedOrder(order); }}>
                                                        বিস্তারিত
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Order Detail Panel */}
                    {selectedOrder && (
                        <div className="col-md-5">
                            <div className="card p-4 sticky-top" style={{ top: 80 }}>
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                    <h6 className="mb-0">অর্ডার বিস্তারিত</h6>
                                    <button className="btn btn-sm btn-link p-0" onClick={() => setSelectedOrder(null)}>✕</button>
                                </div>
                                <small className="text-muted d-block mb-2" style={{ fontFamily: "monospace" }}>{selectedOrder.id}</small>

                                <div className="mb-3 p-2" style={{ background: "#f8f9fa", borderRadius: 8 }}>
                                    <strong>গ্রাহক তথ্য</strong>
                                    <div className="mt-1"><small><b>নাম:</b> {selectedOrder.customer.fullName}</small></div>
                                    <div><small><b>ফোন:</b> {selectedOrder.customer.phone}</small></div>
                                    <div><small><b>ঠিকানা:</b> {selectedOrder.customer.address1}, {selectedOrder.customer.address2}, {selectedOrder.customer.address3}</small></div>
                                    <div><small><b>জোন:</b> {selectedOrder.customer.zone === "dhaka" ? "ঢাকার ভেতরে" : "ঢাকার বাইরে"}</small></div>
                                </div>

                                <div className="mb-3">
                                    <strong>পণ্য তালিকা</strong>
                                    {selectedOrder.items.map((item, i) => (
                                        <div key={i} className="d-flex justify-content-between py-1 border-bottom">
                                            <span style={{ fontSize: 13 }}>{item.name} × {item.quantity}</span>
                                            <span style={{ fontSize: 13 }}>৳{(item.price * item.quantity).toFixed(0)}</span>
                                        </div>
                                    ))}
                                    <div className="d-flex justify-content-between py-1"><span>সাবটোটাল</span><span>৳{selectedOrder.subtotal.toFixed(0)}</span></div>
                                    <div className="d-flex justify-content-between py-1"><span>ডেলিভারি</span><span>৳{selectedOrder.deliveryCharge}</span></div>
                                    <div className="d-flex justify-content-between py-1 fw-bold"><span>মোট</span><span>৳{selectedOrder.grandTotal.toFixed(0)}</span></div>
                                </div>

                                <div className="mb-3">
                                    <label className="fw-bold">স্ট্যাটাস আপডেট</label>
                                    <select className="form-select mt-1" value={selectedOrder.status} onChange={e => updateStatus(selectedOrder.id, e.target.value)}>
                                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>

                                <div className="d-flex gap-2">
                                    <a href={`tel:${selectedOrder.customer.phone}`} className="btn btn-success btn-sm w-100">কল করুন</a>
                                    <a href={`https://wa.me/88${selectedOrder.customer.phone.replace(/^0/, "")}`} target="_blank" rel="noreferrer" className="btn btn-outline-success btn-sm w-100">WhatsApp</a>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
