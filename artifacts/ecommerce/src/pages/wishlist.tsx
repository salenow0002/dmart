import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { useUIStore } from "@/store/use-ui-store";
import { useListProducts } from "@workspace/api-client-react";
import { getAuthHeaders, formatCurrency, vibrate } from "@/lib/utils";
import { useAppAddToCart } from "@/hooks/use-ecommerce";
import { Heart, ShoppingCart, Star, Trash2 } from "lucide-react";
import { Link } from "wouter";

function calcDiscount(price: number, original: number) {
  if (!original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

export default function WishlistPage() {
  const { wishlist, removeFromWishlist } = useUIStore();
  const { data: productsData } = useListProducts({ limit: 100 }, { request: { headers: getAuthHeaders() } });
  const addToCart = useAppAddToCart();

  const wishlisted = (productsData?.products || []).filter(p => wishlist.includes(p.id));

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      <Navbar />
      <CartDrawer />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Heart className="w-6 h-6 text-red-500 fill-red-500" />
          <h1 className="text-xl font-bold text-gray-800">My Wishlist</h1>
          <span className="text-sm text-gray-500">({wishlist.length} items)</span>
        </div>

        {wishlist.length === 0 ? (
          <div className="bg-white rounded-lg p-16 text-center shadow-sm">
            <Heart className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <h2 className="text-lg font-bold text-gray-700 mb-2">Your wishlist is empty</h2>
            <p className="text-sm text-gray-500 mb-6">Save items you like by clicking the heart icon on any product</p>
            <Link href="/" className="inline-block bg-[#006B3F] text-white font-bold px-8 py-3 rounded hover:bg-blue-700 transition-colors">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {wishlisted.map(product => {
              const discount = calcDiscount(Number(product.price), Number(product.originalPrice));
              return (
                <div key={product.id} className="bg-white border border-gray-200 rounded hover:shadow-lg transition-shadow flex flex-col relative group">
                  <button
                    onClick={() => removeFromWishlist(product.id)}
                    className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-white shadow flex items-center justify-center text-red-500 hover:bg-green-50 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <Link href={`/product/${product.id}`} className="block relative bg-gray-50 overflow-hidden" style={{ aspectRatio: '1' }}>
                    <img
                      src={product.imageUrl || "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=400&q=80"}
                      alt={product.name}
                      className="w-full h-full object-contain p-2"
                      onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=400&q=80"; }}
                    />
                    {discount >= 10 && (
                      <div className="absolute top-2 left-2 bg-[#006B3F] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                        {discount}% off
                      </div>
                    )}
                  </Link>

                  <div className="p-3 flex flex-col flex-1">
                    <Link href={`/product/${product.id}`} className="text-sm text-gray-800 hover:text-[#006B3F] line-clamp-2 mb-1 font-medium">
                      {product.name}
                    </Link>

                    <div className="flex items-center gap-1.5 mb-2">
                      <span className="inline-flex items-center gap-0.5 bg-[#006B3F] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                        {product.rating || 4.5} <Star className="w-2.5 h-2.5 fill-white" />
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2 flex-wrap mb-1">
                      <span className="text-base font-bold text-gray-900">{formatCurrency(Number(product.price))}</span>
                      {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                        <span className="text-xs text-gray-400 line-through">{formatCurrency(Number(product.originalPrice))}</span>
                      )}
                    </div>

                    <button
                      onClick={() => { vibrate(50); addToCart.mutate({ data: { productId: product.id, quantity: 1 } }); }}
                      className="mt-auto w-full py-2 bg-[#F7941D] hover:bg-[#e8870f] text-white text-xs font-bold rounded flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" /> ADD TO CART
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
