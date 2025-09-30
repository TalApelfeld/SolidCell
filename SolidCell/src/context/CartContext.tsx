import { createContext, useReducer, ReactNode, useEffect } from "react";
import { CartItem, CartContextType, ProductDetailDTO } from "../types";

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: "SET_ITEMS"; items: CartItem[] }
  | { type: "ADD_TO_CART"; product: ProductDetailDTO; quantity: number }
  | { type: "REMOVE_FROM_CART"; productId: string }
  | { type: "UPDATE_QUANTITY"; productId: string; quantity: number }
  | { type: "CLEAR_CART" };

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case "SET_ITEMS": {
      const items = localStorage.getItem("cartItems");
      if (items) return { items: [...JSON.parse(items)] };
      else return { items: [...state.items] };
    }

    case "ADD_TO_CART": {
      const existingIndex = state.items.findIndex(
        (item) => item.product.id === action.product.id
      );

      if (existingIndex >= 0) {
        let storage;
        const updatedItems = [...state.items];
        updatedItems[existingIndex].quantity += action.quantity;

        const localStorageItems = localStorage.getItem("cartItems");

        if (localStorageItems) {
          console.log(JSON.parse(localStorageItems));
          storage = JSON.parse(localStorageItems) as CartItem[];
          storage[existingIndex].quantity += action.quantity;
        }

        localStorage.setItem("cartItems", JSON.stringify(storage));

        return { items: updatedItems };
      }

      if (existingIndex === -1) {
        localStorage.setItem(
          "cartItems",
          JSON.stringify([
            ...state.items,
            { product: action.product, quantity: action.quantity },
          ])
        );
      }

      return {
        items: [
          ...state.items,
          { product: action.product, quantity: action.quantity },
        ],
      };
    }

    case "REMOVE_FROM_CART": {
      let storage;

      const localStorageItems = localStorage.getItem("cartItems");
      if (localStorageItems) {
        storage = JSON.parse(localStorageItems) as CartItem[];
        const newArr = storage.filter(
          (item) => item.product.id !== action.productId
        );
        localStorage.setItem("cartItems", JSON.stringify(newArr));
      }

      return {
        items: state.items.filter(
          (item) => item.product.id !== action.productId
        ),
      };
    }

    case "UPDATE_QUANTITY":
      if (action.quantity <= 0) {
        let storage;
        const localStorageItems = localStorage.getItem("cartItems");

        if (localStorageItems) {
          storage = JSON.parse(localStorageItems) as CartItem[];
          const newArr = storage.filter(
            (item) => item.product.id !== action.productId
          );
          localStorage.setItem("cartItems", JSON.stringify(newArr));
        }

        return {
          items: state.items.filter(
            (item) => item.product.id !== action.productId
          ),
        };
      } else {
        let storage;
        const localStorageItems = localStorage.getItem("cartItems");
        if (localStorageItems) {
          storage = JSON.parse(localStorageItems) as CartItem[];
          const newArr = storage.map((item) =>
            item.product.id === action.productId
              ? { ...item, quantity: action.quantity }
              : item
          );
          localStorage.setItem("cartItems", JSON.stringify(newArr));
        }
      }

      return {
        items: state.items.map((item) =>
          item.product.id === action.productId
            ? { ...item, quantity: action.quantity }
            : item
        ),
      };

    case "CLEAR_CART": {
      localStorage.setItem("cartItems", JSON.stringify([]));

      return { items: [] };
    }

    default:
      return state;
  }
};

export const CartContext = createContext<CartContextType | undefined>(
  undefined
);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  useEffect(() => {
    const items = localStorage.getItem("cartItems");
    if (items) {
      dispatch({ type: "SET_ITEMS", items: JSON.parse(items) });
    }
  }, []);

  const addToCart = (product: ProductDetailDTO, quantity = 1) => {
    dispatch({ type: "ADD_TO_CART", product, quantity });
  };

  const removeFromCart = (productId: string) => {
    dispatch({ type: "REMOVE_FROM_CART", productId });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    dispatch({ type: "UPDATE_QUANTITY", productId, quantity });
  };

  const clearCart = () => {
    dispatch({ type: "CLEAR_CART" });
  };

  const getTotalPrice = () => {
    return state.items.reduce((total, item) => {
      const price = item.product.salePriceILS || item.product.price_ils;
      return total + price * item.quantity;
    }, 0);
  };

  const getItemCount = () => {
    return state.items.reduce((count, item) => count + item.quantity, 0);
  };

  const value: CartContextType = {
    items: state.items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalPrice,
    getItemCount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
