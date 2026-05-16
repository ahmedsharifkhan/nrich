"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { track } from "@/lib/tracking";

export default function Registration() {
    const { register } = useAuth();
    const router = useRouter();
    const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
    const [showPass, setShowPass] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [formStarted, setFormStarted] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setError("");
        if (!formStarted) { setFormStarted(true); track.formStart("registration"); }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name || !form.email || !form.password) { setError("সব তথ্য পূরণ করুন"); return; }
        if (form.password !== form.confirmPassword) { setError("পাসওয়ার্ড মিলছে না"); return; }
        if (form.password.length < 6) { setError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে"); return; }
        setLoading(true);
        const result = register(form.name, form.email, form.password, form.phone);
        if (result.success) {
            track.leadSubmit("registration");
            router.push("/account-dashboard");
        } else {
            setError(result.message);
            setLoading(false);
        }
    };

    return (
        <div className="page-content bg-light">
            <div className="section-full content-inner-1">
                <div className="container">
                    <div className="row justify-content-center">
                        <div className="col-lg-6">
                            <div className="login-form w-100 p-4">
                                <div className="text-center mb-4">
                                    <h2 className="fw-bold">Register</h2>
                                    <p className="text-muted">নতুন অ্যাকাউন্ট তৈরি করুন</p>
                                </div>
                                {error && <div className="alert alert-danger">{error}</div>}
                                <form onSubmit={handleSubmit}>
                                    <div className="form-group mb-3">
                                        <label className="label-title">পূর্ণ নাম <span className="text-danger">*</span></label>
                                        <input type="text" name="name" value={form.name} onChange={handleChange} className="form-control" placeholder="আপনার নাম" required />
                                    </div>
                                    <div className="form-group mb-3">
                                        <label className="label-title">Email Address <span className="text-danger">*</span></label>
                                        <input type="email" name="email" value={form.email} onChange={handleChange} className="form-control" placeholder="Email Address" required />
                                    </div>
                                    <div className="form-group mb-3">
                                        <label className="label-title">মোবাইল নম্বর</label>
                                        <input type="tel" name="phone" value={form.phone} onChange={handleChange} className="form-control" placeholder="01XXXXXXXXX" />
                                    </div>
                                    <div className="form-group mb-3">
                                        <label className="label-title">Password <span className="text-danger">*</span></label>
                                        <div className="position-relative">
                                            <input type={showPass ? "text" : "password"} name="password" value={form.password} onChange={handleChange} className="form-control" placeholder="Password (min 6 chars)" required />
                                            <button type="button" className="btn position-absolute end-0 top-50 translate-middle-y" onClick={() => setShowPass(!showPass)} style={{ background: "none", border: "none" }}>
                                                <i className={`fa ${showPass ? "fa-eye-slash" : "fa-eye"}`} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="form-group mb-3">
                                        <label className="label-title">Confirm Password <span className="text-danger">*</span></label>
                                        <input type={showPass ? "text" : "password"} name="confirmPassword" value={form.confirmPassword} onChange={handleChange} className="form-control" placeholder="Confirm Password" required />
                                    </div>
                                    <button type="submit" className="btn btn-secondary w-100 mb-3" disabled={loading}>
                                        {loading ? "রেজিস্টার হচ্ছে..." : "REGISTER"}
                                    </button>
                                    <p className="text-center">
                                        অ্যাকাউন্ট আছে? <Link href="/login">Login করুন</Link>
                                    </p>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
