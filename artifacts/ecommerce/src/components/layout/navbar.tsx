import { Link, useLocation } from "wouter";
import { ShoppingBag, Heart, User, Menu, X, Search, Package, Truck } from "lucide-react";
import { useUIStore } from "@/store/use-ui-store";
import { useGetCart } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/utils";
import { useState, useEffect } from "react";
import { useSettingsStore } from "@/store/use-settings-store";

interface NavbarProps {
  onSearch?: (q: string) => void;
  searchValue?: string;
}

export function Navbar({ onSearch, searchValue = "" }: NavbarProps) {
  const { toggleCart, wishlist } = useUIStore();
  const { data: cart } = useGetCart({ request: { headers: getAuthHeaders() } });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { loadSettings, getSetting } = useSettingsStore();

  useEffect(() => { loadSettings(); }, []);

  const announcementText = getSetting("announcementText", "Free Delivery on orders above ₹499 | COD Available | 100% Natural Products");

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const val = (e.currentTarget.elements.namedItem("q") as HTMLInputElement)?.value;
    if (onSearch) onSearch(val);
    else setLocation(`/search?q=${encodeURIComponent(val)}`);
  };

  return (
    <>
      {announcementText && (
        <div className="bg-[#004D2C] text-white text-center py-1.5 text-xs font-medium overflow-hidden">
          <div className="animate-marquee whitespace-nowrap">
            {announcementText}
          </div>
        </div>
      )}

      <header className="sticky top-0 z-50 w-full shadow-md bg-[#006B3F]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="flex items-center gap-3 h-14 sm:h-16">
            <Link href="/" className="flex items-center gap-1.5 shrink-0 hover:opacity-90 transition-opacity">
              <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-9 h-9 rounded"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              <div className="hidden sm:block">
                <span className="text-white font-bold text-lg leading-none">{getSetting("storeName", "DMart Sale")}</span>
                <span className="block text-[10px] text-green-200 italic leading-none">Best Deals Online</span>
              </div>
            </Link>

            <form onSubmit={handleSearch} className="flex-1 max-w-2xl mx-2">
              <div className="flex items-center bg-white rounded overflow-hidden shadow-sm">
                <input
                  name="q" type="text" defaultValue={searchValue}
                  placeholder="Search for dry fruits, nuts, spices..."
                  className="flex-1 px-4 py-2 text-sm text-gray-700 outline-none border-none bg-transparent min-w-0"
                />
                <button type="submit" className="px-4 py-2 bg-[#F7941D] hover:bg-[#e8870f] transition-colors flex items-center gap-1 shrink-0">
                  <Search className="w-4 h-4 text-white" />
                </button>
              </div>
            </form>

            <div className="flex items-center gap-1 sm:gap-3 shrink-0">
              <Link href="/login" className="hidden md:flex flex-col items-center text-white hover:text-green-200 transition-colors px-2 py-1 rounded hover:bg-green-800/40 cursor-pointer">
                <User className="w-5 h-5" />
                <span className="text-[10px] mt-0.5">Login</span>
              </Link>

              <Link href="/order-tracking" className="hidden sm:flex flex-col items-center text-white hover:text-green-200 transition-colors px-2 py-1 rounded hover:bg-green-800/40 cursor-pointer">
                <Truck className="w-5 h-5" />
                <span className="text-[10px] mt-0.5">Track</span>
              </Link>

              <Link href="/orders" className="hidden sm:flex flex-col items-center text-white hover:text-green-200 transition-colors px-2 py-1 rounded hover:bg-green-800/40 cursor-pointer">
                <Package className="w-5 h-5" />
                <span className="text-[10px] mt-0.5">Orders</span>
              </Link>

              <button onClick={toggleCart}
                className="relative flex flex-col items-center text-white hover:text-green-200 transition-colors px-2 py-1 rounded hover:bg-green-800/40">
                <ShoppingBag className="w-5 h-5" />
                <span className="hidden sm:block text-[10px] mt-0.5">Cart</span>
                {cart && cart.itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#F7941D] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {cart.itemCount > 9 ? '9+' : cart.itemCount}
                  </span>
                )}
              </button>

              <Link href="/wishlist" className="relative flex flex-col items-center text-white hover:text-green-200 transition-colors px-2 py-1 rounded hover:bg-green-800/40">
                <Heart className="w-5 h-5" />
                <span className="hidden sm:block text-[10px] mt-0.5">Wishlist</span>
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#F7941D] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <button className="sm:hidden text-white p-1" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="sm:hidden bg-[#005A35] border-t border-green-700 py-2 px-3 flex flex-wrap gap-4">
              <Link href="/login" className="text-white text-sm flex items-center gap-1.5" onClick={() => setMobileMenuOpen(false)}>
                <User className="w-4 h-4" /> Login
              </Link>
              <Link href="/orders" className="text-white text-sm flex items-center gap-1.5" onClick={() => setMobileMenuOpen(false)}>
                <Package className="w-4 h-4" /> Orders
              </Link>
              <Link href="/order-tracking" className="text-white text-sm flex items-center gap-1.5" onClick={() => setMobileMenuOpen(false)}>
                <Truck className="w-4 h-4" /> Track Order
              </Link>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
