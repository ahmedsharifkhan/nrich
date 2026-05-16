"use client"

import { useEffect, useReducer, useState, useRef } from "react";
import { Offcanvas } from "react-bootstrap";
import Link from "next/link";
import Image from "next/image";
import IMAGES from "../constant/theme";
import Menus from "./Menus";
import HeadSearchBar from "./HeadSearchBar";
import HeaderSidbar from "./HeaderSidbar";
import HeaderSideShoppingCard from "./HeaderSideShopingCard";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { track } from "@/lib/tracking";

interface DesignType { design: string }

interface State {
    headerFix: boolean;
    isBottom: boolean;
    isActive: boolean;
    previousScroll: number;
    openSidebar: boolean;
    openSearchBar: boolean;
    headSideBar: boolean;
    headShoppingSidebar: boolean;
    basketShoppingCard: boolean;
}

type Action =
    | { type: 'FIX_HEADER'; payload: boolean }
    | { type: 'FIX_BOTTOM'; payload: boolean }
    | { type: 'SET_IS_ACTIVE'; payload: boolean }
    | { type: 'SET_PREVIOUS_SCROLL'; payload: number }
    | { type: 'TOGGLE_SIDEBAR' }
    | { type: 'TOGGLE_SEARCH_BAR' }
    | { type: 'TOGGLE_HEAD_SIDEBAR' }
    | { type: 'TOGGLE_HEAD_SHOPPING_SIDEBAR' }
    | { type: 'TOGGLE_BASKET_SHOPPING_CARD' };

const initialState = {
    headerFix: false, isBottom: false, isActive: false, previousScroll: 0,
    openSidebar: false, openSearchBar: false, headSideBar: false, headShoppingSidebar: false, basketShoppingCard: false,
};

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case 'FIX_HEADER': return { ...state, headerFix: action.payload };
        case 'FIX_BOTTOM': return { ...state, isBottom: action.payload };
        case 'SET_IS_ACTIVE': return { ...state, isActive: action.payload };
        case 'SET_PREVIOUS_SCROLL': return { ...state, previousScroll: action.payload };
        case 'TOGGLE_SIDEBAR': return { ...state, openSidebar: !state.openSidebar };
        case 'TOGGLE_SEARCH_BAR': return { ...state, openSearchBar: !state.openSearchBar };
        case 'TOGGLE_HEAD_SIDEBAR': return { ...state, headSideBar: !state.headSideBar };
        case 'TOGGLE_HEAD_SHOPPING_SIDEBAR': return { ...state, headShoppingSidebar: !state.headShoppingSidebar };
        case 'TOGGLE_BASKET_SHOPPING_CARD': return { ...state, basketShoppingCard: !state.basketShoppingCard };
        default: throw new Error();
    }
}

const Header = ({ design }: DesignType) => {
    const [state, dispatch] = useReducer(reducer, initialState);
    const { count } = useCart();
    const { user, logout } = useAuth();
    const router = useRouter();
    const [userDropOpen, setUserDropOpen] = useState(false);
    const userDropRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (userDropRef.current && !userDropRef.current.contains(e.target as Node)) {
                setUserDropOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const scrollHandler = () => {
        if (window.scrollY > 80) dispatch({ type: 'FIX_HEADER', payload: true });
        else dispatch({ type: 'FIX_HEADER', payload: false });
    };

    useEffect(() => {
        const handleScroll = () => {
            if (window.innerWidth <= 768) {
                const currentScroll = window.scrollY;
                const bodyHeight = document.body.scrollHeight;
                const windowHeight = window.innerHeight;
                dispatch({ type: 'FIX_BOTTOM', payload: currentScroll + windowHeight >= bodyHeight });
                dispatch({ type: 'SET_IS_ACTIVE', payload: currentScroll > state.previousScroll });
                dispatch({ type: 'SET_PREVIOUS_SCROLL', payload: currentScroll });
            }
        };
        const combinedHandler = () => { scrollHandler(); handleScroll(); };
        window.addEventListener("scroll", combinedHandler);
        return () => window.removeEventListener("scroll", combinedHandler);
    }, [state.previousScroll]);

    const handleLogout = () => {
        logout();
        router.push("/login");
    };

    return (
        <>
            <header className={`site-header mo-left header ${design}`}>
                <div className={`sticky-header main-bar-wraper navbar-expand-lg ${state.headerFix ? 'is-fixed' : ''}`}>
                    <div className="main-bar clearfix">
                        <div className="container-fluid clearfix d-lg-flex d-block">
                            {design === "header-text-white header-transparent" ? '' :
                                <div className="logo-header logo-dark me-md-5">
                                    <Link href="/"><Image src={IMAGES.logo} alt="NRICH" /></Link>
                                </div>
                            }
                            {design === "header-text-white header-transparent" ?
                                <div className="logo-header me-md-5">
                                    <Link href="/" className="logo-light"><Image src={IMAGES.LogoWhite} alt="NRICH" /></Link>
                                    <Link href="/" className="logo-dark"><Image src={IMAGES.logopng} alt="NRICH" /></Link>
                                </div>
                                : ''
                            }
                            <button className={`navbar-toggler collapsed navicon justify-content-end ${state.openSidebar ? "open" : ""}`} onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}>
                                <span></span><span></span><span></span>
                            </button>

                            <div className={`header-nav w3menu navbar-collapse collapse justify-content-start ${state.openSidebar ? "show" : ""}`} id="navbarNavDropdown">
                                <div className="logo-header logo-dark">
                                    <Link href="/"><Image src={IMAGES.logo} alt="NRICH" /></Link>
                                </div>
                                <Menus />
                                <div className="dz-social-icon">
                                    <ul>
                                        <li><Link className="fab fa-facebook-f" target="_blank" href="https://www.facebook.com/nrich" /></li>
                                        <li><Link className="fab fa-instagram" target="_blank" href="https://www.instagram.com/nrich" /></li>
                                        <li><Link className="fab fa-youtube" target="_blank" href="https://www.youtube.com/@nrich" /></li>
                                    </ul>
                                </div>
                            </div>

                            <div className={`extra-nav ${state.isBottom ? "bottom-end" : ""} ${state.isActive ? "active" : ""}`}>
                                <div className="extra-cell">
                                    <ul className="header-right">
                                        <li className="nav-item login-link">
                                            {user ? (
                                                <div className="dropdown" ref={userDropRef} style={{ position: "relative" }}>
                                                    <button
                                                        className="nav-link btn btn-link"
                                                        onClick={() => setUserDropOpen(o => !o)}
                                                        style={{ background: "none", border: "none", display: "flex", alignItems: "center", gap: 4 }}
                                                    >
                                                        <i className="iconly-Light-Profile" style={{ fontSize: 18 }} />
                                                        <span style={{ fontSize: 13 }}>{user.name.split(" ")[0]}</span>
                                                    </button>
                                                    {userDropOpen && (
                                                        <ul className="dropdown-menu dropdown-menu-end show" style={{ display: "block", minWidth: 160, right: 0, left: "auto", top: "100%", position: "absolute" }}>
                                                            {user.role === "admin" && (
                                                                <li><Link className="dropdown-item" href="/admin" onClick={() => setUserDropOpen(false)}>
                                                                    <i className="fa fa-cog me-2" />Admin Panel
                                                                </Link></li>
                                                            )}
                                                            <li><Link className="dropdown-item" href="/account-dashboard" onClick={() => setUserDropOpen(false)}>
                                                                <i className="fa fa-user me-2" />My Account
                                                            </Link></li>
                                                            <li><Link className="dropdown-item" href="/account-orders" onClick={() => setUserDropOpen(false)}>
                                                                <i className="fa fa-list me-2" />My Orders
                                                            </Link></li>
                                                            <li><hr className="dropdown-divider" /></li>
                                                            <li><button className="dropdown-item text-danger" onClick={() => { setUserDropOpen(false); handleLogout(); }}>
                                                                <i className="fa fa-sign-out me-2" />Logout
                                                            </button></li>
                                                        </ul>
                                                    )}
                                                </div>
                                            ) : (
                                                <Link className="nav-link" href="/login" onClick={() => track.ctaClick("login_register", "header")}>
                                                    Login / Register
                                                </Link>
                                            )}
                                        </li>
                                        <li className="nav-item search-link">
                                            <Link className="nav-link" href="#" onClick={(e) => { e.preventDefault(); dispatch({ type: 'TOGGLE_SEARCH_BAR' }); track.ctaClick("search", "header"); }}>
                                                <i className="iconly-Light-Search" />
                                            </Link>
                                        </li>
                                        <li className="nav-item wishlist-link">
                                            <Link className="nav-link" href="#" onClick={(e) => { e.preventDefault(); dispatch({ type: 'TOGGLE_HEAD_SHOPPING_SIDEBAR' }); }}>
                                                <i className="iconly-Light-Heart2" />
                                            </Link>
                                        </li>
                                        <li className="nav-item cart-link">
                                            <Link href="/shop-cart" className="nav-link cart-btn" onClick={() => track.ctaClick("cart", "header")}>
                                                <i className="iconly-Broken-Buy" />
                                                {count > 0 && <span className="badge badge-circle">{count}</span>}
                                            </Link>
                                        </li>
                                        <li className="nav-item filte-link">
                                            <Link href="#" className="nav-link filte-btn" onClick={(e) => { e.preventDefault(); dispatch({ type: 'TOGGLE_HEAD_SIDEBAR' }); }}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 13" fill="none">
                                                    <rect y="11" width="30" height="2" fill="black" />
                                                    <rect width="30" height="2" fill="black" />
                                                </svg>
                                            </Link>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <Offcanvas className="dz-search-area dz-offcanvas offcanvas-top" show={state.openSearchBar} onHide={() => dispatch({ type: 'TOGGLE_SEARCH_BAR' })} placement={'top'}>
                <button type="button" className="btn-close" onClick={() => dispatch({ type: 'TOGGLE_SEARCH_BAR' })}>&times;</button>
                <HeadSearchBar />
            </Offcanvas>

            <Offcanvas className="dz-offcanvas offcanvas-end" placement="end" show={state.headSideBar} onHide={() => dispatch({ type: 'TOGGLE_HEAD_SIDEBAR' })}>
                <button type="button" className="btn-close" onClick={() => dispatch({ type: 'TOGGLE_HEAD_SIDEBAR' })}>&times;</button>
                <div className="offcanvas-body"><HeaderSidbar /></div>
            </Offcanvas>

            <Offcanvas className="dz-offcanvas offcanvas-end" placement="end" tabIndex={-1} show={state.headShoppingSidebar} onHide={() => dispatch({ type: 'TOGGLE_HEAD_SHOPPING_SIDEBAR' })}>
                <button type="button" className="btn-close" onClick={() => dispatch({ type: 'TOGGLE_HEAD_SHOPPING_SIDEBAR' })}>&times;</button>
                <div className="offcanvas-body">
                    <div className="product-description"><HeaderSideShoppingCard tabactive="Wishlist" /></div>
                </div>
            </Offcanvas>

            <Offcanvas className="dz-offcanvas offcanvas-end" placement="end" tabIndex={-1} show={state.basketShoppingCard} onHide={() => dispatch({ type: 'TOGGLE_BASKET_SHOPPING_CARD' })}>
                <button type="button" className="btn-close" onClick={() => dispatch({ type: 'TOGGLE_BASKET_SHOPPING_CARD' })}>&times;</button>
                <div className="offcanvas-body">
                    <div className="product-description"><HeaderSideShoppingCard tabactive="ShoppingCart" /></div>
                </div>
            </Offcanvas>
        </>
    );
};

export default Header;
