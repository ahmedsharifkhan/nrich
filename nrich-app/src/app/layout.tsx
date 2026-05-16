"use client"

import "lightgallery/css/lightgallery.css";
import "lightgallery/css/lg-zoom.css";
import "lightgallery/css/lg-thumbnail.css";
import "lightgallery/css/lg-autoplay.css";
import "lightgallery/css/lg-fullscreen.css";
import "lightgallery/css/lg-share.css";
import "lightgallery/css/lg-zoom.css";

import '../../public/assets/icons/iconly/index.min.css';
import '../../public/assets/vendor/swiper/swiper-bundle.min.css'
import '../../public/assets/vendor/animate/animate.css'
import '../../public/assets/css/style.css'
import '../../public/assets/css/skin/skin-1.css'

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import ScrollToTopButton from "@/constant/ScrollToTopButton";
import dynamic from "next/dynamic";
import Script from "next/script";

const GA4_ID = "G-XXXXXXXXXX";
const META_PIXEL_ID = "XXXXXXXXXXXXXXX";

// ssr: false — prevents ANY localStorage/window access during server-side rendering
const Providers = dynamic(() => import("./Providers"), { ssr: false });

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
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
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Roboto:wght@100;300;400;500;700;900&display=swap" rel="stylesheet" />
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`} strategy="afterInteractive" />
        <Script id="ga4-init" strategy="afterInteractive">{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA4_ID}', { send_page_view: false });
        `}</Script>
        <Script id="meta-pixel" strategy="afterInteractive">{`
          !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${META_PIXEL_ID}');
        `}</Script>
        <noscript><img height="1" width="1" style={{display:"none"}} src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`} alt="" /></noscript>
      </head>
      <body>
        <Providers>
          {children}
          <ScrollToTopButton />
        </Providers>
      </body>
    </html>
  );
}
