import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      <Navbar /><CartDrawer />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm p-8 prose prose-sm max-w-none">
          <h1>Shipping Policy</h1>
          <p><strong>Last Updated:</strong> March 2026</p>
          <h2>Delivery Areas</h2>
          <p>We deliver across India to all serviceable pin codes through our trusted courier partners.</p>
          <h2>Shipping Charges</h2>
          <ul>
            <li><strong>Free Delivery:</strong> On all orders above ₹499</li>
            <li><strong>Standard Delivery:</strong> ₹49 for orders below ₹499</li>
          </ul>
          <h2>Delivery Timeframes</h2>
          <ul>
            <li><strong>Metro Cities:</strong> 2-4 business days</li>
            <li><strong>Tier 2 Cities:</strong> 4-6 business days</li>
            <li><strong>Other Areas:</strong> 5-8 business days</li>
          </ul>
          <h2>Order Tracking</h2>
          <p>You can track your order using the Order ID on our Track Order page. You will also receive status updates via the website.</p>
          <h2>Packaging</h2>
          <p>All products are carefully packed in food-grade, tamper-proof packaging to ensure freshness and quality during transit.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
