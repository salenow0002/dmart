import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { adminApi } from "@/lib/admin-api";
import { formatCurrency } from "@/lib/utils";
import { Plus, Search, Edit, Trash2, X } from "lucide-react";

interface AdminProduct {
  id: number;
  name: string;
  description: string | null;
  price: number;
  originalPrice: number | null;
  imageUrl: string | null;
  images: string[] | null;
  specifications: Record<string, string> | null;
  categoryId: number | null;
  categoryName: string | null;
  stock: number;
  featured: boolean;
  bestseller: boolean;
  isActive: boolean;
  sku: string | null;
  tags: string | null;
  discountPercent: number | null;
  sortOrder: number;
}

interface AdminCategory {
  id: number;
  name: string;
}

interface ProductForm {
  name: string;
  description: string;
  price: number | string;
  originalPrice: number | string;
  imageUrl: string;
  additionalImages: string;
  specifications: string;
  categoryId: string;
  stock: number | string;
  featured: boolean;
  bestseller: boolean;
  isActive: boolean;
  sku: string;
  tags: string;
  discountPercent: number | string;
  sortOrder: number | string;
}

const EMPTY_FORM: ProductForm = {
  name: "", description: "", price: 0, originalPrice: 0, imageUrl: "",
  additionalImages: "", specifications: "", categoryId: "",
  stock: 10, featured: false, bestseller: false, isActive: true, sku: "", tags: "", discountPercent: 0,
  sortOrder: 0,
};

function specsToString(specs: Record<string, string> | null | undefined): string {
  if (!specs || Object.keys(specs).length === 0) return "";
  return Object.entries(specs).map(([k, v]) => `${k}: ${v}`).join("\n");
}

function stringToSpecs(str: string): Record<string, string> | undefined {
  if (!str.trim()) return undefined;
  const specs: Record<string, string> = {};
  str.split("\n").forEach(line => {
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0) {
      const key = line.substring(0, colonIdx).trim();
      const value = line.substring(colonIdx + 1).trim();
      if (key && value) specs[key] = value;
    }
  });
  return Object.keys(specs).length > 0 ? specs : undefined;
}

function imagesToString(images: string[] | null | undefined, mainImage: string | null | undefined): string {
  const extras = (images || []).filter(img => img !== mainImage);
  return extras.join("\n");
}

function stringToImages(str: string): string[] | undefined {
  if (!str.trim()) return undefined;
  const imgs = str.split("\n").map(s => s.trim()).filter(Boolean);
  return imgs.length > 0 ? imgs : undefined;
}

export default function AdminProducts() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<ProductForm>({ ...EMPTY_FORM });

  const load = async () => {
    setLoading(true);
    try {
      const [pData, cData] = await Promise.all([adminApi.getProducts(), adminApi.getCategories()]);
      setProducts(pData.products);
      setCategories(cData.categories);
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setModalOpen(true);
  };

  const openEdit = (p: AdminProduct) => {
    setEditing(p);
    setForm({
      name: p.name, description: p.description || "", price: p.price, originalPrice: p.originalPrice || 0,
      imageUrl: p.imageUrl || "", additionalImages: imagesToString(p.images, p.imageUrl),
      specifications: specsToString(p.specifications),
      categoryId: p.categoryId ? String(p.categoryId) : "", stock: p.stock,
      featured: p.featured, bestseller: p.bestseller, isActive: p.isActive, sku: p.sku || "",
      tags: p.tags || "", discountPercent: p.discountPercent || 0, sortOrder: p.sortOrder ?? 0,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const additionalImgs = stringToImages(form.additionalImages);
    const allImages = [form.imageUrl, ...(additionalImgs || [])].filter(Boolean);
    const data = {
      name: form.name,
      description: form.description || undefined,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice) || undefined,
      imageUrl: form.imageUrl || undefined,
      images: allImages.length > 0 ? allImages : undefined,
      specifications: stringToSpecs(form.specifications),
      stock: Number(form.stock),
      featured: form.featured,
      bestseller: form.bestseller,
      isActive: form.isActive,
      sku: form.sku || undefined,
      tags: form.tags || undefined,
      discountPercent: Number(form.discountPercent) || undefined,
      categoryId: form.categoryId ? Number(form.categoryId) : undefined,
      sortOrder: Number(form.sortOrder) || 0,
    };
    if (editing) {
      await adminApi.updateProduct(editing.id, data);
    } else {
      await adminApi.createProduct(data);
    }
    setModalOpen(false);
    load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    await adminApi.deleteProduct(id);
    load();
  };

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Products</h1>
          <p className="text-sm text-gray-500">Manage your store's inventory ({products.length} total)</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-[#E31E24] text-white font-semibold rounded-lg hover:bg-red-700">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <div className="bg-white rounded-xl border overflow-hidden">
        <div className="p-4 border-b bg-gray-50">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm outline-none focus:border-[#E31E24]" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b text-gray-500">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Product</th>
                <th className="px-4 py-3 text-left font-medium">Order #</th>
                <th className="px-4 py-3 text-left font-medium">Category</th>
                <th className="px-4 py-3 text-left font-medium">Price</th>
                <th className="px-4 py-3 text-left font-medium">Stock</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No products found</td></tr>
              ) : filtered.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-gray-100 border overflow-hidden shrink-0">
                        {p.imageUrl && <img src={p.imageUrl} className="w-full h-full object-cover" />}
                      </div>
                      <span className="font-medium text-gray-800 max-w-[200px] truncate">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#006B3F] text-white font-bold text-xs">{p.sortOrder ?? 0}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{p.categoryName || "-"}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{formatCurrency(p.price)}</div>
                    {p.originalPrice && <div className="text-xs text-gray-400 line-through">{formatCurrency(p.originalPrice)}</div>}
                  </td>
                  <td className="px-4 py-3">{p.stock}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {p.featured && <span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-full">Featured</span>}
                      {p.bestseller && <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold rounded-full">Bestseller</span>}
                      {p.stock === 0 && <span className="px-1.5 py-0.5 bg-red-100 text-red-700 text-[10px] font-bold rounded-full">Out of Stock</span>}
                      {p.isActive ? <span className="px-1.5 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded-full">Active</span> : <span className="px-1.5 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-bold rounded-full">Inactive</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openEdit(p)} className="p-1.5 text-gray-400 hover:text-blue-600"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(p.id)} className="p-1.5 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModalOpen(false)} />
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg relative z-10 max-h-[90vh] flex flex-col">
            <div className="p-6 border-b flex justify-between items-center shrink-0">
              <h2 className="text-lg font-bold">{editing ? "Edit Product" : "Add Product"}</h2>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1">Name</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required
                  className="w-full px-3 py-2 border rounded-lg outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1">Price (₹)</label>
                  <input type="number" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required
                    className="w-full px-3 py-2 border rounded-lg outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Original Price (₹)</label>
                  <input type="number" step="0.01" value={form.originalPrice} onChange={e => setForm({ ...form, originalPrice: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1">Stock</label>
                  <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">SKU</label>
                  <input value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg outline-none" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Category</label>
                <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg outline-none">
                  <option value="">None</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Main Image URL</label>
                <input value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Additional Images (one URL per line)</label>
                <textarea value={form.additionalImages} onChange={e => setForm({ ...form, additionalImages: e.target.value })} rows={3}
                  placeholder={"https://example.com/image2.jpg\nhttps://example.com/image3.jpg"}
                  className="w-full px-3 py-2 border rounded-lg outline-none text-xs font-mono" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3}
                  className="w-full px-3 py-2 border rounded-lg outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Specifications (key: value, one per line)</label>
                <textarea value={form.specifications} onChange={e => setForm({ ...form, specifications: e.target.value })} rows={4}
                  placeholder={"Brand: DryFruits Store\nWeight: 250g\nShelf Life: 6 months\nCountry of Origin: India"}
                  className="w-full px-3 py-2 border rounded-lg outline-none text-xs font-mono" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Tags</label>
                <input value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} placeholder="tag1, tag2"
                  className="w-full px-3 py-2 border rounded-lg outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1">Discount %</label>
                  <input type="number" value={form.discountPercent} onChange={e => setForm({ ...form, discountPercent: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Sort Order #</label>
                  <input type="number" min="0" value={form.sortOrder} onChange={e => setForm({ ...form, sortOrder: e.target.value })}
                    placeholder="0 = first"
                    className="w-full px-3 py-2 border border-[#006B3F] rounded-lg outline-none focus:ring-2 focus:ring-[#006B3F]/30" />
                  <p className="text-[10px] text-gray-400 mt-0.5">Lower number → appears first on store</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} className="w-4 h-4" />
                  <span className="text-sm">Featured</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.bestseller} onChange={e => setForm({ ...form, bestseller: e.target.checked })} className="w-4 h-4" />
                  <span className="text-sm">Bestseller</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4" />
                  <span className="text-sm">Active</span>
                </label>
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
