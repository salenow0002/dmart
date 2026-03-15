import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      <Navbar /><CartDrawer />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm p-8 prose prose-sm max-w-none">
          <h1>Terms & Conditions</h1>
          <p><strong>Last Updated:</strong> March 2026</p>
          <p>Welcome to DMart Sale. By using our website and services, you agree to these terms and conditions.</p>
          <h2>1. Products & Pricing</h2>
          <p>All prices are listed in Indian Rupees (₹) and include applicable taxes. Prices are subject to change without notice. We reserve the right to correct pricing errors.</p>
          <h2>2. Orders</h2>
          <p>By placing an order, you confirm that the information provided is accurate. We reserve the right to cancel orders due to stock unavailability or pricing errors.</p>
          <h2>3. Payment</h2>
          <p>We accept UPI (PhonePe, GPay, Paytm), Credit/Debit Cards, and Cash on Delivery (COD). All online payments are processed securely.</p>
          <h2>4. Delivery</h2>
          <p>We aim to deliver within 3-7 business days. Delivery times may vary based on location and availability. Free delivery is available on orders above ₹499.</p>
          <h2>5. Limitation of Liability</h2>
          <p>DMart Sale is not liable for any indirect, incidental, or consequential damages arising from the use of our services or products.</p>
          <h2>6. Changes to Terms</h2>
          <p>We may update these terms from time to time. Continued use of our services constitutes acceptance of the updated terms.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
