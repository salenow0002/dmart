import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";
import { useListProducts } from "@workspace/api-client-react";
import { getAuthHeaders, formatCurrency, vibrate } from "@/lib/utils";
import { useAppAddToCart } from "@/hooks/use-ecommerce";
import { useUIStore } from "@/store/use-ui-store";
import { Link, useSearch, useLocation } from "wouter";
import { useMemo, useState } from "react";
import { Heart, Star, ShoppingCart, Truck, Search } from "lucide-react";

function calcDiscount(price: number, original: number) {
  if (!original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

export default function SearchPage() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const query = params.get("q") || "";
  const [, setLocation] = useLocation();
  const [searchInput, setSearchInput] = useState(query);

  const { data: productsData, isLoading } = useListProducts({ limit: 100 }, { request: { headers: getAuthHeaders() } });
  const addToCart = useAppAddToCart();
  const { toggleWishlist, isWishlisted } = useUIStore();

  const results = useMemo(() => {
    if (!query) return [];
    const q = query.toLowerCase();
    return (productsData?.products || []).filter(p =>
      p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q)
    );
  }, [productsData, query]);

  const handleSearch = (q: string) => {
    setSearchInput(q);
    setLocation(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      <Navbar onSearch={handleSearch} searchValue={searchInput} />
      <CartDrawer />

      <main className="flex-1 max-w-7xl mx-auto w-full px-3 sm:px-6 py-4">
        <div className="bg-white rounded-lg shadow-sm">
          <div className="px-4 py-3 border-b">
            <h1 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Search className="w-5 h-5 text-[#006B3F]" />
              {query ? `Search Results for "${query}"` : "Search Products"}
            </h1>
            <p className="text-xs text-gray-500">{results.length} results found</p>
          </div>
          <div className="p-4">
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="bg-gray-100 rounded animate-pulse">
                    <div className="aspect-square bg-gray-200 rounded-t" />
                    <div className="p-3 space-y-2"><div className="h-3 bg-gray-200 rounded w-3/4" /><div className="h-6 bg-gray-200 rounded" /></div>
                  </div>
                ))}
              </div>
            ) : !query ? (
              <div className="text-center py-16">
                <Search className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-700 mb-2">Search for products</h3>
                <p className="text-sm text-gray-500">Use the search bar above to find dry fruits, nuts, spices and more</p>
              </div>
            ) : results.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-lg font-bold text-gray-700 mb-2">No results found</h3>
                <p className="text-sm text-gray-500 mb-4">Try different keywords or browse our categories</p>
                <Link href="/products" className="text-sm text-[#006B3F] border border-[#006B3F] px-4 py-2 rounded hover:bg-green-50">
                  Browse All Products
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {results.map(product => {
                  const discount = calcDiscount(Number(product.price), Number(product.originalPrice));
                  const wishlisted = isWishlisted(product.id);
                  return (
                    <div key={product.id} className="bg-white border border-gray-200 rounded hover:shadow-lg transition-shadow flex flex-col relative group">
                      <button onClick={() => toggleWishlist(product.id)}
                        className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-white shadow flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Heart className={`w-4 h-4 ${wishlisted ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
                      </button>
                      <Link href={`/product/${product.id}`} className="block relative overflow-hidden bg-gray-50" style={{ aspectRatio: '1' }}>
                        <img src={product.imageUrl || "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=400&q=80"} alt={product.name}
                          className="w-full h-full object-contain p-2 hover:scale-105 transition-transform duration-300" />
                        {discount >= 10 && <div className="absolute top-2 left-2 bg-[#006B3F] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">{discount}% off</div>}
                      </Link>
                      <div className="p-3 flex flex-col flex-1">
                        <Link href={`/product/${product.id}`} className="text-sm text-gray-800 hover:text-[#006B3F] line-clamp-2 mb-1 font-medium">{product.name}</Link>
                        <div className="flex items-center gap-1.5 mb-2">
                          <span className="inline-flex items-center gap-0.5 bg-[#006B3F] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                            {product.rating || 4.5} <Star className="w-2.5 h-2.5 fill-white" />
                          </span>
                        </div>
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-base font-bold text-gray-900">{formatCurrency(product.price)}</span>
                          {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                            <span className="text-xs text-gray-400 line-through">{formatCurrency(product.originalPrice)}</span>
                          )}
                        </div>
                        <div className="mt-1 text-[10px] text-[#006B3F] font-medium flex items-center gap-0.5">
                          <Truck className="w-3 h-3" /> Free Delivery
                        </div>
                        <button onClick={() => { vibrate(50); addToCart.mutate({ data: { productId: product.id, quantity: 1 } }); }}
                          className="mt-3 w-full py-2 bg-[#006B3F] hover:bg-green-800 text-white text-xs font-bold rounded flex items-center justify-center gap-1.5">
                          <ShoppingCart className="w-3.5 h-3.5" /> ADD TO CART
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
