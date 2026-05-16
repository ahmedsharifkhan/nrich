declare global {
    interface Window {
        dataLayer: any[];
        fbq: (...args: any[]) => void;
        gtag: (...args: any[]) => void;
    }
}

function dl(event: string, data?: Record<string, any>) {
    if (typeof window === "undefined") return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...data });
}

export const track = {
    pageView: (pagePath: string, pageTitle: string) => {
        dl("page_view", { page_path: pagePath, page_title: pageTitle });
        window.fbq?.("track", "PageView");
    },

    productView: (product: { id: string; name: string; price: number; category?: string }) => {
        dl("view_item", {
            ecommerce: {
                items: [{ item_id: product.id, item_name: product.name, price: product.price, item_category: product.category }],
            },
        });
        window.fbq?.("track", "ViewContent", {
            content_ids: [product.id],
            content_name: product.name,
            value: product.price,
            currency: "BDT",
            content_type: "product",
        });
    },

    addToCart: (product: { id: string; name: string; price: number; quantity: number }) => {
        dl("add_to_cart", {
            ecommerce: {
                items: [{ item_id: product.id, item_name: product.name, price: product.price, quantity: product.quantity }],
            },
        });
        window.fbq?.("track", "AddToCart", {
            content_ids: [product.id],
            content_name: product.name,
            value: product.price * product.quantity,
            currency: "BDT",
        });
    },

    initiateCheckout: (items: { id: string; name: string; price: number; quantity: number }[], total: number) => {
        dl("begin_checkout", {
            ecommerce: {
                value: total,
                currency: "BDT",
                items: items.map(i => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity })),
            },
        });
        window.fbq?.("track", "InitiateCheckout", {
            value: total,
            currency: "BDT",
            num_items: items.reduce((s, i) => s + i.quantity, 0),
        });
    },

    addPaymentInfo: (total: number, paymentMethod: string) => {
        dl("add_payment_info", {
            ecommerce: { value: total, currency: "BDT", payment_type: paymentMethod },
        });
        window.fbq?.("track", "AddPaymentInfo");
    },

    purchase: (orderId: string, total: number, items: { id: string; name: string; price: number; quantity: number }[]) => {
        dl("purchase", {
            ecommerce: {
                transaction_id: orderId,
                value: total,
                currency: "BDT",
                items: items.map(i => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity })),
            },
        });
        window.fbq?.("track", "Purchase", {
            value: total,
            currency: "BDT",
            content_ids: items.map(i => i.id),
            contents: items.map(i => ({ id: i.id, quantity: i.quantity })),
            content_type: "product",
        });
        // Google Ads conversion
        window.gtag?.("event", "conversion", {
            send_to: "AW-CONVERSION_ID/CONVERSION_LABEL",
            value: total,
            currency: "BDT",
            transaction_id: orderId,
        });
    },

    search: (searchTerm: string) => {
        dl("search", { search_term: searchTerm });
        window.fbq?.("track", "Search", { search_string: searchTerm });
    },

    ctaClick: (ctaName: string, location: string) => {
        dl("cta_click", { cta_name: ctaName, cta_location: location });
    },

    formStart: (formName: string) => {
        dl("form_start", { form_name: formName });
        window.fbq?.("track", "Lead");
    },

    leadSubmit: (formName: string) => {
        dl("lead_submit", { form_name: formName });
        window.fbq?.("track", "Lead");
    },

    contactClick: (method: string) => {
        dl("contact_click", { contact_method: method });
        window.fbq?.("track", "Contact");
    },

    scroll: (depth: number) => {
        dl("scroll", { percent_scrolled: depth });
    },

    shareProduct: (platform: string, productId: string, productName: string) => {
        dl("share", { method: platform, content_type: "product", item_id: productId, item_name: productName });
        window.fbq?.("track", "CustomizeProduct");
    },
};
