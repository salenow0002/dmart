import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { adminApi } from "@/lib/admin-api";
import { Save, Store, CreditCard, BarChart3, Truck } from "lucide-react";

export default function AdminSettings() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    adminApi.getSettings().then(data => {
      setSettings(data.settings || {});
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const update = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminApi.updateSettings(settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {}
    setSaving(false);
  };

  if (loading) return <AdminLayout><div className="p-8 text-center text-gray-400">Loading settings...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
          <p className="text-sm text-gray-500">Configure your store</p>
        </div>
        <button onClick={handleSave} disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#E31E24] text-white font-semibold rounded-lg hover:bg-red-700 disabled:opacity-50">
          <Save className="w-4 h-4" /> {saving ? "Saving..." : saved ? "Saved ✓" : "Save Changes"}
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <div className="flex items-center gap-2 text-gray-800 font-bold mb-2">
            <Store className="w-5 h-5 text-[#E31E24]" /> Store Information
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Store Name</label>
            <input value={settings.storeName || ""} onChange={e => update("storeName", e.target.value)}
              className="w-full px-3 py-2 border rounded-lg outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Phone</label>
            <input value={settings.storePhone || ""} onChange={e => update("storePhone", e.target.value)}
              className="w-full px-3 py-2 border rounded-lg outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Email</label>
            <input value={settings.storeEmail || ""} onChange={e => update("storeEmail", e.target.value)}
              className="w-full px-3 py-2 border rounded-lg outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Logo URL</label>
            <input value={settings.logoUrl || ""} onChange={e => update("logoUrl", e.target.value)}
              className="w-full px-3 py-2 border rounded-lg outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Currency Symbol</label>
            <input value={settings.currencySymbol || ""} onChange={e => update("currencySymbol", e.target.value)}
              className="w-full px-3 py-2 border rounded-lg outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Announcement Text</label>
            <textarea value={settings.announcementText || ""} onChange={e => update("announcementText", e.target.value)} rows={2}
              className="w-full px-3 py-2 border rounded-lg outline-none" />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border p-6 space-y-4">
            <div className="flex items-center gap-2 text-gray-800 font-bold mb-2">
              <Truck className="w-5 h-5 text-[#1B8A3B]" /> Delivery Settings
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Delivery Charge (₹)</label>
              <input value={settings.deliveryCharge || ""} onChange={e => update("deliveryCharge", e.target.value)}
                className="w-full px-3 py-2 border rounded-lg outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Free Shipping Threshold (₹)</label>
              <input value={settings.freeShippingThreshold || ""} onChange={e => update("freeShippingThreshold", e.target.value)}
                className="w-full px-3 py-2 border rounded-lg outline-none" />
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6 space-y-4">
            <div className="flex items-center gap-2 text-gray-800 font-bold mb-2">
              <CreditCard className="w-5 h-5 text-purple-600" /> UPI Settings
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">UPI ID</label>
              <input value={settings.upiId || ""} onChange={e => update("upiId", e.target.value)}
                placeholder="yourname@upi" className="w-full px-3 py-2 border rounded-lg outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Merchant Name</label>
              <input value={settings.merchantName || ""} onChange={e => update("merchantName", e.target.value)}
                className="w-full px-3 py-2 border rounded-lg outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">QR Image URL</label>
              <input value={settings.qrImageUrl || ""} onChange={e => update("qrImageUrl", e.target.value)}
                className="w-full px-3 py-2 border rounded-lg outline-none" />
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6 space-y-4">
            <div className="flex items-center gap-2 text-gray-800 font-bold mb-2">
              <BarChart3 className="w-5 h-5 text-blue-600" /> Pixel & Analytics
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Facebook Pixel ID</label>
              <input value={settings.pixelId || ""} onChange={e => update("pixelId", e.target.value)}
                placeholder="Leave empty to disable" className="w-full px-3 py-2 border rounded-lg outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Google Analytics ID</label>
              <input value={settings.googleAnalyticsId || ""} onChange={e => update("googleAnalyticsId", e.target.value)}
                placeholder="Leave empty to disable" className="w-full px-3 py-2 border rounded-lg outline-none" />
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
