import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, useRef } from "react";
import { useSettingsStore } from "@/store/use-settings-store";

import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import ProductDetails from "@/pages/product-details";
import ProductsPage from "@/pages/products";
import CartPage from "@/pages/cart";
import OrderTracking from "@/pages/order-tracking";
import AddressPage from "@/pages/checkout/address";
import PaymentPage from "@/pages/checkout/payment";
import OrdersPage from "@/pages/orders";
import OrderDetailsPage from "@/pages/order-details";
import WishlistPage from "@/pages/wishlist";
import AboutPage from "@/pages/about";
import ContactPage from "@/pages/contact";
import PrivacyPolicyPage from "@/pages/privacy-policy";
import TermsPage from "@/pages/terms";
import ShippingPolicyPage from "@/pages/shipping-policy";
import ReturnPolicyPage from "@/pages/return-policy";

import AdminLogin from "@/pages/admin/login";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminProducts from "@/pages/admin/products";
import AdminOrders from "@/pages/admin/orders";
import AdminCategories from "@/pages/admin/categories";
import AdminCustomers from "@/pages/admin/customers";
import AdminBanners from "@/pages/admin/banners";
import AdminCSVImport from "@/pages/admin/csv-import";
import AdminAnalytics from "@/pages/admin/analytics";
import AdminSettings from "@/pages/admin/settings";
import AdminCoupons from "@/pages/admin/coupons";
import AdminLiveView from "@/pages/admin/live-view";
import LoginPage from "@/pages/login";
import CategoryPage from "@/pages/category";
import SearchPage from "@/pages/search";

const queryClient = new QueryClient();

const HEARTBEAT_URL = `${import.meta.env.BASE_URL}api/admin/heartbeat`.replace(/\/\//g, "/");

function useHeartbeat() {
  const [location] = useLocation();
  useEffect(() => {
    let sid = sessionStorage.getItem("_sid");
    if (!sid) {
      sid = Math.random().toString(36).slice(2) + Date.now().toString(36);
      sessionStorage.setItem("_sid", sid);
    }
    const state = sessionStorage.getItem("_ustate") || "";
    const send = () =>
      fetch(HEARTBEAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sid, page: location, state }),
      }).catch(() => {});
    send();
    const t = setInterval(send, 30000);
    return () => clearInterval(t);
  }, [location]);
}

function AppBootstrap() {
  const { loadSettings, getSetting, loaded } = useSettingsStore();
  const [location] = useLocation();
  const prevLocation = useRef(location);
  useHeartbeat();

  useEffect(() => { loadSettings(); }, []);

  useEffect(() => {
    if (!loaded) return;

    const pixelId = getSetting("pixelId");
    if (pixelId && !document.getElementById("fb-pixel-script")) {
      const script = document.createElement("script");
      script.id = "fb-pixel-script";
      script.innerHTML = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`;
      document.head.appendChild(script);
    }

    const gaId = getSetting("googleAnalyticsId");
    if (gaId && !document.getElementById("ga-script")) {
      const gaScript = document.createElement("script");
      gaScript.id = "ga-script";
      gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
      gaScript.async = true;
      document.head.appendChild(gaScript);

      const gaConfig = document.createElement("script");
      gaConfig.innerHTML = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`;
      document.head.appendChild(gaConfig);
    }
  }, [loaded]);

  useEffect(() => {
    if (location !== prevLocation.current) {
      prevLocation.current = location;
      window.scrollTo(0, 0);
      if (window.fbq) window.fbq("track", "PageView");
      if (window.gtag) window.gtag("event", "page_view", { page_path: location });
    }
  }, [location]);

  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={LoginPage} />
      <Route path="/search" component={SearchPage} />
      <Route path="/category/:slug" component={CategoryPage} />
      <Route path="/products" component={ProductsPage} />
      <Route path="/product/:id" component={ProductDetails} />
      <Route path="/cart" component={CartPage} />
      <Route path="/order-tracking" component={OrderTracking} />
      <Route path="/wishlist" component={WishlistPage} />

      <Route path="/checkout/address" component={AddressPage} />
      <Route path="/checkout/payment" component={PaymentPage} />

      <Route path="/orders" component={OrdersPage} />
      <Route path="/orders/:id" component={OrderDetailsPage} />

      <Route path="/about" component={AboutPage} />
      <Route path="/contact" component={ContactPage} />
      <Route path="/privacy-policy" component={PrivacyPolicyPage} />
      <Route path="/terms" component={TermsPage} />
      <Route path="/shipping-policy" component={ShippingPolicyPage} />
      <Route path="/return-policy" component={ReturnPolicyPage} />

      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/products" component={AdminProducts} />
      <Route path="/admin/orders" component={AdminOrders} />
      <Route path="/admin/categories" component={AdminCategories} />
      <Route path="/admin/customers" component={AdminCustomers} />
      <Route path="/admin/banners" component={AdminBanners} />
      <Route path="/admin/csv-import" component={AdminCSVImport} />
      <Route path="/admin/analytics" component={AdminAnalytics} />
      <Route path="/admin/coupons" component={AdminCoupons} />
      <Route path="/admin/settings" component={AdminSettings} />
      <Route path="/admin/live-view" component={AdminLiveView} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppBootstrap />
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
