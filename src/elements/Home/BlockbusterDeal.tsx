"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import Link from "next/link";
import Image from "next/image";
import { PRODUCTS } from "@/constant/products";

const BlockbusterDeal = () => {
    return (
        <Swiper
            speed={1000}
            loop={true}
            parallax={true}
            slidesPerView={4}
            spaceBetween={30}
            watchSlidesProgress={true}
            autoplay={{ delay: 2500 }}
            modules={[Autoplay]}
            className="swiper-four swiper-visible"
            breakpoints={{
                1200: { slidesPerView: 4 },
                1024: { slidesPerView: 4 },
                991:  { slidesPerView: 3 },
                591:  { slidesPerView: 2, spaceBetween: 20 },
                340:  { slidesPerView: 1, spaceBetween: 15 },
            }}
        >
            {PRODUCTS.map((product) => (
                <SwiperSlide key={product.id}>
                    <div className="shop-card style-2">
                        <div className="dz-media about-img">
                            <Link href={`/product/${product.id}`}>
                                <Image src={product.imageSrc} alt={product.name} width={300} height={380} style={{ width: "100%", height: "auto", objectFit: "cover" }} />
                            </Link>
                        </div>
                        <div className="dz-content">
                            <div>
                                <span className="sale-title">up to {product.discount}% off</span>
                                <h5 className="title"><Link href={`/product/${product.id}`}>{product.name}</Link></h5>
                            </div>
                            <h6 className="price">
                                ৳{product.price}
                                <del>৳{Math.round(product.price / (1 - product.discount / 100))}</del>
                            </h6>
                        </div>
                    </div>
                </SwiperSlide>
            ))}
        </Swiper>
    );
};

export default BlockbusterDeal;
