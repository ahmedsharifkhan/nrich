"use client";
import Link from "next/link";
import IMAGES, { SVGICON } from "../../constant/theme";
import HottestSliderBlog from "./HottestSliderBlog";
import Image from "next/image";
import { PRODUCTS } from "@/constant/products";

const HottestBlog = () => {
    const mapProducts = PRODUCTS.slice(0, 3);
    const designs = ['area-box1', 'area-box2', 'area-box3'];

    return (
        <div className="row align-items-start">
            <div className="col-xl-7 col-lg-12 col-md-12">
                <div className="map-area">
                    <Image src={IMAGES.map2} alt="product" />
                    <div className="map-line" id="map-line" style={{ height: '100%' }}>
                        <Image src={IMAGES.mapline} alt="product" />
                    </div>
                    <div className="loction-b" dangerouslySetInnerHTML={{__html: SVGICON.locationSvgB}}></div>
                    <div className="loction-center" dangerouslySetInnerHTML={{__html: SVGICON.KiloMeterSvg}}></div>
                    <div className="loction-a" dangerouslySetInnerHTML={{__html: SVGICON.locationSvgA}}></div>
                    {mapProducts.map((product, i) => (
                        <div className={`animated ${designs[i]}`} key={product.id}>
                            <div className="shop-card style-7">
                                <div className="dz-media">
                                    <Link href={`/product/${product.id}`}>
                                        <Image src={product.imageSrc} alt={product.name} width={150} height={180} style={{ width: "100%", height: "auto", objectFit: "cover" }} />
                                    </Link>
                                </div>
                                <div className="dz-content">
                                    <h5 className="title"><Link href={`/product/${product.id}`}>{product.name}</Link></h5>
                                    <span className="sale-title">up to {product.discount}% off</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="col-xl-5 col-lg-12 col-md-12 custom-width">
                <div className="section-head style-1 d-lg-flex align-items-end justify-content-between">
                    <div className="left-content">
                        <h2 className="title">Discovering the Hottest Nearby Destinations in Your Area</h2>
                        <p className="text-capitalize text-secondary m-0">Up to 60% off + up to $107 cashBACK</p>
                    </div>
                    <Link href="/shop-standard" className="text-secondary font-14 d-flex align-items-center gap-1 m-b15">See All
                        <i className="icon feather icon-chevron-right font-18" />
                    </Link>
                </div>
                <HottestSliderBlog />
            </div>
        </div>
    );
};

export default HottestBlog;
