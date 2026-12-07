import { Metadata } from "next";
import Link from "next/link";
import { Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Terms of Service | PermitIQ Fleet",
  description:
    "Terms of Service for PermitIQ Fleet. Read our terms and conditions for using the compliance management platform.",
};

export default function TermsOfServicePage() {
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
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Terms of Service</h1>
        <p className="text-sm text-slate-400 mb-12">Last updated: December 4, 2026</p>

        <div className="space-y-10">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">1. Service Description</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              PermitIQ Fleet (&quot;the Service&quot;) is a fleet compliance management platform that provides
              tools for tracking permit filings, document management, expiration alerts, and related
              compliance utilities. The Service is designed to assist Motor Carriers in organizing
              and monitoring their compliance obligations.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">2. User Responsibilities</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
              By using the Service, you acknowledge and agree that:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm text-slate-600">
              <li>
                <strong>PermitIQ Fleet is a secondary tracking and management tool.</strong> The Motor
                Carrier retains sole and ultimate responsibility for ensuring compliance with all
                applicable federal, state, and local regulations, including but not limited to FMCSA
                regulations, IFTA, IRP, UCR, and DOT requirements.
              </li>
              <li>
                You are responsible for verifying the accuracy of all data entered into the Service,
                including but not limited to filing dates, expiration dates, vehicle information,
                and driver qualification records.
              </li>
              <li>
                Alerts, reminders, and notifications provided by the Service are offered as a
                convenience and do not replace your obligation to independently track and verify
                compliance deadlines.
              </li>
              <li>
                AI-powered features (including document OCR and date extraction) are automated tools
                that may produce inaccurate results. You must verify all AI-extracted data before
                relying on it for compliance decisions.
              </li>
              <li>
                Weight calculations provided by the Load/Axle Calculator are based on the Federal
                Interstate Bridge Gross Weight Formula. State-specific exemptions, local bridge laws,
                and special permit allowances may apply. You must verify weight compliance with
                current state DOT regulations before loading and operating vehicles.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">3. Disclaimer of Warranties</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND,
              EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF
              MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO NOT
              WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR COMPLETELY SECURE.
              WE DO NOT WARRANT THE ACCURACY, RELIABILITY, OR COMPLETENESS OF ANY INFORMATION
              PROVIDED THROUGH THE SERVICE, INCLUDING BUT NOT LIMITED TO AI-GENERATED DATA
              EXTRACTIONS, COMPLIANCE CALCULATIONS, AND ALERT NOTIFICATIONS.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">4. Limitation of Liability</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
              TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-sm text-slate-600">
              <li>
                IN NO EVENT SHALL PERMITIQ FLEET, ITS OFFICERS, DIRECTORS, EMPLOYEES, OR AGENTS
                BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES,
                INCLUDING BUT NOT LIMITED TO LOSS OF REVENUE, LOSS OF PROFITS, LOSS OF BUSINESS,
                OR LOSS OF DATA ARISING FROM OR RELATED TO YOUR USE OF THE SERVICE.
              </li>
              <li>
                OUR TOTAL AGGREGATE LIABILITY ARISING FROM OR RELATED TO YOUR USE OF THE SERVICE
                SHALL NOT EXCEED THE TOTAL AMOUNT OF SUBSCRIPTION FEES PAID BY YOU IN THE TWELVE
                (12) MONTHS IMMEDIATELY PRECEDING THE EVENT GIVING RISE TO THE CLAIM.
              </li>
              <li>
                WITHOUT LIMITING THE FOREGOING, WE SHALL NOT BE LIABLE FOR ANY DAMAGES ARISING FROM
                MISSED ALERTS, FAILED NOTIFICATIONS, INCORRECT DATA EXTRACTIONS, OR CALCULATION
                ERRORS PROVIDED BY THE SERVICE.
              </li>
              <li>
                NOTWITHSTANDING THE FOREGOING, NOTHING IN THIS SECTION LIMITS OUR OBLIGATIONS
                UNDER THE FILING GUARANTEE IN SECTION 5. IF A FILING WE MANAGE IS LATE OR
                INCORRECT BECAUSE OF OUR ERROR, WE WILL COVER THE RESULTING PENALTIES AND
                INTEREST, CAPPED AT THE AMOUNT PAID FOR THAT FILING, AS PROVIDED IN SECTION 5.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">5. Filing Services</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              PermitIQ offers done-for-you filing services: the filings included in Managed and
              Full Service plans, and optional File-For-Me single filings. These services are
              performed by PermitIQ. When you request a filing, we prepare and submit it on your
              behalf, under your DOT number and your agency accounts, and every submission is
              visible in your dashboard. Government fees and taxes associated with a filing are
              set by the government, pass through at cost with no markup, and are always yours to
              pay. Your filings remain your legal responsibility; what we guarantee is our work.
              If a filing we manage is late or incorrect because of our error, we will cover the
              resulting penalties and interest and correct the filing free of charge. Coverage
              under this guarantee is capped at the amount paid for that filing. You are
              responsible for providing accurate and complete information for your filings and
              for reviewing submissions for errors that do not arise from our preparation.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">6. Data and Privacy</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your data is stored securely using industry-standard encryption and access controls.
              We do not sell your data to third parties. Documents uploaded to the Service are
              stored in encrypted cloud storage and are accessible only to authorized users within
              your organization. AI processing of documents is performed on a per-request basis;
              we do not retain document images after processing is complete. For full details, see
              our <Link href="/privacy" className="text-violet-600 hover:text-violet-700 underline">Privacy Policy</Link>.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">7. Subscription and Payment</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Subscription fees are billed in advance on a monthly or annual basis depending on
              your selected plan. All fees are non-refundable except as required by applicable law.
              We reserve the right to change subscription pricing with 30 days advance notice.
              Free trial periods, if offered, do not require a credit card and do not
              automatically convert to a paid subscription. When a trial ends, you will be
              prompted to enter payment information and choose a plan; no charge will be made
              unless and until you provide a payment method and subscribe.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">8. Termination</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Either party may terminate this agreement at any time. Upon termination, your access
              to the Service will be revoked and your data will be retained for 30 days, after
              which it may be permanently deleted. You may export your data at any time prior to
              termination.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">9. Governing Law</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              These Terms shall be governed by and construed in accordance with the laws of the
              State of Washington, without regard to its conflict of law provisions. Any disputes
              arising from these Terms or the Service shall be resolved through binding arbitration
              in accordance with the rules of the American Arbitration Association.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">10. Changes to Terms</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We reserve the right to modify these Terms at any time. Material changes will be
              communicated via email or through the Service at least 14 days before taking effect.
              Your continued use of the Service after changes take effect constitutes acceptance
              of the updated Terms.
            </p>
          </section>

          <section className="border-t border-slate-200 pt-8">
            <p className="text-sm text-slate-400">
              If you have questions about these Terms, contact us at support@permitiqfleet.com.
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
