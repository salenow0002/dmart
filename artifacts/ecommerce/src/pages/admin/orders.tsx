import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { adminApi } from "@/lib/admin-api";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { Eye, X } from "lucide-react";

const ORDER_STATUSES = ["pending", "confirmed", "packed", "shipped", "out_for_delivery", "delivered", "cancelled"];

interface ShippingAddress {
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  phone: string;
}

interface OrderItem {
  id: number;
  productName: string;
  productImage: string | null;
  quantity: number;
  price: number;
  subtotal: number;
}

interface AdminOrder {
  id: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  createdAt: string;
  shippingAddress: ShippingAddress | null;
  items: OrderItem[];
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getOrders();
      setOrders(data.orders);
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (id: number, status: string) => {
    await adminApi.updateOrderStatus(id, { status });
    load();
  };

  const handlePaymentStatusChange = async (id: number, paymentStatus: string) => {
    await adminApi.updateOrderStatus(id, { paymentStatus });
    load();
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Orders</h1>
        <p className="text-sm text-gray-500">Manage and track customer orders ({orders.length} total)</p>
      </div>

      <div className="bg-white rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b text-gray-500">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Order ID</th>
                <th className="px-4 py-3 text-left font-medium">Customer</th>
                <th className="px-4 py-3 text-left font-medium">Amount</th>
                <th className="px-4 py-3 text-left font-medium">Payment</th>
                <th className="px-4 py-3 text-left font-medium">Date</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No orders found</td></tr>
              ) : orders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono font-medium text-gray-800">#{order.id}</td>
                  <td className="px-4 py-3 text-gray-600">{order.shippingAddress?.fullName || "Guest"}</td>
                  <td className="px-4 py-3 font-bold text-gray-800">{formatCurrency(order.total)}</td>
                  <td className="px-4 py-3">
                    <div className="text-xs capitalize">{order.paymentMethod.replace('_', ' ')}</div>
                    <span className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full ${order.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{format(new Date(order.createdAt), "MMM d, yyyy")}</td>
                  <td className="px-4 py-3">
                    <select value={order.status} onChange={e => handleStatusChange(order.id, e.target.value)}
                      className="bg-white border rounded-lg px-2 py-1 text-xs font-medium outline-none capitalize">
                      {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setSelectedOrder(order)} className="p-1.5 text-gray-400 hover:text-blue-600">
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSelectedOrder(null)} />
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl relative z-10 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-lg font-bold">Order #{selectedOrder.id}</h2>
              <button onClick={() => setSelectedOrder(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Status</p>
                  <select value={selectedOrder.status} onChange={e => { handleStatusChange(selectedOrder.id, e.target.value); setSelectedOrder({ ...selectedOrder, status: e.target.value }); }}
                    className="bg-white border rounded-lg px-3 py-1.5 text-sm font-medium w-full capitalize">
                    {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Payment Status</p>
                  <select value={selectedOrder.paymentStatus} onChange={e => { handlePaymentStatusChange(selectedOrder.id, e.target.value); setSelectedOrder({ ...selectedOrder, paymentStatus: e.target.value }); }}
                    className="bg-white border rounded-lg px-3 py-1.5 text-sm font-medium w-full capitalize">
                    {["pending", "paid", "failed", "refunded"].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              {selectedOrder.shippingAddress && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 mb-2">Shipping Address</p>
                  <p className="font-medium">{selectedOrder.shippingAddress.fullName}</p>
                  <p className="text-sm text-gray-600">{selectedOrder.shippingAddress.addressLine1}</p>
                  {selectedOrder.shippingAddress.addressLine2 && <p className="text-sm text-gray-600">{selectedOrder.shippingAddress.addressLine2}</p>}
                  <p className="text-sm text-gray-600">{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.postalCode}</p>
                  <p className="text-sm text-gray-600">{selectedOrder.shippingAddress.phone}</p>
                </div>
              )}

              <div>
                <p className="font-bold mb-3">Items ({selectedOrder.items.length})</p>
                <div className="space-y-3">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-12 h-12 rounded bg-white border overflow-hidden shrink-0">
                        {item.productImage && <img src={item.productImage} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.productName}</p>
                        <p className="text-xs text-gray-500">Qty: {item.quantity} x {formatCurrency(item.price)}</p>
                      </div>
                      <p className="font-bold">{formatCurrency(item.subtotal)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span>{formatCurrency(selectedOrder.subtotal)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Shipping</span><span>{selectedOrder.shippingCost === 0 ? 'FREE' : formatCurrency(selectedOrder.shippingCost)}</span></div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t"><span>Total</span><span>{formatCurrency(selectedOrder.total)}</span></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
