import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";
import { Phone, Mail, MapPin, Clock } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      <Navbar />
      <CartDrawer />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Contact Us</h1>
            <form className="space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1">Name</label>
                <input className="w-full px-3 py-2 border rounded-lg outline-none" placeholder="Your name" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Email</label>
                <input type="email" className="w-full px-3 py-2 border rounded-lg outline-none" placeholder="your@email.com" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Subject</label>
                <input className="w-full px-3 py-2 border rounded-lg outline-none" placeholder="How can we help?" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Message</label>
                <textarea rows={4} className="w-full px-3 py-2 border rounded-lg outline-none" placeholder="Your message..." />
              </div>
              <button type="button" className="w-full py-3 bg-[#006B3F] text-white font-bold rounded-lg hover:bg-green-800">Send Message</button>
            </form>
          </div>
          <div className="space-y-4">
            {[
              { icon: <Phone className="w-5 h-5 text-[#006B3F]" />, title: "Phone", info: "+91 98765 43210" },
              { icon: <Mail className="w-5 h-5 text-[#006B3F]" />, title: "Email", info: "support@dmartsale.com" },
              { icon: <MapPin className="w-5 h-5 text-[#006B3F]" />, title: "Address", info: "123, MG Road, Mumbai, Maharashtra 400001, India" },
              { icon: <Clock className="w-5 h-5 text-[#006B3F]" />, title: "Working Hours", info: "Mon - Sat: 9:00 AM - 8:00 PM" },
            ].map(item => (
              <div key={item.title} className="bg-white rounded-lg shadow-sm p-6 flex items-start gap-4">
                {item.icon}
                <div>
                  <h3 className="font-bold text-gray-800">{item.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{item.info}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
