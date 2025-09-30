import { useState } from "react";
import {
  X,
  Star,
  ShoppingCart,
  Truck,
  RotateCcw,
  Shield,
  Minus,
  Plus,
} from "lucide-react";
import { ProductDetailDTO } from "../../types";
import { useCart } from "../../hooks/useCart";

interface ProductModalProps {
  product: ProductDetailDTO;
  closeModal: (selectedItem: null) => void;
}

export const ProductModal = ({ product, closeModal }: ProductModalProps) => {
  const { addToCart } = useCart();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("specs");

  const hasDiscount =
    product.sale_price_ils && product.sale_price_ils < product.price_ils;
  const displayPrice = product.sale_price_ils || product.price_ils;

  // if (!isOpen) return null;

  const handleAddToCart = () => {
    addToCart(product, quantity);
    closeModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        <div
          className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={() => closeModal(null)}
        />

        <div className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
          {/* Close Button */}
          <button
            onClick={() => closeModal(null)}
            className="absolute top-4 right-4 z-10 p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-0 h-full">
            {/* Product Images */}
            <div className="p-6 bg-gray-50">
              <div className="space-y-4">
                <div className="aspect-square bg-white rounded-xl overflow-hidden">
                  <img
                    src={product.images[selectedImage]}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {product.images.length > 1 && (
                  <div className="flex gap-2">
                    {product.images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                          selectedImage === index
                            ? "border-blue-500"
                            : "border-gray-200"
                        }`}
                      >
                        <img
                          src={image}
                          alt={`${product.title} ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Product Info */}
            <div className="flex flex-col h-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 space-y-6">
                {/* Header */}
                <div className="space-y-2">
                  <p className="text-gray-500 font-medium">{product.brand}</p>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {product.title}
                  </h1>

                  {product.rating && (
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm text-gray-600">
                        {product.rating}
                      </span>
                    </div>
                  )}
                </div>

                {/* Price */}
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-3xl text-gray-900">
                      ₪{displayPrice.toLocaleString()}
                    </span>
                    {hasDiscount && (
                      <span className="text-lg text-gray-500 line-through">
                        ₪{product.price_ils.toLocaleString()}
                      </span>
                    )}
                  </div>
                  {displayPrice >= 500 && (
                    <p className="text-sm text-gray-600">
                      או {Math.ceil(displayPrice / 6)} ₪/חודש ב-6 תשלומים ללא
                      ריבית
                    </p>
                  )}
                </div>

                {/* Quantity & Add to Cart */}
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-gray-700">
                      כמות:
                    </span>
                    <div className="flex items-center border border-gray-300 rounded-lg">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="p-2 hover:bg-gray-50 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-4 py-2 min-w-[3rem] text-center">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="p-2 hover:bg-gray-50 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    <span>הוסף לעגלה</span>
                  </button>
                </div>

                {/* Delivery & Returns */}
                <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <Truck className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="font-medium text-sm">משלוח עד הבית</p>
                      <p className="text-xs text-gray-600">1-3 ימי עסקים</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <RotateCcw className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="font-medium text-sm">החזרה תוך 14 ימים</p>
                      <p className="text-xs text-gray-600">
                        לפי חוק מכירה מרחוק
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-purple-600" />
                    <div>
                      <p className="font-medium text-sm">
                        אחריות {product.warrantyMonths} חודשים
                      </p>
                      <p className="text-xs text-gray-600">
                        יבואן{" "}
                        {product.importerType === "official" ? "רשמי" : "מקביל"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-t">
                <div className="flex">
                  <button
                    onClick={() => setActiveTab("specs")}
                    className={`flex-1 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === "specs"
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    מפרט טכני
                  </button>
                  <button
                    onClick={() => setActiveTab("inbox")}
                    className={`flex-1 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === "inbox"
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    מה באריזה
                  </button>
                </div>

                <div className="p-4 max-h-48 overflow-y-auto">
                  {activeTab === "specs" && (
                    <div className="space-y-3">
                      {Object.entries(product.specs).map(([key, value]) => (
                        <div key={key} className="flex justify-between text-sm">
                          <span className="text-gray-600">{key}</span>
                          <span className="font-medium text-gray-900">
                            {value}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === "inbox" && product.inTheBox && (
                    <ul className="space-y-2">
                      {product.inTheBox.map((item, index) => (
                        <li
                          key={index}
                          className="text-sm text-gray-700 flex items-center gap-2"
                        >
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
