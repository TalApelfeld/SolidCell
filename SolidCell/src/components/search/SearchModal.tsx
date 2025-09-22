import { useState, useEffect } from "react";
import { Search, X } from "lucide-react";
import { ProductDetailDTO } from "../../types";
import { mockProducts } from "../../data/products";
import { ProductCard } from "../product/ProductCard";

interface SearchModalProps {
  isOpen: boolean;
  setClickedProduct: (product: ProductDetailDTO) => void;
  onClose: () => void;
}

export const SearchModal = ({
  isOpen,
  onClose,
  setClickedProduct,
}: SearchModalProps) => {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState<string | null>(null);
  const [results, setResults] = useState<ProductDetailDTO[]>([]);

  async function getEsQuery(query: string) {
    try {
      //// inventory endpoint
      const res = await fetch("http://localhost:3002/");
    } catch (error) {
      console.log(error);
    }
  }

  // Update `debouncedQuery` only after 1 second of no typing
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 1000);

    // Cleanup if user keeps typing
    return () => {
      clearTimeout(handler);
    };
  }, [query]);

  useEffect(() => {
    if (debouncedQuery) {
      getEsQuery(debouncedQuery);
    }
  }, [debouncedQuery]);

  useEffect(() => {
    if (query.length >= 2) {
      const filtered = mockProducts.filter(
        (product) =>
          product.title.toLowerCase().includes(query.toLowerCase()) ||
          product.brand.toLowerCase().includes(query.toLowerCase()) ||
          product.tags?.some((tag) =>
            tag.toLowerCase().includes(query.toLowerCase())
          )
      );
      setResults(filtered);
    } else {
      setResults([]);
    }
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-30 bg-accent-50/90 flex flex-col items-center p-8">
      {/* <div
        className="absolute top-0 h-[300px] w-[100%] bg-black bg-opacity-50"
        onClick={onClose}
      /> */}

      {/* Search Header */}

      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="חפש מוצרים..."
            value={query}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setQuery(e.target.value)
            }
            className="w-full pr-12 pl-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-right"
            autoFocus
          />
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Search Results */}
      <div className="  h-[90%] w-[80%] ">
        {query.length < 2 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">הקלד לפחות 2 תווים לחיפוש</p>
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">לא נמצאו תוצאות עבור "{query}"</p>
          </div>
        ) : (
          <div className=" grid grid-cols-1 sm:grid-cols-4 h-[100%] w-[80%] mx-auto gap-4 bg-gray-300/40 overflow-y-auto p-8 rounded-2xl shadow-2xl ">
            {results.map((product) => (
              <div className="mx-auto min-w-[90%]">
                <ProductCard
                  key={product.id}
                  product={product}
                  setClickedProduct={setClickedProduct}
                />
              </div>
            ))}
          </div>
        )}

        {/* {results.length > 6 && (
          <div className="text-center mt-4">
            <p className="text-sm text-gray-500">
              נמצאו {results.length} תוצאות נוספות...
            </p>
          </div>
        )} */}
      </div>
    </div>
  );
};
