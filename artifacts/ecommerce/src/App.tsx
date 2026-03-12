import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Page Imports
import Home from "@/pages/home";
import ProductDetails from "@/pages/product-details";
import AddressPage from "@/pages/checkout/address";
import PaymentPage from "@/pages/checkout/payment";
import OrdersPage from "@/pages/orders";
import OrderDetailsPage from "@/pages/order-details";
import WishlistPage from "@/pages/wishlist";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminProducts from "@/pages/admin/products";
import AdminOrders from "@/pages/admin/orders";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/product/:id" component={ProductDetails} />
      
      {/* Wishlist */}
      <Route path="/wishlist" component={WishlistPage} />

      {/* Checkout Flow */}
      <Route path="/checkout/address" component={AddressPage} />
      <Route path="/checkout/payment" component={PaymentPage} />
      
      {/* User Orders */}
      <Route path="/orders" component={OrdersPage} />
      <Route path="/orders/:id" component={OrderDetailsPage} />
      
      {/* Admin Panel */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/products" component={AdminProducts} />
      <Route path="/admin/orders" component={AdminOrders} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
