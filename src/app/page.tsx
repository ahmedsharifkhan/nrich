import { Metadata } from "next";
import HomePage from "./(home)/home/page";

export const metadata: Metadata = {
  title: "NRICH - Fashion & Lifestyle Store | সেরা ফ্যাশন স্টোর",
  description: "NRICH - বাংলাদেশের সেরা অনলাইন ফ্যাশন স্টোর। সেরা মানের পোশাক, জুতা ও আনুষঙ্গিক পণ্য দ্রুত ডেলিভারিতে পান। Cash on Delivery সুবিধা।",
  keywords: ["NRICH", "fashion", "online shop", "Bangladesh", "clothing", "dress", "shoes", "accessories", "online shopping"],
  openGraph: {
    title: "NRICH - Fashion & Lifestyle Store",
    description: "বাংলাদেশের সেরা অনলাইন ফ্যাশন স্টোর। সেরা মানের পোশাক দ্রুত ডেলিভারিতে পান।",
    type: "website",
    locale: "bn_BD",
    siteName: "NRICH",
  },
  twitter: {
    card: "summary_large_image",
    title: "NRICH - Fashion & Lifestyle Store",
    description: "বাংলাদেশের সেরা অনলাইন ফ্যাশন স্টোর।",
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "https://nrich.com" },
};

export default function Home() {
  return (
    <div>
      <main>
        <HomePage />
      </main>
    </div>
  );
}
