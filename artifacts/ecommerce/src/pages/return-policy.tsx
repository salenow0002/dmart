import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";

export default function ReturnPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      <Navbar /><CartDrawer />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm p-8 prose prose-sm max-w-none">
          <h1>Return & Refund Policy</h1>
          <p><strong>Last Updated:</strong> March 2026</p>
          <h2>Return Window</h2>
          <p>We offer a <strong>7-day return policy</strong> from the date of delivery. Products must be unused and in original packaging.</p>
          <h2>Eligible for Return</h2>
          <ul>
            <li>Damaged or defective products</li>
            <li>Wrong product delivered</li>
            <li>Product quality issues (stale, contaminated)</li>
            <li>Missing items from order</li>
          </ul>
          <h2>How to Return</h2>
          <ol>
            <li>Contact our support team at support@dmartsale.com or +91 98765 43210</li>
            <li>Provide your Order ID and photos of the issue</li>
            <li>Our team will review and approve the return within 24 hours</li>
            <li>A pickup will be arranged or you can ship it back to us</li>
          </ol>
          <h2>Refund Process</h2>
          <ul>
            <li><strong>UPI/Card Payments:</strong> Refund to original payment method within 5-7 business days</li>
            <li><strong>COD Orders:</strong> Refund via UPI transfer within 5-7 business days</li>
          </ul>
          <h2>Non-Returnable Items</h2>
          <p>Products that have been opened, used, or tampered with are not eligible for return unless they have quality issues.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
