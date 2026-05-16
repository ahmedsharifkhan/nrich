import Link from "next/link";
import IMAGES from "../constant/theme";
import Image, { StaticImageData } from "next/image";

interface propsValue {
    id: number;
    name: string;
    image: string | StaticImageData;
    price: number;
    discount: number;
    star?: string;
}

const SaleDiscountShopCard = ({ id, name, image, price, discount, star }: propsValue) => {
    const originalPrice = Math.round(price / (1 - discount / 100));
    return (
        <div className="shop-card style-3">
            <div className="dz-media">
                <Link href={`/product/${id}`}>
                    <Image src={image} alt={name} width={300} height={360} style={{ width: "100%", height: "auto", objectFit: "cover" }} />
                </Link>
            </div>
            <div className="dz-content">
                <div>
                    {star === "star" ?
                        <span className="sale-title text-success">Free delivery</span>
                        :
                        <span className="sale-title">up to {discount}% off</span>
                    }
                    <h6 className="title"><Link href={`/product/${id}`}>{name}</Link></h6>
                </div>
                <h6 className="price">
                    ৳{price}
                    <del>৳{originalPrice}</del>
                </h6>
            </div>
            {star === "star" ? <span className="sale-badge">50%<br />Sale <Image src={IMAGES.starpng} alt="" /></span> : ''}
        </div>
    );
};

export default SaleDiscountShopCard;
