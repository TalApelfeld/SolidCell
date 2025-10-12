import { useState } from "react";
import { Search, ShoppingCart, User, Heart, Menu, X } from "lucide-react";

import { categories } from "../../data/products";
import { NavLink } from "react-router";
import useAuth from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";

interface HeaderProps {
  onCartClick: () => void;
  onSearchClick: () => void;
}

export const Header = ({ onCartClick, onSearchClick }: HeaderProps) => {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const { getItemCount } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const itemCount = getItemCount();
  const { login, logout, user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  return (
    <header className="bg-white shadow-md sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>

          {/* Logo */}
          <NavLink to={"home"}>
            <div className="flex items-center btn-press">
              <div className="bg-gradient-to-r from-primary-600 to-purple-600 text-white px-4 py-2 rounded-lg font-bold text-xl">
                SolidCell
              </div>
            </div>
          </NavLink>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {categories.map((category) => (
              <NavLink
                onClick={() => setSelectedCategory(category.id)}
                to={category.url}
                key={category.id}
                className={`text-gray-700 ${
                  selectedCategory === category.id
                    ? "text-primary-600 underline underline-offset-4"
                    : ""
                } hover:text-primary-600 font-medium
                transition-colors duration-200 hover:underline
                underline-offset-4`}
              >
                {category.name}
              </NavLink>
            ))}
          </nav>

          {/* Left Side Icons */}
          <div className="flex items-center gap-4">
            <button
              onClick={onSearchClick}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Search className="w-5 h-5 text-gray-600" />
            </button>

            <NavLink to={"/favourites"}>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors hidden md:block">
                <Heart className="w-5 h-5 text-gray-600" />
              </button>
            </NavLink>

            <button
              onClick={onCartClick}
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ShoppingCart className="w-5 h-5 text-gray-600" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              )}
            </button>

            <button
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors hidden md:block"
              onClick={() => {
                setProfileMenuOpen(!profileMenuOpen);
              }}
            >
              {user ? (
                <img
                  src={`${user.picture}`}
                  width={`36px`}
                  height={`36px`}
                  className="rounded-full"
                />
              ) : (
                <User className="w-5 h-5 text-gray-600" />
              )}

              {profileMenuOpen && (
                <div
                  className="absolute w-[300px] bottom-[-100%] translate-y-[50%] bg-gray-200  rounded-2xl 
                flex flex-col gap-2 justify-center items-center p-2 border-[2px] border-primary-600"
                >
                  <button
                    className="w-[100%] bg-gray-50 rounded-[8px] flex items-center justify-center
                     hover:bg-gray-300 p-1 gap-2 border-[1px] border-black"
                    onClick={login}
                  >
                    Log in with Google
                    <div className="w-[24px] h-[24px]">
                      <img
                        src="/google.svg"
                        alt="google image"
                        width={`100%`}
                      />
                    </div>
                  </button>

                  <button
                    className="w-[200px] p-2 bg-red-500 hover:bg-red-400 rounded-2xl"
                    onClick={logout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t bg-white py-4">
            <nav className="flex flex-col space-y-3">
              {categories.map((category) => (
                <a
                  key={category.id}
                  href={`/category/${category.slug}`}
                  className="text-gray-700 hover:text-blue-600 font-medium py-2 px-4 hover:bg-gray-50 rounded transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {category.name}
                </a>
              ))}
              <div className="border-t pt-3 flex items-center justify-around">
                <button className="flex items-center gap-2 text-gray-600 hover:text-blue-600">
                  <Heart className="w-4 h-4" />
                  <span className="text-sm">רשימת משאלות</span>
                </button>
                <button className="flex items-center gap-2 text-gray-600 hover:text-blue-600">
                  <User className="w-4 h-4" />
                  <span className="text-sm">החשבון שלי</span>
                </button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};
