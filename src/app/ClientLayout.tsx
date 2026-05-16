"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import ScrollToTopButton from "@/constant/ScrollToTopButton";
import Providers from "./Providers";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const path = usePathname();

    useEffect(() => {
        setTimeout(() => {
            const links = document.querySelectorAll('a[href="#"]');
            const handleClick = (event: any) => { event.preventDefault(); };
            links.forEach((link) => { link.addEventListener("click", handleClick); });
        }, 600);
    }, [path]);

    useEffect(() => {
        setTimeout(() => {
            const { WOW } = require("wowjs");
            const wow = new WOW({ boxClass: "wow", animateClass: "animated", offset: 0, mobile: false, once: true, live: false });
            wow.init();
        }, 100);
    }, [path]);

    useEffect(() => {
        if (typeof window === "undefined") return;
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "page_view", page_path: path, page_title: document.title });
        window.fbq?.("track", "PageView");
    }, [path]);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const milestones = new Set<number>();
        const handleScroll = () => {
            const total = document.body.scrollHeight - window.innerHeight;
            if (total <= 0) return;
            const scrolled = Math.round((window.scrollY / total) * 100);
            [25, 50, 75, 90].forEach(m => {
                if (scrolled >= m && !milestones.has(m)) {
                    milestones.add(m);
                    window.dataLayer?.push({ event: "scroll", percent_scrolled: m });
                }
            });
        };
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, [path]);

    return (
        <Providers>
            {children}
            <ScrollToTopButton />
        </Providers>
    );
}
