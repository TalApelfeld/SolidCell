import { ShoppingCart, Star, Trash2 } from "lucide-react";
import { useOutletContext } from "react-router";
import { IProductClick, ProductDetailDTO } from "../../types";
import { useCart } from "../../hooks/useCart";
import { Dispatch, SetStateAction } from "react";
import useAuth from "../../hooks/useAuth";
import useFav from "../../hooks/useFav";

interface FavouritesCardProps {
  product: ProductDetailDTO;
  setProducts: Dispatch<SetStateAction<ProductDetailDTO[]>>;
}

export default function FavouritesCard({
  product,
  setProducts,
}: FavouritesCardProps) {
  const { user } = useAuth();
  const { updateFavourites } = useFav();
  const onProductClick = useOutletContext<IProductClick | null>();
  //   const clickHandler = setClickedProduct ?? onProductClick?.onProductClick;
  const { addToCart } = useCart();
  const hasDiscount =
    product.sale_price_ils && product.sale_price_ils < product.price_ils;

  const displayPrice = product.sale_price_ils || product.price_ils;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    // addToCart(product);
  };

  async function deleteProduct() {
    const res = await fetch(
      `http://localhost:8000/inventory/favourites?userId=${user?.id}&sku=${product.sku}`,
      {
        method: "DELETE",
      }
    );
    const data = await res.json();

    updateFavourites(data);

    if (res.ok) setProducts(data);
  }

  return (
    <div
      className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer 
      group border border-gray-100 overflow-hidden flex items-center"
    >
      {/* Image Container */}
      <div className="relative overflow-hidden bg-gray-50">
        <img
          src={"/galaxy.webp"}
          //   alt={product.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Discount Badge */}
        {hasDiscount && (
          <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-lg text-xs font-semibold">
            -
            {Math.round(
              ((product.price_ils - displayPrice) / product.price_ils) * 100
            )}
            %
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Brand */}
        <p className="text-sm text-gray-500 font-medium">{product.brand}</p>

        {/* Title */}
        <h3 className="font-semibold text-gray-900 line-clamp-2 leading-tight group-hover:text-blue-600 transition-colors">
          {product.title}
        </h3>

        {/* Tags */}
        {product.tags && product.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {product.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-full font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Rating */}
        {product.rating && (
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm text-gray-600">{product.rating}</span>
          </div>
        )}

        {/* Price */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xl text-gray-900">
              ₪{product.price_ils}
            </span>
          </div>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-4 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>הוסף לעגלה</span>
        </button>
      </div>

      <button
        onClick={deleteProduct}
        className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors h-[70px]"
      >
        <Trash2 className="w-7 " />
      </button>
    </div>
  );
}
