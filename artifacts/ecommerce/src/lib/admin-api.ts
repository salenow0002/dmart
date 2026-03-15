const API_BASE = `${import.meta.env.BASE_URL}api/admin`.replace(/\/\//g, '/');

interface ProductFormData {
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  imageUrl?: string;
  images?: string[];
  specifications?: Record<string, string>;
  categoryId?: number;
  stock: number;
  featured?: boolean;
  bestseller?: boolean;
  isActive?: boolean;
  sku?: string;
  tags?: string;
  discountPercent?: number;
}

interface CategoryFormData {
  name: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
}

interface BannerFormData {
  title: string;
  subtitle?: string;
  imageUrl?: string;
  linkUrl?: string;
  isActive?: boolean;
  sortOrder?: number;
}

interface CouponFormData {
  code: string;
  description?: string;
  discountType: string;
  discountValue: number;
  minOrderAmount?: number | null;
  maxDiscount?: number | null;
  usageLimit?: number | null;
  maxUses?: number;
  expiresAt?: string | null;
  isActive?: boolean;
}

interface OrderStatusUpdate {
  status?: string;
  paymentStatus?: string;
}

function getToken(): string | null {
  return localStorage.getItem("admin_token");
}

export function setAdminToken(token: string) {
  localStorage.setItem("admin_token", token);
}

export function clearAdminToken() {
  localStorage.removeItem("admin_token");
}

export function isAdminLoggedIn(): boolean {
  return !!getToken();
}

async function adminFetch(path: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (options.headers) {
    const extraHeaders = options.headers as Record<string, string>;
    Object.assign(headers, extraHeaders);
  }
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 401) {
    clearAdminToken();
    throw new Error("Unauthorized");
  }
  if (res.status === 204) return null;
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Request failed");
  }
  return res.json();
}

export const adminApi = {
  login: (username: string, password: string) =>
    adminFetch("/login", { method: "POST", body: JSON.stringify({ username, password }) }),
  verify: () => adminFetch("/verify"),
  getStats: () => adminFetch("/stats"),
  getProducts: () => adminFetch("/products"),
  createProduct: (data: ProductFormData) => adminFetch("/products", { method: "POST", body: JSON.stringify(data) }),
  updateProduct: (id: number, data: ProductFormData) => adminFetch(`/products/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteProduct: (id: number) => adminFetch(`/products/${id}`, { method: "DELETE" }),
  getCategories: () => adminFetch("/categories"),
  createCategory: (data: CategoryFormData) => adminFetch("/categories", { method: "POST", body: JSON.stringify(data) }),
  updateCategory: (id: number, data: CategoryFormData) => adminFetch(`/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCategory: (id: number) => adminFetch(`/categories/${id}`, { method: "DELETE" }),
  getOrders: () => adminFetch("/orders"),
  getOrder: (id: number) => adminFetch(`/orders/${id}`),
  updateOrderStatus: (id: number, data: OrderStatusUpdate) => adminFetch(`/orders/${id}/status`, { method: "PUT", body: JSON.stringify(data) }),
  getCustomers: () => adminFetch("/customers"),
  getSettings: () => adminFetch("/settings"),
  updateSettings: (data: Record<string, string>) => adminFetch("/settings", { method: "PUT", body: JSON.stringify(data) }),
  getBanners: () => adminFetch("/banners"),
  createBanner: (data: BannerFormData) => adminFetch("/banners", { method: "POST", body: JSON.stringify(data) }),
  updateBanner: (id: number, data: BannerFormData) => adminFetch(`/banners/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteBanner: (id: number) => adminFetch(`/banners/${id}`, { method: "DELETE" }),
  getCoupons: () => adminFetch("/coupons"),
  createCoupon: (data: CouponFormData) => adminFetch("/coupons", { method: "POST", body: JSON.stringify(data) }),
  updateCoupon: (id: number, data: CouponFormData) => adminFetch(`/coupons/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCoupon: (id: number) => adminFetch(`/coupons/${id}`, { method: "DELETE" }),
  getAnalytics: (days: number = 30) => adminFetch(`/analytics?days=${days}`),
  getLiveVisitors: () => adminFetch("/live-visitors"),
  importCSV: async (file: File) => {
    const token = getToken();
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE}/csv-import`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (!res.ok) throw new Error("CSV import failed");
    return res.json();
  },
  getCSVTemplate: () => `${API_BASE}/csv-template`,
};
