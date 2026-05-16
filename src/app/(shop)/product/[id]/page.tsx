import { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS, getOriginalPrice } from "@/constant/products";
import ProductDetailClient from "./_components/ProductDetailClient";

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const product = PRODUCTS.find(p => p.id === parseInt(id));
    if (!product) return { title: "পণ্য পাওয়া যায়নি" };

    const originalPrice = getOriginalPrice(product);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://nrich.com";
    const discount = product.discount > 0 ? ` — ${product.discount}% ছাড়, মাত্র ৳${product.price}` : ` — ৳${product.price}`;

    return {
        title: product.name,
        description: `${product.description}${discount}. ক্যাশ অন ডেলিভারি। সারাদেশে শিপিং।`,
        openGraph: {
            title: `${product.name} | NRICH Fashion`,
            description: product.description,
            images: [{ url: `${siteUrl}${product.imageSrc}`, width: 600, height: 700, alt: product.name }],
            type: "website",
        },
        twitter: {
            card: "summary_large_image",
            title: product.name,
            description: product.description,
        },
    };
}

export default async function ProductDetailPage({ params }: Props) {
    const { id } = await params;
    const product = PRODUCTS.find(p => p.id === parseInt(id));
    if (!product) notFound();
    return <ProductDetailClient product={product} />;
}
