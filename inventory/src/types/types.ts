// types/phone.ts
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
