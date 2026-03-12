import { useState } from "react";
import { useLocation } from "wouter";
import { useGetCart } from "@workspace/api-client-react";
import { useAppCreateOrder } from "@/hooks/use-ecommerce";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { Navbar } from "@/components/layout/navbar";
import { CreditCard, Wallet, Truck, CheckCircle2 } from "lucide-react";
import { CreateOrderRequestPaymentMethod } from "@workspace/api-client-react";

export default function PaymentPage() {
  const [, setLocation] = useLocation();
  const { data: cart, isLoading } = useGetCart({ request: { headers: getAuthHeaders() } });
  const createOrder = useAppCreateOrder();
  
  const [method, setMethod] = useState<CreateOrderRequestPaymentMethod>("credit_card");
  
  const addressIdStr = typeof window !== 'undefined' ? sessionStorage.getItem('checkout_address_id') : null;
  const addressId = addressIdStr ? parseInt(addressIdStr) : null;

  if (!addressId) {
    setLocation("/checkout/address");
    return null;
  }

  const handlePlaceOrder = () => {
    createOrder.mutate(
      { 
        data: { 
          addressId, 
          paymentMethod: method,
          // Dummy card data if credit_card
          ...(method === "credit_card" ? { cardNumber: "**** **** **** 4242", cardExpiry: "12/25", cardCvv: "***" } : {})
        } 
      },
      {
        onSuccess: (order) => {
          setLocation(`/orders/${order.id}`);
        }
      }
    );
  };

  const methods = [
    { id: "credit_card", label: "Credit Card", icon: CreditCard, desc: "Secure encrypted payment" },
    { id: "paypal", label: "PayPal", icon: Wallet, desc: "Fast and easy checkout" },
    { id: "cod", label: "Cash on Delivery", icon: Truck, desc: "Pay when you receive" },
  ];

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
              <h2 className="text-2xl font-display font-bold mb-6">Payment Method</h2>
              
              <div className="space-y-4">
                {methods.map(m => {
                  const Icon = m.icon;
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
                      <div className={`w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center ${isSelected ? 'border-primary' : 'border-muted-foreground'}`}>
                        {isSelected && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                      </div>
                      <Icon className={isSelected ? 'text-primary mr-4 w-6 h-6' : 'text-muted-foreground mr-4 w-6 h-6'} />
                      <div>
                        <div className="font-semibold text-foreground">{m.label}</div>
                        <div className="text-sm text-muted-foreground">{m.desc}</div>
                      </div>
                    </label>
                  )
                })}
              </div>

              {method === 'credit_card' && (
                <div className="mt-6 p-6 bg-muted/30 rounded-xl border border-border">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Card Number</label>
                      <input type="text" placeholder="0000 0000 0000 0000" className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 outline-none font-mono" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium mb-1.5 block">Expiry Date</label>
                        <input type="text" placeholder="MM/YY" className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 outline-none" />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-1.5 block">CVV</label>
                        <input type="text" placeholder="123" className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 outline-none" />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-card rounded-2xl shadow-sm border border-border p-6 sticky top-28">
              <h3 className="text-xl font-display font-bold mb-6">Order Summary</h3>
              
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
                        <h4 className="text-sm font-medium truncate">{item.productName}</h4>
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
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium text-green-600">Free</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-3 border-t border-border">
                  <span>Total</span>
                  <span className="text-primary">{formatCurrency(cart?.total || 0)}</span>
                </div>
              </div>

              <button 
                onClick={handlePlaceOrder}
                disabled={createOrder.isPending || !cart?.items.length}
                className="w-full py-4 bg-foreground text-background font-bold text-lg rounded-xl shadow-lg hover:bg-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                {createOrder.isPending ? "Processing..." : (
                  <>Place Order <CheckCircle2 className="w-5 h-5" /></>
                )}
              </button>
              
              <p className="text-xs text-center text-muted-foreground mt-4 flex items-center justify-center gap-1">
                <Shield className="w-3 h-3" /> Secure SSL Encrypted Payment
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
