import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { getAuthHeaders, formatCurrency, vibrate } from "@/lib/utils";
import { useAppAddToCart } from "@/hooks/use-ecommerce";
import { useUIStore } from "@/store/use-ui-store";
import { Link, useSearch, useLocation } from "wouter";
import { useState, useMemo } from "react";
import { Heart, Star, ShoppingCart, X, Truck, ChevronLeft, ChevronRight } from "lucide-react";

function calcDiscount(price: number, original: number) {
  if (!original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

export default function ProductsPage() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const urlCat = params.get("category") || "";
  const urlQ = params.get("q") || "";

  const [, setLocation] = useLocation();
  const [search, setSearch] = useState(urlQ);
  const [selectedCatId, setSelectedCatId] = useState(urlCat);
  const [sort, setSort] = useState("default");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 5000]);
  const [minRating, setMinRating] = useState(0);
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 20;

  const { data: productsData, isLoading } = useListProducts({ limit: 100 }, { request: { headers: getAuthHeaders() } });
  const { data: categoriesData } = useListCategories({ request: { headers: getAuthHeaders() } });
  const addToCart = useAppAddToCart();
  const { toggleWishlist, isWishlisted } = useUIStore();

  const categories = categoriesData?.categories || [];
  const filtered = useMemo(() => {
    let prods = productsData?.products || [];
    if (search) {
      const q = search.toLowerCase();
      prods = prods.filter(p => p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q));
    }
    if (selectedCatId) prods = prods.filter(p => String(p.categoryId) === selectedCatId);
    prods = prods.filter(p => Number(p.price) >= priceRange[0] && Number(p.price) <= priceRange[1]);
    if (minRating > 0) prods = prods.filter(p => Number(p.rating || 0) >= minRating);
    if (sort === "price_asc") prods = [...prods].sort((a, b) => Number(a.price) - Number(b.price));
    else if (sort === "price_desc") prods = [...prods].sort((a, b) => Number(b.price) - Number(a.price));
    else if (sort === "rating") prods = [...prods].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    else if (sort === "discount") prods = [...prods].sort((a, b) => calcDiscount(Number(b.price), Number(b.originalPrice)) - calcDiscount(Number(a.price), Number(a.originalPrice)));
    return prods;
  }, [productsData, search, selectedCatId, sort, priceRange, minRating]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedProducts = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const handleClearFilters = () => { setPriceRange([0, 5000]); setSelectedCatId(""); setSort("default"); setSearch(""); setMinRating(0); setPage(1); };

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      <Navbar onSearch={q => { setSearch(q); setPage(1); setLocation(`/products?q=${encodeURIComponent(q)}`); }} searchValue={search} />
      <CartDrawer />

      <main className="flex-1 max-w-7xl mx-auto w-full px-3 sm:px-6 py-4">
        <div className="flex gap-4">
          <aside className="hidden lg:block w-56 shrink-0">
            <div className="bg-white rounded-lg shadow-sm sticky top-20">
              <div className="px-4 py-3 border-b flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-800">Filters</h3>
                <button onClick={handleClearFilters} className="text-[10px] text-[#006B3F] hover:underline flex items-center gap-0.5">
                  <X className="w-3 h-3" /> Clear All
                </button>
              </div>

              <div className="px-4 py-3 border-b">
                <h4 className="text-xs font-bold text-gray-700 uppercase mb-2">Categories</h4>
                <div className="space-y-1">
                  <button onClick={() => { setSelectedCatId(""); setPage(1); }}
                    className={`block w-full text-left text-xs px-2 py-1.5 rounded ${!selectedCatId ? 'bg-[#006B3F] text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    All Categories
                  </button>
                  {categories.map(c => (
                    <button key={c.id} onClick={() => { setSelectedCatId(String(c.id)); setPage(1); }}
                      className={`block w-full text-left text-xs px-2 py-1.5 rounded ${selectedCatId === String(c.id) ? 'bg-[#006B3F] text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-4 py-3 border-b">
                <h4 className="text-xs font-bold text-gray-700 uppercase mb-2">Customer Rating</h4>
                <div className="space-y-1">
                  {[4, 3, 2, 1].map(rating => (
                    <button key={rating} onClick={() => { setMinRating(minRating === rating ? 0 : rating); setPage(1); }}
                      className={`flex items-center gap-1.5 w-full text-left text-xs px-2 py-1.5 rounded ${minRating === rating ? 'bg-[#006B3F] text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                      <span className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < rating ? (minRating === rating ? 'fill-white text-white' : 'fill-[#F7941D] text-[#F7941D]') : (minRating === rating ? 'text-white/40' : 'text-gray-200')}`} />
                        ))}
                      </span>
                      <span>& Up</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-4 py-3">
                <h4 className="text-xs font-bold text-gray-700 uppercase mb-2">Price Range</h4>
                <p className="text-[10px] text-gray-500 mb-2">₹{priceRange[0]} — ₹{priceRange[1]}</p>
                <input type="range" min={0} max={5000} step={50} value={priceRange[0]}
                  onChange={e => { setPriceRange([+e.target.value, priceRange[1]]); setPage(1); }}
                  className="w-full accent-[#006B3F] mb-1" />
                <input type="range" min={0} max={5000} step={50} value={priceRange[1]}
                  onChange={e => { setPriceRange([priceRange[0], +e.target.value]); setPage(1); }}
                  className="w-full accent-[#006B3F]" />
              </div>
            </div>
          </aside>

          <div className="flex-1 bg-white rounded-lg shadow-sm">
            <div className="flex items-center justify-between px-4 py-3 border-b flex-wrap gap-2">
              <div>
                <h2 className="text-base font-bold text-gray-800">
                  {search ? `Results for "${search}"` : selectedCatId ? (categories.find(c => String(c.id) === selectedCatId)?.name || "Products") : "All Products"}
                </h2>
                <p className="text-xs text-gray-500">{filtered.length} products found</p>
              </div>
              <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}
                className="text-xs border rounded px-3 py-1.5 text-gray-700 outline-none">
                <option value="default">Relevance</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Rating</option>
                <option value="discount">Discount</option>
              </select>
            </div>

            <div className="lg:hidden px-4 py-2 border-b overflow-x-auto">
              <div className="flex gap-1.5 flex-nowrap">
                <button onClick={() => { setSelectedCatId(""); setPage(1); }}
                  className={`text-xs px-2.5 py-1 rounded-full whitespace-nowrap ${!selectedCatId ? 'bg-[#006B3F] text-white' : 'border border-gray-200'}`}>All</button>
                {categories.map(c => (
                  <button key={c.id} onClick={() => { setSelectedCatId(String(c.id)); setPage(1); }}
                    className={`text-xs px-2.5 py-1 rounded-full whitespace-nowrap ${selectedCatId === String(c.id) ? 'bg-[#006B3F] text-white' : 'border border-gray-200'}`}>{c.name}</button>
                ))}
              </div>
            </div>

            <div className="p-4">
              {isLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="bg-gray-100 rounded animate-pulse">
                      <div className="aspect-square bg-gray-200 rounded-t" />
                      <div className="p-3 space-y-2"><div className="h-3 bg-gray-200 rounded w-3/4" /><div className="h-6 bg-gray-200 rounded" /></div>
                    </div>
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-lg font-bold text-gray-700 mb-2">No products found</h3>
                  <button onClick={handleClearFilters}
                    className="text-sm text-[#006B3F] border border-[#006B3F] px-4 py-2 rounded hover:bg-green-50">Clear Filters</button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {paginatedProducts.map(product => {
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

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6 pb-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                    className="w-8 h-8 flex items-center justify-center rounded border border-gray-200 disabled:opacity-40 hover:bg-gray-50">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                    .reduce<(number | string)[]>((acc, p, i, arr) => {
                      if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("...");
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((p, i) =>
                      typeof p === "string" ? (
                        <span key={`e${i}`} className="text-gray-400 text-sm">...</span>
                      ) : (
                        <button key={p} onClick={() => setPage(p)}
                          className={`w-8 h-8 flex items-center justify-center rounded text-sm font-medium ${page === p ? 'bg-[#006B3F] text-white' : 'border border-gray-200 hover:bg-gray-50'}`}>
                          {p}
                        </button>
                      )
                    )}
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                    className="w-8 h-8 flex items-center justify-center rounded border border-gray-200 disabled:opacity-40 hover:bg-gray-50">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
