import { Link } from "wouter";
import { MapPin, Phone, Mail, Shield, Truck, RotateCcw, Headphones } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto">
      <div className="bg-gray-100 py-6">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: <Truck className="w-6 h-6 text-[#F7941D]" />, label: "Free Delivery", sub: "On orders above ₹499" },
            { icon: <Shield className="w-6 h-6 text-[#006B3F]" />, label: "COD Available", sub: "Pay on delivery" },
            { icon: <RotateCcw className="w-6 h-6 text-[#F7941D]" />, label: "Easy Returns", sub: "7-day return policy" },
            { icon: <Headphones className="w-6 h-6 text-[#006B3F]" />, label: "24/7 Support", sub: "We're always here" },
          ].map(b => (
            <div key={b.label} className="flex items-center gap-3 p-3 bg-white rounded-lg">
              {b.icon}
              <div>
                <div className="text-sm font-bold text-gray-800">{b.label}</div>
                <div className="text-xs text-gray-500">{b.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#004D2C] text-white py-8">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
          <div>
            <div className="font-bold text-lg mb-3 text-[#F7941D]">DMart Sale</div>
            <p className="text-green-200/70 text-xs leading-relaxed mb-3">India's finest dry fruits, spices & groceries at wholesale prices. Quality assured.</p>
            <div className="flex flex-wrap gap-1">
              {["📱 PhonePe", "🔵 GPay", "💰 COD", "💳 UPI"].map(p => (
                <span key={p} className="text-[10px] bg-green-900/50 px-2 py-0.5 rounded text-green-200/70">{p}</span>
              ))}
            </div>
          </div>
          <div>
            <div className="font-bold mb-3">Shop</div>
            <ul className="space-y-2 text-green-200/70 text-xs">
              <li><Link href="/products" className="hover:text-white">All Products</Link></li>
              <li><Link href="/products?category=1" className="hover:text-white">Dry Fruits Combo</Link></li>
              <li><Link href="/products?category=2" className="hover:text-white">Almonds & Cashews</Link></li>
              <li><Link href="/products?category=3" className="hover:text-white">Nuts & Seeds</Link></li>
              <li><Link href="/products?category=4" className="hover:text-white">Spices</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-bold mb-3">Help</div>
            <ul className="space-y-2 text-green-200/70 text-xs">
              <li><Link href="/order-tracking" className="hover:text-white">Track Order</Link></li>
              <li><Link href="/shipping-policy" className="hover:text-white">Shipping Policy</Link></li>
              <li><Link href="/return-policy" className="hover:text-white">Return & Refund</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms & Conditions</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-bold mb-3">Contact</div>
            <ul className="space-y-2 text-green-200/70 text-xs">
              <li className="flex items-center gap-2"><Phone className="w-3 h-3" /> +91 98765 43210</li>
              <li className="flex items-center gap-2"><Mail className="w-3 h-3" /> support@dmartsale.com</li>
              <li className="flex items-start gap-2"><MapPin className="w-3 h-3 mt-0.5" /> Mumbai, Maharashtra, India</li>
            </ul>
            <Link href="/about" className="inline-block mt-3 text-xs text-[#F7941D] hover:underline">About Us →</Link>
          </div>
        </div>
      </div>
      <div className="bg-[#003D22] text-center py-3 text-[11px] text-green-300/50">
        © 2026 DMart Sale. All Rights Reserved.
      </div>
    </footer>
  );
}
