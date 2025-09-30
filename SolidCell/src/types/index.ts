// Product summary (PLP / search)
export interface IProductClick {
  onProductClick: (product: ProductDetailDTO) => void | null;
}

export interface ProductCardDTO {
  id: string;
  slug: string;
  title: string;
  brand: string;
  images: string[];
  price_ils: number;
  sale_price_ils?: number;
  rating?: number;
  tags?: string[]; // e.g., 'magsafe', 'kosher'
  compat?: string[]; // e.g., ["iPhone 16", "Galaxy S25"]
}

// Product detail (PDP)
export interface ProductDetailDTO extends ProductCardDTO {
  sku: string;
  warrantyMonths?: number;
  importerType?: "official" | "parallel";
  specs: Record<string, string | number | boolean>;
  inTheBox?: string[];
  shippingOptions: Array<"courier" | "locker" | "pickup">;
  returnPolicyUrl: string;
  radiationInfoUrl?: string; // phones only – link to your page or MOH page
}

// Order (checkout)
export interface OrderDTO {
  id: string;
  items: Array<{ productId: string; qty: number; priceILS: number }>;
  shippingMethod: "courier" | "locker";
  address: {
    city: string;
    street: string;
    number: string;
    apt?: string;
    zip?: string;
  };
  totals: {
    subtotalILS: number;
    shippingILS: number;
    vatILS: number;
    grandTotalILS: number;
  };
  payment: {
    method: "card" | "bit" | "applepay" | "googlepay";
    installments?: number;
    pspTxnId?: string;
  };
  invoiceUrl?: string;
}

export interface CartItem {
  product: ProductDetailDTO;
  quantity: number;
}

export interface CartContextType {
  items: CartItem[];
  addToCart: (product: ProductDetailDTO, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getItemCount: () => number;
}

export interface FilterState {
  brands: string[];
  priceRange: [number, number];
  categories: string[];
  features: string[];
  sortBy: "price-asc" | "price-desc" | "newest" | "popularity";
}

export type IPhone = {
  id?: string;
  slug: string;
  title: string;
  brand: string;
  images: string[];
  priceILS: number;
  salePriceILS?: number;
  rating?: number;
  tags: string[];
  compat: string[];
  sku: string;
  warrantyMonths: number;
  importerType: "official" | "parallel";
  specs: Record<string, string>;
  inTheBox: string[];
  shippingOptions: string[];
  returnPolicyUrl: string;
  radiationInfoUrl: string;
};

// types/phoneCase.ts
export type IPhoneCase = {
  id?: string;
  slug: string;
  title: string;
  brand: string;
  images: string[];
  priceILS: number;
  salePriceILS?: number;
  rating?: number;
  tags: string[];
  compat: string[]; // phone model names it fits
  sku: string;
  warrantyMonths: number;
  importerType: "official" | "parallel";
  specs: Record<string, string>;
  inTheBox: string[];
  shippingOptions: string[];
  returnPolicyUrl?: string;
};
