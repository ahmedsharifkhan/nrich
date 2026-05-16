import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const PRODUCTS = [
    { id: 1,  imageSrc: "/assets/images/sunglass/0RB3025__919648__STD__shad__cfr.avif", name: "Aviator Classic — Gold / G-15 Green",     price: 5500, discount: 0,  category: "Classic",    description: "আইকনিক এভিয়েটর ক্লাসিক সানগ্লাস। পলিশড আরিস্তা গোল্ড ফ্রেম ও G-15 গ্রিন লেন্স সহ ১০০% UV400 সুরক্ষা। ১৯৩৭ সাল থেকে চলে আসা কালজয়ী ডিজাইন।" },
    { id: 2,  imageSrc: "/assets/images/sunglass/0RB3025__L0205__STD__shad__cfr.avif",   name: "Aviator Classic — Black / Crystal Green", price: 5500, discount: 0,  category: "Classic",    description: "শাইনি ব্ল্যাক মেটাল ফ্রেম ও ক্রিস্টাল গ্রিন লেন্স সহ এভিয়েটর ক্লাসিক। আধুনিক চেহারায় চিরন্তন ডিজাইন।" },
    { id: 3,  imageSrc: "/assets/images/sunglass/0RB3025__919648__STD__shad__fr.avif",   name: "Aviator Gold — Polarized Lens",           price: 7500, discount: 0,  category: "Polarized",  description: "গোল্ড ফ্রেম ও পোলারাইজড লেন্স সহ প্রিমিয়াম এভিয়েটর। তীব্র সূর্যের আলো ও রাস্তার ঝলকানি থেকে সর্বোচ্চ সুরক্ষা।" },
    { id: 4,  imageSrc: "/assets/images/sunglass/0RB3025__L0205__STD__shad__fr.avif",   name: "Aviator Black — Polarized Lens",          price: 7500, discount: 0,  category: "Polarized",  description: "ব্ল্যাক ফ্রেম ও পোলারাইজড লেন্স সহ এভিয়েটর। পানির উপরিভাগ, রাস্তা ও তুষার থেকে প্রতিফলিত আলো শোষণ করে।" },
    { id: 5,  imageSrc: "/assets/images/sunglass/0RB3025__919648__STD__shad__lt.avif",  name: "Aviator Large Metal — Gold 62mm",         price: 6200, discount: 15, category: "Large Metal", description: "৬২mm বড় লেন্স সহ গোল্ড এভিয়েটর লার্জ মেটাল। বড় ফ্রেম বেশি কভারেজ দেয়। অ্যাডজাস্টেবল নোজ প্যাড সহ।" },
    { id: 6,  imageSrc: "/assets/images/sunglass/0RB3025__L0205__STD__shad__lt.avif",   name: "Aviator Large Metal — Black 62mm",        price: 6200, discount: 15, category: "Large Metal", description: "৬২mm বড় লেন্স সহ ব্ল্যাক এভিয়েটর লার্জ মেটাল। মেটাল ব্রিজ ও স্প্রিং হিঞ্জ সহ।" },
    { id: 7,  imageSrc: "/assets/images/sunglass/0RB3025__919648__STD__shad__qt.avif",  name: "Aviator Gold — Premium Edition",          price: 9500, discount: 10, category: "Premium",    description: "প্রিমিয়াম গোল্ড কালেকশন। গোল্ড-প্লেটেড ফ্রেম ও প্রিমিয়াম গ্র্যাডিয়েন্ট লেন্স। গিফট করার জন্য সেরা পছন্দ।" },
    { id: 8,  imageSrc: "/assets/images/sunglass/0RB3025__L0205__STD__shad__qt.avif",   name: "Aviator Black — Premium Edition",         price: 9500, discount: 10, category: "Premium",    description: "প্রিমিয়াম ব্ল্যাক কালেকশন। স্টেইনলেস স্টিল ফ্রেম ও প্রিমিয়াম ডার্ক লেন্স। সীমিত সংস্করণ।" },
    { id: 9,  imageSrc: "/assets/images/sunglass/0RB3025__919648__STD__shad__al2.avif", name: "Aviator Classic Gold — 58mm Standard",    price: 5500, discount: 20, category: "Aviator",    description: "৫৮mm স্ট্যান্ডার্ড সাইজ গোল্ড এভিয়েটর। সব ধরনের মুখের আকৃতিতে মানানসই। নাইলন লেন্স ও মেটাল ফ্রেম।" },
    { id: 10, imageSrc: "/assets/images/sunglass/0RB3025__L0205__STD__shad__al2.avif",  name: "Aviator Classic Black — 58mm Standard",   price: 5500, discount: 20, category: "Aviator",    description: "৫৮mm স্ট্যান্ডার্ড সাইজ ব্ল্যাক এভিয়েটর। ক্লাসিক টিয়ারড্রপ শেইপ। হালকা ওজনের মেটাল ফ্রেম।" },
    { id: 11, imageSrc: "/assets/images/sunglass/0RB3025__919648__STD__shad__bk.avif",  name: "Aviator Heritage Gold — Limited",         price: 8200, discount: 0,  category: "Heritage",   description: "১৯৩৭ সালে মার্কিন বিমানবাহিনীর পাইলটদের জন্য তৈরি ঐতিহাসিক ডিজাইন। গোল্ড হেরিটেজ কালেকশন — সীমিত সংস্করণ।" },
    { id: 12, imageSrc: "/assets/images/sunglass/0RB3025__L0205__STD__shad__bk.avif",   name: "Aviator Heritage Black — Limited",        price: 8200, discount: 0,  category: "Heritage",   description: "ব্ল্যাক হেরিটেজ কালেকশন। মিলিটারি অনুপ্রাণিত আইকনিক ডিজাইন — দশকের পর দশক ধরে ফ্যাশন জগতে রাজত্ব করছে।" },
];

async function main() {
    console.log("Seeding sunglass products...");
    for (const product of PRODUCTS) {
        await prisma.product.upsert({
            where: { id: product.id },
            update: {
                name: product.name,
                description: product.description,
                price: product.price,
                discount: product.discount,
                category: product.category,
                imageSrc: product.imageSrc,
            },
            create: {
                id: product.id,
                name: product.name,
                description: product.description,
                price: product.price,
                discount: product.discount,
                category: product.category,
                imageSrc: product.imageSrc,
            },
        });
    }
    console.log(`✅ Seeded ${PRODUCTS.length} sunglass products.`);
}

main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());
