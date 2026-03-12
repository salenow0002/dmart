import { Link } from "wouter";
import { ShoppingBag, User, Search, Menu } from "lucide-react";
import { useUIStore } from "@/store/use-ui-store";
import { useGetCart } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/utils";

export function Navbar() {
  const { toggleCart } = useUIStore();
  const { data: cart } = useGetCart({ request: { headers: getAuthHeaders() } });

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b-0 border-white/20 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-10 h-10 object-contain drop-shadow-sm" />
              <span className="text-2xl font-display font-bold tracking-tight text-gradient hidden sm:block">DryFruits Store</span>
            </Link>
            
            <nav className="hidden md:flex gap-6">
              <Link href="/" className="text-sm font-medium text-foreground hover:text-primary transition-colors">Shop</Link>
              <Link href="/orders" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Orders</Link>
            </nav>
          </div>

          <div className="flex-1 max-w-md px-8 hidden lg:block">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                placeholder="Search products..." 
                className="w-full pl-10 pr-4 py-2.5 bg-muted/50 border border-border rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-primary hidden sm:block mr-2">Admin</Link>
            
            <button className="p-2 text-foreground hover:bg-muted rounded-full transition-colors hidden sm:block">
              <User className="w-5 h-5" />
            </button>
            
            <button 
              onClick={toggleCart}
              className="p-2 relative text-foreground hover:bg-muted rounded-full transition-colors group"
            >
              <ShoppingBag className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
              {cart && cart.itemCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-accent text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
                  {cart.itemCount}
                </span>
              )}
            </button>
            
            <button className="p-2 text-foreground hover:bg-muted rounded-full transition-colors md:hidden">
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
