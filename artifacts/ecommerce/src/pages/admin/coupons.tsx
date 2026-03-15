import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { adminApi } from "@/lib/admin-api";
import { Plus, Edit, Trash2, X, Tag } from "lucide-react";
import { format } from "date-fns";

interface Coupon {
  id: number;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: string;
  minOrderAmount: string | null;
  maxDiscount: string | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt: string | null;
}

interface CouponForm {
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number;
  usageLimit: number;
  isActive: boolean;
  expiresAt: string;
}

const EMPTY_FORM: CouponForm = {
  code: "", description: "", discountType: "percentage", discountValue: 10,
  minOrderAmount: 0, maxDiscount: 0, usageLimit: 0, isActive: true, expiresAt: "",
};

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [form, setForm] = useState<CouponForm>({ ...EMPTY_FORM });

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getCoupons();
      setCoupons(data.coupons || []);
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setModalOpen(true);
  };

  const openEdit = (c: Coupon) => {
    setEditing(c);
    setForm({
      code: c.code, description: c.description || "", discountType: c.discountType,
      discountValue: Number(c.discountValue), minOrderAmount: Number(c.minOrderAmount) || 0,
      maxDiscount: Number(c.maxDiscount) || 0, usageLimit: c.usageLimit || 0, isActive: c.isActive,
      expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString().split('T')[0] : "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      code: form.code,
      description: form.description || undefined,
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      minOrderAmount: Number(form.minOrderAmount) || undefined,
      maxDiscount: Number(form.maxDiscount) || undefined,
      usageLimit: Number(form.usageLimit) || undefined,
      expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : undefined,
      isActive: form.isActive,
    };
    if (editing) {
      await adminApi.updateCoupon(editing.id, data);
    } else {
      await adminApi.createCoupon(data);
    }
    setModalOpen(false);
    load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this coupon?")) return;
    await adminApi.deleteCoupon(id);
    load();
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Coupons</h1>
          <p className="text-sm text-gray-500">Manage discount coupons</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-[#E31E24] text-white font-semibold rounded-lg hover:bg-red-700">
          <Plus className="w-4 h-4" /> Add Coupon
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left font-medium text-gray-500">Code</th>
              <th className="px-6 py-3 text-left font-medium text-gray-500">Discount</th>
              <th className="px-6 py-3 text-left font-medium text-gray-500">Min Order</th>
              <th className="px-6 py-3 text-left font-medium text-gray-500">Usage</th>
              <th className="px-6 py-3 text-left font-medium text-gray-500">Status</th>
              <th className="px-6 py-3 text-left font-medium text-gray-500">Expires</th>
              <th className="px-6 py-3 text-right font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-400">Loading...</td></tr>
            ) : coupons.length === 0 ? (
              <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-400">
                <Tag className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                No coupons yet
              </td></tr>
            ) : coupons.map(c => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-6 py-3 font-mono font-bold text-[#E31E24]">{c.code}</td>
                <td className="px-6 py-3">
                  {c.discountType === "percentage" ? `${Number(c.discountValue)}%` : `₹${Number(c.discountValue)}`}
                  {c.maxDiscount && Number(c.maxDiscount) > 0 && <span className="text-xs text-gray-400 block">Max: ₹{Number(c.maxDiscount)}</span>}
                </td>
                <td className="px-6 py-3">{c.minOrderAmount && Number(c.minOrderAmount) > 0 ? `₹${Number(c.minOrderAmount)}` : "-"}</td>
                <td className="px-6 py-3">{c.usedCount || 0}{c.usageLimit ? `/${c.usageLimit}` : ""}</td>
                <td className="px-6 py-3">
                  <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${c.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {c.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-6 py-3 text-xs text-gray-500">{c.expiresAt ? format(new Date(c.expiresAt), "MMM d, yyyy") : "Never"}</td>
                <td className="px-6 py-3 text-right">
                  <button onClick={() => openEdit(c)} className="p-1.5 text-gray-400 hover:text-blue-600"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(c.id)} className="p-1.5 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModalOpen(false)} />
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative z-10 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-lg font-bold">{editing ? "Edit Coupon" : "Add Coupon"}</h2>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1">Code</label>
                <input value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} required
                  placeholder="e.g., SAVE10" className="w-full px-3 py-2 border rounded-lg outline-none font-mono" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Description</label>
                <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="e.g., 10% off on first order" className="w-full px-3 py-2 border rounded-lg outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1">Discount Type</label>
                  <select value={form.discountType} onChange={e => setForm({ ...form, discountType: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg outline-none">
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Discount Value</label>
                  <input type="number" step="0.01" value={form.discountValue} onChange={e => setForm({ ...form, discountValue: +e.target.value })} required
                    className="w-full px-3 py-2 border rounded-lg outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1">Min Order (₹)</label>
                  <input type="number" value={form.minOrderAmount} onChange={e => setForm({ ...form, minOrderAmount: +e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Max Discount (₹)</label>
                  <input type="number" value={form.maxDiscount} onChange={e => setForm({ ...form, maxDiscount: +e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1">Usage Limit</label>
                  <input type="number" value={form.usageLimit} onChange={e => setForm({ ...form, usageLimit: +e.target.value })}
                    placeholder="0 = unlimited" className="w-full px-3 py-2 border rounded-lg outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Expires On</label>
                  <input type="date" value={form.expiresAt} onChange={e => setForm({ ...form, expiresAt: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg outline-none" />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4" />
                <span className="text-sm">Active</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-[#E31E24] text-white font-medium rounded-lg">{editing ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
