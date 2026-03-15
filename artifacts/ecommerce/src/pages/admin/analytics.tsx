import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { adminApi } from "@/lib/admin-api";
import { formatCurrency } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { AlertTriangle, TrendingUp } from "lucide-react";

const COLORS = ["#E31E24", "#1B8A3B", "#FFC107", "#2874f0", "#fb641b", "#8b5cf6", "#ec4899"];
const PERIODS = [
  { label: "Today", value: "1" },
  { label: "7 Days", value: "7" },
  { label: "30 Days", value: "30" },
  { label: "90 Days", value: "90" },
];

interface RevenueDay {
  date: string;
  revenue: number;
  orders: number;
}

interface CategoryRevenue {
  categoryName: string;
  revenue: number;
}

interface MostSoldItem {
  productId: number;
  productName: string;
  productImage: string | null;
  unitsSold: number;
  revenue: number;
  stock: number;
}

interface LowStockItem {
  id: number;
  name: string;
  imageUrl: string | null;
  sku: string | null;
  stock: number;
}

interface AnalyticsData {
  revenueByDay: RevenueDay[];
  categoryRevenue: CategoryRevenue[];
  mostSold: MostSoldItem[];
  lowStock: LowStockItem[];
}

export default function AdminAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState("30");

  const load = async (d: string) => {
    setLoading(true);
    try {
      const result = await adminApi.getAnalytics(parseInt(d));
      setData(result);
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { load(days); }, [days]);

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Analytics</h1>
          <p className="text-sm text-gray-500">Sales and performance insights</p>
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {PERIODS.map(p => (
            <button key={p.value} onClick={() => setDays(p.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${days === p.value ? 'bg-white shadow text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6">
          {[1,2,3].map(i => <div key={i} className="bg-white rounded-xl h-64 animate-pulse" />)}
        </div>
      ) : data ? (
        <div className="grid gap-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border p-6">
              <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#E31E24]" /> Revenue by Day
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.revenueByDay}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip formatter={(v: number) => formatCurrency(v)} />
                    <Bar dataKey="revenue" fill="#E31E24" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl border p-6">
              <h2 className="font-bold text-gray-800 mb-4">Revenue by Category</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.categoryRevenue} dataKey="revenue" nameKey="categoryName" cx="50%" cy="50%"
                      outerRadius={80} label={({ categoryName, percent }: { categoryName: string; percent: number }) => `${categoryName} ${(percent * 100).toFixed(0)}%`}>
                      {data.categoryRevenue.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border overflow-hidden">
            <div className="px-6 py-4 border-b">
              <h2 className="font-bold text-gray-800">Most Sold Products</h2>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Product</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Units Sold</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Revenue</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Stock Left</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.mostSold?.map((item) => (
                  <tr key={item.productId} className="hover:bg-gray-50">
                    <td className="px-6 py-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-gray-100 overflow-hidden shrink-0">
                        {item.productImage && <img src={item.productImage} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <span className="font-medium text-gray-800">{item.productName}</span>
                    </td>
                    <td className="px-6 py-3">{item.unitsSold}</td>
                    <td className="px-6 py-3 font-semibold">{formatCurrency(item.revenue)}</td>
                    <td className="px-6 py-3">
                      <span className={item.stock <= 10 ? "text-red-600 font-bold" : ""}>{item.stock}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.lowStock?.length > 0 && (
            <div className="bg-white rounded-xl border overflow-hidden">
              <div className="px-6 py-4 border-b bg-amber-50">
                <h2 className="font-bold text-amber-800 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" /> Low Stock Alerts
                </h2>
              </div>
              <div className="divide-y">
                {data.lowStock.map((item) => (
                  <div key={item.id} className="px-6 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-gray-100 overflow-hidden shrink-0">
                        {item.imageUrl && <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <div>
                        <span className="font-medium text-gray-800">{item.name}</span>
                        {item.sku && <span className="text-xs text-gray-400 ml-2">SKU: {item.sku}</span>}
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs font-bold rounded ${item.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                      {item.stock === 0 ? "Out of Stock" : `${item.stock} left`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl p-8 text-center text-gray-400">No analytics data available</div>
      )}
    </AdminLayout>
  );
}
