import { TrendingUp } from "lucide-react";
import { ProductCard } from "../product/ProductCard";
import { ProductDetailDTO } from "../../types";

interface IBestSellersProps {
  products: ProductDetailDTO[];
}

export default function BestSellers({ products }: IBestSellersProps) {
  const bestSellers = products
    .filter((product) => product.rating && product.rating >= 4.5)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 4);

  return (
    <div className="py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <TrendingUp className="w-8 h-8 text-green-500" />
            <h2 className="text-3xl font-bold text-gray-900">הנמכרים ביותר</h2>
          </div>
          <p className="text-gray-600 text-lg">
            המוצרים הפופולריים שהלקוחות שלנו הכי אוהבים
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product, index) => (
            <div key={product.id} className="relative">
              {index === 0 && (
                <div className="absolute -top-3 -right-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold z-10">
                  #1
                </div>
              )}
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
