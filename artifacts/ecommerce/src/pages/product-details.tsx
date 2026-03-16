import { useParams } from "wouter";
import { useGetProduct, useListProducts } from "@workspace/api-client-react";
import { getAuthHeaders, formatCurrency, vibrate } from "@/lib/utils";
import { useAppAddToCart } from "@/hooks/use-ecommerce";
import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";
import { useUIStore } from "@/store/use-ui-store";
import { useState, useEffect, useRef } from "react";
import { Star, Truck, Shield, ArrowLeft, Minus, Plus, Heart, RotateCcw, Check, ShoppingCart, ChevronDown, ChevronUp, ThumbsUp } from "lucide-react";
import { Link, useLocation } from "wouter";
import { trackEvent } from "@/lib/tracking";

function calcDiscount(price: number, original: number) {
  if (!original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

// ─── Static reviews data ───────────────────────────────────────────────────
const REVIEWS = [
  { id: 1, name: "Priya Sharma",   location: "Mumbai",    rating: 5, date: "12 Mar 2026", title: "Absolutely fresh & delicious!", body: "Ordered the 4KG combo pack — almonds were super crunchy and fresh. Delivery was fast. Will definitely reorder!", avatar: "PS", color: "#2874f0", helpful: 34 },
  { id: 2, name: "Rahul Verma",    location: "Delhi",     rating: 5, date: "8 Mar 2026",  title: "Best cashews I've ever had",    body: "W240 grade cashews are jumbo and creamy. Perfect for kheer and as a snack. Packaging was airtight. 10/10!", avatar: "RV", color: "#006B3F", helpful: 21 },
  { id: 3, name: "Anita Joshi",    location: "Pune",      rating: 4, date: "5 Mar 2026",  title: "Great quality, fast shipping",  body: "Pistachios were nicely salted and fresh. Slight delay in delivery but overall very satisfied. Good value for money.", avatar: "AJ", color: "#F7941D", helpful: 18 },
  { id: 4, name: "Suresh Pillai",  location: "Bangalore", rating: 5, date: "2 Mar 2026",  title: "Gifted to family — they loved it!", body: "Bought the festival gift box for Diwali. Beautiful packaging, premium quality dry fruits. Everyone loved it.", avatar: "SP", color: "#c62828", helpful: 47 },
  { id: 5, name: "Meena Iyer",     location: "Chennai",   rating: 5, date: "28 Feb 2026", title: "Pure & natural — no chemicals", body: "I've been searching for chemical-free walnuts for months. These are perfect! Rich Omega-3 flavor, no bitterness.", avatar: "MI", color: "#6a1b9a", helpful: 29 },
  { id: 6, name: "Deepak Nair",    location: "Hyderabad", rating: 4, date: "24 Feb 2026", title: "Good combo at great price",     body: "The YUM YUM 5KG combo is an amazing deal. All 5 varieties are fresh. Almonds and raisins were especially good.", avatar: "DN", color: "#00695c", helpful: 15 },
  { id: 7, name: "Kavya Reddy",    location: "Secunderabad", rating: 5, date: "20 Feb 2026", title: "Perfect for daily health routine", body: "I add these almonds to my morning smoothie every day. Super fresh, no added oil or salt. Highly recommend!", avatar: "KR", color: "#e91e63", helpful: 22 },
  { id: 8, name: "Arjun Singh",    location: "Jaipur",    rating: 5, date: "15 Feb 2026", title: "Cardamom is incredibly aromatic", body: "The cardamom is fresh and incredibly fragrant — much better than locally available. Will buy again!", avatar: "AS", color: "#01579b", helpful: 31 },
];

function StarRow({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(s => (
        <svg key={s} width={size} height={size} viewBox="0 0 24 24" fill={s <= rating ? "#ff9f00" : "#e0e0e0"}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ))}
    </div>
  );
}

// ─── Review Slider ─────────────────────────────────────────────────────────
function ReviewSlider({ reviewCount }: { reviewCount: number }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const animRef  = useRef<number>(0);
  const posRef   = useRef<number>(0);
  const pausedRef = useRef<boolean>(false);
  const doubled   = [...REVIEWS, ...REVIEWS];

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const speed = 0.45;
    const animate = () => {
      if (!pausedRef.current) {
        posRef.current -= speed;
        const half = track.scrollWidth / 2;
        if (Math.abs(posRef.current) >= half) posRef.current = 0;
        track.style.transform = `translateX(${posRef.current}px)`;
      }
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  const avg = (REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length).toFixed(1);
  const starCounts = [5,4,3,2,1].map(s => REVIEWS.filter(r => r.rating === s).length);

  return (
    <div className="bg-white rounded-lg shadow-sm mt-4 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-bold text-gray-800">Ratings & Reviews</h2>
      </div>

      {/* Summary bar */}
      <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap gap-6 items-center">
        <div className="text-center">
          <div className="text-5xl font-black text-gray-900 leading-none">{avg}</div>
          <StarRow rating={5} size={16} />
          <div className="text-xs text-gray-500 mt-1">{reviewCount.toLocaleString('en-IN')} reviews</div>
        </div>
        <div className="flex-1 min-w-[180px] space-y-1.5">
          {[5,4,3,2,1].map((star, i) => {
            const pct = Math.round((starCounts[i] / REVIEWS.length) * 100);
            return (
              <div key={star} className="flex items-center gap-2 text-xs">
                <span className="text-gray-500 w-3 text-right shrink-0">{star}</span>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="#ff9f00"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div className="bg-[#ff9f00] h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-gray-400 w-6 shrink-0">{pct}%</span>
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          {["Freshness ✓","Packaging ✓","Value ✓","Delivery ✓"].map(tag => (
            <span key={tag} className="text-xs bg-green-50 text-green-700 border border-green-200 px-2.5 py-1 rounded-full font-medium">{tag}</span>
          ))}
        </div>
      </div>

      {/* Slider label */}
      <div className="flex items-center justify-between px-6 pt-4 pb-1">
        <span className="text-sm font-semibold text-gray-700">Customer Reviews</span>
        <span className="text-xs text-gray-400 italic">Auto-scrolling →</span>
      </div>

      {/* Infinite horizontal scroll */}
      <div
        className="overflow-hidden py-4 px-2"
        style={{ WebkitMaskImage: "linear-gradient(to right, transparent, black 6%, black 94%, transparent)" }}
        onMouseEnter={() => { pausedRef.current = true; }}
        onMouseLeave={() => { pausedRef.current = false; }}
      >
        <div
          ref={trackRef}
          className="flex gap-4"
          style={{ willChange: "transform", width: "max-content" }}
        >
          {doubled.map((r, i) => (
            <div
              key={`${r.id}-${i}`}
              className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex flex-col gap-2 hover:shadow-md transition-shadow"
              style={{ minWidth: 280, maxWidth: 280 }}
            >
              {/* Header */}
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                  style={{ background: r.color }}>
                  {r.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-gray-800 truncate">{r.name}</div>
                  <div className="text-[11px] text-gray-400">{r.location} · {r.date}</div>
                </div>
                <span className="text-[10px] bg-green-50 text-green-700 border border-green-200 px-1.5 py-0.5 rounded font-medium shrink-0">✓ Verified</span>
              </div>
              {/* Rating + title */}
              <div>
                <StarRow rating={r.rating} size={13} />
                <div className="text-sm font-bold text-gray-800 mt-0.5 leading-snug">{r.title}</div>
              </div>
              {/* Body */}
              <p className="text-xs text-gray-600 leading-relaxed flex-1">"{r.body}"</p>
              {/* Helpful */}
              <div className="flex items-center gap-2 pt-1.5 border-t border-gray-200">
                <span className="text-[11px] text-gray-400">Helpful?</span>
                <button className="text-[11px] text-[#2874f0] font-medium flex items-center gap-1 hover:underline">
                  <ThumbsUp className="w-3 h-3" /> Yes ({r.helpful})
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Suggested Products ────────────────────────────────────────────────────
function SuggestedProducts({ currentId, products, onAdd }: { currentId: number; products: any[]; onAdd: (id: number) => void }) {
  const others = products.filter(p => p.id !== currentId);
  if (!others.length) return null;

  return (
    <div className="bg-white rounded-lg shadow-sm mt-4 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <h2 className="text-base font-bold text-gray-800">You May Also Like</h2>
        <Link href="/" className="text-xs text-[#006B3F] font-semibold hover:underline">View All →</Link>
      </div>
      <div className="p-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {others.map(p => {
            const disc = calcDiscount(Number(p.price), Number(p.originalPrice));
            return (
              <div key={p.id} className="border border-gray-200 rounded-lg hover:shadow-md transition-shadow flex flex-col group">
                <Link href={`/product/${p.id}`} className="block relative bg-gray-50 overflow-hidden rounded-t-lg" style={{ aspectRatio: "1" }}>
                  <img
                    src={p.imageUrl || "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=400&q=80"}
                    alt={p.name}
                    className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=400&q=80"; }}
                  />
                  {disc >= 10 && (
                    <div className="absolute top-1.5 left-1.5 bg-[#006B3F] text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                      {disc}% off
                    </div>
                  )}
                </Link>
                <div className="p-2 flex flex-col flex-1">
                  <Link href={`/product/${p.id}`} className="text-xs text-gray-800 hover:text-[#006B3F] line-clamp-2 font-medium mb-1 leading-snug">
                    {p.name}
                  </Link>
                  <div className="flex items-center gap-1 mb-1.5">
                    <span className="inline-flex items-center gap-0.5 bg-[#006B3F] text-white text-[9px] font-bold px-1 py-0.5 rounded">
                      {p.rating || 4.5}
                      <svg width="8" height="8" viewBox="0 0 24 24" fill="white"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    </span>
                    <span className="text-[9px] text-gray-400">({(6000 + (p.id * 137) % 4000).toLocaleString('en-IN')})</span>
                  </div>
                  <div className="flex items-baseline gap-1 flex-wrap mb-2">
                    <span className="text-sm font-bold text-gray-900">{formatCurrency(Number(p.price))}</span>
                    {p.originalPrice && Number(p.originalPrice) > Number(p.price) && (
                      <span className="text-[10px] text-gray-400 line-through">{formatCurrency(Number(p.originalPrice))}</span>
                    )}
                  </div>
                  <button
                    onClick={(e) => { e.preventDefault(); onAdd(p.id); }}
                    className="mt-auto w-full py-1.5 bg-[#F7941D] hover:bg-[#e8870f] text-white text-[10px] font-bold rounded flex items-center justify-center gap-1 transition-colors"
                  >
                    <ShoppingCart className="w-3 h-3" /> ADD
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────
export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading } = useGetProduct(Number(id), { request: { headers: getAuthHeaders() } });
  const { data: productsData } = useListProducts({ limit: 100 }, { request: { headers: getAuthHeaders() } });
  const addToCart = useAppAddToCart();
  const { openCart, toggleWishlist, isWishlisted } = useUIStore();
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [, setLocation] = useLocation();
  const [specsOpen, setSpecsOpen] = useState(true);
  const [imgFade, setImgFade] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [id]);

  useEffect(() => {
    if (!product) return;
    const imgs = product?.images?.length ? product.images : [product?.imageUrl || ""];
    if (imgs.length <= 1) return;
    const timer = setInterval(() => {
      setImgFade(false);
      setTimeout(() => {
        setActiveImage(prev => (prev + 1) % imgs.length);
        setImgFade(true);
      }, 400);
    }, 3500);
    return () => clearInterval(timer);
  }, [product]);

  useEffect(() => {
    if (product) {
      trackEvent("ViewContent", { content_name: product.name, content_ids: [product.id], value: Number(product.price), currency: "INR" });
    }
  }, [product?.id]);

  const handleAddToCart = () => {
    if (!product) return;
    vibrate(50);
    addToCart.mutate({ data: { productId: product.id, quantity } }, {
      onSuccess: () => openCart()
    });
  };

  const handleBuyNow = () => {
    if (!product) return;
    vibrate([40, 30, 60]);
    addToCart.mutate({ data: { productId: product.id, quantity } }, {
      onSuccess: () => setLocation("/checkout/address")
    });
  };

  const productRecord = product as Record<string, unknown> | undefined;
  const productSpecs = productRecord?.specifications as Record<string, string> | null | undefined;
  const images = product?.images?.length ? product.images : [
    product?.imageUrl || `https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=800&q=80`,
  ];
  const discount = product ? calcDiscount(Number(product.price), Number(product.originalPrice)) : 0;
  const wishlisted = product ? isWishlisted(product.id) : false;
  const allProducts = productsData?.products || [];

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      <Navbar />
      <CartDrawer />

      {/* Mobile sticky CTA bar */}
      {product && (
        <div style={{ left: 0, right: 0 }} className="md:hidden fixed bottom-0 z-50 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.1)] px-2 py-2 flex gap-1.5 items-center w-full">
          <div className="flex items-center border border-gray-300 rounded shrink-0">
            <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-2 py-2 hover:text-[#006B3F] text-gray-600"><Minus className="w-3.5 h-3.5" /></button>
            <span className="w-6 text-center font-bold text-sm text-gray-800">{quantity}</span>
            <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="px-2 py-2 hover:text-[#006B3F] text-gray-600"><Plus className="w-3.5 h-3.5" /></button>
          </div>
          <button onClick={handleAddToCart} disabled={addToCart.isPending || product.stock === 0}
            className="flex-1 min-w-0 py-2.5 bg-[#F7941D] hover:bg-[#e8870f] text-white font-bold rounded text-xs flex items-center justify-center gap-1 disabled:opacity-50">
            <ShoppingCart className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">ADD TO CART</span>
          </button>
          <button onClick={handleBuyNow} disabled={addToCart.isPending || product.stock === 0}
            className="flex-1 min-w-0 py-2.5 bg-[#E85D04] hover:bg-orange-600 text-white font-bold rounded text-xs disabled:opacity-50">
            BUY NOW
          </button>
        </div>
      )}

      <main className="flex-1 py-4 pb-16 md:pb-4">
        <div className="max-w-6xl mx-auto px-3 sm:px-6">

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
            <Link href="/" className="hover:text-[#006B3F] flex items-center gap-1">
              <ArrowLeft className="w-3 h-3" /> Home
            </Link>
            <span>/</span>
            {product?.categoryName && <><span className="text-gray-600">{product.categoryName}</span><span>/</span></>}
            <span className="text-gray-700 truncate max-w-xs">{product?.name}</span>
          </div>

          {/* Loading skeleton */}
          {isLoading ? (
            <div className="bg-white rounded-lg p-6 grid md:grid-cols-2 gap-8 animate-pulse">
              <div className="aspect-square bg-gray-100 rounded" />
              <div className="space-y-4">
                {[...Array(6)].map((_, i) => <div key={i} className="h-4 bg-gray-100 rounded" style={{ width: `${90 - i * 10}%` }} />)}
              </div>
            </div>
          ) : !product ? (
            <div className="bg-white rounded-lg p-16 text-center">
              <div className="text-5xl mb-4">😕</div>
              <h2 className="text-xl font-bold text-gray-700">Product not found</h2>
              <Link href="/" className="mt-4 inline-block text-[#006B3F] text-sm">← Back to Shop</Link>
            </div>
          ) : (
            <>
              {/* ── Product card ── */}
              <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="grid md:grid-cols-5 gap-0">

                  {/* Image Gallery */}
                  <div className="md:col-span-2 p-6 flex flex-col items-center border-r border-gray-100">
                    <div className="relative w-full max-w-sm aspect-square bg-gray-50 rounded-lg overflow-hidden mb-3">
                      <style>{`
                        @keyframes img-fade-in { from { opacity: 0; transform: scale(1.03); } to { opacity: 1; transform: scale(1); } }
                        .img-fade { animation: img-fade-in 0.5s ease-out forwards; }
                        .img-fade-out { opacity: 0; transform: scale(1.03); transition: opacity 0.4s ease, transform 0.4s ease; }
                      `}</style>
                      <img
                        key={activeImage}
                        src={images[activeImage]}
                        alt={product.name}
                        className={`w-full h-full object-contain p-4 ${imgFade ? 'img-fade' : 'img-fade-out'}`}
                        onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=800&q=80"; }}
                      />
                      {discount >= 10 && (
                        <div className="absolute top-3 left-3 bg-[#006B3F] text-white text-xs font-bold px-2 py-1 rounded">
                          {discount}% off
                        </div>
                      )}
                      <button onClick={() => toggleWishlist(product.id)}
                        className="absolute top-3 right-3 w-9 h-9 bg-white rounded-full shadow flex items-center justify-center border border-gray-100">
                        <Heart className={`w-5 h-5 ${wishlisted ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
                      </button>
                    </div>

                    {images.length > 1 && (
                      <div className="flex gap-2 flex-wrap justify-center">
                        {images.map((img, idx) => (
                          <button key={idx} onClick={() => { setImgFade(false); setTimeout(() => { setActiveImage(idx); setImgFade(true); }, 400); }}
                            className={`w-14 h-14 rounded border-2 overflow-hidden transition-all ${activeImage === idx ? 'border-[#006B3F]' : 'border-gray-200 hover:border-gray-400'}`}>
                            <img src={img} alt="" className="w-full h-full object-contain"
                              onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=400&q=80"; }} />
                          </button>
                        ))}
                      </div>
                    )}

                  </div>

                  {/* Product Info */}
                  <div className="md:col-span-3 p-6 flex flex-col">
                    {product.categoryName && (
                      <span className="text-xs text-[#006B3F] font-medium mb-1 uppercase">{product.categoryName}</span>
                    )}
                    <h1 className="text-xl font-bold text-gray-800 mb-2 leading-snug">{product.name}</h1>

                    <div className="flex items-center gap-2 mb-3">
                      <span className="inline-flex items-center gap-1 bg-[#006B3F] text-white text-xs font-bold px-2 py-0.5 rounded">
                        {product.rating || 4.5} <Star className="w-3 h-3 fill-white" />
                      </span>
                      <span className="text-xs text-gray-500">{(6000 + (product.id * 137) % 4000).toLocaleString('en-IN')} Ratings & Reviews</span>
                    </div>

                    <div className="border-t border-gray-100 pt-3 mb-3">
                      <div className="flex items-baseline gap-3 flex-wrap">
                        <span className="text-3xl font-bold text-gray-900">{formatCurrency(Number(product.price))}</span>
                        {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                          <span className="text-lg text-gray-400 line-through">{formatCurrency(Number(product.originalPrice))}</span>
                        )}
                        {discount >= 10 && <span className="text-lg font-bold text-[#006B3F]">{discount}% off</span>}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">inclusive of all taxes</p>
                    </div>

                    <div className="flex items-start gap-3 py-2 border-t border-gray-100">
                      <Truck className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-sm font-medium text-gray-700">Delivery: </span>
                        <span className="text-sm text-[#006B3F] font-semibold">FREE</span>
                        <span className="text-sm text-gray-500">, Usually 3-5 days</span>
                      </div>
                    </div>

                    <div className="py-3 border-t border-gray-100">
                      <h3 className="text-sm font-bold text-gray-700 mb-2">Highlights</h3>
                      <ul className="space-y-1.5">
                        {[
                          "100% Natural — No preservatives or additives",
                          "FSSAI Certified — Safe & hygienic packaging",
                          "Rich in protein, fiber & healthy fats",
                          `In Stock (${product.stock} units available)`,
                        ].map(h => (
                          <li key={h} className="flex items-start gap-2 text-xs text-gray-600">
                            <Check className="w-3.5 h-3.5 text-[#006B3F] shrink-0 mt-0.5" /> {h}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="py-3 border-t border-gray-100 flex items-center gap-3">
                      <span className="text-sm text-gray-500">Seller:</span>
                      <span className="text-sm font-semibold text-[#006B3F]">DryFruits Store</span>
                      <span className="text-xs bg-[#006B3F] text-white px-1.5 py-0.5 rounded">⭐ Assured</span>
                    </div>

                    <div className="py-3 border-t border-gray-100">
                      <h3 className="text-sm font-bold text-gray-700 mb-2">Description</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
                    </div>

                    {/* CTA — shown on desktop inline, hidden on mobile (sticky bar used instead) */}
                    <div className="hidden md:flex items-end gap-4 pt-4 border-t border-gray-100 mt-auto">
                      <div className="flex items-center border-2 border-gray-200 rounded overflow-hidden">
                        <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 hover:bg-gray-50 text-gray-700"><Minus className="w-4 h-4" /></button>
                        <span className="px-4 py-2 font-bold text-gray-800 text-sm">{quantity}</span>
                        <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="px-3 py-2 hover:bg-gray-50 text-gray-700"><Plus className="w-4 h-4" /></button>
                      </div>
                      <button onClick={handleAddToCart} disabled={addToCart.isPending || product.stock === 0}
                        className="flex-1 py-3 bg-[#F7941D] hover:bg-[#e8870f] text-white font-bold rounded text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-colors">
                        <ShoppingCart className="w-4 h-4" /> ADD TO CART
                      </button>
                      <button onClick={handleBuyNow} disabled={addToCart.isPending || product.stock === 0}
                        className="flex-1 py-3 bg-[#E85D04] hover:bg-orange-600 text-white font-bold rounded text-sm disabled:opacity-50 transition-colors">
                        BUY NOW
                      </button>
                    </div>

                    <div className="flex gap-4 flex-wrap mt-4 pt-4 border-t border-gray-100">
                      {[
                        { icon: <RotateCcw className="w-4 h-4 text-[#006B3F]" />, text: "7 Days Return" },
                        { icon: <Shield className="w-4 h-4 text-[#006B3F]" />, text: "Quality Assured" },
                        { icon: <Truck className="w-4 h-4 text-orange-500" />, text: "Free Shipping" },
                      ].map(b => (
                        <div key={b.text} className="flex items-center gap-1.5 text-xs text-gray-600">{b.icon} {b.text}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Specifications ── */}
              <div className="bg-white rounded-lg shadow-sm mt-4 overflow-hidden">
                <button onClick={() => setSpecsOpen(!specsOpen)}
                  className="w-full flex items-center justify-between px-6 py-4 text-sm font-bold text-gray-800 hover:bg-gray-50">
                  <span>Specifications</span>
                  {specsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {specsOpen && (
                  <div className="px-6 pb-4 border-t border-gray-100">
                    <table className="w-full text-sm">
                      <tbody>
                        {productSpecs && Object.keys(productSpecs).length > 0
                          ? Object.entries(productSpecs).map(([label, value]) => (
                              <tr key={label} className="border-b border-gray-50 last:border-0">
                                <td className="py-2.5 text-gray-500 w-1/3">{label}</td>
                                <td className="py-2.5 text-gray-800 font-medium">{value}</td>
                              </tr>
                            ))
                          : [["Category", product.categoryName || "General"], ["Country of Origin", "India"]].map(([label, value]) => (
                              <tr key={label} className="border-b border-gray-50 last:border-0">
                                <td className="py-2.5 text-gray-500 w-1/3">{label}</td>
                                <td className="py-2.5 text-gray-800 font-medium">{value}</td>
                              </tr>
                            ))
                        }
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* ── Review Slider ── */}
              <ReviewSlider reviewCount={6000 + (product.id * 137) % 4000} />

              {/* ── Suggested Products (ALL products except current) ── */}
              <SuggestedProducts
                currentId={product.id}
                products={allProducts}
                onAdd={(id) => addToCart.mutate({ data: { productId: id, quantity: 1 } })}
              />
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
