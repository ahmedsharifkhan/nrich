"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import CommanBanner from "@/components/CommanBanner";
import IMAGES from "@/constant/theme";
import CommanSidebar from "@/elements/MyAccount/CommanSidebar";
import CommanLayout from "@/components/CommanLayout";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

interface Order { id: string; date: string; grandTotal: number; status: string; items: any[] }

export default function DashboardPage() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);

    useEffect(() => {
        if (!user) { router.push("/login"); return; }
        try {
            const raw = typeof window !== "undefined" ? window.localStorage.getItem("nrich_orders") : null;
            const all: Order[] = JSON.parse(raw || "[]");
            const mine = user.role === "admin" ? all : all.filter((o: any) => o.userId === user.id);
            setOrders(mine);
        } catch {}
    }, [user]);

    if (!user) return null;

    const totalSpent = orders.reduce((s, o) => s + o.grandTotal, 0);
    const pending = orders.filter(o => o.status === "Pending").length;

    return (
        <CommanLayout>
            <div className="page-content bg-light">
                <CommanBanner image={IMAGES.BackBg1.src} mainText="Dashboard" parentText="Home" currentText="Dashboard" />
                <div className="content-inner-1">
                    <div className="container">
                        <div className="row">
                            <CommanSidebar />
                            <section className="col-xl-9 account-wrapper">
                                <div className="account-card">
                                    <div className="m-b30">
                                        <p>
                                            Hello <strong className="text-black">{user.name}</strong>{" "}
                                            (not {user.name}?{" "}
                                            <button className="text-underline btn btn-link p-0" onClick={() => { logout(); router.push("/login"); }}>
                                                Log out
                                            </button>)
                                        </p>
                                        <p>
                                            আপনার ড্যাশবোর্ড থেকে{" "}
                                            <Link href="/account-orders" className="text-underline">সাম্প্রতিক অর্ডার</Link> দেখুন এবং{" "}
                                            <Link href="/account-profile" className="text-underline">প্রোফাইল আপডেট</Link> করুন।
                                        </p>
                                    </div>
                                    <div className="row g-4">
                                        <div className="col-md-4">
                                            <div className="total-contain">
                                                <div className="total-icon">
                                                    <svg width="36" height="37" viewBox="0 0 36 37" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M32.4473 8.03086C32.482 8.37876 32.5 8.73144 32.5 9.08829C32.5 14.919 27.7564 19.6625 21.9258 19.6625C16.0951 19.6625 11.3516 14.919 11.3516 9.08829C11.3516 8.73144 11.3695 8.37876 11.4042 8.03086H8.98055L8.05537 0.628906H0.777344V2.74375H6.18839L8.56759 21.7774H34.1868L35.8039 8.03086H32.4473Z" fill="#FFBB38"/></svg>
                                                </div>
                                                <div className="total-detail">
                                                    <span className="text">মোট অর্ডার</span>
                                                    <h2 className="title">{orders.length}</h2>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-4">
                                            <div className="total-contain">
                                                <div className="total-icon">
                                                    <svg width="33" height="27" viewBox="0 0 33 27" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M30.2253 12.8816H29.4827L28.6701 9.36514C28.376 8.10431 27.2552 7.22168 25.9662 7.22168H21.8474V3.84528C21.8474 2.03804 20.3764 0.581055 18.5831 0.581055H3.17237C1.46313 0.581055 0.0761719 1.96801 0.0761719 3.67717V20.0967C0.0761719 21.8058 1.46313 23.1928 3.17237 23.1928H4.29313C4.89555 25.1962 6.74485 26.6533 8.93037 26.6533C11.1159 26.6533 12.9792 25.1962 13.5816 23.1928C13.8455 23.1928 20.3459 23.1928 20.1942 23.1928C20.7966 25.1962 22.6459 26.6533 24.8315 26.6533C27.031 26.6533 28.8803 25.1962 29.4827 23.1928H30.2253C31.7663 23.1928 32.9992 21.9599 32.9992 20.4189V15.6555C32.9992 14.1145 31.7663 12.8816 30.2253 12.8816Z" fill="#FFBB38"/></svg>
                                                </div>
                                                <div className="total-detail">
                                                    <span className="text">পেন্ডিং অর্ডার</span>
                                                    <h2 className="title">{pending}</h2>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-4">
                                            <div className="total-contain">
                                                <div className="total-icon">
                                                    <svg width="27" height="31" viewBox="0 0 27 31" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.5375 17.9235C11.2244 17.9093 9.35005 16.0112 9.38325 13.7195C9.41763 11.4124 11.3169 9.55701 13.6157 9.58428C15.8849 9.61036 17.7486 11.5013 17.7403 13.7693C17.7332 16.0752 15.8481 17.9378 13.5375 17.9235Z" fill="#FFBB38"/></svg>
                                                </div>
                                                <div className="total-detail">
                                                    <span className="text">মোট খরচ</span>
                                                    <h2 className="title">৳{totalSpent.toFixed(0)}</h2>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Recent Orders */}
                                    <h5 className="mt-4 mb-3">সাম্প্রতিক অর্ডার</h5>
                                    {orders.length === 0 ? (
                                        <div className="text-center py-4">
                                            <p className="text-muted">কোনো অর্ডার নেই।</p>
                                            <Link href="/shop-standard" className="btn btn-secondary">এখনই কিনুন</Link>
                                        </div>
                                    ) : (
                                        <div className="table-responsive">
                                            <table className="table table-bordered">
                                                <thead>
                                                    <tr>
                                                        <th>অর্ডার আইডি</th>
                                                        <th>তারিখ</th>
                                                        <th>মোট</th>
                                                        <th>স্ট্যাটাস</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {orders.slice(0, 5).map((order) => (
                                                        <tr key={order.id}>
                                                            <td><small>{order.id}</small></td>
                                                            <td>{new Date(order.date).toLocaleDateString("bn-BD")}</td>
                                                            <td>৳{order.grandTotal.toFixed(0)}</td>
                                                            <td><span className={`badge ${order.status === "Delivered" ? "bg-success" : order.status === "Cancelled" ? "bg-danger" : "bg-warning text-dark"}`}>{order.status}</span></td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        </CommanLayout>
    );
}
