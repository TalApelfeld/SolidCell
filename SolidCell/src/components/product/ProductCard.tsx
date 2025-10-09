import { Star, ShoppingCart, Heart } from "lucide-react";
import { IProductClick, ProductDetailDTO } from "../../types";
import { useOutletContext } from "react-router";
import { useCart } from "../../hooks/useCart";
import useAuth from "../../hooks/useAuth";
import { useEffect, useState } from "react";
import useFav from "../../hooks/useFav";

interface ProductCardProps {
  product: ProductDetailDTO;
  setClickedProduct?: (Product: ProductDetailDTO) => void;
}

export const ProductCard = ({
  product,
  setClickedProduct,
}: ProductCardProps) => {
  const { user } = useAuth();
  const { favourites } = useFav();
  const [isFavourite, setIsFavourite] = useState(false);
  const onProductClick = useOutletContext<IProductClick | null>();
  const clickHandler = setClickedProduct ?? onProductClick?.onProductClick;
  const { addToCart } = useCart();
  const hasDiscount =
    product.sale_price_ils && product.sale_price_ils < product.price_ils;

  const displayPrice = product.sale_price_ils || product.price_ils;
  // console.log(displayPrice);
  const [itemAdded, setItemAdded] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product);
  };

  useEffect(() => {
    setIsFavourite(
      favourites.some((obj: ProductDetailDTO) => obj.sku === product.sku)
    );
  }, [favourites]);

  async function addFavourite(product: ProductDetailDTO) {
    const res = await fetch("http://localhost:8000/inventory/favourites", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId: user?.id, sku: product.sku }),
    });

    if (res.ok) setItemAdded(true);
  }

  return (
    <div
      className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer 
      group border border-gray-100 overflow-hidden"
      onClick={() => clickHandler?.(product)}
    >
      {/* Image Container */}
      <div className="relative overflow-hidden bg-gray-50">
        <img
          loading="lazy"
          src={product.images[0]}
          alt={product.title}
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

        {/* Wishlist Button */}
        <button
          className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors opacity-0 group-hover:opacity-100"
          onClick={(e) => {
            e.stopPropagation();
            addFavourite(product);
          }}
        >
          {itemAdded ? (
            <Heart className="w-4 h-4 text-[#FF2400]" fill="#FF2400" />
          ) : isFavourite ? (
            <Heart className="w-4 h-4 text-[#FF2400]" fill="#FF2400" />
          ) : (
            <Heart className="w-4 h-4 text-gray-700" />
          )}
        </button>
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
              ₪
              {displayPrice.toLocaleString("he-IL", {
                style: "currency",
                currency: "ILS",
              })}
            </span>
            {hasDiscount && (
              <span className="text-sm text-gray-500 line-through">
                ₪
                {product!.price_ils.toLocaleString("he-IL", {
                  style: "currency",
                  currency: "ILS",
                })}
              </span>
            )}
          </div>
          {displayPrice >= 500 && (
            <p className="text-xs text-gray-500">
              או {Math.ceil(displayPrice / 6)} ₪/חודש ב-6 תשלומים
            </p>
          )}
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
    </div>
  );
};
