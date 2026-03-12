import { AdminLayout } from "@/components/layout/admin-layout";
import { useAdminListOrders } from "@workspace/api-client-react";
import { useAppAdminUpdateOrderStatus } from "@/hooks/use-ecommerce";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { AdminUpdateOrderStatusBodyStatus } from "@workspace/api-client-react";

export default function AdminOrders() {
  const { data, isLoading } = useAdminListOrders({ request: { headers: getAuthHeaders() } });
  const updateStatus = useAppAdminUpdateOrderStatus();

  const handleStatusChange = (id: number, status: AdminUpdateOrderStatusBodyStatus) => {
    updateStatus.mutate({ id, data: { status } });
  };

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-foreground mb-1">Orders</h1>
        <p className="text-muted-foreground">Manage and track customer orders</p>
      </div>

      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/30 text-muted-foreground border-b border-border">
              <tr>
                <th className="px-6 py-4 font-medium">Order ID</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Items</th>
                <th className="px-6 py-4 font-medium">Total</th>
                <th className="px-6 py-4 font-medium">Payment</th>
                <th className="px-6 py-4 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">Loading orders...</td></tr>
              ) : !data?.orders.length ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">No orders found</td></tr>
              ) : (
                data.orders.map(order => (
                  <tr key={order.id} className="hover:bg-muted/10 transition-colors">
                    <td className="px-6 py-4 font-mono font-medium">#{order.id}</td>
                    <td className="px-6 py-4 text-muted-foreground">{format(new Date(order.createdAt), "MMM d, yyyy")}</td>
                    <td className="px-6 py-4">{order.items.length} items</td>
                    <td className="px-6 py-4 font-bold text-foreground">{formatCurrency(order.total)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-[10px] uppercase font-bold rounded-full ${order.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <select 
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as AdminUpdateOrderStatusBodyStatus)}
                        disabled={updateStatus.isPending}
                        className="bg-background border border-border rounded-lg px-3 py-1.5 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 capitalize"
                      >
                        {Object.values(AdminUpdateOrderStatusBodyStatus).map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
