import { useState } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { useAdminListProducts } from "@workspace/api-client-react";
import { useAppAdminCreateProduct, useAppAdminDeleteProduct } from "@/hooks/use-ecommerce";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Search, Edit, Trash2, X } from "lucide-react";

const productSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.coerce.number().min(0.01),
  stock: z.coerce.number().int().min(0),
  imageUrl: z.string().url().optional().or(z.literal("")),
  featured: z.boolean().default(false)
});

export default function AdminProducts() {
  const { data, isLoading } = useAdminListProducts({ request: { headers: getAuthHeaders() } });
  const createProduct = useAppAdminCreateProduct();
  const deleteProduct = useAppAdminDeleteProduct();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");

  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: { featured: false, stock: 10, price: 0 }
  });

  const onSubmit = (values: z.infer<typeof productSchema>) => {
    createProduct.mutate({ data: values }, {
      onSuccess: () => {
        setIsModalOpen(false);
        form.reset();
      }
    });
  };

  const products = data?.products.filter(p => p.name.toLowerCase().includes(search.toLowerCase())) || [];

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground mb-1">Products</h1>
          <p className="text-muted-foreground">Manage your store's inventory</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-semibold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          <Plus className="w-5 h-5" /> Add Product
        </button>
      </div>

      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-border bg-muted/10">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/30 text-muted-foreground border-b border-border">
              <tr>
                <th className="px-6 py-4 font-medium">Product</th>
                <th className="px-6 py-4 font-medium">Price</th>
                <th className="px-6 py-4 font-medium">Stock</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Loading products...</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">No products found</td></tr>
              ) : (
                products.map(product => (
                  <tr key={product.id} className="hover:bg-muted/10 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-muted border border-border overflow-hidden shrink-0">
                          {product.imageUrl && <img src={product.imageUrl} className="w-full h-full object-cover" />}
                        </div>
                        <span className="font-medium text-foreground">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium">{formatCurrency(product.price)}</td>
                    <td className="px-6 py-4">{product.stock}</td>
                    <td className="px-6 py-4">
                      {product.featured && <span className="px-2 py-1 bg-amber-100 text-amber-700 text-[10px] uppercase font-bold rounded-full mr-2">Featured</span>}
                      {product.stock === 0 ? (
                         <span className="px-2 py-1 bg-red-100 text-red-700 text-[10px] uppercase font-bold rounded-full">Out of stock</span>
                      ) : (
                        <span className="px-2 py-1 bg-green-100 text-green-700 text-[10px] uppercase font-bold rounded-full">Active</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-1.5 text-muted-foreground hover:text-primary transition-colors"><Edit className="w-4 h-4"/></button>
                        <button 
                          onClick={() => { if(confirm('Delete product?')) deleteProduct.mutate({ id: product.id }) }}
                          disabled={deleteProduct.isPending}
                          className="p-1.5 text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-4 h-4"/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="bg-card rounded-2xl border border-border shadow-2xl w-full max-w-md relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-border flex justify-between items-center bg-muted/20">
              <h2 className="text-xl font-bold">Add New Product</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-muted rounded-md"><X className="w-5 h-5"/></button>
            </div>
            
            <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Name</label>
                <input {...form.register("name")} className="w-full px-3 py-2 border rounded-lg focus:border-primary outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Price ($)</label>
                  <input type="number" step="0.01" {...form.register("price")} className="w-full px-3 py-2 border rounded-lg focus:border-primary outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Stock</label>
                  <input type="number" {...form.register("stock")} className="w-full px-3 py-2 border rounded-lg focus:border-primary outline-none" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Image URL</label>
                <input {...form.register("imageUrl")} placeholder="https://..." className="w-full px-3 py-2 border rounded-lg focus:border-primary outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Description</label>
                <textarea {...form.register("description")} rows={3} className="w-full px-3 py-2 border rounded-lg focus:border-primary outline-none" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer pt-2">
                <input type="checkbox" {...form.register("featured")} className="w-4 h-4 rounded text-primary" />
                <span className="text-sm font-medium">Featured product</span>
              </label>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 bg-muted text-foreground font-medium rounded-lg">Cancel</button>
                <button type="submit" disabled={createProduct.isPending} className="flex-1 py-2.5 bg-primary text-primary-foreground font-medium rounded-lg">
                  {createProduct.isPending ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
