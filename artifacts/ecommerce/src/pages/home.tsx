import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Footer } from "@/components/layout/footer";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { getAuthHeaders, formatCurrency, vibrate } from "@/lib/utils";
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
        <span key={i} className="flex items-center gap-1">
          <span className="bg-[#1a4a2e] text-[#F7941D] font-mono font-bold text-xs px-2 py-1 rounded-md min-w-[28px] text-center border border-[#F7941D]/30">{pad(v)}</span>
          {i < 2 && <span className="text-[#F7941D] font-black text-sm leading-none">:</span>}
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
          <div className="flex gap-1.5 overflow-x-auto py-2.5 scrollbar-hide">
            {CATEGORY_ICONS.map(cat => {
              const matchedCat = categories.find(c => c.slug === cat.slug);
              const isActive = cat.slug === "" ? !selectedCatId : (matchedCat && String(matchedCat.id) === selectedCatId);
              return (
                <button key={cat.slug}
                  onClick={() => setSelectedCatId(cat.slug === "" ? "" : (matchedCat ? String(matchedCat.id) : ""))}
                  className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-2xl shrink-0 text-[11px] font-semibold transition-all select-none
                    ${isActive
                      ? 'bg-[#006B3F] text-white shadow-[0_4px_0_#004428] active:shadow-[0_1px_0_#004428] active:translate-y-[3px]'
                      : 'bg-white text-gray-700 shadow-[0_4px_0_#d1d5db] hover:shadow-[0_3px_0_#d1d5db] active:shadow-[0_1px_0_#d1d5db] active:translate-y-[3px] border border-gray-100'
                    }`}>
                  <span className="text-lg leading-tight">{cat.icon}</span>
                  <span className="leading-none">{cat.label}</span>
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
            <style>{`
              @keyframes zap-glow { 0%,100%{filter:drop-shadow(0 0 2px #F7941D)} 50%{filter:drop-shadow(0 0 8px #F7941D) drop-shadow(0 0 14px #ffb347)} }
              @keyframes badge-pulse { 0%,100%{box-shadow:0 0 0 0 rgba(247,148,29,0.5)} 50%{box-shadow:0 0 0 5px rgba(247,148,29,0)} }
              @keyframes red-ping { 0%{transform:scale(1);opacity:1} 70%{transform:scale(2.2);opacity:0} 100%{transform:scale(2.2);opacity:0} }
              @keyframes red-dot-pulse { 0%,100%{box-shadow:0 0 0 0 rgba(220,38,38,0.7)} 50%{box-shadow:0 0 0 6px rgba(220,38,38,0)} }
              .zap-icon { animation: zap-glow 1s ease-in-out infinite; }
              .flash-badge { animation: badge-pulse 1.5s ease-in-out infinite; }
              .red-ping { animation: red-ping 1.2s cubic-bezier(0,0,0.2,1) infinite; }
              .red-dot { animation: red-dot-pulse 1.2s ease-in-out infinite; }
            `}</style>
            <div className="bg-[#006B3F] rounded-t-lg px-3 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {/* Animated red live dot + zap */}
                <div className="flash-badge flex items-center gap-1.5 bg-[#F7941D] px-2 py-1 rounded-lg shrink-0">
                  <span className="relative flex items-center justify-center w-4 h-4">
                    <span className="red-ping absolute inline-block w-4 h-4 rounded-full bg-red-500 opacity-75"></span>
                    <span className="red-dot relative inline-block w-2.5 h-2.5 rounded-full bg-red-600"></span>
                  </span>
                  <Zap className="zap-icon w-3.5 h-3.5 text-white fill-white" />
                </div>
                <h2 className="text-white font-black text-sm tracking-wide whitespace-nowrap uppercase">Flash Sale</h2>
                <FlashSaleTimer />
              </div>
              <Link href="/products" className="text-[#F7941D] text-xs font-bold flex items-center gap-0.5 hover:underline shrink-0 whitespace-nowrap">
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
                        <button onClick={() => { vibrate(50); addToCart.mutate({ data: { productId: product.id, quantity: 1 } }); }}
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
                        <button onClick={() => { vibrate(50); addToCart.mutate({ data: { productId: product.id, quantity: 1 } }); }}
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

        {/* Customer Reviews — auto-scrolling marquee */}
        <style>{`
          @keyframes review-scroll {
            0%   { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .review-track { animation: review-scroll 90s linear infinite; }
          .review-track:hover { animation-play-state: paused; }
        `}</style>
        <div className="bg-white rounded-xl shadow-sm py-5 my-4">
          <h2 className="text-base font-bold text-gray-800 text-center mb-1">⭐ What Our Customers Say</h2>
          <p className="text-[11px] text-gray-400 text-center mb-4">Trusted by 50,000+ happy customers across India</p>
          <div className="overflow-hidden">
            <div className="review-track flex gap-3 w-max px-3">
              {[...Array(2)].flatMap(() => [
                { name: "Priya Sharma",    city: "Mumbai",      text: "Amazing quality almonds at such low prices! Delivery was super fast. Highly recommend!", rating: 5, color: "#006B3F" },
                { name: "Rajesh Kumar",    city: "Delhi",       text: "Best online store for dry fruits. The combo pack was worth every rupee. Will order again!", rating: 5, color: "#1565C0" },
                { name: "Anita Patel",     city: "Ahmedabad",   text: "Cashews and pistachios were premium quality. Great packaging, COD option is very convenient!", rating: 5, color: "#6A1B9A" },
                { name: "Sunita Devi",     city: "Jaipur",      text: "Received within 2 days! The dry fruits were fresh and the price is much better than local shops.", rating: 5, color: "#B71C1C" },
                { name: "Vikram Singh",    city: "Lucknow",     text: "Ordered walnuts and raisins. Quality is top-notch and packaging ensures no damage in transit.", rating: 5, color: "#E65100" },
                { name: "Meena Iyer",      city: "Chennai",     text: "The Kaju Katli dry fruit pack was absolutely delicious. Will definitely purchase again 😊", rating: 5, color: "#00695C" },
                { name: "Kavita Rao",      city: "Pune",        text: "Very impressed by the quality! Even the dates were fresh and juicy. 5 stars without a doubt.", rating: 5, color: "#4A148C" },
                { name: "Deepak Gupta",    city: "Bhopal",      text: "Super fast delivery. Dry fruits were perfectly packed in airtight bags. Quality was great.", rating: 5, color: "#1B5E20" },
                { name: "Asha Menon",      city: "Kochi",       text: "Love the freshness! Ordered for Diwali gifting and everyone loved it. Great pricing too.", rating: 5, color: "#880E4F" },
                { name: "Rohit Sharma",    city: "Chandigarh",  text: "Best prices online for premium dry fruits. The almonds and cashews are so fresh!", rating: 5, color: "#0D47A1" },
                { name: "Geeta Pandey",    city: "Varanasi",    text: "Packaging was excellent, no broken pieces. Fresh and tasty dry fruits at affordable rates.", rating: 5, color: "#006B3F" },
                { name: "Sandeep Nair",    city: "Bangalore",   text: "Ordered 5 times already! Consistent quality and always delivered on time. Highly trusted.", rating: 5, color: "#37474F" },
                { name: "Pooja Verma",     city: "Indore",      text: "Best value for money. I ordered mixed dry fruits combo and it was perfect for gifting.", rating: 5, color: "#7B1FA2" },
                { name: "Arjun Mehta",     city: "Surat",       text: "Fresh and natural. No artificial flavors. The pistachios were absolutely top quality.", rating: 5, color: "#D84315" },
                { name: "Lakshmi Reddy",   city: "Hyderabad",   text: "Excellent customer service. Got a damaged item replaced within 24 hours. Very trustworthy.", rating: 5, color: "#00796B" },
                { name: "Ramesh Yadav",    city: "Patna",       text: "Great quality almonds and walnuts. My family uses these daily for health. Superb product!", rating: 5, color: "#1A237E" },
                { name: "Shweta Tiwari",   city: "Nagpur",      text: "Ordered cashews and figs — both were amazing. Will be a regular customer from now on!", rating: 5, color: "#BF360C" },
                { name: "Ajay Thakur",     city: "Shimla",      text: "Delivery to hills in just 4 days! So impressed. And the dry fruits were super fresh too.", rating: 5, color: "#2E7D32" },
                { name: "Nisha Kapoor",    city: "Amritsar",    text: "Love the freshness and natural taste. No preservatives, just pure quality dry fruits.", rating: 5, color: "#6A1B9A" },
                { name: "Manish Dubey",    city: "Raipur",      text: "100% genuine products. Bought twice and both times the quality was exactly as described.", rating: 5, color: "#00695C" },
                { name: "Rekha Joshi",     city: "Udaipur",     text: "The mixed nuts combo is my go-to snack now. So fresh and reasonably priced. Must try!", rating: 5, color: "#AD1457" },
                { name: "Suresh Pillai",   city: "Trivandrum",  text: "Very good quality. Trusted brand, fast shipping, and super helpful customer support team.", rating: 5, color: "#1565C0" },
                { name: "Divya Agarwal",   city: "Meerut",      text: "Bought for my kids' tiffin. Love that everything is natural with no added sugar. 5 stars!", rating: 5, color: "#4E342E" },
                { name: "Harish Soni",     city: "Jodhpur",     text: "Great Diwali hamper! Everyone in my office loved the dry fruit gift box. Very premium.", rating: 5, color: "#006B3F" },
                { name: "Poonam Tiwari",   city: "Gwalior",     text: "Wonderful experience! Quick delivery and the figs, dates, and raisins were all so fresh.", rating: 5, color: "#283593" },
              ]).map((r, i) => (
                <div key={i} className="flex-shrink-0 bg-white border border-gray-100 rounded-2xl p-4 shadow-sm"
                  style={{ width: 240 }}>
                  <div className="flex items-center gap-0.5 mb-2">
                    {[...Array(5)].map((_, si) => (
                      <Star key={si} className="w-3 h-3 fill-[#F7941D] text-[#F7941D]" />
                    ))}
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed mb-3 line-clamp-3">"{r.text}"</p>
                  <div className="flex items-center gap-2 mt-auto">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                      style={{ background: r.color }}>
                      {r.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-800 leading-none">{r.name}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">📍 {r.city}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-[#006B3F] rounded-lg p-6 mt-4 mb-0">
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

      </main>
      <Footer />
    </div>
  );
}
