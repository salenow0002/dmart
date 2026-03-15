import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useGetCart } from "@workspace/api-client-react";
import { useAppCreateOrder } from "@/hooks/use-ecommerce";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { Navbar } from "@/components/layout/navbar";
import { Truck, CheckCircle2, Shield, Smartphone } from "lucide-react";
import { CreateOrderRequestPaymentMethod } from "@workspace/api-client-react";
import { useSettingsStore } from "@/store/use-settings-store";
import { trackEvent } from "@/lib/tracking";

export default function PaymentPage() {
  const [, setLocation] = useLocation();
  const { data: cart, isLoading } = useGetCart({ request: { headers: getAuthHeaders() } });
  const createOrder = useAppCreateOrder();
  const { getSetting, loadSettings } = useSettingsStore();
  
  const [method, setMethod] = useState<CreateOrderRequestPaymentMethod>("cod");
  const [upiId, setUpiId] = useState("");

  useEffect(() => { loadSettings(); }, []);
  
  const addressIdStr = typeof window !== 'undefined' ? sessionStorage.getItem('checkout_address_id') : null;
  const addressId = addressIdStr ? parseInt(addressIdStr) : null;

  if (!addressId) {
    setLocation("/checkout/address");
    return null;
  }

  const handlePlaceOrder = () => {
    const total = cart?.items?.reduce((sum: number, item: { subtotal?: number | string }) => sum + Number(item.subtotal || 0), 0) || 0;
    trackEvent("InitiateCheckout", { value: total, currency: "INR", num_items: cart?.items?.length || 0 });
    createOrder.mutate(
      { 
        data: { 
          addressId, 
          paymentMethod: method,
        } 
      },
      {
        onSuccess: (order) => {
          trackEvent("Purchase", { value: total, currency: "INR", order_id: order.id });
          setLocation(`/orders/${order.id}`);
        }
      }
    );
  };

  const methods = [
    { 
      id: "phonepe", 
      label: "PhonePe", 
      icon: "📱",
      desc: "Pay via PhonePe UPI",
      color: "bg-purple-50 border-purple-200"
    },
    { 
      id: "paypal", 
      label: "Google Pay (GPay)", 
      icon: "🔵",
      desc: "Pay via Google Pay UPI",
      color: "bg-blue-50 border-blue-200"
    },
    { 
      id: "other_upi", 
      label: "Other UPI Apps", 
      icon: "📱",
      desc: "Paytm, BHIM, any UPI app",
      color: "bg-green-50 border-green-200"
    },
    { 
      id: "credit_card", 
      label: "Credit / Debit Card", 
      icon: "💳",
      desc: "Visa, Mastercard, RuPay",
      color: "bg-indigo-50 border-indigo-200"
    },
    { 
      id: "cod", 
      label: "Cash on Delivery", 
      icon: "💰",
      desc: "Pay when you receive your order",
      color: "bg-orange-50 border-orange-200"
    },
  ];

  const isUPI = method !== "cod" && method !== "credit_card";
  const UPI_ADDRESS = getSetting("upiId", "");

  return (
    <div className="min-h-screen bg-muted/20">
      <Navbar />
      
      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-center gap-4 mb-8 text-sm font-medium text-muted-foreground">
          <span className="text-primary hover:underline cursor-pointer" onClick={() => setLocation("/checkout/address")}>1. Address</span>
          <div className="w-12 h-px bg-primary"></div>
          <span className="text-primary font-bold">2. Payment</span>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card rounded-2xl shadow-sm border border-border p-6 sm:p-8">
              <h2 className="text-2xl font-bold mb-6">Payment Method</h2>
              
              <div className="space-y-3">
                {methods.map(m => {
                  const isSelected = method === m.id;
                  return (
                    <label 
                      key={m.id}
                      className={`relative flex items-center p-4 cursor-pointer rounded-xl border-2 transition-all ${isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}
                    >
                      <input 
                        type="radio" 
                        name="payment_method" 
                        value={m.id} 
                        checked={isSelected}
                        onChange={(e) => setMethod(e.target.value as CreateOrderRequestPaymentMethod)}
                        className="sr-only"
                      />
                      <div className={`w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center shrink-0 ${isSelected ? 'border-primary' : 'border-muted-foreground'}`}>
                        {isSelected && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                      </div>
                      <span className="text-2xl mr-4">{m.icon}</span>
                      <div>
                        <div className="font-semibold text-foreground">{m.label}</div>
                        <div className="text-sm text-muted-foreground">{m.desc}</div>
                      </div>
                    </label>
                  )
                })}
              </div>

              {isUPI && (
                <div className="mt-6 p-6 bg-purple-50 rounded-xl border border-purple-200">
                  <div className="flex items-start gap-4">
                    <Smartphone className="w-8 h-8 text-purple-600 shrink-0 mt-1" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-purple-900 mb-2">Pay via UPI</h3>
                      <p className="text-sm text-purple-700 mb-3">Transfer the order amount to this UPI ID:</p>
                      <div className="bg-white border border-purple-300 rounded-lg px-4 py-3 flex items-center justify-between">
                        <span className="font-mono font-bold text-purple-900 text-lg">{UPI_ADDRESS}</span>
                        <button 
                          onClick={() => navigator.clipboard?.writeText(UPI_ADDRESS)}
                          className="text-xs text-purple-600 hover:text-purple-800 font-medium ml-4"
                        >
                          Copy
                        </button>
                      </div>
                      <div className="mt-3 space-y-1 text-sm text-purple-700">
                        <p>• Open PhonePe / GPay / Paytm app</p>
                        <p>• Send payment to the UPI ID above</p>
                        <p>• Enter your UPI ID below after payment:</p>
                      </div>
                      <input 
                        type="text" 
                        placeholder="Your UPI ID (e.g. name@upi)"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="mt-3 w-full px-4 py-2.5 rounded-lg border border-purple-300 focus:ring-2 focus:ring-purple-200 outline-none text-sm bg-white"
                      />
                      <p className="mt-2 text-xs text-purple-600">⚠️ Orders are verified manually. Please allow 15-30 mins for confirmation.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-card rounded-2xl shadow-sm border border-border p-6 sticky top-28">
              <h3 className="text-xl font-bold mb-6">Order Summary</h3>
              
              {isLoading ? (
                <div className="space-y-4 animate-pulse">
                  <div className="h-16 bg-muted rounded-lg" />
                  <div className="h-16 bg-muted rounded-lg" />
                </div>
              ) : (
                <div className="space-y-4 max-h-[40vh] overflow-y-auto mb-6 pr-2">
                  {cart?.items.map(item => (
                    <div key={item.id} className="flex gap-3">
                      <div className="w-16 h-16 rounded-lg bg-muted border border-border overflow-hidden shrink-0">
                        {item.productImage && <img src={item.productImage} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium line-clamp-2">{item.productName}</h4>
                        <div className="text-xs text-muted-foreground mt-1">Qty: {item.quantity}</div>
                        <div className="text-sm font-semibold mt-1">{formatCurrency(item.subtotal)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t border-border pt-4 space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatCurrency(cart?.total || 0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="font-medium text-green-600">FREE</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-3 border-t border-border">
                  <span>Total</span>
                  <span className="text-primary">{formatCurrency(cart?.total || 0)}</span>
                </div>
              </div>

              <button 
                onClick={handlePlaceOrder}
                disabled={createOrder.isPending || !cart?.items.length}
                className="w-full py-4 bg-primary text-primary-foreground font-bold text-lg rounded-xl shadow-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                {createOrder.isPending ? "Placing Order..." : (
                  <>Place Order <CheckCircle2 className="w-5 h-5" /></>
                )}
              </button>
              
              <p className="text-xs text-center text-muted-foreground mt-4 flex items-center justify-center gap-1">
                <Shield className="w-3 h-3" /> 100% Secure & Trusted
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
