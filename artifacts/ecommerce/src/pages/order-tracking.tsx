import { useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";
import { formatCurrency, getAuthHeaders } from "@/lib/utils";
import { Search, Package, CheckCircle, Truck, MapPin, Clock } from "lucide-react";
import { format } from "date-fns";

const TIMELINE_STEPS = [
  { key: "pending", label: "Order Placed", icon: Clock },
  { key: "confirmed", label: "Confirmed", icon: CheckCircle },
  { key: "packed", label: "Packed", icon: Package },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "out_for_delivery", label: "Out for Delivery", icon: MapPin },
  { key: "delivered", label: "Delivered", icon: CheckCircle },
];

interface OrderItem {
  id: number;
  productName: string;
  productImage: string | null;
  quantity: number;
  subtotal: number;
}

interface TrackedOrder {
  id: number;
  status: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
}

export default function OrderTracking() {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId) return;
    setLoading(true);
    setError("");
    setOrder(null);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/orders/${orderId}`.replace(/\/\//g, '/'), {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Order not found");
      const data = await res.json();
      setOrder(data);
    } catch {
      setError("Order not found. Please check your order ID.");
    }
    setLoading(false);
  };

  const getStepIndex = (status: string) => {
    if (status === "cancelled") return -1;
    const idx = TIMELINE_STEPS.findIndex(s => s.key === status);
    return idx >= 0 ? idx : 0;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      <Navbar />
      <CartDrawer />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Track Your Order</h1>
          <p className="text-gray-500">Enter your order ID to see the status</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-3 max-w-md mx-auto mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={orderId} onChange={e => setOrderId(e.target.value)}
              placeholder="Enter Order ID (e.g., 1)" className="w-full pl-10 pr-4 py-3 border rounded-lg outline-none text-sm" />
          </div>
          <button type="submit" disabled={loading}
            className="px-6 py-3 bg-[#006B3F] text-white font-bold rounded-lg hover:bg-green-800 disabled:opacity-50">
            {loading ? "..." : "Track"}
          </button>
        </form>

        {error && <div className="bg-green-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg text-center">{error}</div>}

        {order && (
          <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
            <div className="flex justify-between items-start flex-wrap gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-800">Order #{order.id}</h2>
                <p className="text-sm text-gray-500">Placed on {format(new Date(order.createdAt), "MMMM d, yyyy")}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-gray-800">{formatCurrency(order.total)}</p>
                <span className={`text-xs font-bold uppercase px-2 py-1 rounded-full ${
                  order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                  order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                  'bg-amber-100 text-amber-700'
                }`}>{order.status.replace('_', ' ')}</span>
              </div>
            </div>

            {order.status !== "cancelled" ? (
              <div className="py-6">
                <div className="flex items-center justify-between relative">
                  <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200 rounded" />
                  <div className="absolute top-5 left-0 h-1 bg-[#006B3F] rounded transition-all"
                    style={{ width: `${(getStepIndex(order.status) / (TIMELINE_STEPS.length - 1)) * 100}%` }} />
                  {TIMELINE_STEPS.map((step, i) => {
                    const active = i <= getStepIndex(order.status);
                    const Icon = step.icon;
                    return (
                      <div key={step.key} className="relative flex flex-col items-center z-10">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${active ? 'bg-[#006B3F] text-white' : 'bg-gray-200 text-gray-400'}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className={`text-[10px] mt-2 text-center max-w-[60px] ${active ? 'text-[#006B3F] font-bold' : 'text-gray-400'}`}>{step.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-green-50 text-red-700 p-4 rounded-lg text-center font-medium">This order has been cancelled</div>
            )}

            <div className="border-t pt-4">
              <h3 className="font-bold text-gray-800 mb-3">Items</h3>
              <div className="space-y-3">
                {order.items.map((item: OrderItem) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded bg-gray-100 overflow-hidden shrink-0">
                      {item.productImage && <img src={item.productImage} className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.productName}</p>
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-bold text-sm">{formatCurrency(item.subtotal)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
