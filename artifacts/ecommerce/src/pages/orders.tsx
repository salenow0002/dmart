import { useListOrders } from "@workspace/api-client-react";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { Navbar } from "@/components/layout/navbar";
import { Link } from "wouter";
import { Package, Clock, CheckCircle2, Truck, XCircle, ArrowRight } from "lucide-react";
import { format } from "date-fns";

const statusConfig = {
  pending: { icon: Clock, color: "text-amber-500", bg: "bg-amber-50" },
  processing: { icon: Package, color: "text-blue-500", bg: "bg-blue-50" },
  shipped: { icon: Truck, color: "text-indigo-500", bg: "bg-indigo-50" },
  delivered: { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50" },
  cancelled: { icon: XCircle, color: "text-red-500", bg: "bg-red-50" }
};

export default function OrdersPage() {
  const { data, isLoading } = useListOrders({ request: { headers: getAuthHeaders() } });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-5xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-display font-bold mb-8">My Orders</h1>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-32 bg-muted rounded-2xl animate-pulse" />)}
          </div>
        ) : !data?.orders.length ? (
          <div className="text-center py-20 bg-muted/30 rounded-3xl border border-border border-dashed">
            <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h2 className="text-xl font-medium mb-2">No orders yet</h2>
            <p className="text-muted-foreground mb-6">Looks like you haven't made your first purchase.</p>
            <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-colors">
              Start Shopping <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {data.orders.map(order => {
              const config = statusConfig[order.status as keyof typeof statusConfig];
              const StatusIcon = config.icon;
              
              return (
                <div key={order.id} className="bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/30 transition-colors shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-5 bg-muted/20 border-b border-border gap-4">
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
                      <div>
                        <p className="text-muted-foreground mb-0.5">Order Placed</p>
                        <p className="font-medium">{format(new Date(order.createdAt), "MMM d, yyyy")}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-0.5">Total</p>
                        <p className="font-medium">{formatCurrency(order.total)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-0.5">Order #</p>
                        <p className="font-mono text-xs mt-1 bg-muted px-2 py-0.5 rounded">{order.id}</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:items-end">
                      <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.color} mb-2 w-fit`}>
                        <StatusIcon className="w-4 h-4" />
                        <span className="capitalize">{order.status}</span>
                      </div>
                      <Link href={`/orders/${order.id}`} className="text-sm font-medium text-primary hover:underline">
                        View Details
                      </Link>
                    </div>
                  </div>
                  
                  <div className="p-5 flex gap-4 overflow-x-auto">
                    {order.items.map(item => (
                      <div key={item.id} className="w-20 h-20 shrink-0 bg-muted rounded-xl border border-border overflow-hidden relative group">
                        {item.productImage && <img src={item.productImage} className="w-full h-full object-cover" />}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="text-white text-xs font-bold px-1 text-center truncate w-full">{item.quantity}x</span>
                        </div>
                      </div>
                    ))}
                    {order.items.length === 0 && (
                       <span className="text-muted-foreground text-sm py-4">No items listed</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  );
}
