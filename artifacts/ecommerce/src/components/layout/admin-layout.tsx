import { Link, useLocation } from "wouter";
import { LayoutDashboard, Package, ShoppingCart, Users, Settings, LogOut, Image, Upload, BarChart3, Tag, Menu, X, Ticket, Radio } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAdminStore } from "@/store/use-admin-store";
import { clearAdminToken } from "@/lib/admin-api";
import { useState, useEffect } from "react";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { token, logout } = useAdminStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!token && !localStorage.getItem("admin_token")) {
      setLocation("/admin/login");
    }
  }, [token, setLocation]);

  const handleLogout = () => {
    clearAdminToken();
    logout();
    setLocation("/admin/login");
  };

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/categories", label: "Categories", icon: Tag },
    { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
    { href: "/admin/customers", label: "Customers", icon: Users },
    { href: "/admin/banners", label: "Banners", icon: Image },
    { href: "/admin/coupons", label: "Coupons", icon: Ticket },
    { href: "/admin/live-view", label: "Live View", icon: Radio },
    { href: "/admin/csv-import", label: "CSV Import", icon: Upload },
    { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ];

  const currentPage = links.find(l => location === l.href || (l.href !== "/admin" && location.startsWith(l.href)))?.label || "Admin";

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className={cn(
        "w-64 bg-white border-r border-gray-200 fixed h-full flex flex-col z-30 transition-transform duration-200",
        sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="h-16 flex items-center px-5 border-b border-gray-100">
          <Link href="/" className="flex items-center gap-2">
            <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-8 h-8"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
            <div>
              <span className="font-bold text-[#E31E24] text-lg">DMart Sale</span>
              <span className="block text-[10px] text-gray-400 -mt-1">Admin Panel</span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {links.map((link) => {
            const isActive = location === link.href || (link.href !== "/admin" && location.startsWith(link.href));
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href} onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  isActive ? "bg-[#E31E24]/10 text-[#E31E24]" : "text-gray-600 hover:bg-gray-100 hover:text-gray-800"
                )}>
                <Icon className={cn("w-4.5 h-4.5", isActive ? "text-[#E31E24]" : "text-gray-400")} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-gray-100">
          <Link href="/" className="flex items-center gap-3 px-3 py-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg text-sm font-medium"
            onClick={() => setSidebarOpen(false)}>
            <Package className="w-4 h-4" /> View Store
          </Link>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <main className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 sticky top-0 z-10">
          <button className="md:hidden mr-4 p-1" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <h1 className="text-lg font-bold text-gray-800">{currentPage}</h1>
        </header>
        <div className="p-6 flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}
