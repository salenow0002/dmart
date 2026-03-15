import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { adminApi } from "@/lib/admin-api";
import { formatCurrency } from "@/lib/utils";
import { Users } from "lucide-react";

interface Customer {
  sessionId: string;
  name: string;
  phone: string;
  city: string;
  orderCount: number;
  totalSpent: number;
}

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getCustomers().then(data => {
      setCustomers(data.customers);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
        <p className="text-sm text-gray-500">All unique customers from orders</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left font-medium text-gray-500">Customer</th>
              <th className="px-6 py-3 text-left font-medium text-gray-500">Phone</th>
              <th className="px-6 py-3 text-left font-medium text-gray-500">City</th>
              <th className="px-6 py-3 text-left font-medium text-gray-500">Orders</th>
              <th className="px-6 py-3 text-left font-medium text-gray-500">Total Spent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">Loading...</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                <Users className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                No customers yet
              </td></tr>
            ) : customers.map(c => (
              <tr key={c.sessionId} className="hover:bg-gray-50">
                <td className="px-6 py-3 font-medium text-gray-800">{c.name}</td>
                <td className="px-6 py-3 text-gray-500">{c.phone}</td>
                <td className="px-6 py-3 text-gray-500">{c.city}</td>
                <td className="px-6 py-3">{c.orderCount}</td>
                <td className="px-6 py-3 font-semibold text-gray-800">{formatCurrency(c.totalSpent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
