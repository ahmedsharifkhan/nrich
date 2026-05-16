"use client";
import { createContext, useContext, useReducer, useEffect, ReactNode } from "react";

export interface CartItem {
    id: number;
    name: string;
    price: number;
    image: string;
    quantity: number;
    size?: string;
    color?: string;
}

interface CartState {
    items: CartItem[];
    total: number;
    count: number;
}

type CartAction =
    | { type: "ADD_ITEM"; payload: CartItem }
    | { type: "REMOVE_ITEM"; payload: number }
    | { type: "UPDATE_QTY"; payload: { id: number; quantity: number } }
    | { type: "CLEAR_CART" }
    | { type: "LOAD_CART"; payload: CartItem[] };

function calcTotal(items: CartItem[]) {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function cartReducer(state: CartState, action: CartAction): CartState {
    switch (action.type) {
        case "ADD_ITEM": {
            const existing = state.items.find(i => i.id === action.payload.id);
            const items = existing
                ? state.items.map(i => i.id === action.payload.id ? { ...i, quantity: i.quantity + action.payload.quantity } : i)
                : [...state.items, action.payload];
            return { items, total: calcTotal(items), count: items.reduce((s, i) => s + i.quantity, 0) };
        }
        case "REMOVE_ITEM": {
            const items = state.items.filter(i => i.id !== action.payload);
            return { items, total: calcTotal(items), count: items.reduce((s, i) => s + i.quantity, 0) };
        }
        case "UPDATE_QTY": {
            const items = state.items.map(i => i.id === action.payload.id ? { ...i, quantity: action.payload.quantity } : i);
            return { items, total: calcTotal(items), count: items.reduce((s, i) => s + i.quantity, 0) };
        }
        case "CLEAR_CART":
            return { items: [], total: 0, count: 0 };
        case "LOAD_CART": {
            const items = action.payload;
            return { items, total: calcTotal(items), count: items.reduce((s, i) => s + i.quantity, 0) };
        }
        default:
            return state;
    }
}

interface CartContextType extends CartState {
    addItem: (item: CartItem) => void;
    removeItem: (id: number) => void;
    updateQty: (id: number, quantity: number) => void;
    clearCart: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(cartReducer, { items: [], total: 0, count: 0 });

    useEffect(() => {
        if (typeof window === "undefined" || typeof window.localStorage?.getItem !== "function") return;
        try {
            const stored = window.localStorage.getItem("nrich_cart");
            if (stored) dispatch({ type: "LOAD_CART", payload: JSON.parse(stored) });
        } catch {}
    }, []);

    useEffect(() => {
        if (typeof window === "undefined" || typeof window.localStorage?.setItem !== "function") return;
        try {
            window.localStorage.setItem("nrich_cart", JSON.stringify(state.items));
        } catch {}
    }, [state.items]);

    const addItem = (item: CartItem) => {
        dispatch({ type: "ADD_ITEM", payload: item });
        if (typeof window !== "undefined") {
            window.dataLayer?.push({ event: "add_to_cart", ecommerce: { items: [{ item_id: String(item.id), item_name: item.name, price: item.price, quantity: item.quantity }] } });
            window.fbq?.("track", "AddToCart", { content_ids: [String(item.id)], content_name: item.name, value: item.price, currency: "BDT" });
        }
    };

    const removeItem = (id: number) => dispatch({ type: "REMOVE_ITEM", payload: id });
    const updateQty = (id: number, quantity: number) => dispatch({ type: "UPDATE_QTY", payload: { id, quantity } });
    const clearCart = () => dispatch({ type: "CLEAR_CART" });

    return (
        <CartContext.Provider value={{ ...state, addItem, removeItem, updateQty, clearCart }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error("useCart must be used within CartProvider");
    return ctx;
}
