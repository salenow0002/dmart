import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { adminApi } from "@/lib/admin-api";
import { Plus, Edit, Trash2, X, Image } from "lucide-react";

interface Banner {
  id: number;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  linkUrl: string | null;
  isActive: boolean;
  sortOrder: number;
}

interface BannerForm {
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  isActive: boolean;
  sortOrder: number;
}

export default function AdminBanners() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState<BannerForm>({ title: "", subtitle: "", imageUrl: "", linkUrl: "", isActive: true, sortOrder: 0 });

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getBanners();
      setBanners(data.banners);
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ title: "", subtitle: "", imageUrl: "", linkUrl: "", isActive: true, sortOrder: banners.length });
    setModalOpen(true);
  };

  const openEdit = (b: Banner) => {
    setEditing(b);
    setForm({ title: b.title, subtitle: b.subtitle || "", imageUrl: b.imageUrl, linkUrl: b.linkUrl || "", isActive: b.isActive, sortOrder: b.sortOrder });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      await adminApi.updateBanner(editing.id, form);
    } else {
      await adminApi.createBanner(form);
    }
    setModalOpen(false);
    load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this banner?")) return;
    await adminApi.deleteBanner(id);
    load();
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Banners</h1>
          <p className="text-sm text-gray-500">Manage homepage banners</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-[#E31E24] text-white font-semibold rounded-lg hover:bg-red-700">
          <Plus className="w-4 h-4" /> Add Banner
        </button>
      </div>

      <div className="grid gap-4">
        {loading ? (
          <div className="bg-white rounded-xl p-8 text-center text-gray-400">Loading...</div>
        ) : banners.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center text-gray-400">
            <Image className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            No banners yet
          </div>
        ) : banners.map(b => (
          <div key={b.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden flex">
            <div className="w-48 h-28 bg-gray-100 shrink-0">
              <img src={b.imageUrl} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 p-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-800">{b.title}</h3>
                <p className="text-sm text-gray-500">{b.subtitle}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${b.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {b.isActive ? "Active" : "Inactive"}
                  </span>
                  <span className="text-xs text-gray-400">Order: {b.sortOrder}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(b)} className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50"><Edit className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(b.id)} className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModalOpen(false)} />
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative z-10">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-lg font-bold">{editing ? "Edit Banner" : "Add Banner"}</h2>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1">Title</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required
                  className="w-full px-3 py-2 border rounded-lg outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Subtitle</label>
                <input value={form.subtitle} onChange={e => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Image URL</label>
                <input value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} required
                  className="w-full px-3 py-2 border rounded-lg outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Link URL</label>
                <input value={form.linkUrl} onChange={e => setForm({ ...form, linkUrl: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4" />
                  <span className="text-sm">Active</span>
                </label>
                <div>
                  <label className="text-sm font-medium block mb-1">Sort Order</label>
                  <input type="number" value={form.sortOrder} onChange={e => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border rounded-lg outline-none" />
                </div>
              </div>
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
