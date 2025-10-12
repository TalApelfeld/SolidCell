import { useEffect, useMemo, useState } from "react";
import { FilterState, ProductDetailDTO } from "../types";
import { Filter } from "lucide-react";
import { FilterPanel } from "../components/filter/FilterPanel";
import { ProductCard } from "../components/product/ProductCard";

const host =
  location.hostname === "localhost" ? "localhost" : location.hostname;

export default function Cases() {
  const [cases, setCases] = useState<ProductDetailDTO[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    brands: [],
    priceRange: [0, 10000],
    categories: [],
    features: [],
    sortBy: "popularity",
  });

  async function getPhoneCases() {
    try {
      const res = await fetch(
        `http://${host}:8000/inventory/products/phoneCases`
      );
      const data = await res.json();
      setCases(data);
      console.log(data);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    getPhoneCases();
  }, []);

  const filteredProducts = useMemo(() => {
    let filtered = [...cases];

    // Apply filters
    if (filters.brands.length > 0) {
      filtered = filtered.filter((p) => filters.brands.includes(p.brand));
    }

    if (filters.categories.length > 0) {
      // This would filter by actual category in real implementation
    }

    if (filters.features.length > 0) {
      filtered = filtered.filter((p) =>
        p.tags?.some((tag) => filters.features.includes(tag))
      );
    }

    // Apply sorting
    switch (filters.sortBy) {
      case "price-asc":
        filtered.sort(
          (a, b) =>
            (a.sale_price_ils || a.price_ils) -
            (b.sale_price_ils || b.price_ils)
        );
        break;
      case "price-desc":
        filtered.sort(
          (a, b) =>
            (b.sale_price_ils || b.price_ils) -
            (a.sale_price_ils || a.price_ils)
        );
        break;
      case "newest":
        // Would sort by creation date in real implementation
        break;
      case "popularity":
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
    }

    return filtered;
  }, [filters, cases]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-gray-900">כיסויים והגנה</h1>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span>סינון</span>
            </button>
          </div>

          <p className="text-gray-600">
            נמצאו {filteredProducts.length} מוצרים
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Desktop Sidebar Filters */}
          <div className="hidden lg:block">
            <FilterPanel
              filters={filters}
              onFiltersChange={setFilters}
              className="sticky top-8"
            />
          </div>

          {/* Mobile Filters */}
          {showFilters && (
            <div className="lg:hidden col-span-full">
              <FilterPanel filters={filters} onFiltersChange={setFilters} />
            </div>
          )}

          {/* Products Grid */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">
                  לא נמצאו מוצרים התואמים לסינון
                </p>
                <button
                  onClick={() =>
                    setFilters({
                      brands: [],
                      priceRange: [0, 10000],
                      categories: [],
                      features: [],
                      sortBy: "popularity",
                    })
                  }
                  className="mt-4 text-blue-600 hover:underline"
                >
                  אפס סינון
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
