import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Footer } from "@/components/layout/footer";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { useAppAddToCart } from "@/hooks/use-ecommerce";
import { useUIStore } from "@/store/use-ui-store";
import { Link } from "wouter";
import { useState, useEffect } from "react";
import { Heart, Star, ShoppingCart, ChevronLeft, ChevronRight, Zap, Truck, Timer, ArrowRight, Quote, Mail } from "lucide-react";
import { fetchBanners } from "@/lib/settings-api";

const CATEGORY_ICONS = [
  { label: "All", icon: "🌰", slug: "" },
  { label: "Combos", icon: "🎁", slug: "dry-fruits-combo" },
  { label: "Almonds", icon: "🥜", slug: "almonds-cashews" },
  { label: "Nuts", icon: "🌱", slug: "nuts-seeds" },
  { label: "Spices", icon: "🌶️", slug: "spices" },
  { label: "Oils", icon: "🫙", slug: "cooking-oil" },
  { label: "Flour", icon: "🌾", slug: "atta-flour" },
];

function calcDiscount(price: number, original: number) {
  if (!original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

function FlashSaleTimer() {
  const [time, setTime] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const tick = () => {
      const now = new Date();
      const diff = endOfDay.getTime() - now.getTime();
      if (diff <= 0) return;
      setTime({
        hours: Math.floor(diff / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="flex items-center gap-1">
      {[time.hours, time.minutes, time.seconds].map((v, i) => (
        <span key={i} className="flex items-center">
          <span className="bg-white text-[#006B3F] font-mono font-bold text-sm px-1.5 py-0.5 rounded">{pad(v)}</span>
          {i < 2 && <span className="text-white font-bold mx-0.5">:</span>}
        </span>
      ))}
    </div>
  );
}

interface BannerData {
  id: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl?: string;
}

function BannerCarousel() {
  const [banners, setBanners] = useState<BannerData[]>([]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    fetchBanners().then(b => {
      if (b.length) setBanners(b);
      else setBanners([
        { id: 1, title: "Premium Dry Fruits", subtitle: "Up to 85% OFF on Combo Packs", imageUrl: "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=800&q=80" },
        { id: 2, title: "Healthy & Natural", subtitle: "Free Delivery on All Orders", imageUrl: "https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=800&q=80" },
        { id: 3, title: "Festival Special", subtitle: "Gift Boxes Starting ₹449", imageUrl: "https://images.unsplash.com/photo-1574226516831-e1dff420e562?w=800&q=80" },
      ]);
    });
  }, []);

  useEffect(() => {
    if (!banners.length) return;
    const t = setInterval(() => setIdx(i => (i + 1) % banners.length), 4000);
    return () => clearInterval(t);
  }, [banners.length]);

  if (!banners.length) return null;
  const b = banners[idx];

  return (
    <div className="relative overflow-hidden rounded-lg shadow-sm mb-4" style={{ height: 200 }}>
      <div className="absolute inset-0 bg-gradient-to-r from-[#006B3F] to-[#004D2C] transition-all duration-500" />
      <img src={b.imageUrl} alt="" className="absolute right-0 top-0 h-full w-1/2 object-cover opacity-30 mix-blend-luminosity" />
      <div className="relative z-10 h-full flex flex-col justify-center px-8">
        <span className="text-white/80 text-xs font-medium uppercase tracking-wider mb-1">{b.subtitle}</span>
        <h2 className="text-white text-2xl font-bold mb-1">{b.title}</h2>
        <Link href="/products" className="inline-block bg-[#F7941D] text-gray-900 text-sm font-bold px-5 py-2 rounded hover:bg-yellow-400 transition-colors w-fit">
          Shop Now →
        </Link>
      </div>
      <div className="absolute bottom-3 right-4 flex gap-1.5">
        {banners.map((_, i) => (
          <button key={i} onClick={() => setIdx(i)}
            className={`w-2 h-2 rounded-full transition-all ${i === idx ? 'bg-white w-5' : 'bg-white/50'}`} />
        ))}
      </div>
      {banners.length > 1 && <>
        <button onClick={() => setIdx(i => (i - 1 + banners.length) % banners.length)}
          className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 rounded-full p-1 text-white">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button onClick={() => setIdx(i => (i + 1) % banners.length)}
          className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 rounded-full p-1 text-white">
          <ChevronRight className="w-4 h-4" />
        </button>
      </>}
    </div>
  );
}

export default function Home() {
  const { data: productsData, isLoading } = useListProducts({ limit: 100 }, { request: { headers: getAuthHeaders() } });
  const { data: categoriesData } = useListCategories({ request: { headers: getAuthHeaders() } });
  const addToCart = useAppAddToCart();
  const { toggleWishlist, isWishlisted } = useUIStore();
  const [selectedCatId, setSelectedCatId] = useState("");

  const categories = categoriesData?.categories || [];
  const allProducts = productsData?.products || [];
  const featuredProducts = allProducts.filter(p => p.featured);
  const displayProducts = selectedCatId
    ? allProducts.filter(p => String(p.categoryId) === selectedCatId)
    : allProducts;

  return (
    <div className="min-h-screen bg-[#f1f3f6] flex flex-col">
      <Navbar />
      <CartDrawer />
      <BottomNav />

      <div className="bg-white shadow-sm sticky top-14 sm:top-16 z-40 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto py-3 scrollbar-hide">
            {CATEGORY_ICONS.map(cat => {
              const matchedCat = categories.find(c => c.slug === cat.slug);
              const isActive = cat.slug === "" ? !selectedCatId : (matchedCat && String(matchedCat.id) === selectedCatId);
              return (
                <button key={cat.slug}
                  onClick={() => setSelectedCatId(cat.slug === "" ? "" : (matchedCat ? String(matchedCat.id) : ""))}
                  className={`flex flex-col items-center gap-1 px-4 py-1 rounded-full shrink-0 text-xs font-medium transition-all ${isActive ? 'bg-[#006B3F] text-white' : 'text-gray-700 hover:bg-gray-100'}`}>
                  <span className="text-xl">{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto w-full px-3 sm:px-6 py-4 pb-20 sm:pb-4">
        <BannerCarousel />

        {featuredProducts.length > 0 && (
          <div className="mb-4">
            <div className="bg-[#006B3F] rounded-t-lg px-3 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Zap className="w-4 h-4 text-[#F7941D] fill-[#F7941D] shrink-0" />
                <h2 className="text-white font-bold text-sm sm:text-lg whitespace-nowrap">Flash Sale</h2>
                <FlashSaleTimer />
              </div>
              <Link href="/products" className="text-[#F7941D] text-xs sm:text-sm font-bold flex items-center gap-0.5 hover:underline shrink-0 whitespace-nowrap">
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="bg-white rounded-b-lg p-4 shadow-sm overflow-x-auto">
              <div className="flex gap-3" style={{ minWidth: "max-content" }}>
                {featuredProducts.slice(0, 8).map(product => {
                  const discount = calcDiscount(Number(product.price), Number(product.originalPrice));
                  return (
                    <div key={product.id} className="w-40 shrink-0 border border-gray-200 rounded hover:shadow-lg transition-shadow flex flex-col relative group">
                      <Link href={`/product/${product.id}`} className="block relative overflow-hidden bg-gray-50 aspect-square">
                        <img src={product.imageUrl || "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=400&q=80"} alt={product.name}
                          className="w-full h-full object-contain p-2 hover:scale-105 transition-transform" />
                        {discount >= 10 && <div className="absolute top-1 left-1 bg-[#006B3F] text-white text-[9px] font-bold px-1.5 py-0.5 rounded">{discount}% off</div>}
                      </Link>
                      <div className="p-2 flex flex-col flex-1">
                        <Link href={`/product/${product.id}`} className="text-xs text-gray-800 hover:text-[#006B3F] line-clamp-2 font-medium">{product.name}</Link>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="inline-flex items-center gap-0.5 bg-[#006B3F] text-white text-[9px] font-bold px-1 py-0.5 rounded">
                            {product.rating || 4.5} <Star className="w-2 h-2 fill-white" />
                          </span>
                          <span className="text-[9px] text-gray-400">({(6000 + (product.id * 137) % 4000).toLocaleString('en-IN')})</span>
                        </div>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-sm font-bold text-gray-900">{formatCurrency(product.price)}</span>
                          {product.originalPrice && <span className="text-[10px] text-gray-400 line-through">{formatCurrency(product.originalPrice)}</span>}
                        </div>
                        <button onClick={() => addToCart.mutate({ data: { productId: product.id, quantity: 1 } })}
                          className="mt-2 w-full py-1.5 bg-[#F7941D] hover:bg-yellow-400 text-gray-900 text-[10px] font-bold rounded flex items-center justify-center gap-1">
                          <ShoppingCart className="w-3 h-3" /> ADD
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm">
          <div className="px-4 py-3 border-b flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-800">
              {selectedCatId ? (categories.find(c => String(c.id) === selectedCatId)?.name || "Products") : "All Products"}
            </h2>
            <Link href="/products" className="text-sm text-[#006B3F] font-semibold flex items-center gap-1 hover:underline">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="p-4">
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="bg-gray-100 rounded animate-pulse">
                    <div className="aspect-square bg-gray-200 rounded-t" />
                    <div className="p-3 space-y-2"><div className="h-3 bg-gray-200 rounded w-3/4" /><div className="h-6 bg-gray-200 rounded" /></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {displayProducts.map(product => {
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
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="inline-flex items-center gap-0.5 bg-[#006B3F] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                            {product.rating || 4.5} <Star className="w-2.5 h-2.5 fill-white" />
                          </span>
                          <span className="text-[10px] text-gray-400">({(6000 + (product.id * 137) % 4000).toLocaleString('en-IN')})</span>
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
                        <button onClick={() => addToCart.mutate({ data: { productId: product.id, quantity: 1 } })}
                          className="mt-3 w-full py-2 bg-[#006B3F] hover:bg-green-800 text-white text-xs font-bold rounded flex items-center justify-center gap-1.5 transition-colors">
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
        <div className="bg-gradient-to-r from-[#006B3F] to-[#004D2C] rounded-lg p-6 my-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <h3 className="text-xl font-bold text-white mb-1">Bestsellers of the Week</h3>
              <p className="text-red-100 text-sm">Handpicked top-selling products at unbeatable prices</p>
            </div>
            <Link href="/products" className="bg-[#F7941D] text-gray-900 font-bold px-6 py-2.5 rounded-lg hover:bg-yellow-400 text-sm shrink-0">
              Shop Bestsellers
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 my-4">
          <h2 className="text-lg font-bold text-gray-800 text-center mb-6">What Our Customers Say</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { name: "Priya Sharma", city: "Mumbai", text: "Amazing quality dry fruits at such low prices! The almonds are fresh and delivery was super fast. Highly recommend!", rating: 5 },
              { name: "Rajesh Kumar", city: "Delhi", text: "Best online store for dry fruits. I ordered the combo pack and it was worth every rupee. Will definitely order again.", rating: 5 },
              { name: "Anita Patel", city: "Ahmedabad", text: "The cashews and pistachios were of premium quality. COD option makes it very convenient. Great packaging too!", rating: 4 },
            ].map((t, i) => (
              <div key={i} className="border border-gray-100 rounded-lg p-4 hover:shadow-md transition-shadow">
                <Quote className="w-6 h-6 text-[#006B3F] opacity-30 mb-2" />
                <p className="text-sm text-gray-600 mb-3 leading-relaxed">{t.text}</p>
                <div className="flex items-center gap-0.5 mb-2">
                  {[...Array(5)].map((_, si) => (
                    <Star key={si} className={`w-3.5 h-3.5 ${si < t.rating ? 'fill-[#F7941D] text-[#F7941D]' : 'text-gray-200'}`} />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#006B3F] flex items-center justify-center text-white text-xs font-bold">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">{t.name}</p>
                    <p className="text-[10px] text-gray-400">{t.city}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#006B3F] rounded-lg p-6 my-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <h3 className="text-lg font-bold text-white flex items-center gap-2 justify-center md:justify-start">
                <Mail className="w-5 h-5" /> Get Exclusive Deals
              </h3>
              <p className="text-green-100 text-sm mt-1">Subscribe for latest offers and up to 20% off on your first order</p>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <input type="email" placeholder="Enter your email" className="flex-1 md:w-64 px-4 py-2.5 rounded-lg text-sm outline-none" />
              <button className="bg-[#F7941D] text-gray-900 font-bold px-6 py-2.5 rounded-lg hover:bg-yellow-400 text-sm shrink-0">Subscribe</button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm mb-4 px-4 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: <Truck className="w-6 h-6 text-[#006B3F]" />, label: "Free Delivery", sub: "On all orders" },
            { icon: "🛡️", label: "COD Available", sub: "Pay on delivery" },
            { icon: "🔄", label: "Easy Returns", sub: "7-day policy" },
            { icon: "📞", label: "24/7 Support", sub: "Always here" },
          ].map(b => (
            <div key={b.label} className="flex items-center gap-3">
              {typeof b.icon === 'string' ? <span className="text-2xl">{b.icon}</span> : b.icon}
              <div>
                <div className="text-sm font-bold text-gray-800">{b.label}</div>
                <div className="text-xs text-gray-500">{b.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
