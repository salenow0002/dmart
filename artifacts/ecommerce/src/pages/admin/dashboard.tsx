import { AdminLayout } from "@/components/layout/admin-layout";
import { useAdminGetStats } from "@workspace/api-client-react";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { DollarSign, ShoppingCart, Package, AlertCircle } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const { data: stats, isLoading } = useAdminGetStats({ request: { headers: getAuthHeaders() } });

  const statCards = [
    { label: "Total Revenue", value: formatCurrency(stats?.totalRevenue || 0), icon: DollarSign, color: "text-green-500", bg: "bg-green-500/10" },
    { label: "Total Orders", value: stats?.totalOrders || 0, icon: ShoppingCart, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Products", value: stats?.totalProducts || 0, icon: Package, color: "text-indigo-500", bg: "bg-indigo-500/10" },
    { label: "Pending", value: stats?.pendingOrders || 0, icon: AlertCircle, color: "text-amber-500", bg: "bg-amber-500/10" },
  ];

  // Mock data for chart
  const chartData = [
    { name: 'Mon', revenue: 4000 },
    { name: 'Tue', revenue: 3000 },
    { name: 'Wed', revenue: 2000 },
    { name: 'Thu', revenue: 2780 },
    { name: 'Fri', revenue: 1890 },
    { name: 'Sat', revenue: 2390 },
    { name: 'Sun', revenue: 3490 },
  ];

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-foreground mb-2">Overview</h1>
        <p className="text-muted-foreground">Welcome to the store administration panel.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[1,2,3,4].map(i => <div key={i} className="h-32 bg-card rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="bg-card p-6 rounded-2xl border border-border shadow-sm flex items-center gap-5 hover:border-primary/20 transition-colors">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${s.bg} ${s.color}`}>
                  <Icon className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">{s.label}</p>
                  <p className="text-2xl font-bold text-foreground">{s.value}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-card p-6 rounded-2xl border border-border shadow-sm">
          <h2 className="text-xl font-bold mb-6">Revenue This Week</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: 'hsl(var(--foreground))', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card p-6 rounded-2xl border border-border shadow-sm flex flex-col">
          <h2 className="text-xl font-bold mb-6">Recent Orders</h2>
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {stats?.recentOrders?.slice(0, 5).map(order => (
              <div key={order.id} className="flex justify-between items-center p-3 rounded-xl hover:bg-muted/50 transition-colors">
                <div>
                  <p className="font-medium text-sm">Order #{order.id}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 capitalize">{order.status}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-primary">{formatCurrency(order.total)}</p>
                </div>
              </div>
            ))}
            {!stats?.recentOrders?.length && <p className="text-muted-foreground text-sm text-center py-4">No recent orders</p>}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
