import { HeroSection } from "../components/home/HeroSection";
import { PromoTiles } from "../components/home/PromoTiles";
import { BrandsRow } from "../components/home/BrandsRow";
import { ServiceStrip } from "../components/home/ServiceStrip";
import UnderPriceStrip from "../components/home/UnderPriceStrip";
import BestSellers from "../components/home/BestSellers";
import { useEffect, useState } from "react";
import { ProductDetailDTO } from "../types";

export default function HomePage() {
  const [products, setProducts] = useState<ProductDetailDTO[] | []>([]);

  async function getProducts() {
    try {
      const res = await fetch("http://localhost:8000/inventory/products");
      const data = await res.json();
      setProducts(data.data);
      console.log(data.data);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    getProducts();
  }, []);
  return (
    <div>
      <HeroSection />
      <PromoTiles />
      <UnderPriceStrip products={products} />
      <BestSellers products={products} />
      <BrandsRow />
      <ServiceStrip />
    </div>
  );
}
