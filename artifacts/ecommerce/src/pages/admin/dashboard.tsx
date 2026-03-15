import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { adminApi } from "@/lib/admin-api";
import { formatCurrency } from "@/lib/utils";
import { DollarSign, ShoppingCart, Package, AlertCircle, Users, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Link } from "wouter";
import { format } from "date-fns";

interface RevenueDataPoint {
  date: string;
  revenue: number;
  orders: number;
}

interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  pendingOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  outOfStock: number;
  recentOrders: Array<{
    id: number;
    total: number;
    status: string;
    createdAt: string;
  }>;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartData, setChartData] = useState<RevenueDataPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminApi.getStats(),
      adminApi.getAnalytics(7),
    ]).then(([statsData, analyticsData]) => {
      setStats(statsData);
      setChartData(
        (analyticsData.revenueByDay || []).map((d: RevenueDataPoint) => ({
          name: format(new Date(d.date), "EEE"),
          revenue: d.revenue,
          orders: d.orders,
        }))
      );
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const statCards = [
    { label: "Total Revenue", value: formatCurrency(stats?.totalRevenue || 0), icon: DollarSign, color: "text-green-600", bg: "bg-green-50" },
    { label: "Total Orders", value: stats?.totalOrders || 0, icon: ShoppingCart, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Products", value: stats?.totalProducts || 0, icon: Package, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Customers", value: stats?.totalCustomers || 0, icon: Users, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Pending", value: stats?.pendingOrders || 0, icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Delivered", value: stats?.deliveredOrders || 0, icon: CheckCircle, color: "text-green-600", bg: "bg-green-50" },
    { label: "Cancelled", value: stats?.cancelledOrders || 0, icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
    { label: "Out of Stock", value: stats?.outOfStock || 0, icon: AlertTriangle, color: "text-orange-600", bg: "bg-orange-50" },
  ];

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-sm text-gray-500">Welcome to the store administration panel</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="h-24 bg-white rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {statCards.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="bg-white p-4 rounded-xl border border-gray-100 flex items-center gap-4 hover:shadow-sm transition-shadow">
                <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${s.bg} ${s.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500">{s.label}</p>
                  <p className="text-xl font-bold text-gray-800">{s.value}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border">
          <h2 className="font-bold text-gray-800 mb-4">Revenue This Week</h2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData.length ? chartData : [{ name: "No data", revenue: 0 }]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E31E24" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#E31E24" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} />
                <Tooltip formatter={(val: number) => [`₹${val.toLocaleString("en-IN")}`, "Revenue"]} />
                <Area type="monotone" dataKey="revenue" stroke="#E31E24" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs text-[#E31E24] hover:underline">View All</Link>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto">
            {stats?.recentOrders?.slice(0, 8).map((order) => (
              <div key={order.id} className="flex justify-between items-center p-3 rounded-lg hover:bg-gray-50 border border-gray-100">
                <div>
                  <p className="font-medium text-sm text-gray-800">#{order.id}</p>
                  <p className="text-xs text-gray-400">{format(new Date(order.createdAt), "MMM d")}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-gray-800">{formatCurrency(order.total)}</p>
                  <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full ${
                    order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                    order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                    order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                    'bg-amber-100 text-amber-700'
                  }`}>{order.status}</span>
                </div>
              </div>
            ))}
            {!stats?.recentOrders?.length && <p className="text-gray-400 text-sm text-center py-4">No recent orders</p>}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
