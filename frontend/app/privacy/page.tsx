import { Metadata } from "next";
import Link from "next/link";
import { Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Privacy Policy | PermitIQ Fleet",
  description:
    "How PermitIQ Fleet collects, uses, and protects your data. Our commitment to your privacy and data security.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="p-1.5 bg-slate-900 rounded-lg">
                <Truck className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-900 tracking-tight">
                Permit<span className="text-violet-600">IQ</span>
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/#features" className="text-sm text-slate-600 hover:text-slate-900">Features</Link>
              <Link href="/blog" className="text-sm text-slate-600 hover:text-slate-900">Blog</Link>
              <Link href="/pricing" className="text-sm text-slate-600 hover:text-slate-900">Pricing</Link>
            </nav>
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm text-slate-600 hover:text-slate-900 hidden sm:block">Log in</Link>
              <Link href="/register">
                <Button className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-9 px-4 font-medium">Try Free</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Privacy Policy</h1>
        <p className="text-sm text-slate-400 mb-12">Last updated: March 3, 2026</p>

        <div className="space-y-10">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">1. Information We Collect</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
              When you create an account or use PermitIQ Fleet, we collect:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm text-slate-600">
              <li><strong>Account information:</strong> Name, email address, company name, and phone number provided during registration.</li>
              <li><strong>Fleet data:</strong> Vehicle information, driver details, permit records, filing dates, and compliance documents you enter or upload to the Service.</li>
              <li><strong>Payment information:</strong> Billing address and payment method details, processed securely through Stripe. We do not store your full credit card number on our servers.</li>
              <li><strong>Usage data:</strong> Pages visited, features used, and general interaction patterns to improve the Service.</li>
              <li><strong>Device information:</strong> Browser type, operating system, and IP address for security and troubleshooting purposes.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">2. How We Use Your Information</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
              We use your information to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm text-slate-600">
              <li>Provide, maintain, and improve the Service</li>
              <li>Send compliance deadline reminders and filing alerts</li>
              <li>Process payments and manage your subscription</li>
              <li>Respond to your support requests and inquiries</li>
              <li>Detect and prevent fraud, abuse, and security incidents</li>
              <li>Comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">3. Document Processing</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              When you upload documents for AI-powered data extraction (such as permit PDFs for date extraction), the document is processed in real-time and the extracted data is returned to you. We do not retain copies of uploaded document images after processing is complete. Extracted text data (such as dates and permit numbers) is stored in your account for compliance tracking purposes.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">4. Data Sharing</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
              We do not sell your personal information or fleet data to third parties. We may share your information only in the following circumstances:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm text-slate-600">
              <li><strong>Service providers:</strong> We use third-party services for payment processing (Stripe), hosting (Vercel, Supabase), and AI document processing. These providers access your data only as needed to perform their services and are bound by their own privacy policies.</li>
              <li><strong>Filing services:</strong> If you use our &quot;File For Me&quot; service, we share the relevant filing information with the designated compliance agency to complete the filing on your behalf.</li>
              <li><strong>Legal requirements:</strong> We may disclose information if required by law, subpoena, court order, or government regulation.</li>
              <li><strong>Business transfers:</strong> In the event of a merger, acquisition, or sale of assets, your data may be transferred to the successor entity.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">5. Data Security</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We implement industry-standard security measures to protect your data, including encryption in transit (TLS/SSL) and at rest, access controls, and regular security assessments. However, no method of electronic transmission or storage is 100% secure. While we strive to protect your information, we cannot guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">6. Data Retention</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We retain your account data and fleet records for as long as your account is active. If you cancel your account, we retain your data for 30 days to allow for reactivation, after which it is permanently deleted. You may request deletion of your account and data at any time by contacting support@permitiqfleet.com.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">7. Cookies</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We use essential cookies to maintain your login session and remember your preferences. We do not use third-party advertising cookies or sell cookie data. You can disable cookies in your browser settings, but this may affect the functionality of the Service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">8. Your Rights</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
              Depending on your jurisdiction, you may have the right to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm text-slate-600">
              <li>Access and receive a copy of the personal data we hold about you</li>
              <li>Correct inaccurate personal data</li>
              <li>Request deletion of your personal data</li>
              <li>Object to or restrict certain processing of your data</li>
              <li>Data portability — receive your data in a structured, machine-readable format</li>
            </ul>
            <p className="text-sm text-slate-600 leading-relaxed mt-3">
              To exercise any of these rights, contact us at support@permitiqfleet.com.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">9. Children&apos;s Privacy</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              The Service is not directed to individuals under the age of 18. We do not knowingly collect personal information from children. If we become aware that we have collected data from a child, we will delete it promptly.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">10. Changes to This Policy</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We may update this Privacy Policy from time to time. Material changes will be communicated via email or through the Service at least 14 days before taking effect. Your continued use of the Service after changes take effect constitutes acceptance of the updated policy.
            </p>
          </section>

          <section className="border-t border-slate-200 pt-8">
            <p className="text-sm text-slate-400">
              If you have questions about this Privacy Policy, contact us at support@permitiqfleet.com.
            </p>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-slate-900 rounded-lg"><Truck className="h-3 w-3 text-white" /></div>
              <span className="text-sm font-bold text-slate-900">Permit<span className="text-violet-600">IQ</span></span>
            </div>
            <div className="flex gap-6 text-xs text-slate-400">
              <Link href="/" className="hover:text-slate-900">Home</Link>
              <Link href="/pricing" className="hover:text-slate-900">Pricing</Link>
              <Link href="/blog" className="hover:text-slate-900">Blog</Link>
              <Link href="/terms" className="hover:text-slate-900">Terms</Link>
              <Link href="/privacy" className="hover:text-slate-900">Privacy</Link>
            </div>
            <p className="text-xs text-slate-400">&copy; 2026 PermitIQ Fleet</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
