"use client";
import { Swiper, SwiperSlide } from 'swiper/react';
import Link from "next/link";
import { Autoplay } from 'swiper/modules';
import Image from 'next/image';
import { PRODUCTS } from "@/constant/products";

const HottestSliderBlog = () => {
    return (
        <Swiper
            speed={1000}
            loop={true}
            parallax={true}
            slidesPerView={4}
            spaceBetween={30}
            autoplay={{ delay: 2500 }}
            watchSlidesProgress={true}
            modules={[Autoplay]}
            breakpoints={{
                1600: { slidesPerView: 4 },
                1440: { slidesPerView: 3 },
                1300: { slidesPerView: 5 },
                991:  { slidesPerView: 4 },
                767:  { slidesPerView: 2 },
                575:  { slidesPerView: 2 },
                340:  { slidesPerView: 1, centeredSlides: true },
            }}
            className="swiper swiper-shop2 swiper-visible"
        >
            {PRODUCTS.map((product) => (
                <SwiperSlide key={product.id}>
                    <div className="shop-card style-7">
                        <div className="dz-media">
                            <Link href={`/product/${product.id}`}>
                                <Image src={product.imageSrc} alt={product.name} width={200} height={250} style={{ width: "100%", height: "auto", objectFit: "cover" }} />
                            </Link>
                        </div>
                        <div className="dz-content">
                            <h5 className="title"><Link href={`/product/${product.id}`}>{product.name}</Link></h5>
                            <span className="sale-title text-success">up to {product.discount}% off</span>
                        </div>
                    </div>
                </SwiperSlide>
            ))}
        </Swiper>
    );
};

export default HottestSliderBlog;
