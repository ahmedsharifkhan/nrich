import SaleDiscountShopCard from "../../components/SaleDiscountShopCard";
import { PRODUCTS } from "@/constant/products";

const ShortListBlog = () => {
    const featured = PRODUCTS.slice(4, 8);
    return (
        <div className="row">
            {featured.map((product) => (
                <div className="col-lg-6 col-md-6 col-sm-6 m-b30" key={product.id}>
                    <SaleDiscountShopCard
                        id={product.id}
                        image={product.imageSrc}
                        name={product.name}
                        price={product.price}
                        discount={product.discount}
                    />
                </div>
            ))}
        </div>
    );
};

export default ShortListBlog;
