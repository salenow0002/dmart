import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      <Navbar /><CartDrawer />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm p-8 prose prose-sm max-w-none">
          <h1>Privacy Policy</h1>
          <p><strong>Last Updated:</strong> March 2026</p>
          <p>At DMart Sale, we are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, and share your information.</p>
          <h2>Information We Collect</h2>
          <p>We collect personal information that you voluntarily provide when you make a purchase, register, or contact us, including: name, email, phone number, shipping address, and payment information.</p>
          <h2>How We Use Your Information</h2>
          <ul>
            <li>To process and deliver your orders</li>
            <li>To send order confirmations and updates</li>
            <li>To respond to your inquiries and provide customer support</li>
            <li>To improve our website and shopping experience</li>
            <li>To send promotional communications (with your consent)</li>
          </ul>
          <h2>Information Sharing</h2>
          <p>We do not sell your personal data. We share information only with delivery partners to fulfill your orders and payment processors to handle transactions securely.</p>
          <h2>Data Security</h2>
          <p>We use industry-standard security measures to protect your data. All payment transactions are encrypted and processed through secure gateways.</p>
          <h2>Contact Us</h2>
          <p>If you have questions about this Privacy Policy, please contact us at <strong>support@dmartsale.com</strong> or call <strong>+91 98765 43210</strong>.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
