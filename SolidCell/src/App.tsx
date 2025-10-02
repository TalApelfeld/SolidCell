import { CheckoutPage } from "./pages/CheckoutPage";
import { CartProvider } from "./context/CartContext";
import { Navigate, Route, Routes } from "react-router";
import Layout from "./Layout/Layout";
import HomePage from "./pages/HomePage";
import LegalPage from "./pages/LegalPages";
import CategoryPage from "./pages/CategoryPage";
import Cases from "./pages/Cases";
import AudioPage from "./pages/AudioPage";
import Favourites from "./pages/Favourites";
import FavouritesProvider from "./ContextProviders/FavouritesContextProvider";

function App() {
  return (
    <CartProvider>
      <FavouritesProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="home" replace />} />

            <Route path="/home" element={<HomePage />} />
            <Route path="/legal" element={<LegalPage type="returns" />} />
            <Route path="/checkout" element={<CheckoutPage />} />

            <Route path="/favourites" element={<Favourites />} />
            <Route path="/phones" element={<CategoryPage />} />
            <Route path="/cases" element={<Cases />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/audio" element={<AudioPage />} />
          </Route>
        </Routes>
      </FavouritesProvider>
    </CartProvider>
  );
}

export default App;
