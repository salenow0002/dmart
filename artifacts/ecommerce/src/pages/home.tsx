import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { useAppAddToCart } from "@/hooks/use-ecommerce";
import { useUIStore } from "@/store/use-ui-store";
import { Link, useSearch, useLocation } from "wouter";
import { useState, useMemo, useEffect } from "react";
import { Heart, Star, ShoppingCart, ChevronLeft, ChevronRight, Shield, Truck, RotateCcw, Headphones, SlidersHorizontal, X } from "lucide-react";

const CATEGORY_ICONS = [
  { label: "All", icon: "🌰", slug: "" },
  { label: "Combos", icon: "🎁", slug: "dry-fruits-combo" },
  { label: "Almonds", icon: "🥜", slug: "almonds-cashews" },
  { label: "Nuts", icon: "🌱", slug: "nuts-seeds" },
  { label: "Spices", icon: "🌶️", slug: "spices" },
  { label: "Oils", icon: "🫙", slug: "cooking-oil" },
  { label: "Flour", icon: "🌾", slug: "atta-flour" },
];

const BANNERS = [
  {
    id: 1,
    title: "Premium Dry Fruits",
    subtitle: "Up to 85% OFF on Combo Packs",
    desc: "Almonds, Cashews, Pistachios & More",
    bg: "from-blue-600 to-blue-800",
    img: "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=800&q=80",
    cta: "Shop Now",
  },
  {
    id: 2,
    title: "Healthy & Natural",
    subtitle: "Free Delivery on All Orders",
    desc: "No minimum order value",
    bg: "from-green-600 to-green-800",
    img: "https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=800&q=80",
    cta: "Explore",
  },
  {
    id: 3,
    title: "Festival Special",
    subtitle: "Gift Boxes Starting ₹449",
    desc: "Perfect for Diwali & Eid",
    bg: "from-orange-500 to-red-700",
    img: "https://images.unsplash.com/photo-1574226516831-e1dff420e562?w=800&q=80",
    cta: "Gift Now",
  },
];

const SORT_OPTIONS = [
  { value: "default", label: "Relevance" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Customer Rating" },
  { value: "discount", label: "Highest Discount" },
];

function calcDiscount(price: number, original: number) {
  if (!original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

function ProductCard({ product, onAdd }: { product: any; onAdd: (id: number) => void }) {
  const { toggleWishlist, isWishlisted } = useUIStore();
  const wishlisted = isWishlisted(product.id);
  const discount = calcDiscount(product.price, product.originalPrice);

  return (
    <div className="bg-white border border-gray-200 rounded hover:shadow-lg transition-shadow duration-200 flex flex-col relative group">
      {/* Wishlist */}
      <button
        onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
        className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-white shadow flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Heart className={`w-4 h-4 ${wishlisted ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
      </button>

      {/* Product Image */}
      <Link href={`/product/${product.id}`} className="block relative overflow-hidden bg-gray-50" style={{ aspectRatio: '1' }}>
        <img
          src={product.imageUrl || "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=400&q=80"}
          alt={product.name}
          className="w-full h-full object-contain p-2 hover:scale-105 transition-transform duration-300"
          onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=400&q=80"; }}
        />
        {discount >= 10 && (
          <div className="absolute top-2 left-2 bg-[#388e3c] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
            {discount}% off
          </div>
        )}
        {product.featured && (
          <div className="absolute bottom-2 left-2 bg-[#2874f0] text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
            ⚡ Featured
          </div>
        )}
      </Link>

      <div className="p-3 flex flex-col flex-1">
        {/* Name */}
        <Link href={`/product/${product.id}`} className="text-sm text-gray-800 hover:text-[#2874f0] line-clamp-2 mb-1 font-medium leading-tight">
          {product.name}
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-2">
          <span className="inline-flex items-center gap-0.5 bg-[#388e3c] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
            {product.rating || 4.5} <Star className="w-2.5 h-2.5 fill-white" />
          </span>
          <span className="text-[11px] text-gray-500">({product.reviewCount || 0})</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-base font-bold text-gray-900">{formatCurrency(product.price)}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-gray-400 line-through">{formatCurrency(product.originalPrice)}</span>
          )}
          {discount >= 10 && (
            <span className="text-xs font-semibold text-[#388e3c]">{discount}% off</span>
          )}
        </div>

        {/* Free delivery */}
        <div className="mt-1 text-[10px] text-[#388e3c] font-medium flex items-center gap-0.5">
          <Truck className="w-3 h-3" /> Free Delivery
        </div>

        {/* Add to Cart */}
        <button
          onClick={(e) => { e.preventDefault(); onAdd(product.id); }}
          className="mt-3 w-full py-2 bg-[#ff9f00] hover:bg-[#f59000] text-white text-xs font-bold rounded flex items-center justify-center gap-1.5 transition-colors"
        >
          <ShoppingCart className="w-3.5 h-3.5" /> ADD TO CART
        </button>
      </div>
    </div>
  );
}

function Banner() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % BANNERS.length), 4000);
    return () => clearInterval(t);
  }, []);

  const b = BANNERS[idx];
  return (
    <div className="relative overflow-hidden rounded-lg shadow-sm mb-4" style={{ height: 200 }}>
      <div className={`absolute inset-0 bg-gradient-to-r ${b.bg} transition-all duration-500`} />
      <img src={b.img} alt="" className="absolute right-0 top-0 h-full w-1/2 object-cover opacity-30 mix-blend-luminosity" />
      <div className="relative z-10 h-full flex flex-col justify-center px-8">
        <span className="text-white/80 text-xs font-medium uppercase tracking-wider mb-1">{b.subtitle}</span>
        <h2 className="text-white text-2xl font-bold mb-1">{b.title}</h2>
        <p className="text-white/70 text-sm mb-3">{b.desc}</p>
        <Link href="#products" className="inline-block bg-white text-[#2874f0] text-sm font-bold px-5 py-2 rounded hover:bg-blue-50 transition-colors w-fit">
          {b.cta} →
        </Link>
      </div>
      {/* Dots */}
      <div className="absolute bottom-3 right-4 flex gap-1.5">
        {BANNERS.map((_, i) => (
          <button key={i} onClick={() => setIdx(i)}
            className={`w-2 h-2 rounded-full transition-all ${i === idx ? 'bg-white w-5' : 'bg-white/50'}`}
          />
        ))}
      </div>
      <button onClick={() => setIdx(i => (i - 1 + BANNERS.length) % BANNERS.length)}
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 rounded-full p-1 text-white">
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button onClick={() => setIdx(i => (i + 1) % BANNERS.length)}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 rounded-full p-1 text-white">
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function Home() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const urlQ = params.get("q") || "";
  const urlCat = params.get("category_id") || "";

  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState(urlQ);
  const [selectedCatSlug, setSelectedCatSlug] = useState("");
  const [selectedCatId, setSelectedCatId] = useState(urlCat);
  const [sort, setSort] = useState("default");
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 2000]);

  const { data: productsData, isLoading } = useListProducts({ limit: 100 }, { request: { headers: getAuthHeaders() } });
  const { data: categoriesData } = useListCategories({ request: { headers: getAuthHeaders() } });
  const addToCart = useAppAddToCart();

  const handleSearch = (q: string) => {
    setSearchQuery(q);
    setLocation(`/?q=${encodeURIComponent(q)}`);
  };

  const handleCatSelect = (slug: string, catId: string) => {
    setSelectedCatSlug(slug);
    setSelectedCatId(catId);
  };

  const filtered = useMemo(() => {
    let prods = productsData?.products || [];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      prods = prods.filter(p => p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q));
    }
    if (selectedCatId) {
      prods = prods.filter(p => String(p.categoryId) === selectedCatId);
    }
    prods = prods.filter(p => Number(p.price) >= priceRange[0] && Number(p.price) <= priceRange[1]);
    if (sort === "price_asc") prods = [...prods].sort((a, b) => Number(a.price) - Number(b.price));
    else if (sort === "price_desc") prods = [...prods].sort((a, b) => Number(b.price) - Number(a.price));
    else if (sort === "rating") prods = [...prods].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    else if (sort === "discount") prods = [...prods].sort((a, b) => calcDiscount(Number(b.price), Number(b.originalPrice)) - calcDiscount(Number(a.price), Number(a.originalPrice)));
    return prods;
  }, [productsData, searchQuery, selectedCatId, sort, priceRange]);

  const categories = categoriesData?.categories || [];

  return (
    <div className="min-h-screen bg-[#f1f3f6] flex flex-col">
      <Navbar onSearch={handleSearch} searchValue={searchQuery} />
      <CartDrawer />

      {/* Category Icons Bar */}
      <div className="bg-white shadow-sm sticky top-14 sm:top-16 z-40 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto py-3 scrollbar-hide">
            {CATEGORY_ICONS.map(cat => {
              const matchedCat = categories.find(c => c.slug === cat.slug);
              const isActive = cat.slug === "" ? !selectedCatId : (matchedCat && String(matchedCat.id) === selectedCatId);
              return (
                <button
                  key={cat.slug}
                  onClick={() => handleCatSelect(cat.slug, cat.slug === "" ? "" : (matchedCat ? String(matchedCat.id) : ""))}
                  className={`flex flex-col items-center gap-1 px-4 py-1 rounded-full shrink-0 text-xs font-medium transition-all ${isActive ? 'bg-[#2874f0] text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  <span className="text-xl">{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto w-full px-3 sm:px-6 py-4">
        {/* Banner (only on main page, not search) */}
        {!searchQuery && !selectedCatId && <Banner />}

        {/* Trust Badges */}
        <div className="bg-white rounded-lg px-4 py-3 mb-4 grid grid-cols-2 sm:grid-cols-4 gap-3 shadow-sm">
          {[
            { icon: <Truck className="w-5 h-5 text-[#2874f0]" />, label: "Free Delivery", sub: "On all orders" },
            { icon: <Shield className="w-5 h-5 text-[#388e3c]" />, label: "100% Natural", sub: "No preservatives" },
            { icon: <RotateCcw className="w-5 h-5 text-orange-500" />, label: "Easy Returns", sub: "7-day policy" },
            { icon: <Headphones className="w-5 h-5 text-purple-600" />, label: "24/7 Support", sub: "Always here" },
          ].map(b => (
            <div key={b.label} className="flex items-center gap-2">
              {b.icon}
              <div>
                <div className="text-xs font-bold text-gray-800">{b.label}</div>
                <div className="text-[10px] text-gray-500">{b.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Products Section */}
        <div id="products" className="bg-white rounded-lg shadow-sm">
          {/* Section Header + Sort */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 flex-wrap gap-2">
            <div>
              <h2 className="text-base font-bold text-gray-800">
                {searchQuery ? `Results for "${searchQuery}"` : selectedCatId ? (categories.find(c => String(c.id) === selectedCatId)?.name || "Products") : "All Products"}
              </h2>
              <p className="text-xs text-gray-500">{filtered.length} products found</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded border transition-colors ${showFilters ? 'border-[#2874f0] text-[#2874f0] bg-blue-50' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filter
              </button>
              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
                className="text-xs border border-gray-200 rounded px-3 py-1.5 text-gray-700 focus:outline-none focus:border-[#2874f0] bg-white"
              >
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="px-4 py-3 border-b border-gray-100 bg-blue-50 flex flex-wrap items-end gap-6">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Price Range: ₹{priceRange[0]} – ₹{priceRange[1]}</label>
                <div className="flex items-center gap-3">
                  <input type="range" min={0} max={2000} step={50} value={priceRange[0]}
                    onChange={e => setPriceRange([+e.target.value, priceRange[1]])}
                    className="w-24 accent-[#2874f0]"
                  />
                  <span className="text-xs text-gray-500">to</span>
                  <input type="range" min={0} max={2000} step={50} value={priceRange[1]}
                    onChange={e => setPriceRange([priceRange[0], +e.target.value])}
                    className="w-24 accent-[#2874f0]"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Category</label>
                <div className="flex flex-wrap gap-1">
                  <button onClick={() => setSelectedCatId("")}
                    className={`text-xs px-2 py-1 rounded border ${!selectedCatId ? 'bg-[#2874f0] text-white border-[#2874f0]' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                    All
                  </button>
                  {categories.map(c => (
                    <button key={c.id} onClick={() => setSelectedCatId(String(c.id))}
                      className={`text-xs px-2 py-1 rounded border transition-colors ${selectedCatId === String(c.id) ? 'bg-[#2874f0] text-white border-[#2874f0]' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={() => { setShowFilters(false); setPriceRange([0, 2000]); setSelectedCatId(""); setSort("default"); }}
                className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
                <X className="w-3 h-3" /> Clear All
              </button>
            </div>
          )}

          {/* Product Grid */}
          <div className="p-4">
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="bg-gray-100 rounded animate-pulse">
                    <div className="aspect-square bg-gray-200 rounded-t" />
                    <div className="p-3 space-y-2">
                      <div className="h-3 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                      <div className="h-6 bg-gray-200 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-lg font-bold text-gray-700 mb-2">No products found</h3>
                <p className="text-sm text-gray-500 mb-4">Try adjusting your search or filters</p>
                <button onClick={() => { setSearchQuery(""); setSelectedCatId(""); setPriceRange([0, 2000]); setSort("default"); }}
                  className="text-sm text-[#2874f0] border border-[#2874f0] px-4 py-2 rounded hover:bg-blue-50">
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {filtered.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAdd={(id) => addToCart.mutate({ data: { productId: id, quantity: 1 } })}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-6">
        <div className="bg-[#2874f0] text-white py-6">
          <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-4 gap-6 text-sm">
            <div>
              <div className="font-bold text-lg mb-2">DryFruits Store</div>
              <p className="text-blue-200 text-xs">India's finest dry fruits — fresh, natural & healthy.</p>
            </div>
            <div>
              <div className="font-bold mb-2">Shop</div>
              <ul className="space-y-1 text-blue-200 text-xs">
                <li><Link href="/">All Products</Link></li>
                <li><Link href="/?category_id=1">Combos</Link></li>
                <li><Link href="/?category_id=2">Almonds & Cashews</Link></li>
              </ul>
            </div>
            <div>
              <div className="font-bold mb-2">Help</div>
              <ul className="space-y-1 text-blue-200 text-xs">
                <li><Link href="/orders">My Orders</Link></li>
                <li><Link href="/">Contact Us</Link></li>
                <li><Link href="/">Return Policy</Link></li>
              </ul>
            </div>
            <div>
              <div className="font-bold mb-2">Payments</div>
              <div className="flex flex-wrap gap-1 mt-1">
                {["📱 PhonePe", "🔵 GPay", "💰 COD", "💳 UPI"].map(p => (
                  <span key={p} className="text-[10px] bg-blue-700 px-2 py-0.5 rounded text-blue-100">{p}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-[#1a5fd6] text-center py-2 text-[11px] text-blue-300">
          © 2026 DryFruits Store. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}
