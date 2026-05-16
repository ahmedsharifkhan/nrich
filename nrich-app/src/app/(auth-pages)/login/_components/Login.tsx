"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import IMAGES from "@/constant/theme";
import { useAuth } from "@/context/AuthContext";
import { track } from "@/lib/tracking";

export default function Login() {
    const { login } = useAuth();
    const router = useRouter();
    const [form, setForm] = useState({ email: "", password: "" });
    const [showPass, setShowPass] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [formStarted, setFormStarted] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setError("");
        if (!formStarted) { setFormStarted(true); track.formStart("login"); }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.email || !form.password) { setError("ইমেইল এবং পাসওয়ার্ড দিন"); return; }
        setLoading(true);
        const result = login(form.email, form.password);
        if (result.success) {
            track.leadSubmit("login");
            router.push(form.email === "admin@nrich.com" ? "/admin" : "/account-dashboard");
        } else {
            setError(result.message);
            setLoading(false);
        }
    };

    return (
        <div className="page-content bg-light">
            <div className="section-full content-inner-1">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-6 d-none d-lg-block">
                            <div className="login-media">
                                <Image src={IMAGES.LoginBg} alt="login" className="w-100" style={{ borderRadius: 16, objectFit: "cover", height: "85vh" }} />
                            </div>
                        </div>
                        <div className="col-lg-6 d-flex align-items-center">
                            <div className="login-form w-100 p-4">
                                <div className="text-center mb-4">
                                    <h2 className="fw-bold">Login</h2>
                                    <p className="text-muted">আপনার অ্যাকাউন্টে প্রবেশ করুন</p>
                                </div>
                                {error && <div className="alert alert-danger">{error}</div>}
                                <form onSubmit={handleSubmit}>
                                    <div className="form-group mb-3">
                                        <label className="label-title">Email Address</label>
                                        <input type="email" name="email" value={form.email} onChange={handleChange} className="form-control" placeholder="Email Address" required />
                                    </div>
                                    <div className="form-group mb-3">
                                        <label className="label-title">Password</label>
                                        <div className="position-relative">
                                            <input type={showPass ? "text" : "password"} name="password" value={form.password} onChange={handleChange} className="form-control" placeholder="Password" required />
                                            <button type="button" className="btn position-absolute end-0 top-50 translate-middle-y" onClick={() => setShowPass(!showPass)} style={{ background: "none", border: "none" }}>
                                                <i className={`fa ${showPass ? "fa-eye-slash" : "fa-eye"}`} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <div className="form-check">
                                            <input type="checkbox" className="form-check-input" id="remember" />
                                            <label className="form-check-label" htmlFor="remember">Remember Me</label>
                                        </div>
                                        <Link href="/forget-password" className="text-danger">Forgot Password</Link>
                                    </div>
                                    <div className="d-flex gap-3">
                                        <button type="submit" className="btn btn-secondary w-100" disabled={loading}>
                                            {loading ? "লগইন হচ্ছে..." : "SIGN IN"}
                                        </button>
                                        <Link href="/registration" className="btn btn-outline-secondary w-100">REGISTER</Link>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
