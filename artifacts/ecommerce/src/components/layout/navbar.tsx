import { Link, useLocation } from "wouter";
import { ShoppingBag, Heart, User, Menu, X, Search, Package } from "lucide-react";
import { useUIStore } from "@/store/use-ui-store";
import { useGetCart } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/utils";
import { useState } from "react";

interface NavbarProps {
  onSearch?: (q: string) => void;
  searchValue?: string;
}

export function Navbar({ onSearch, searchValue = "" }: NavbarProps) {
  const { toggleCart, wishlist } = useUIStore();
  const { data: cart } = useGetCart({ request: { headers: getAuthHeaders() } });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [, setLocation] = useLocation();

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const val = (e.currentTarget.elements.namedItem("q") as HTMLInputElement)?.value;
    if (onSearch) onSearch(val);
    else setLocation(`/?q=${encodeURIComponent(val)}`);
  };

  return (
    <header className="sticky top-0 z-50 w-full shadow-md" style={{ background: '#2874f0' }}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center gap-3 h-14 sm:h-16">
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-1.5 shrink-0 hover:opacity-90 transition-opacity">
            <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
              <span className="text-[#2874f0] font-black text-sm">DF</span>
            </div>
            <div className="hidden sm:block">
              <span className="text-white font-bold text-lg leading-none">DryFruits</span>
              <span className="block text-[10px] text-blue-200 italic leading-none">India's Best</span>
            </div>
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-2xl mx-2">
            <div className="flex items-center bg-white rounded overflow-hidden shadow-sm">
              <input
                name="q"
                type="text"
                defaultValue={searchValue}
                placeholder="Search for dry fruits, nuts, spices..."
                className="flex-1 px-4 py-2 text-sm text-gray-700 outline-none border-none bg-transparent min-w-0"
              />
              <button type="submit" className="px-4 py-2 bg-[#2874f0] hover:bg-blue-700 transition-colors flex items-center gap-1 shrink-0">
                <Search className="w-4 h-4 text-white" />
              </button>
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            <Link href="/admin" className="hidden md:flex items-center gap-1 text-white hover:text-blue-200 transition-colors text-sm font-medium px-2 py-1 rounded hover:bg-blue-700/40">
              Admin
            </Link>

            <Link href="/orders" className="hidden sm:flex flex-col items-center text-white hover:text-blue-200 transition-colors px-2 py-1 rounded hover:bg-blue-700/40 cursor-pointer">
              <Package className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">Orders</span>
            </Link>

            <button 
              onClick={toggleCart}
              className="relative flex flex-col items-center text-white hover:text-blue-200 transition-colors px-2 py-1 rounded hover:bg-blue-700/40"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="hidden sm:block text-[10px] mt-0.5">Cart</span>
              {cart && cart.itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#ff6161] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cart.itemCount > 9 ? '9+' : cart.itemCount}
                </span>
              )}
            </button>

            <Link href="/wishlist" className="relative flex flex-col items-center text-white hover:text-blue-200 transition-colors px-2 py-1 rounded hover:bg-blue-700/40">
              <Heart className="w-5 h-5" />
              <span className="hidden sm:block text-[10px] mt-0.5">Wishlist</span>
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button 
              className="sm:hidden text-white p-1"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="sm:hidden bg-blue-700 border-t border-blue-600 py-2 px-3 flex gap-4">
            <Link href="/orders" className="text-white text-sm flex items-center gap-1.5" onClick={() => setMobileMenuOpen(false)}>
              <Package className="w-4 h-4" /> Orders
            </Link>
            <Link href="/admin" className="text-white text-sm flex items-center gap-1.5" onClick={() => setMobileMenuOpen(false)}>
              Admin
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
