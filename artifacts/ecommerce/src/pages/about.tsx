import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";
import { Shield, Award, Users, Heart } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      <Navbar />
      <CartDrawer />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">About DMart Sale</h1>
          <p className="text-gray-600 leading-relaxed mb-6">
            Welcome to DMart Sale — India's trusted online store for premium dry fruits, nuts, spices, and groceries at wholesale prices.
            We believe in providing the finest quality products directly from farms and trusted suppliers to your doorstep.
          </p>
          <p className="text-gray-600 leading-relaxed mb-8">
            Founded with a mission to make premium quality food products accessible and affordable, we source our products from the best
            growers in India and around the world. From California almonds to Kashmir saffron, every product is carefully selected and
            quality-checked before it reaches you.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Shield className="w-8 h-8 text-[#006B3F]" />, title: "Quality Assured", desc: "FSSAI certified, 100% natural products" },
              { icon: <Award className="w-8 h-8 text-[#F7941D]" />, title: "Best Prices", desc: "Wholesale rates for retail customers" },
              { icon: <Users className="w-8 h-8 text-[#006B3F]" />, title: "10K+ Customers", desc: "Trusted by families across India" },
              { icon: <Heart className="w-8 h-8 text-purple-600" />, title: "Made with Love", desc: "Passionate about food quality" },
            ].map(item => (
              <div key={item.title} className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-center mb-3">{item.icon}</div>
                <h3 className="font-bold text-gray-800 mb-1">{item.title}</h3>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
