import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useGetCart } from "@workspace/api-client-react";
import { useAppCreateOrder } from "@/hooks/use-ecommerce";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { Navbar } from "@/components/layout/navbar";
import { Shield, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import { CreateOrderRequestPaymentMethod } from "@workspace/api-client-react";
import { useSettingsStore } from "@/store/use-settings-store";
import { trackEvent } from "@/lib/tracking";

/* ─────────────────────────────────────────
   Deep-link builders
───────────────────────────────────────── */
function buildPhonePeIntent(upiId: string, amount: number, txnId: string) {
  const payload = {
    contact: { cbkName: "", nickName: "", vpa: upiId, type: "VPA" },
    p2pPaymentCheckoutParams: {
      note: txnId, isByDefaultKnownContact: true, enableSpeechToText: false,
      allowAmountEdit: false, showQrCodeOption: false, disableViewHistory: true,
      shouldShowUnsavedContactBanner: false, isRecurring: false,
      checkoutType: "DEFAULT", transactionContext: "p2p",
      initialAmount: Math.round(amount * 100), disableNotesEdit: true,
      showKeyboard: true, currency: "INR", shouldShowMaskedNumber: true,
    },
  };
  const base64Data = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  return `phonepe://native?data=${encodeURIComponent(base64Data)}&id=p2ppayment`;
}

function buildPaytmIntent(upiId: string, amount: number, txnId: string) {
  return (
    `paytmmp://cash_wallet?pa=${encodeURIComponent(upiId)}` +
    `&pn=Shop&am=${amount.toFixed(2)}` +
    `&tr=&mc=8999&cu=INR&tn=Order:${txnId}` +
    `&sign=AAuN7izDWN5cb8A5scnUiNME+LkZqI2DWgkXlN1McoP6WZABa/KkFTiLvuPRP6/nWK8BPg/rPhb+u4QMrUEX10UsANTDbJaALcSM9b8Wk218X+55T/zOzb7xoiB+BcX8yYuYayELImXJHIgL/c7nkAnHrwUCmbM97nRbCVVRvU0ku3Tr` +
    `&featuretype=money_transfer`
  );
}

/* ─────────────────────────────────────────
   localStorage payment-session helpers
   Key: "dmrt_pay_session"
   Shape: { orderId, amount, method, startedAt }
───────────────────────────────────────── */
const SESSION_KEY = "dmrt_pay_session";
const TIMER_DURATION = 20;

interface PaySession {
  orderId: number;
  amount: number;
  method: string;
  startedAt: number; // Date.now() ms
}

function savePaymentState(orderId: number, amount: number, method: string) {
  const session: PaySession = { orderId, amount, method, startedAt: Date.now() };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function restorePaymentState(): PaySession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PaySession;
  } catch {
    return null;
  }
}

function clearPaymentSession() {
  localStorage.removeItem(SESSION_KEY);
}

function elapsedSeconds(startedAt: number) {
  return Math.floor((Date.now() - startedAt) / 1000);
}

/* ─────────────────────────────────────────
   Payment methods config
───────────────────────────────────────── */
const METHODS = [
  { id: "phonepe", label: "PhonePe" },
  { id: "paypal",  label: "Paytm"   },
] as const;

/* ─────────────────────────────────────────
   Component
───────────────────────────────────────── */
export default function PaymentPage() {
  const [, setLocation] = useLocation();
  const { data: cart, isLoading } = useGetCart({ request: { headers: getAuthHeaders() } });
  const createOrder = useAppCreateOrder();
  const { getSetting, loadSettings } = useSettingsStore();

  const [method, setMethod]             = useState<CreateOrderRequestPaymentMethod>("phonepe" as CreateOrderRequestPaymentMethod);
  const [summaryOpen, setSummaryOpen]   = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<number | null>(null);
  const [savedAmount, setSavedAmount]   = useState<number | null>(null);
  const [appOpened, setAppOpened]       = useState(false);
  const [countdown, setCountdown]       = useState(TIMER_DURATION);
  const [showThankYou, setShowThankYou] = useState(false);
  const [payDisabled, setPayDisabled]   = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => { loadSettings(); }, []);

  /* ── On mount: check if user is returning from payment app ── */
  useEffect(() => {
    const session = restorePaymentState();
    if (!session) return;

    const elapsed = elapsedSeconds(session.startedAt);
    const remaining = TIMER_DURATION - elapsed;

    setSavedAmount(session.amount);
    setMethod(session.method as CreateOrderRequestPaymentMethod);
    setPlacedOrderId(session.orderId);

    if (remaining <= 0) {
      // 20s already passed → show thank you immediately
      setShowThankYou(true);
      clearPaymentSession();
    } else {
      // Resume countdown from remaining time
      setAppOpened(true);
      setPayDisabled(true);
      setCountdown(remaining);
      startTimerFrom(remaining);
    }
  }, []);

  /* ── pageshow fires when browser restores page from bfcache (iOS/Android) ── */
  useEffect(() => {
    const handlePageShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return; // normal load, not bfcache
      const session = restorePaymentState();
      if (!session) return;
      const elapsed = elapsedSeconds(session.startedAt);
      const remaining = TIMER_DURATION - elapsed;
      setSavedAmount(session.amount);
      setMethod(session.method as CreateOrderRequestPaymentMethod);
      setPlacedOrderId(session.orderId);
      if (remaining <= 0) {
        setShowThankYou(true);
        clearPaymentSession();
      } else {
        setAppOpened(true);
        setPayDisabled(true);
        setCountdown(remaining);
        startTimerFrom(remaining);
      }
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  /* ── visibilitychange: recalculate when user switches back to tab ── */
  useEffect(() => {
    const handleVisible = () => {
      if (document.visibilityState !== "visible") return;
      const session = restorePaymentState();
      if (!session) return;
      const elapsed = elapsedSeconds(session.startedAt);
      const remaining = TIMER_DURATION - elapsed;
      if (remaining <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        setShowThankYou(true);
        clearPaymentSession();
      } else {
        setCountdown(remaining);
      }
    };
    document.addEventListener("visibilitychange", handleVisible);
    return () => document.removeEventListener("visibilitychange", handleVisible);
  }, []);

  /* ─────────────────────────────────────────
     Timer helpers
  ───────────────────────────────────────── */
  function startTimerFrom(seconds: number) {
    if (timerRef.current) clearInterval(timerRef.current); // prevent duplicates
    let remaining = seconds;
    timerRef.current = setInterval(() => {
      remaining -= 1;
      setCountdown(remaining);
      if (remaining <= 0) {
        clearInterval(timerRef.current!);
        timerRef.current = null;
        setShowThankYou(true);
        clearPaymentSession();
      }
    }, 1000);
  }

  /* ─────────────────────────────────────────
     Routing guard
  ───────────────────────────────────────── */
  const addressIdStr = typeof window !== "undefined" ? sessionStorage.getItem("checkout_address_id") : null;
  const addressId = addressIdStr ? parseInt(addressIdStr) : null;
  if (!addressId && !appOpened && !showThankYou) {
    setLocation("/checkout/address");
    return null;
  }

  const UPI_ADDRESS = getSetting("upiId", "0792851A0198926.bqr@kotak");
  // Use savedAmount when cart may be empty (after returning from payment app)
  const total = savedAmount ?? cart?.total ?? 0;

  /* ─────────────────────────────────────────
     Pay Now handler
  ───────────────────────────────────────── */
  const handlePlaceOrder = () => {
    if (payDisabled) return;
    setPayDisabled(true);
    trackEvent("InitiateCheckout", { value: total, currency: "INR", num_items: cart?.items?.length || 0 });
    createOrder.mutate(
      { data: { addressId: addressId!, paymentMethod: method } },
      {
        onSuccess: (order) => {
          trackEvent("Purchase", { value: total, currency: "INR", order_id: order.id });
          const txnId = `DMR${order.id}${Date.now().toString().slice(-4)}`;
          const deepLink = method === "phonepe"
            ? buildPhonePeIntent(UPI_ADDRESS, total, txnId)
            : buildPaytmIntent(UPI_ADDRESS, total, txnId);

          // Persist full session before leaving the page
          savePaymentState(order.id, total, method);
          setSavedAmount(total);
          setPlacedOrderId(order.id);
          setAppOpened(true);
          setCountdown(TIMER_DURATION);
          startTimerFrom(TIMER_DURATION);

          // Open UPI app
          window.location.href = deepLink;
        },
        onError: () => {
          setPayDisabled(false); // re-enable on failure
        }
      }
    );
  };

  const goToOrder = () => {
    if (placedOrderId) {
      clearPaymentSession();
      window.location.replace(`/orders/${placedOrderId}`);
    }
  };

  /* ═══════════════════════════════════════
     SCREEN 1 — Thank You page
  ═══════════════════════════════════════ */
  if (showThankYou) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-5 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg,#006B3F 0%,#004D2C 50%,#003320 100%)" }}>
        <style>{`
          @keyframes pop-in { 0%{transform:scale(0) rotate(-20deg);opacity:0} 70%{transform:scale(1.15) rotate(3deg)} 100%{transform:scale(1) rotate(0deg);opacity:1} }
          @keyframes float-up { 0%{transform:translateY(0) rotate(0deg);opacity:1} 100%{transform:translateY(-140px) rotate(20deg);opacity:0} }
          @keyframes pulse-ring { 0%,100%{box-shadow:0 0 0 0 rgba(247,148,29,0.4)} 50%{box-shadow:0 0 0 18px rgba(247,148,29,0)} }
          @keyframes shimmer-ty { 0%{background-position:-200% center} 100%{background-position:200% center} }
          .ty-check  { animation: pop-in 0.6s cubic-bezier(0.34,1.56,0.64,1) forwards; }
          .ty-pulse  { animation: pulse-ring 2s ease-in-out infinite; }
          .ty-float  { animation: float-up ease-out forwards; }
          .ty-shimmer{ background: linear-gradient(90deg,#fff 0%,#F7941D 40%,#fff 60%,#F7941D 100%); background-size:200% auto; -webkit-background-clip:text; -webkit-text-fill-color:transparent; animation: shimmer-ty 2.5s linear infinite; }
        `}</style>

        {["🎉","⭐","🎊","✨","💛","🌟","🎈","💚"].map((e, i) => (
          <span key={i} className="ty-float absolute text-2xl pointer-events-none select-none"
            style={{ left:`${8 + i * 11}%`, top:`${15 + (i % 3) * 22}%`, animationDelay:`${i * 0.25}s`, animationDuration:`${2.2 + i * 0.35}s` }}>
            {e}
          </span>
        ))}

        <div className="w-full max-w-sm z-10">
          <div className="flex justify-center mb-6">
            <div className="ty-check ty-pulse w-28 h-28 rounded-full bg-[#F7941D] flex items-center justify-center shadow-2xl">
              <CheckCircle2 className="w-14 h-14 text-white" strokeWidth={2.5} />
            </div>
          </div>

          <h1 className="ty-shimmer text-4xl font-black text-center mb-1 tracking-tight">Thank You!</h1>
          <p className="text-green-200 text-center text-sm font-medium mb-6">Your order has been placed successfully 🎊</p>

          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 mb-6 border border-white/20">
            <div className="flex justify-between items-center mb-3">
              <span className="text-green-200 text-xs font-medium">Order Number</span>
              <span className="text-white font-black text-sm">#{placedOrderId}</span>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-green-200 text-xs font-medium">Amount Paid</span>
              <span className="text-[#F7941D] font-black text-lg">{formatCurrency(total)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-green-200 text-xs font-medium">Payment via</span>
              <span className="text-white font-semibold text-sm">{method === "phonepe" ? "PhonePe" : "Paytm"}</span>
            </div>
          </div>

          <button onClick={goToOrder}
            className="w-full py-4 bg-[#F7941D] hover:bg-yellow-400 text-gray-900 font-black rounded-2xl text-sm flex items-center justify-center gap-2 shadow-lg mb-3">
            <CheckCircle2 className="w-5 h-5" /> Track My Order →
          </button>
          <button onClick={() => { clearPaymentSession(); setLocation("/"); }}
            className="w-full py-3 bg-white/10 hover:bg-white/20 text-white font-medium rounded-2xl text-sm border border-white/20">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  /* ═══════════════════════════════════════
     SCREEN 2 — Waiting / countdown screen
  ═══════════════════════════════════════ */
  if (appOpened && placedOrderId) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-6 text-center">
        <div className="bg-white rounded-3xl border border-gray-200 shadow-lg p-8 w-full max-w-sm">
          <div className="text-5xl mb-4">{method === "phonepe" ? "📱" : "💳"}</div>
          <h2 className="text-lg font-bold text-gray-800 mb-1">
            {method === "phonepe" ? "PhonePe" : "Paytm"} Opened!
          </h2>
          <p className="text-sm text-gray-500 mb-1">Complete your payment of</p>
          <p className="text-2xl font-black text-[#006B3F] mb-5">{formatCurrency(total)}</p>

          {/* Countdown ring */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative w-24 h-24">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r="42" fill="none" stroke="#e5e7eb" strokeWidth="6" />
                <circle cx="48" cy="48" r="42" fill="none" stroke="#006B3F" strokeWidth="6"
                  strokeDasharray={`${2 * Math.PI * 42}`}
                  strokeDashoffset={`${2 * Math.PI * 42 * (countdown / TIMER_DURATION)}`}
                  style={{ transition: "stroke-dashoffset 0.9s linear" }}
                  strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-[#006B3F]">{countdown}</span>
                <span className="text-[10px] text-gray-400 font-medium">seconds</span>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">
              Thank you page in <span className="font-bold text-[#006B3F]">{countdown}s</span>
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-left">
            <p className="text-xs font-bold text-amber-700 mb-0.5">⏳ Complete payment in the app</p>
            <p className="text-xs text-amber-600">Your order #{placedOrderId} will be confirmed automatically after payment</p>
          </div>
        </div>
      </div>
    );
  }

  /* ═══════════════════════════════════════
     SCREEN 3 — Normal payment page
  ═══════════════════════════════════════ */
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
        <div className="mb-3 space-y-3">
          <p className="text-xs font-bold text-gray-600">Choose Payment Method</p>

          {/* PhonePe */}
          <button
            onClick={() => { navigator.vibrate?.([30]); setMethod("phonepe" as CreateOrderRequestPaymentMethod); }}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all ${method === "phonepe" ? "border-[#5f259f] bg-[#f8f2ff]" : "border-gray-200 bg-white hover:border-[#5f259f]/40"}`}
          >
            <img src="/images/phonepe-icon.webp" alt="PhonePe" className="w-10 h-10 rounded-xl object-contain shrink-0" />
            <span className="flex-1 text-left text-sm font-semibold text-gray-800">Pay with PhonePe</span>
            <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Paytm */}
          <button
            onClick={() => { navigator.vibrate?.([30]); setMethod("paypal" as CreateOrderRequestPaymentMethod); }}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all ${method === "paypal" ? "border-[#00b9f1] bg-[#f0fbff]" : "border-gray-200 bg-white hover:border-[#00b9f1]/40"}`}
          >
            <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center shrink-0 shadow-sm">
              <span className="text-[9px] font-black leading-none">
                <span style={{ color: "#002970" }}>pay</span><span style={{ color: "#00b9f1" }}>tm</span>
              </span>
            </div>
            <span className="flex-1 text-left text-sm font-semibold text-gray-800">Pay with Paytm</span>
            <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Trusted payment badges marquee */}
        <style>{`
          @keyframes marquee-pay { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
          .marquee-pay { animation: marquee-pay 20s linear infinite; }
          .marquee-pay:hover { animation-play-state: paused; }
        `}</style>
        <div className="bg-white rounded-lg border border-gray-200 px-3 py-2.5 mt-1">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-2.5">🔒 Secured Payments Accepted</p>
          <div className="overflow-hidden w-full">
            <div className="marquee-pay flex gap-2.5 w-max">
              {[...Array(2)].flatMap(() => [
                { name:"PhonePe", bg:"#f3eaff", border:"#d9b8ff", logo:<svg viewBox="0 0 80 36" width="64" height="28"><rect x="0" y="2" width="28" height="28" rx="7" fill="#5f259f"/><text x="3" y="21" fontFamily="Arial Black,sans-serif" fontSize="17" fontWeight="900" fill="white">P</text><text x="31" y="14" fontFamily="Arial,sans-serif" fontSize="7" fontWeight="900" fill="#5f259f">Phone</text><text x="31" y="24" fontFamily="Arial,sans-serif" fontSize="7" fontWeight="900" fill="#5f259f">Pe</text></svg> },
                { name:"Google Pay", bg:"#e8f0fe", border:"#aecbfa", logo:<svg viewBox="0 0 90 36" width="70" height="28"><text x="0" y="23" fontFamily="Arial,sans-serif" fontSize="11" fontWeight="700" fill="#4285F4">G</text><text x="9" y="23" fontFamily="Arial,sans-serif" fontSize="11" fontWeight="700" fill="#EA4335">o</text><text x="18" y="23" fontFamily="Arial,sans-serif" fontSize="11" fontWeight="700" fill="#FBBC05">o</text><text x="27" y="23" fontFamily="Arial,sans-serif" fontSize="11" fontWeight="700" fill="#4285F4">g</text><text x="35" y="23" fontFamily="Arial,sans-serif" fontSize="11" fontWeight="700" fill="#34A853">l</text><text x="40" y="23" fontFamily="Arial,sans-serif" fontSize="11" fontWeight="700" fill="#EA4335">e</text><text x="50" y="23" fontFamily="Arial,sans-serif" fontSize="11" fontWeight="700" fill="#5f6368">Pay</text></svg> },
                { name:"Paytm", bg:"#e0f7fd", border:"#90e0f7", logo:<svg viewBox="0 0 80 36" width="64" height="28"><rect x="0" y="4" width="80" height="26" rx="5" fill="#00b9f1"/><text x="6" y="22" fontFamily="Arial Black,sans-serif" fontSize="13" fontWeight="900" fill="white" letterSpacing="0.5">paytm</text></svg> },
                { name:"UPI", bg:"#fff3e0", border:"#ffcc80", logo:<svg viewBox="0 0 70 36" width="58" height="28"><rect x="0" y="3" width="70" height="28" rx="5" fill="white" stroke="#e87722" strokeWidth="1.5"/><text x="4" y="14" fontFamily="Arial Black,sans-serif" fontSize="8" fontWeight="900" fill="#e87722">Bharat</text><text x="4" y="25" fontFamily="Arial Black,sans-serif" fontSize="9" fontWeight="900" fill="#138808">UPI</text><rect x="42" y="7" width="4" height="18" rx="2" fill="#e87722"/><polygon points="46,12 54,16 46,20" fill="#138808"/></svg> },
                { name:"RuPay", bg:"#e6f4ea", border:"#a8d5a2", logo:<svg viewBox="0 0 80 36" width="64" height="28"><rect x="0" y="3" width="80" height="28" rx="5" fill="white" stroke="#138808" strokeWidth="1.5"/><text x="5" y="16" fontFamily="Arial Black,sans-serif" fontSize="8" fontWeight="900" fill="#138808">Ru</text><text x="5" y="27" fontFamily="Arial Black,sans-serif" fontSize="8" fontWeight="900" fill="#e87722">Pay</text><rect x="30" y="5" width="48" height="24" rx="3" fill="#138808"/><text x="34" y="21" fontFamily="Arial Black,sans-serif" fontSize="9" fontWeight="900" fill="white" letterSpacing="0.3">RuPay</text></svg> },
                { name:"Visa", bg:"#eef0fb", border:"#b0b8f0", logo:<svg viewBox="0 0 70 36" width="58" height="28"><rect x="0" y="3" width="70" height="28" rx="5" fill="#1a1f71"/><text x="8" y="25" fontFamily="Arial Black,sans-serif" fontSize="18" fontWeight="900" fill="white" letterSpacing="1" fontStyle="italic">VISA</text></svg> },
              ]).map((p, i) => (
                <div key={i} className="flex flex-col items-center justify-center gap-1 rounded-xl border shrink-0 px-2"
                  style={{ width:90, height:60, background:p.bg, borderColor:p.border }}>
                  <div className="flex items-center justify-center w-full h-9">{p.logo}</div>
                  <span className="text-[8px] font-semibold text-gray-500 leading-none">{p.name}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="text-[10px] text-gray-400 mt-2">🛡️ All transactions are encrypted &amp; 100% secure</p>
        </div>

      </main>

      {/* Sticky Pay bar */}
      <div style={{ left:0, right:0 }} className="fixed bottom-0 z-50 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.08)] px-3 py-2.5 w-full">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-gray-500">{cart?.itemCount || 0} items • Free delivery</span>
          <span className="text-sm font-bold text-[#006B3F]">{formatCurrency(total)}</span>
        </div>
        <button
          onClick={() => { navigator.vibrate?.([50, 30, 80]); handlePlaceOrder(); }}
          disabled={createOrder.isPending || payDisabled || !cart?.items?.length}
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
          <Shield className="w-3 h-3" /> 100% Secure &amp; Safe Checkout
        </p>
      </div>
    </div>
  );
}
