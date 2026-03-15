import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useGetCart } from "@workspace/api-client-react";
import { useAppCreateOrder } from "@/hooks/use-ecommerce";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { Navbar } from "@/components/layout/navbar";
import { Shield, CheckCircle2, Copy, Check, ChevronDown, ChevronUp } from "lucide-react";
import { CreateOrderRequestPaymentMethod } from "@workspace/api-client-react";
import { useSettingsStore } from "@/store/use-settings-store";
import { trackEvent } from "@/lib/tracking";

const METHODS = [
  { id: "phonepe",     label: "PhonePe",            icon: "📱", desc: "UPI via PhonePe" },
  { id: "paypal",      label: "Google Pay",          icon: "🔵", desc: "UPI via GPay" },
  { id: "other_upi",  label: "Other UPI",            icon: "💸", desc: "Paytm, BHIM, any UPI" },
  { id: "credit_card", label: "Card",                icon: "💳", desc: "Debit / Credit / RuPay" },
  { id: "cod",         label: "Cash on Delivery",    icon: "💰", desc: "Pay when order arrives" },
] as const;

export default function PaymentPage() {
  const [, setLocation] = useLocation();
  const { data: cart, isLoading } = useGetCart({ request: { headers: getAuthHeaders() } });
  const createOrder = useAppCreateOrder();
  const { getSetting, loadSettings } = useSettingsStore();

  const [method, setMethod] = useState<CreateOrderRequestPaymentMethod>("cod");
  const [upiId, setUpiId] = useState("");
  const [copied, setCopied] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  useEffect(() => { loadSettings(); }, []);

  const addressIdStr = typeof window !== "undefined" ? sessionStorage.getItem("checkout_address_id") : null;
  const addressId = addressIdStr ? parseInt(addressIdStr) : null;
  if (!addressId) { setLocation("/checkout/address"); return null; }

  const UPI_ADDRESS = getSetting("upiId", "0792851A0198926.bqr@kotak");
  const isUPI = method !== "cod" && method !== "credit_card";
  const total = cart?.total || 0;

  const handleCopy = () => {
    navigator.clipboard?.writeText(UPI_ADDRESS);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePlaceOrder = () => {
    trackEvent("InitiateCheckout", { value: total, currency: "INR", num_items: cart?.items?.length || 0 });
    createOrder.mutate(
      { data: { addressId, paymentMethod: method } },
      {
        onSuccess: (order) => {
          trackEvent("Purchase", { value: total, currency: "INR", order_id: order.id });
          setLocation(`/orders/${order.id}`);
        }
      }
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-lg mx-auto w-full px-3 pt-3 pb-24">

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-3 text-xs font-medium">
          <span
            className="flex items-center gap-1 text-[#006B3F] cursor-pointer hover:underline"
            onClick={() => setLocation("/checkout/address")}
          >
            <span className="w-5 h-5 rounded-full bg-[#006B3F] text-white flex items-center justify-center text-[10px]">✓</span>
            Address
          </span>
          <div className="flex-1 h-px bg-[#006B3F]" />
          <span className="flex items-center gap-1 text-[#006B3F] font-bold">
            <span className="w-5 h-5 rounded-full bg-[#006B3F] text-white flex items-center justify-center text-[10px]">2</span>
            Payment
          </span>
        </div>

        {/* Order summary collapsible */}
        <div className="bg-white rounded-lg border border-gray-200 mb-3 overflow-hidden">
          <button
            onClick={() => setSummaryOpen(o => !o)}
            className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold text-gray-800"
          >
            <span>Order Total: <span className="text-[#006B3F]">{formatCurrency(total)}</span></span>
            <span className="flex items-center gap-1 text-xs text-gray-500 font-normal">
              {cart?.itemCount || 0} items {summaryOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </span>
          </button>
          {summaryOpen && (
            <div className="border-t border-gray-100 px-3 py-2 space-y-2">
              {isLoading ? (
                <div className="h-10 bg-gray-100 rounded animate-pulse" />
              ) : cart?.items.map(item => (
                <div key={item.id} className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded bg-gray-50 border overflow-hidden shrink-0">
                    {item.productImage && <img src={item.productImage} className="w-full h-full object-contain p-0.5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-700 truncate">{item.productName}</p>
                    <p className="text-[11px] text-gray-400">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-xs font-semibold text-gray-800 shrink-0">{formatCurrency(item.subtotal)}</span>
                </div>
              ))}
              <div className="flex justify-between text-xs pt-1 border-t border-gray-100">
                <span className="text-gray-500">Delivery</span>
                <span className="text-[#006B3F] font-semibold">FREE</span>
              </div>
            </div>
          )}
        </div>

        {/* Payment methods */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden mb-3">
          <p className="px-3 py-2 text-xs font-bold text-gray-600 border-b border-gray-100 bg-gray-50">
            Choose Payment Method
          </p>
          {METHODS.map((m, i) => {
            const selected = method === m.id;
            return (
              <label
                key={m.id}
                className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors ${selected ? "bg-green-50" : "hover:bg-gray-50"} ${i < METHODS.length - 1 ? "border-b border-gray-100" : ""}`}
              >
                <input
                  type="radio"
                  name="payment"
                  value={m.id}
                  checked={selected}
                  onChange={(e) => setMethod(e.target.value as CreateOrderRequestPaymentMethod)}
                  className="sr-only"
                />
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${selected ? "border-[#006B3F]" : "border-gray-300"}`}>
                  {selected && <div className="w-2 h-2 bg-[#006B3F] rounded-full" />}
                </div>
                <span className="text-lg leading-none">{m.icon}</span>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-semibold text-gray-800">{m.label}</span>
                  <span className="text-xs text-gray-400 ml-1.5">{m.desc}</span>
                </div>
                {selected && <CheckCircle2 className="w-4 h-4 text-[#006B3F] shrink-0" />}
              </label>
            );
          })}
        </div>

        {/* UPI instructions (only if UPI selected) */}
        {isUPI && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg px-3 py-3 mb-3">
            <p className="text-xs font-bold text-purple-800 mb-2">How to pay via UPI</p>
            <ol className="text-xs text-purple-700 space-y-1 mb-3 list-decimal list-inside">
              <li>Open your UPI app (PhonePe / GPay / Paytm)</li>
              <li>Send payment to the UPI ID below</li>
              <li>Enter your UPI ID here after paying</li>
            </ol>

            {/* UPI ID box */}
            <div className="bg-white border border-purple-300 rounded-lg px-3 py-2 flex items-center justify-between mb-2">
              <span className="font-mono text-sm font-bold text-purple-900 truncate">{UPI_ADDRESS}</span>
              <button
                onClick={handleCopy}
                className={`ml-2 shrink-0 flex items-center gap-1 text-xs font-medium px-2 py-1 rounded ${copied ? "text-green-600" : "text-purple-600 hover:text-purple-800"}`}
              >
                {copied ? <><Check className="w-3 h-3" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy</>}
              </button>
            </div>

            <input
              type="text"
              placeholder="Your UPI ID (e.g. name@okaxis)"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-purple-300 text-sm outline-none focus:ring-1 focus:ring-purple-400 bg-white"
            />
            <p className="mt-1.5 text-[10px] text-purple-500">⚠️ Order confirmed after manual payment verification (15–30 min)</p>
          </div>
        )}

        {/* COD note */}
        {method === "cod" && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg px-3 py-2.5 mb-3">
            <p className="text-xs font-semibold text-orange-800">💰 Cash on Delivery</p>
            <p className="text-xs text-orange-600 mt-0.5">Keep exact cash ready. Our delivery partner will collect at doorstep.</p>
          </div>
        )}

        {/* Trusted payment badges */}
        <div className="bg-white rounded-lg border border-gray-200 px-3 py-2.5 mt-1">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
            🔒 100% Safe & Trusted Payments
          </p>
          <div className="flex flex-wrap gap-2 items-center">
            {[
              { name: "PhonePe",   logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/PhonePe_Logo.png/200px-PhonePe_Logo.png",                        bg: "bg-purple-50",  border: "border-purple-100" },
              { name: "GPay",      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Google_Pay_Logo.svg/200px-Google_Pay_Logo.svg.png",               bg: "bg-blue-50",    border: "border-blue-100" },
              { name: "Paytm",     logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Paytm_Logo_%28standalone%29.svg/200px-Paytm_Logo_%28standalone%29.svg.png", bg: "bg-sky-50",   border: "border-sky-100" },
              { name: "UPI",       logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo-vector.svg/200px-UPI-Logo-vector.svg.png",               bg: "bg-orange-50",  border: "border-orange-100" },
              { name: "RuPay",     logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/RuPay.svg/200px-RuPay.svg.png",                                  bg: "bg-green-50",   border: "border-green-100" },
              { name: "Visa",      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/200px-Visa_Inc._logo.svg.png",                 bg: "bg-indigo-50",  border: "border-indigo-100" },
              { name: "Mastercard",logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/200px-Mastercard-logo.svg.png",              bg: "bg-red-50",     border: "border-red-100" },
              { name: "BHIM",      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/BHIM_logo.svg/200px-BHIM_logo.svg.png",                          bg: "bg-blue-50",    border: "border-blue-100" },
            ].map(p => (
              <div key={p.name} className={`flex items-center gap-1 px-2 py-1 rounded border ${p.bg} ${p.border}`}>
                <img
                  src={p.logo}
                  alt={p.name}
                  className="h-4 w-auto object-contain"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
                <span className="text-[10px] font-semibold text-gray-600">{p.name}</span>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-gray-400 mt-2">🛡️ All transactions are encrypted & 100% secure</p>
        </div>

      </main>

      {/* Sticky Place Order bar */}
      <div style={{ left: 0, right: 0 }} className="fixed bottom-0 z-50 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.08)] px-3 py-2.5 w-full">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-gray-500">{cart?.itemCount || 0} items • Free delivery</span>
          <span className="text-sm font-bold text-[#006B3F]">{formatCurrency(total)}</span>
        </div>
        <button
          onClick={handlePlaceOrder}
          disabled={createOrder.isPending || !cart?.items?.length}
          className="w-full py-3 bg-[#006B3F] hover:bg-green-800 text-white font-bold rounded text-sm disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {createOrder.isPending ? "Placing Order…" : <><CheckCircle2 className="w-4 h-4" /> Place Order — {formatCurrency(total)}</>}
        </button>
        <p className="text-center text-[10px] text-gray-400 mt-1.5 flex items-center justify-center gap-1">
          <Shield className="w-3 h-3" /> 100% Secure & Safe Checkout
        </p>
      </div>
    </div>
  );
}
