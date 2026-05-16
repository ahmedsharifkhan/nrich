"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface OrderItem { name: string; quantity: number; price: number }

interface Order {
    id: string;
    date: string;
    customer: { fullName: string; phone: string; address1: string; address2: string; address3: string; zone: string };
    items: OrderItem[];
    subtotal: number;
    deliveryCharge: number;
    grandTotal: number;
    status: string;
    paymentMethod: string;
}

const STATUS_OPTIONS = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"];

const STATUS_COLORS: Record<string, string> = {
    Pending: "#f77f00", Confirmed: "#4361ee", Processing: "#7b2d8b",
    Shipped: "#0077b6", Delivered: "#06d6a0", Cancelled: "#e63946",
};

export default function AdminDashboard() {
    const { user, isAdmin, logout } = useAuth();
    const router = useRouter();

    const [orders, setOrders] = useState<Order[]>([]);
    const [total, setTotal] = useState(0);
    const [filter, setFilter] = useState("All");
    const [search, setSearch] = useState("");
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filter !== "All") params.set("status", filter);
            if (search) params.set("search", search);
            params.set("limit", "100");

            const res = await fetch(`/api/orders?${params}`);
            if (res.status === 401) { router.push("/login"); return; }
            if (!res.ok) throw new Error("Failed");
            const data = await res.json();
            setOrders(data.orders || []);
            setTotal(data.total || 0);
        } catch {
            setOrders([]);
        } finally {
            setLoading(false);
        }
    }, [filter, search, router]);

    useEffect(() => {
        if (!user || !isAdmin) { router.push("/login"); return; }
        fetchOrders();
    }, [user, isAdmin, fetchOrders]);

    const updateStatus = async (orderId: string, status: string) => {
        setUpdatingId(orderId);
        try {
            const res = await fetch(`/api/orders/${orderId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status }),
            });
            if (!res.ok) throw new Error("Update failed");
            setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
            if (selectedOrder?.id === orderId) setSelectedOrder(prev => prev ? { ...prev, status } : null);
        } catch {
            alert("স্ট্যাটাস আপডেট করা যায়নি।");
        } finally {
            setUpdatingId(null);
        }
    };

    const stats = {
        total,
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
                    <Link href="/admin/products" style={{ color: "#aaa", fontSize: 13, textDecoration: "none" }}>পণ্য ম্যানেজমেন্ট →</Link>
                </div>
                <div className="d-flex align-items-center gap-3">
                    <Link href="/" style={{ color: "#ccc", fontSize: 13 }}>Site ↗</Link>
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
                        { label: "রেভিনিউ (Delivered)", value: `৳${stats.revenue.toFixed(0)}`, color: "#e63946" },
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
                                <h5 className="mb-0">
                                    অর্ডার ম্যানেজমেন্ট
                                    {loading && <span className="spinner-border spinner-border-sm ms-2" />}
                                </h5>
                                <div className="d-flex gap-2 flex-wrap">
                                    <input
                                        type="text"
                                        placeholder="নাম / ফোন / ID"
                                        className="form-control form-control-sm"
                                        style={{ width: 180 }}
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                    />
                                    <select
                                        className="form-select form-select-sm"
                                        style={{ width: 130 }}
                                        value={filter}
                                        onChange={e => setFilter(e.target.value)}
                                    >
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
                                        {!loading && orders.length === 0 && (
                                            <tr><td colSpan={7} className="text-center text-muted py-4">কোনো অর্ডার পাওয়া যায়নি</td></tr>
                                        )}
                                        {orders.map((order) => (
                                            <tr key={order.id} style={{ cursor: "pointer" }} onClick={() => setSelectedOrder(order)}>
                                                <td><small style={{ fontFamily: "monospace" }}>{order.id.slice(-14)}</small></td>
                                                <td>{order.customer.fullName}</td>
                                                <td>{order.customer.phone}</td>
                                                <td>৳{order.grandTotal.toFixed(0)}</td>
                                                <td>
                                                    <select
                                                        className="form-select form-select-sm"
                                                        value={order.status}
                                                        disabled={updatingId === order.id}
                                                        onClick={e => e.stopPropagation()}
                                                        onChange={e => updateStatus(order.id, e.target.value)}
                                                        style={{ width: 115, fontSize: 11, color: STATUS_COLORS[order.status] || "#333", fontWeight: 600 }}
                                                    >
                                                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                                    </select>
                                                </td>
                                                <td><small>{new Date(order.date).toLocaleDateString("bn-BD")}</small></td>
                                                <td>
                                                    <button
                                                        className="btn btn-sm btn-outline-primary py-0"
                                                        onClick={e => { e.stopPropagation(); setSelectedOrder(order); }}
                                                    >বিস্তারিত</button>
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
                                <small className="text-muted d-block mb-1" style={{ fontFamily: "monospace" }}>{selectedOrder.id}</small>
                                <small className="text-muted d-block mb-3">{new Date(selectedOrder.date).toLocaleString("bn-BD")}</small>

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
                                    <label className="fw-bold small">স্ট্যাটাস আপডেট</label>
                                    <select
                                        className="form-select mt-1"
                                        value={selectedOrder.status}
                                        disabled={updatingId === selectedOrder.id}
                                        onChange={e => updateStatus(selectedOrder.id, e.target.value)}
                                    >
                                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>

                                <div className="d-flex gap-2">
                                    <a href={`tel:${selectedOrder.customer.phone}`} className="btn btn-success btn-sm w-100">📞 কল করুন</a>
                                    <a
                                        href={`https://wa.me/88${selectedOrder.customer.phone.replace(/^(\+88|0)/, "")}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="btn btn-outline-success btn-sm w-100"
                                    >💬 WhatsApp</a>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
