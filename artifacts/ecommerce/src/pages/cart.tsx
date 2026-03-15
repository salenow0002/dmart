import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { BottomNav } from "@/components/layout/bottom-nav";
import { useGetCart } from "@workspace/api-client-react";
import { useAppUpdateCartItem, useAppRemoveFromCart } from "@/hooks/use-ecommerce";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { Link } from "wouter";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag, Truck, Shield } from "lucide-react";
import { useState } from "react";
import { Footer } from "@/components/layout/footer";

export default function CartPage() {
  const { data: cart, isLoading } = useGetCart({ request: { headers: getAuthHeaders() } });
  const updateItem = useAppUpdateCartItem();
  const removeItem = useAppRemoveFromCart();
  const [coupon, setCoupon] = useState("");

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      <Navbar />
      <CartDrawer />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 pb-24 sm:pb-6">
        <h1 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-[#006B3F]" /> Shopping Cart
        </h1>

        {isLoading ? (
          <div className="bg-white rounded-lg p-8 animate-pulse"><div className="h-24 bg-gray-100 rounded" /></div>
        ) : !cart?.items?.length ? (
          <div className="bg-white rounded-lg px-6 py-12 text-center shadow-sm">
            <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <h2 className="text-lg font-bold text-gray-700 mb-2">Your cart is empty</h2>
            <p className="text-sm text-gray-500 mb-6">Add items to your cart to continue shopping</p>
            <Link href="/" className="inline-block bg-[#006B3F] text-white font-bold px-6 py-3 rounded hover:bg-green-800 whitespace-nowrap">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              {cart.items.map(item => (
                <div key={item.id} className="bg-white rounded-lg p-4 shadow-sm flex gap-4">
                  <div className="w-24 h-24 rounded bg-gray-50 overflow-hidden shrink-0">
                    {item.productImage && <img src={item.productImage} alt={item.productName} className="w-full h-full object-contain p-1" />}
                  </div>
                  <div className="flex-1">
                    <Link href={`/product/${item.productId}`} className="font-medium text-gray-800 hover:text-[#006B3F] line-clamp-2">
                      {item.productName}
                    </Link>
                    <div className="text-lg font-bold text-gray-900 mt-1">{formatCurrency(item.price)}</div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-gray-300 rounded">
                        <button disabled={item.quantity <= 1 || updateItem.isPending}
                          onClick={() => updateItem.mutate({ itemId: item.id, data: { quantity: item.quantity - 1 } })}
                          className="p-1.5 hover:bg-gray-50 disabled:opacity-50"><Minus className="w-3.5 h-3.5" /></button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <button disabled={updateItem.isPending}
                          onClick={() => updateItem.mutate({ itemId: item.id, data: { quantity: item.quantity + 1 } })}
                          className="p-1.5 hover:bg-gray-50"><Plus className="w-3.5 h-3.5" /></button>
                      </div>
                      <button onClick={() => removeItem.mutate({ itemId: item.id })}
                        className="text-xs text-gray-500 hover:text-red-600 flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /> Remove</button>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-gray-900">{formatCurrency(item.subtotal)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="flex gap-2 mb-4">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="Coupon code"
                      className="w-full pl-9 pr-3 py-2 border rounded text-sm outline-none" />
                  </div>
                  <button className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded hover:bg-gray-200">Apply</button>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 shadow-sm">
                <h3 className="font-bold text-gray-800 mb-4">Order Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">Subtotal ({cart.itemCount} items)</span><span className="font-medium">{formatCurrency(cart.total)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Delivery</span><span className="font-medium text-[#006B3F]">FREE</span></div>
                  <div className="flex justify-between font-bold text-lg pt-3 border-t mt-3">
                    <span>Total</span><span className="text-[#006B3F]">{formatCurrency(cart.total)}</span>
                  </div>
                </div>
                <Link href="/checkout/address"
                  className="mt-4 w-full flex items-center justify-center gap-2 py-3 bg-[#006B3F] hover:bg-green-800 text-white font-bold rounded transition-colors">
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </Link>
                <div className="flex items-center justify-center gap-4 mt-3 text-[10px] text-gray-400">
                  <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> Secure</span>
                  <span className="flex items-center gap-1"><Truck className="w-3 h-3" /> Free Delivery</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
