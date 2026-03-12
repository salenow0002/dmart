import { useParams, Link } from "wouter";
import { useGetOrder } from "@workspace/api-client-react";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { Navbar } from "@/components/layout/navbar";
import { format } from "date-fns";
import { ArrowLeft, MapPin, CreditCard, Package } from "lucide-react";

export default function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading } = useGetOrder(Number(id), { request: { headers: getAuthHeaders() } });

  if (isLoading) return <div className="min-h-screen"><Navbar /><div className="p-20 text-center animate-pulse">Loading order...</div></div>;
  if (!order) return <div className="min-h-screen"><Navbar /><div className="p-20 text-center">Order not found</div></div>;

  return (
    <div className="min-h-screen bg-muted/10">
      <Navbar />
      
      <main className="max-w-4xl mx-auto px-4 py-12">
        <Link href="/orders" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Orders
        </Link>
        
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Order Details</h1>
            <p className="text-muted-foreground mt-1">Placed on {format(new Date(order.createdAt), "MMMM d, yyyy h:mm a")}</p>
          </div>
          <div className="px-4 py-2 bg-white rounded-xl border border-border shadow-sm text-sm">
            <span className="text-muted-foreground mr-2">Status:</span>
            <span className="font-bold uppercase text-primary tracking-wider">{order.status}</span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
            <div className="flex items-center gap-2 font-bold mb-4"><MapPin className="w-5 h-5 text-primary"/> Shipping Address</div>
            {order.shippingAddress ? (
              <div className="text-sm text-muted-foreground space-y-1">
                <p className="font-medium text-foreground">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
                <p>{order.shippingAddress.country}</p>
              </div>
            ) : <p className="text-sm text-muted-foreground">Address removed</p>}
          </div>

          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
            <div className="flex items-center gap-2 font-bold mb-4"><CreditCard className="w-5 h-5 text-primary"/> Payment Method</div>
            <div className="text-sm text-muted-foreground space-y-2">
              <p className="capitalize font-medium text-foreground">{order.paymentMethod.replace('_', ' ')}</p>
              <p>Status: <span className="uppercase text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded">{order.paymentStatus}</span></p>
            </div>
          </div>

          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
            <div className="flex items-center gap-2 font-bold mb-4"><Package className="w-5 h-5 text-primary"/> Summary</div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>{order.shippingCost === 0 ? 'Free' : formatCurrency(order.shippingCost)}</span>
              </div>
              <div className="flex justify-between font-bold text-foreground text-lg pt-2 border-t border-border mt-2">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-muted/30 border-b border-border">
            <h2 className="font-bold">Items ({order.items.length})</h2>
          </div>
          <div className="divide-y divide-border">
            {order.items.map(item => (
              <div key={item.id} className="p-6 flex flex-col sm:flex-row gap-6 sm:items-center">
                <div className="w-24 h-24 bg-muted rounded-xl border border-border shrink-0 overflow-hidden">
                  {item.productImage && <img src={item.productImage} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-1">{item.productName}</h3>
                  <p className="text-muted-foreground text-sm">Price: {formatCurrency(item.price)}</p>
                </div>
                <div className="flex items-center gap-8 sm:gap-12">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Qty</p>
                    <p className="font-bold">{item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total</p>
                    <p className="font-bold text-lg">{formatCurrency(item.subtotal)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
