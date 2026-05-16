"use client";
import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { CATEGORIES } from "@/constant/products";

interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    discount: number;
    category: string;
    imageSrc: string;
    active: boolean;
}

const EMPTY_FORM = {
    name: "", description: "", price: "", discount: "0",
    category: "Tops", imageSrc: "",
};

export default function AdminProducts() {
    const { user, isAdmin, logout } = useAuth();
    const router = useRouter();

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(EMPTY_FORM);
    const [editId, setEditId] = useState<number | null>(null);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const fileRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!user || !isAdmin) { router.push("/login"); return; }
        fetchProducts();
    }, [user, isAdmin]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/products");
            const data = await res.json();
            setProducts(data.products || []);
        } catch {
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        setError("");
        try {
            const fd = new FormData();
            fd.append("file", file);
            const res = await fetch("/api/upload", { method: "POST", body: fd });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setForm(prev => ({ ...prev, imageSrc: data.url }));
        } catch (err) {
            setError(err instanceof Error ? err.message : "Upload failed");
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (!form.name.trim()) { setError("পণ্যের নাম দিন"); return; }
        if (!form.price || Number(form.price) <= 0) { setError("সঠিক মূল্য দিন"); return; }
        if (!form.imageSrc) { setError("ছবি আপলোড করুন"); return; }

        setSaving(true);
        try {
            const body = {
                name: form.name,
                description: form.description,
                price: Number(form.price),
                discount: Number(form.discount),
                category: form.category,
                imageSrc: form.imageSrc,
            };

            const url = editId ? `/api/products/${editId}` : "/api/products";
            const method = editId ? "PATCH" : "POST";
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            await fetchProducts();
            resetForm();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Save failed");
        } finally {
            setSaving(false);
        }
    };

    const startEdit = (p: Product) => {
        setEditId(p.id);
        setForm({
            name: p.name,
            description: p.description,
            price: String(p.price),
            discount: String(p.discount),
            category: p.category,
            imageSrc: p.imageSrc,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id: number) => {
        if (!confirm("এই পণ্যটি নিষ্ক্রিয় করবেন?")) return;
        try {
            await fetch(`/api/products/${id}`, { method: "DELETE" });
            await fetchProducts();
        } catch {
            alert("Delete failed");
        }
    };

    const resetForm = () => {
        setForm(EMPTY_FORM);
        setEditId(null);
        setError("");
        if (fileRef.current) fileRef.current.value = "";
    };

    const originalPrice = (price: number, discount: number) =>
        discount > 0 ? Math.round(price / (1 - discount / 100)) : price;

    if (!isAdmin) return null;

    return (
        <div style={{ minHeight: "100vh", background: "#f8f9fa" }}>
            <header style={{ background: "#1a1a2e", color: "white", padding: "12px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div className="d-flex align-items-center gap-3">
                    <h5 className="mb-0" style={{ color: "white" }}>NRICH Admin</h5>
                    <Link href="/admin" style={{ color: "#aaa", fontSize: 13, textDecoration: "none" }}>← অর্ডার ড্যাশবোর্ড</Link>
                </div>
                <div className="d-flex align-items-center gap-3">
                    <Link href="/" style={{ color: "#ccc", fontSize: 13 }}>Site ↗</Link>
                    <button onClick={() => { logout(); router.push("/login"); }} className="btn btn-sm btn-outline-light">Logout</button>
                </div>
            </header>

            <div className="container-fluid py-4">
                <div className="row g-4">
                    {/* Form */}
                    <div className="col-lg-4">
                        <div className="card p-4">
                            <h5 className="mb-3">{editId ? "পণ্য সম্পাদনা করুন" : "নতুন পণ্য যোগ করুন"}</h5>
                            {error && <div className="alert alert-danger py-2">{error}</div>}

                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label fw-bold small">পণ্যের নাম *</label>
                                    <input className="form-control" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Product name" />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-bold small">বিবরণ</label>
                                    <textarea className="form-control" rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Product description..." />
                                </div>

                                <div className="row g-2 mb-3">
                                    <div className="col-6">
                                        <label className="form-label fw-bold small">মূল্য (৳) *</label>
                                        <input type="number" className="form-control" min="1" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} placeholder="0" />
                                    </div>
                                    <div className="col-6">
                                        <label className="form-label fw-bold small">ছাড় (%)</label>
                                        <input type="number" className="form-control" min="0" max="90" value={form.discount} onChange={e => setForm(p => ({ ...p, discount: e.target.value }))} />
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-bold small">ক্যাটাগরি</label>
                                    <select className="form-select" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-bold small">পণ্যের ছবি *</label>
                                    <input ref={fileRef} type="file" className="form-control" accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} disabled={uploading} />
                                    {uploading && <div className="text-muted small mt-1"><span className="spinner-border spinner-border-sm me-1" />আপলোড হচ্ছে...</div>}
                                    {form.imageSrc && (
                                        <div className="mt-2">
                                            <Image src={form.imageSrc} alt="Preview" width={80} height={96} style={{ objectFit: "cover", borderRadius: 6 }} unoptimized />
                                        </div>
                                    )}
                                </div>

                                <div className="d-flex gap-2">
                                    <button type="submit" className="btn btn-primary flex-grow-1" disabled={saving || uploading}>
                                        {saving ? "সেভ হচ্ছে..." : editId ? "আপডেট করুন" : "পণ্য যোগ করুন"}
                                    </button>
                                    {editId && (
                                        <button type="button" className="btn btn-outline-secondary" onClick={resetForm}>বাতিল</button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Product List */}
                    <div className="col-lg-8">
                        <div className="card p-3">
                            <h5 className="mb-3">
                                সব পণ্য
                                {loading && <span className="spinner-border spinner-border-sm ms-2" />}
                            </h5>
                            <div className="row g-3">
                                {products.map(p => (
                                    <div key={p.id} className="col-sm-6 col-xl-4">
                                        <div className="card h-100 border" style={{ borderRadius: 10, overflow: "hidden" }}>
                                            <div style={{ position: "relative", height: 160 }}>
                                                <Image src={p.imageSrc} alt={p.name} fill style={{ objectFit: "cover" }} unoptimized />
                                                {p.discount > 0 && (
                                                    <span className="badge bg-danger" style={{ position: "absolute", top: 8, right: 8 }}>{p.discount}% OFF</span>
                                                )}
                                            </div>
                                            <div className="card-body p-2">
                                                <p className="mb-1 small fw-bold" style={{ lineHeight: 1.3 }}>{p.name}</p>
                                                <div className="d-flex align-items-center gap-2 mb-2">
                                                    <span className="text-danger fw-bold">৳{p.price}</span>
                                                    {p.discount > 0 && <span className="text-muted text-decoration-line-through small">৳{originalPrice(p.price, p.discount)}</span>}
                                                </div>
                                                <span className="badge bg-secondary me-1" style={{ fontSize: 10 }}>{p.category}</span>
                                                <div className="d-flex gap-1 mt-2">
                                                    <button className="btn btn-sm btn-outline-primary flex-grow-1 py-0" onClick={() => startEdit(p)}>সম্পাদনা</button>
                                                    <button className="btn btn-sm btn-outline-danger py-0" onClick={() => handleDelete(p.id)}>মুছুন</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {!loading && products.length === 0 && (
                                    <div className="col-12 text-center text-muted py-4">কোনো পণ্য পাওয়া যায়নি। প্রথমে ডেটাবেজ সিড করুন।</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
