import { X, Plus, Minus, Trash2 } from "lucide-react";
import { NavLink } from "react-router";
import { useCart } from "../../hooks/useCart";

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export const Cart = ({ isOpen, onClose, onCheckout }: CartProps) => {
  const { items, updateQuantity, removeFromCart, getTotalPrice } = useCart();

  if (!isOpen) return null;

  const totalPrice = getTotalPrice();

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />

      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-xl font-bold text-gray-900">עגלת קניות</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-6">
            {items.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">העגלה ריקה</p>
                <p className="text-sm text-gray-400 mt-2">
                  הוסף מוצרים כדי להתחיל
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => {
                  const displayPrice =
                    item.product.salePriceILS || item.product.price_ils;

                  return (
                    <div
                      key={item.product.id}
                      className="flex gap-4 p-4 border border-gray-200 rounded-xl"
                    >
                      <img
                        src={item.product.images[0]}
                        alt={item.product.title}
                        className="w-16 h-16 object-cover rounded-lg bg-gray-50"
                      />

                      <div className="flex-1 space-y-2">
                        <h3 className="font-medium text-gray-900 line-clamp-2 text-sm leading-tight">
                          {item.product.title}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {item.product.brand}
                        </p>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  item.quantity - 1
                                )
                              }
                              className="p-1 hover:bg-gray-100 rounded transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-sm font-medium w-8 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  item.quantity + 1
                                )
                              }
                              className="p-1 hover:bg-gray-100 rounded transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm">
                              ₪{(displayPrice * item.quantity).toLocaleString()}
                            </span>
                            <button
                              onClick={() => removeFromCart(item.product.id)}
                              className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {items.length > 0 && (
            <div className="border-t p-6 space-y-4 bg-gray-50">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">סה״כ:</span>
                <span className="text-2xl font-bold text-blue-600">
                  ₪{totalPrice.toLocaleString()}
                </span>
              </div>
              <NavLink to={"/checkout"}>
                <button
                  onClick={onCheckout}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-medium transition-colors duration-200"
                >
                  המשך לתשלום
                </button>
              </NavLink>

              <p className="text-xs text-gray-500 text-center">
                משלוח חינם לכל הארץ • החזרה תוך 14 ימים
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
