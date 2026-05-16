/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
    interface Window {
        dataLayer: any[];
        fbq: (...args: any[]) => void;
        gtag: (...args: any[]) => void;
    }
}

function genEventId(): string {
    return `ev_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

function dl(event: string, data?: Record<string, any>) {
    if (typeof window === "undefined") return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, event_id: genEventId(), ...data });
}

export const track = {
    pageView: (pagePath: string, pageTitle: string) => {
        dl("page_view", { page_path: pagePath, page_title: pageTitle });
        if (typeof window !== "undefined") window.fbq?.("track", "PageView");
    },

    productView: (product: { id: string; name: string; price: number; category?: string }) => {
        dl("view_item", {
            ecommerce: {
                currency: "BDT",
                value: product.price,
                items: [{ item_id: product.id, item_name: product.name, price: product.price, item_category: product.category }],
            },
        });
        if (typeof window !== "undefined") {
            window.fbq?.("track", "ViewContent", {
                content_ids: [product.id],
                content_name: product.name,
                value: product.price,
                currency: "BDT",
                content_type: "product",
            });
        }
    },

    addToCart: (product: { id: string; name: string; price: number; quantity: number }) => {
        dl("add_to_cart", {
            ecommerce: {
                currency: "BDT",
                value: product.price * product.quantity,
                items: [{ item_id: product.id, item_name: product.name, price: product.price, quantity: product.quantity }],
            },
        });
        if (typeof window !== "undefined") {
            window.fbq?.("track", "AddToCart", {
                content_ids: [product.id],
                content_name: product.name,
                value: product.price * product.quantity,
                currency: "BDT",
            });
        }
    },

    initiateCheckout: (items: { id: string; name: string; price: number; quantity: number }[], total: number) => {
        dl("begin_checkout", {
            ecommerce: {
                currency: "BDT",
                value: total,
                items: items.map(i => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity })),
            },
        });
        if (typeof window !== "undefined") {
            window.fbq?.("track", "InitiateCheckout", {
                value: total,
                currency: "BDT",
                num_items: items.reduce((s, i) => s + i.quantity, 0),
            });
        }
    },

    addPaymentInfo: (total: number, paymentMethod: string) => {
        dl("add_payment_info", {
            ecommerce: { currency: "BDT", value: total, payment_type: paymentMethod },
        });
        if (typeof window !== "undefined") window.fbq?.("track", "AddPaymentInfo");
    },

    /**
     * Fire ONLY after confirmed server-side order ID is returned.
     * event_id is included in every dataLayer push for Meta CAPI deduplication.
     */
    purchase: (
        orderId: string,
        total: number,
        items: { id: string; name: string; price: number; quantity: number }[]
    ) => {
        // Prevent duplicate purchase events on refresh via sessionStorage flag
        if (typeof window !== "undefined") {
            const key = `purchased_${orderId}`;
            if (window.sessionStorage.getItem(key)) return;
            window.sessionStorage.setItem(key, "1");
        }

        const eventId = genEventId();
        if (typeof window !== "undefined") {
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({
                event: "purchase",
                event_id: eventId,
                ecommerce: {
                    transaction_id: orderId,
                    currency: "BDT",
                    value: total,
                    items: items.map(i => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity })),
                },
            });

            window.fbq?.("track", "Purchase", {
                value: total,
                currency: "BDT",
                content_ids: items.map(i => i.id),
                contents: items.map(i => ({ id: i.id, quantity: i.quantity })),
                content_type: "product",
                eventID: eventId,
            });

            const gadsId = process.env.NEXT_PUBLIC_GADS_CONVERSION_ID;
            if (gadsId) {
                window.gtag?.("event", "conversion", {
                    send_to: gadsId,
                    value: total,
                    currency: "BDT",
                    transaction_id: orderId,
                });
            }
        }
    },

    search: (searchTerm: string) => {
        dl("search", { search_term: searchTerm });
        if (typeof window !== "undefined") window.fbq?.("track", "Search", { search_string: searchTerm });
    },

    ctaClick: (ctaName: string, location: string) => {
        dl("cta_click", { cta_name: ctaName, cta_location: location });
    },

    formStart: (formName: string) => {
        dl("form_start", { form_name: formName });
        if (typeof window !== "undefined") window.fbq?.("track", "Lead");
    },

    leadSubmit: (formName: string) => {
        dl("lead_submit", { form_name: formName });
        if (typeof window !== "undefined") window.fbq?.("track", "Lead");
    },

    contactClick: (method: string) => {
        dl("contact_click", { contact_method: method });
        if (typeof window !== "undefined") window.fbq?.("track", "Contact");
    },

    scroll: (depth: number) => {
        dl("scroll", { percent_scrolled: depth });
    },

    shareProduct: (platform: string, productId: string, productName: string) => {
        dl("share", { method: platform, content_type: "product", item_id: productId, item_name: productName });
    },
};
