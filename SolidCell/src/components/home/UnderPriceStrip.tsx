import { ArrowLeft } from "lucide-react";
import { mockProducts } from "../../data/products";
import { ProductCard } from "../product/ProductCard";

export default function UnderPriceStrip() {
  const underBudgetProducts = mockProducts.filter((product) => {
    const price = product.salePriceILS || product.priceILS;
    return price < 199;
  });
  return (
    <div className="bg-yellow-50 py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">מתחת ל-₪199</h2>
          <p className="text-gray-600 text-lg">
            אביזרים איכותיים במחירים נוחים
          </p>
        </div>

        {underBudgetProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {underBudgetProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">בקרוב מוצרים חדשים במחירים מעולים</p>
          </div>
        )}

        <div className="text-center mt-8">
          <a
            href="/category/under-199"
            className="inline-flex items-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-6 py-3 rounded-xl font-semibold transition-colors"
          >
            <span>צפה בכל המוצרים</span>
            <ArrowLeft className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
