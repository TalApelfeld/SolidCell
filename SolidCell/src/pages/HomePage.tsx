import { HeroSection } from "../components/home/HeroSection";
import { PromoTiles } from "../components/home/PromoTiles";
import { BrandsRow } from "../components/home/BrandsRow";
import { ServiceStrip } from "../components/home/ServiceStrip";
import UnderPriceStrip from "../components/home/UnderPriceStrip";
import BestSellers from "../components/home/BestSellers";

export default function HomePage() {
  return (
    <div>
      <HeroSection />
      <PromoTiles />
      <UnderPriceStrip />
      <BestSellers />
      <BrandsRow />
      <ServiceStrip />
    </div>
  );
}
