import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useGetCart } from "@workspace/api-client-react";
import { useAppCreateOrder } from "@/hooks/use-ecommerce";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { Navbar } from "@/components/layout/navbar";
import { Shield, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import { CreateOrderRequestPaymentMethod } from "@workspace/api-client-react";
import { useSettingsStore } from "@/store/use-settings-store";
import { trackEvent } from "@/lib/tracking";

function buildPhonePeIntent(upiId: string, amount: number, txnId: string) {
  const payload = {
    contact: { cbkName: "", nickName: "", vpa: upiId, type: "VPA" },
    p2pPaymentCheckoutParams: {
      note: txnId,
      isByDefaultKnownContact: true,
      enableSpeechToText: false,
      allowAmountEdit: false,
      showQrCodeOption: false,
      disableViewHistory: true,
      shouldShowUnsavedContactBanner: false,
      isRecurring: false,
      checkoutType: "DEFAULT",
      transactionContext: "p2p",
      initialAmount: Math.round(amount * 100),
      disableNotesEdit: true,
      showKeyboard: true,
      currency: "INR",
      shouldShowMaskedNumber: true,
    },
  };
  const base64Data = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  return `phonepe://native?data=${encodeURIComponent(base64Data)}&id=p2ppayment`;
}

function buildPaytmIntent(upiId: string, amount: number, txnId: string) {
  return (
    `paytmmp://cash_wallet?pa=${encodeURIComponent(upiId)}` +
    `&pn=DMartReady&am=${amount.toFixed(2)}` +
    `&tr=${txnId}&mc=8999&cu=INR` +
    `&tn=Order:${txnId}&featuretype=money_transfer`
  );
}

const METHODS = [
  { id: "phonepe", label: "PhonePe" },
  { id: "paypal",  label: "Paytm" },
] as const;

export default function PaymentPage() {
  const [, setLocation] = useLocation();
  const { data: cart, isLoading } = useGetCart({ request: { headers: getAuthHeaders() } });
  const createOrder = useAppCreateOrder();
  const { getSetting, loadSettings } = useSettingsStore();

  const [method, setMethod] = useState<CreateOrderRequestPaymentMethod>("phonepe" as CreateOrderRequestPaymentMethod);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<number | null>(null);
  const [appOpened, setAppOpened] = useState(false);

  useEffect(() => { loadSettings(); }, []);

  const addressIdStr = typeof window !== "undefined" ? sessionStorage.getItem("checkout_address_id") : null;
  const addressId = addressIdStr ? parseInt(addressIdStr) : null;
  if (!addressId) { setLocation("/checkout/address"); return null; }

  const UPI_ADDRESS = getSetting("upiId", "0792851A0198926.bqr@kotak");
  const total = cart?.total || 0;

  const handlePlaceOrder = () => {
    trackEvent("InitiateCheckout", { value: total, currency: "INR", num_items: cart?.items?.length || 0 });
    createOrder.mutate(
      { data: { addressId, paymentMethod: method } },
      {
        onSuccess: (order) => {
          trackEvent("Purchase", { value: total, currency: "INR", order_id: order.id });
          const txnId = `DMR${order.id}${Date.now().toString().slice(-4)}`;
          const deepLink = method === "phonepe"
            ? buildPhonePeIntent(UPI_ADDRESS, total, txnId)
            : buildPaytmIntent(UPI_ADDRESS, total, txnId);
          setPlacedOrderId(order.id);
          setAppOpened(true);
          window.location.href = deepLink;
        }
      }
    );
  };

  const goToOrder = () => {
    if (placedOrderId) {
      window.history.replaceState(null, "", `/orders/${placedOrderId}`);
      window.location.replace(`/orders/${placedOrderId}`);
    }
  };

  if (appOpened && placedOrderId) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-6 text-center">
        <div className="bg-white rounded-3xl border border-gray-200 shadow-lg p-8 w-full max-w-sm">
          <div className="text-6xl mb-4">
            {method === "phonepe" ? "📱" : "💳"}
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-1">
            {method === "phonepe" ? "PhonePe" : "Paytm"} opened!
          </h2>
          <p className="text-sm text-gray-500 mb-1">Complete payment of</p>
          <p className="text-2xl font-black text-[#006B3F] mb-4">{formatCurrency(total)}</p>

          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-5 text-left">
            <p className="text-xs font-bold text-amber-800 mb-1">⏳ After paying in the app:</p>
            <p className="text-xs text-amber-700">Come back here and tap the button below to view your order</p>
          </div>

          <button
            onClick={goToOrder}
            className="w-full py-3.5 bg-[#006B3F] hover:bg-green-800 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 mb-3"
          >
            <CheckCircle2 className="w-5 h-5" /> I've Paid — View My Order
          </button>

          <button
            onClick={() => {
              const retryLink = method === "phonepe"
                ? buildPhonePeIntent(UPI_ADDRESS, total, `DMR${placedOrderId}r`)
                : buildPaytmIntent(UPI_ADDRESS, total, `DMR${placedOrderId}r`);
              window.location.href = retryLink;
            }}
            className="w-full py-2.5 border border-gray-200 text-gray-600 font-medium rounded-2xl text-xs hover:bg-gray-50"
          >
            App didn't open? Try again
          </button>

          <p className="text-[10px] text-gray-400 mt-3">Order #{placedOrderId} • Will be confirmed after payment</p>
        </div>
      </div>
    );
  }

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

        {/* Payment methods — PhonePe & Paytm styled cards */}
        <div className="mb-3 space-y-3">
          <p className="text-xs font-bold text-gray-600">Choose Payment Method</p>

          {/* PhonePe card */}
          <button
            onClick={() => setMethod("phonepe" as CreateOrderRequestPaymentMethod)}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all ${method === "phonepe" ? "border-[#5f259f] bg-[#f8f2ff]" : "border-gray-200 bg-white hover:border-[#5f259f]/40"}`}
          >
            {/* PhonePe logo — app icon */}
            <img
              src="/images/phonepe-icon.webp"
              alt="PhonePe"
              className="w-10 h-10 rounded-xl object-contain shrink-0"
            />
            <span className="flex-1 text-left text-sm font-semibold text-gray-800">Pay with PhonePe</span>
            <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Paytm card */}
          <button
            onClick={() => setMethod("paypal" as CreateOrderRequestPaymentMethod)}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all ${method === "paypal" ? "border-[#00b9f1] bg-[#f0fbff]" : "border-gray-200 bg-white hover:border-[#00b9f1]/40"}`}
          >
            {/* Paytm logo — wordmark styled */}
            <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center shrink-0 shadow-sm">
              <span className="text-[9px] font-black leading-none" style={{ color: "#00b9f1" }}>
                <span style={{ color: "#002970" }}>pay</span>tm
              </span>
            </div>
            <span className="flex-1 text-left text-sm font-semibold text-gray-800">Pay with PayTM</span>
            <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* How it works info */}
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-100 rounded-2xl px-4 py-3 mb-3">
          <p className="text-xs font-bold text-purple-800 mb-2 flex items-center gap-1.5">
            ⚡ How it works
          </p>
          <ol className="text-xs text-purple-700 space-y-1.5 list-none">
            <li className="flex items-start gap-2">
              <span className="w-4 h-4 rounded-full bg-purple-200 text-purple-800 font-bold text-[9px] flex items-center justify-center shrink-0 mt-0.5">1</span>
              Select <strong>PhonePe</strong> or <strong>Paytm</strong> above
            </li>
            <li className="flex items-start gap-2">
              <span className="w-4 h-4 rounded-full bg-purple-200 text-purple-800 font-bold text-[9px] flex items-center justify-center shrink-0 mt-0.5">2</span>
              Tap <strong>Place Order</strong> — your payment app opens automatically
            </li>
            <li className="flex items-start gap-2">
              <span className="w-4 h-4 rounded-full bg-purple-200 text-purple-800 font-bold text-[9px] flex items-center justify-center shrink-0 mt-0.5">3</span>
              Confirm the amount &amp; pay — order confirmed instantly ✅
            </li>
          </ol>
        </div>


        {/* Trusted payment badges — animated marquee */}
        <style>{`
          @keyframes marquee-pay {
            0%   { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .marquee-pay { animation: marquee-pay 14s linear infinite; }
          .marquee-pay:hover { animation-play-state: paused; }
        `}</style>
        <div className="bg-white rounded-lg border border-gray-200 px-3 py-2.5 mt-1">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-2.5 flex items-center gap-1">
            🔒 Secured Payments Accepted
          </p>
          <div className="overflow-hidden w-full">
            <div className="marquee-pay flex gap-3 w-max">
              {/* Render twice so it loops seamlessly */}
              {[...Array(2)].flatMap(() => [
                { name: "PhonePe",    emoji: "📱", color: "#5f259f", bg: "#f3eaff", border: "#d9b8ff" },
                { name: "Google Pay", emoji: "🅖",  color: "#1a73e8", bg: "#e8f0fe", border: "#aecbfa" },
                { name: "Paytm",      emoji: "💳", color: "#00b9f1", bg: "#e0f7fd", border: "#90e0f7" },
                { name: "UPI",        emoji: "⚡", color: "#e87722", bg: "#fff3e0", border: "#ffcc80" },
                { name: "RuPay",      emoji: "🇮🇳", color: "#138808", bg: "#e6f4ea", border: "#a8d5a2" },
                { name: "Visa",       emoji: "💠", color: "#1a1f71", bg: "#eef0fb", border: "#b0b8f0" },
              ]).map((p, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border shrink-0"
                  style={{ width: 70, height: 56, background: p.bg, borderColor: p.border }}
                >
                  <span className="text-lg leading-none">{p.emoji}</span>
                  <span className="text-[9px] font-bold leading-none text-center" style={{ color: p.color }}>{p.name}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="text-[10px] text-gray-400 mt-2">🛡️ All transactions are encrypted &amp; 100% secure</p>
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
          className="w-full py-3 font-bold rounded text-sm disabled:opacity-50 flex items-center justify-center gap-2 text-white"
          style={{ background: method === "phonepe" ? "#5f259f" : "#00b9f1" }}
        >
          {createOrder.isPending
            ? "Opening App…"
            : <><CheckCircle2 className="w-4 h-4" />
                {method === "phonepe" ? "Pay with PhonePe" : "Pay with Paytm"} — {formatCurrency(total)}
              </>}
        </button>
        <p className="text-center text-[10px] text-gray-400 mt-1.5 flex items-center justify-center gap-1">
          <Shield className="w-3 h-3" /> 100% Secure & Safe Checkout
        </p>
      </div>
    </div>
  );
}
