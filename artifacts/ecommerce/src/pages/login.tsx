import { useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";
import { Link, useLocation } from "wouter";
import { User, Lock, Eye, EyeOff, Phone } from "lucide-react";

export default function LoginPage() {
  const [location] = useLocation();
  const [isRegister, setIsRegister] = useState(location === "/register");
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      <Navbar />
      <CartDrawer />

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-4xl bg-white rounded-lg shadow-sm overflow-hidden flex flex-col md:flex-row">
          <div className="md:w-2/5 bg-[#006B3F] p-8 flex flex-col justify-center text-white">
            <h2 className="text-2xl font-bold mb-4">{isRegister ? "Looks like you're new!" : "Welcome Back!"}</h2>
            <p className="text-red-100 text-sm leading-relaxed">
              {isRegister
                ? "Sign up with your details to get started with your shopping journey."
                : "Sign in to access your orders, wishlist, and exclusive deals."}
            </p>
            <img src="https://images.unsplash.com/photo-1625937286074-9ca519d5d9df?w=400&q=80" alt=""
              className="mt-6 rounded-lg opacity-30 w-48 mx-auto" />
          </div>

          <div className="flex-1 p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {isRegister && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                      placeholder="Enter your full name" required
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:border-[#006B3F] outline-none text-sm" />
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                    placeholder="Enter mobile number" required
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:border-[#006B3F] outline-none text-sm" />
                </div>
              </div>

              {isRegister && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Email (optional)</label>
                  <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="Enter email address"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:border-[#006B3F] outline-none text-sm" />
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type={showPassword ? "text" : "password"} value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    placeholder="Enter password" required
                    className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:border-[#006B3F] outline-none text-sm" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="text-xs text-gray-500 leading-relaxed">
                By continuing, you agree to our{" "}
                <Link href="/terms" className="text-[#006B3F] hover:underline">Terms of Use</Link> and{" "}
                <Link href="/privacy-policy" className="text-[#006B3F] hover:underline">Privacy Policy</Link>.
              </div>

              <button type="submit"
                className="w-full py-3 bg-[#006B3F] hover:bg-green-800 text-white font-bold rounded-lg transition-colors">
                {isRegister ? "Create Account" : "Sign In"}
              </button>

              <div className="relative text-center">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t" /></div>
                <span className="relative bg-white px-3 text-xs text-gray-400">OR</span>
              </div>

              <button type="button"
                className="w-full py-3 border border-[#006B3F] text-[#006B3F] hover:bg-green-50 font-bold rounded-lg transition-colors"
                onClick={() => setIsRegister(!isRegister)}>
                {isRegister ? "Existing User? Sign In" : "New User? Create Account"}
              </button>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
