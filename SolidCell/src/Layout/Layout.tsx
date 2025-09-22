import { NavLink, Outlet } from "react-router";
import { Footer } from "../components/layout/Footer";
import { Header } from "../components/layout/Header";
import { TopBarPromo } from "../components/layout/TopBarPromo";
import { useState } from "react";
import { Cart } from "../components/cart/Cart";
import { SearchModal } from "../components/search/SearchModal";
import { ProductDetailDTO } from "../types";
import { ProductModal } from "../components/product/ProductModal";

export default function Layout() {
  const [selectedProduct, setSelectedProduct] =
    useState<ProductDetailDTO | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  function handleProductClick(product: ProductDetailDTO) {
    setSelectedProduct(product);
  }

  function onCloseHandle() {
    setSelectedProduct(null);
  }

  return (
    <div className="min-h-screen bg-gray-50 " dir="rtl">
      <TopBarPromo />

      {/*//// Header - search, Cart */}
      <Header
        onCartClick={() => setIsCartOpen(true)}
        onSearchClick={() => setIsSearchOpen(true)}
      />

      {/*//// main data of page */}
      <main>
        <Outlet
          context={{
            onProductClick: handleProductClick,
          }}
        />
      </main>

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        setClickedProduct={handleProductClick}
      />

      {/*//// Cart */}
      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={() => {
          setIsCartOpen(false);
        }}
      />

      {/* Selected product Modal */}
      {selectedProduct && (
        <ProductModal product={selectedProduct} closeModal={onCloseHandle} />
      )}

      {/* Navigation Demo Panel - Remove in production */}
      <div className="fixed bottom-4 left-4 bg-white p-4 rounded-lg shadow-lg text-sm ">
        <h4 className="font-bold mb-2">ניווט לדמו:</h4>
        <div className="space-y-1">
          <NavLink to={"home"}>
            <button className="block text-blue-600 hover:underline">
              דף הבית
            </button>
          </NavLink>

          <NavLink to={"phones"}>
            <button className="block text-blue-600 hover:underline">
              קטגוריית טלפונים
            </button>
          </NavLink>

          <NavLink to={"legal"}>
            <button className="block text-blue-600 hover:underline">
              ביטול עסקה
            </button>
          </NavLink>
        </div>
      </div>

      {/*//// Footer */}
      <Footer />
    </div>
  );
}
