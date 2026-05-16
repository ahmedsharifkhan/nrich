"use client";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import Link from "next/link";
import Image from "next/image";
import { PRODUCTS } from "@/constant/products";

const FeaturedNowSlider = () => {
    return (
        <Swiper
            speed={1000}
            loop={true}
            parallax={true}
            slidesPerView={3}
            spaceBetween={30}
            watchSlidesProgress={true}
            autoplay={{ delay: 2500 }}
            modules={[Autoplay]}
            breakpoints={{
                1400: { slidesPerView: 3 },
                1024: { slidesPerView: 2 },
                991:  { slidesPerView: 2 },
                767:  { slidesPerView: 1.5 },
                600:  { slidesPerView: 1 },
                575:  { slidesPerView: 1 },
                340:  { slidesPerView: 1, centeredSlides: true },
            }}
            className="swiper swiper-product2 swiper-visible"
        >
            {PRODUCTS.map((product) => (
                <SwiperSlide key={product.id}>
                    <div className="shop-card style-4">
                        <div className="dz-media">
                            <Link href={`/product/${product.id}`}>
                                <Image src={product.imageSrc} alt={product.name} width={400} height={500} style={{ width: "100%", height: "auto", objectFit: "cover" }} />
                            </Link>
                        </div>
                        <div className="dz-content">
                            <div>
                                <h6 className="title"><Link href={`/product/${product.id}`}>{product.name}</Link></h6>
                                <span className="sale-title">Up to {product.discount}% Off</span>
                            </div>
                            <div className="d-flex align-items-center">
                                <h6 className="price">৳{product.price}<del>৳{Math.round(product.price / (1 - product.discount / 100))}</del></h6>
                                <span className="review"><i className="fa-solid fa-star" />(2k Review)</span>
                            </div>
                        </div>
                    </div>
                </SwiperSlide>
            ))}
        </Swiper>
    );
};

export default FeaturedNowSlider;
