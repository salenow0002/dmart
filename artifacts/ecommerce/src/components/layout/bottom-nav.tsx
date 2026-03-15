import { Link, useLocation } from "wouter";
import { Home, ShoppingBag, Heart, Package, User } from "lucide-react";
import { useUIStore } from "@/store/use-ui-store";
import { useGetCart } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/utils";

export function BottomNav() {
  const [location] = useLocation();
  const { toggleCart, wishlist } = useUIStore();
  const { data: cart } = useGetCart({ request: { headers: getAuthHeaders() } });

  const cartCount = cart?.itemCount || 0;
  const wishlistCount = wishlist.length;

  return (
    <nav className="sm:hidden fixed bottom-0 z-50 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.08)] w-full" style={{ left: 0, right: 0 }}>
      <div className="flex items-stretch h-14">
        <Link href="/" className={`flex-1 flex flex-col items-center justify-center gap-0.5 ${location === '/' ? 'text-[#006B3F]' : 'text-gray-500'}`}>
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-medium">Home</span>
        </Link>

        <button onClick={toggleCart} className="flex-1 flex flex-col items-center justify-center gap-0.5 relative text-gray-500">
          <ShoppingBag className="w-5 h-5" />
          <span className="text-[10px] font-medium">Cart</span>
          {cartCount > 0 && (
            <span className="absolute top-1.5 right-[18%] bg-[#F7941D] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
              {cartCount > 9 ? '9+' : cartCount}
            </span>
          )}
        </button>

        <Link href="/wishlist" className={`flex-1 flex flex-col items-center justify-center gap-0.5 relative ${location === '/wishlist' ? 'text-[#006B3F]' : 'text-gray-500'}`}>
          <Heart className={`w-5 h-5 ${wishlistCount > 0 ? 'fill-red-400 text-red-400' : ''}`} />
          <span className="text-[10px] font-medium">Wishlist</span>
          {wishlistCount > 0 && (
            <span className="absolute top-1.5 right-[18%] bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
              {wishlistCount > 9 ? '9+' : wishlistCount}
            </span>
          )}
        </Link>

        <Link href="/orders" className={`flex-1 flex flex-col items-center justify-center gap-0.5 ${location === '/orders' ? 'text-[#006B3F]' : 'text-gray-500'}`}>
          <Package className="w-5 h-5" />
          <span className="text-[10px] font-medium">Orders</span>
        </Link>

        <Link href="/login" className={`flex-1 flex flex-col items-center justify-center gap-0.5 ${location === '/login' ? 'text-[#006B3F]' : 'text-gray-500'}`}>
          <User className="w-5 h-5" />
          <span className="text-[10px] font-medium">Account</span>
        </Link>
      </div>
    </nav>
  );
}
