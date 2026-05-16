"use client";
import Link from "next/link";
import { useReducer } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

interface State { myAccount: boolean }
type Action = { type: "toggleMyAccount" };

const reducer = (state: State, action: Action): State => {
    switch (action.type) {
        case "toggleMyAccount": return { myAccount: !state.myAccount };
        default: return state;
    }
};

export default function Menus() {
    const [state, dispatch] = useReducer(reducer, { myAccount: false });
    const { user, isAdmin, logout } = useAuth();
    const router = useRouter();

    const handleLogout = () => {
        logout();
        router.push("/login");
    };

    return (
        <ul className="nav navbar-nav">
            {/* Home */}
            <li>
                <Link href="/"><span>Home</span></Link>
            </li>

            {/* Shop */}
            <li>
                <Link href="/shop-standard"><span>Shop</span></Link>
            </li>

            {/* My Account */}
            <li className={`sub-menu-down ${state.myAccount ? "open" : ""}`}
                onClick={() => dispatch({ type: "toggleMyAccount" })}
            >
                <Link href="#"><span>My Account</span> <i className="fas fa-chevron-down tabindex" /></Link>
                <ul className="sub-menu">
                    {user ? (
                        <>
                            <li><Link href="/account-dashboard">Dashboard</Link></li>
                            {isAdmin && <li><Link href="/admin">Admin Panel</Link></li>}
                            <li>
                                <button
                                    className="btn btn-link p-0 text-start w-100"
                                    style={{ padding: "10px 20px", display: "block" }}
                                    onClick={(e) => { e.stopPropagation(); handleLogout(); }}
                                >
                                    Logout ({user.name})
                                </button>
                            </li>
                        </>
                    ) : (
                        <>
                            <li><Link href="/login">Login</Link></li>
                            <li><Link href="/registration">Register</Link></li>
                        </>
                    )}
                </ul>
            </li>
        </ul>
    );
}
