import { useParams } from "wouter";
import { useGetProduct, useListProducts } from "@workspace/api-client-react";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { useAppAddToCart } from "@/hooks/use-ecommerce";
import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";
import { useUIStore } from "@/store/use-ui-store";
import { useState, useEffect } from "react";
import { Star, Truck, Shield, ArrowLeft, Minus, Plus, Heart, RotateCcw, Check, ShoppingCart, ChevronDown, ChevronUp } from "lucide-react";
import { Link, useLocation } from "wouter";
import { trackEvent } from "@/lib/tracking";

function calcDiscount(price: number, original: number) {
  if (!original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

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

  useEffect(() => {
    if (product) {
      trackEvent("ViewContent", { content_name: product.name, content_ids: [product.id], value: Number(product.price), currency: "INR" });
    }
  }, [product?.id]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart.mutate({ data: { productId: product.id, quantity } }, {
      onSuccess: () => openCart()
    });
  };

  const handleBuyNow = () => {
    if (!product) return;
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

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      <Navbar />
      <CartDrawer />

      <main className="flex-1 py-4">
        <div className="max-w-6xl mx-auto px-3 sm:px-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
            <Link href="/" className="hover:text-[#006B3F] flex items-center gap-1">
              <ArrowLeft className="w-3 h-3" /> Home
            </Link>
            <span>/</span>
            {product?.categoryName && <><span className="hover:text-[#006B3F] cursor-pointer">{product.categoryName}</span><span>/</span></>}
            <span className="text-gray-700 truncate max-w-xs">{product?.name}</span>
          </div>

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
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="grid md:grid-cols-5 gap-0">
                {/* Image Gallery — 2 cols */}
                <div className="md:col-span-2 p-6 flex flex-col items-center border-r border-gray-100">
                  <div className="relative w-full max-w-sm aspect-square bg-gray-50 rounded-lg overflow-hidden mb-3">
                    <img
                      src={images[activeImage]}
                      alt={product.name}
                      className="w-full h-full object-contain p-4"
                      onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=800&q=80"; }}
                    />
                    {discount >= 10 && (
                      <div className="absolute top-3 left-3 bg-[#006B3F] text-white text-xs font-bold px-2 py-1 rounded">
                        {discount}% off
                      </div>
                    )}
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className="absolute top-3 right-3 w-9 h-9 bg-white rounded-full shadow flex items-center justify-center border border-gray-100"
                    >
                      <Heart className={`w-5 h-5 ${wishlisted ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
                    </button>
                  </div>

                  {/* Thumbnails */}
                  {images.length > 1 && (
                    <div className="flex gap-2 flex-wrap justify-center">
                      {images.map((img, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActiveImage(idx)}
                          className={`w-14 h-14 rounded border-2 overflow-hidden transition-all ${activeImage === idx ? 'border-[#006B3F]' : 'border-gray-200 hover:border-gray-400'}`}
                        >
                          <img src={img} alt="" className="w-full h-full object-contain" onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=400&q=80"; }} />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* CTA Buttons (shown below image on mobile md:hidden) */}
                  <div className="mt-4 w-full max-w-sm flex flex-col gap-2 md:hidden">
                    <div className="flex items-center border border-gray-300 rounded w-28 mx-auto">
                      <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="flex-1 flex justify-center py-2 hover:text-[#006B3F]">
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-bold text-sm">{quantity}</span>
                      <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="flex-1 flex justify-center py-2 hover:text-[#006B3F]">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <button onClick={handleAddToCart} disabled={addToCart.isPending || product.stock === 0}
                      className="w-full py-3 bg-[#F7941D] hover:bg-[#e8870f] text-white font-bold rounded flex items-center justify-center gap-2 disabled:opacity-50">
                      <ShoppingCart className="w-4 h-4" /> ADD TO CART
                    </button>
                    <button onClick={handleBuyNow} disabled={addToCart.isPending || product.stock === 0}
                      className="w-full py-3 bg-[#E85D04] hover:bg-orange-600 text-white font-bold rounded disabled:opacity-50">
                      BUY NOW
                    </button>
                  </div>
                </div>

                {/* Product Info — 3 cols */}
                <div className="md:col-span-3 p-6 flex flex-col">
                  {product.categoryName && (
                    <span className="text-xs text-[#006B3F] font-medium mb-1 uppercase">{product.categoryName}</span>
                  )}
                  <h1 className="text-xl font-bold text-gray-800 mb-2 leading-snug">{product.name}</h1>

                  {/* Rating */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="inline-flex items-center gap-1 bg-[#006B3F] text-white text-xs font-bold px-2 py-0.5 rounded">
                      {product.rating || 4.5} <Star className="w-3 h-3 fill-white" />
                    </span>
                    <span className="text-xs text-gray-500">{product.reviewCount?.toLocaleString() || 0} Ratings & Reviews</span>
                  </div>

                  <div className="border-t border-gray-100 pt-3 mb-3">
                    <div className="flex items-baseline gap-3 flex-wrap">
                      <span className="text-3xl font-bold text-gray-900">{formatCurrency(Number(product.price))}</span>
                      {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                        <span className="text-lg text-gray-400 line-through">{formatCurrency(Number(product.originalPrice))}</span>
                      )}
                      {discount >= 10 && (
                        <span className="text-lg font-bold text-[#006B3F]">{discount}% off</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">inclusive of all taxes</p>
                  </div>

                  {/* Delivery */}
                  <div className="flex items-start gap-3 py-2 border-t border-gray-100">
                    <Truck className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-sm font-medium text-gray-700">Delivery: </span>
                      <span className="text-sm text-[#006B3F] font-semibold">FREE</span>
                      <span className="text-sm text-gray-500">, Usually 3-5 days</span>
                    </div>
                  </div>

                  {/* Highlights */}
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
                          <Check className="w-3.5 h-3.5 text-[#006B3F] shrink-0 mt-0.5" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Seller */}
                  <div className="py-3 border-t border-gray-100 flex items-center gap-3">
                    <span className="text-sm text-gray-500">Seller:</span>
                    <span className="text-sm font-semibold text-[#006B3F]">DryFruits Store</span>
                    <span className="text-xs bg-[#006B3F] text-white px-1.5 py-0.5 rounded">⭐ Assured</span>
                  </div>

                  {/* Description */}
                  <div className="py-3 border-t border-gray-100">
                    <h3 className="text-sm font-bold text-gray-700 mb-2">Description</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
                  </div>

                  {/* CTA (hidden on mobile, shown on desktop) */}
                  <div className="hidden md:flex items-end gap-4 pt-4 border-t border-gray-100 mt-auto">
                    <div className="flex items-center border-2 border-gray-200 rounded overflow-hidden">
                      <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 hover:bg-gray-50 text-gray-700">
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-4 py-2 font-bold text-gray-800 text-sm">{quantity}</span>
                      <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="px-3 py-2 hover:bg-gray-50 text-gray-700">
                        <Plus className="w-4 h-4" />
                      </button>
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

                  {/* Trust badges */}
                  <div className="flex gap-4 flex-wrap mt-4 pt-4 border-t border-gray-100">
                    {[
                      { icon: <RotateCcw className="w-4 h-4 text-[#006B3F]" />, text: "7 Days Return" },
                      { icon: <Shield className="w-4 h-4 text-[#006B3F]" />, text: "Quality Assured" },
                      { icon: <Truck className="w-4 h-4 text-orange-500" />, text: "Free Shipping" },
                    ].map(b => (
                      <div key={b.text} className="flex items-center gap-1.5 text-xs text-gray-600">
                        {b.icon} {b.text}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {product && (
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
                      {productSpecs && Object.keys(productSpecs).length > 0 ? (
                        Object.entries(productSpecs).map(([label, value]) => (
                          <tr key={label} className="border-b border-gray-50 last:border-0">
                            <td className="py-2.5 text-gray-500 w-1/3">{label}</td>
                            <td className="py-2.5 text-gray-800 font-medium">{value}</td>
                          </tr>
                        ))
                      ) : (
                        [
                          ["Category", product.categoryName || "General"],
                          ["Country of Origin", "India"],
                        ].map(([label, value]) => (
                          <tr key={label} className="border-b border-gray-50 last:border-0">
                            <td className="py-2.5 text-gray-500 w-1/3">{label}</td>
                            <td className="py-2.5 text-gray-800 font-medium">{value}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {product && (() => {
            const related = (productsData?.products || [])
              .filter(p => p.categoryId === product.categoryId && p.id !== product.id)
              .slice(0, 6);
            if (!related.length) return null;
            return (
              <div className="bg-white rounded-lg shadow-sm mt-4 p-6">
                <h2 className="text-base font-bold text-gray-800 mb-4">Related Products</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {related.map(rp => {
                    const rpDiscount = calcDiscount(Number(rp.price), Number(rp.originalPrice));
                    return (
                      <Link key={rp.id} href={`/product/${rp.id}`} className="border border-gray-200 rounded hover:shadow-md transition-shadow flex flex-col">
                        <div className="relative bg-gray-50 aspect-square">
                          <img src={rp.imageUrl || "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=400&q=80"}
                            alt={rp.name} className="w-full h-full object-contain p-2" />
                          {rpDiscount >= 10 && <div className="absolute top-1 left-1 bg-[#006B3F] text-white text-[9px] font-bold px-1.5 py-0.5 rounded">{rpDiscount}% off</div>}
                        </div>
                        <div className="p-2">
                          <p className="text-xs text-gray-800 line-clamp-2 font-medium mb-1">{rp.name}</p>
                          <div className="flex items-baseline gap-1">
                            <span className="text-sm font-bold text-gray-900">{formatCurrency(rp.price)}</span>
                            {rp.originalPrice && <span className="text-[10px] text-gray-400 line-through">{formatCurrency(rp.originalPrice)}</span>}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </main>
      <Footer />
    </div>
  );
}
