import "lightgallery/css/lightgallery.css";
import "lightgallery/css/lg-zoom.css";
import "lightgallery/css/lg-thumbnail.css";
import "lightgallery/css/lg-autoplay.css";
import "lightgallery/css/lg-fullscreen.css";
import "lightgallery/css/lg-share.css";

import '../../public/assets/icons/iconly/index.min.css';
import '../../public/assets/vendor/swiper/swiper-bundle.min.css'
import '../../public/assets/vendor/animate/animate.css'
import '../../public/assets/css/style.css'
import '../../public/assets/css/skin/skin-1.css'

import type { Metadata } from "next";
import Script from "next/script";
import ClientLayout from "./ClientLayout";

const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || "";
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";

export const metadata: Metadata = {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://nrich.com"),
    title: {
        default: "NRICH Eyewear — প্রিমিয়াম সানগ্লাস | Sunglasses Store Bangladesh",
        template: "%s | NRICH Eyewear",
    },
    description: "NRICH Eyewear Bangladesh-এ পাবেন সেরা মানের সানগ্লাস। Aviator, Polarized, Classic কালেকশন। ১০০% UV400 সুরক্ষা। ক্যাশ অন ডেলিভারি। সারাদেশে শিপিং।",
    keywords: ["sunglasses", "sunglass", "aviator", "polarized", "eyewear", "Bangladesh", "সানগ্লাস", "রেব্যান", "চশমা", "অনলাইন শপ"],
    authors: [{ name: "NRICH Eyewear" }],
    creator: "NRICH Eyewear",
    openGraph: {
        type: "website",
        locale: "bn_BD",
        siteName: "NRICH Eyewear",
        title: "NRICH Eyewear — প্রিমিয়াম সানগ্লাস Bangladesh",
        description: "সেরা মানের Aviator ও Polarized সানগ্লাস — ক্যাশ অন ডেলিভারি সারাদেশে।",
    },
    twitter: {
        card: "summary_large_image",
        title: "NRICH Eyewear — সানগ্লাস",
        description: "প্রিমিয়াম সানগ্লাস কালেকশন — ক্যাশ অন ডেলিভারি সারাদেশে",
    },
    robots: {
        index: true,
        follow: true,
        googleBot: { index: true, follow: true },
    },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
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
                <ClientLayout>
                    {children}
                </ClientLayout>
            </body>
        </html>
    );
}
