import { Metadata } from "next";
import Link from "next/link";
import { Truck, Mail, Clock, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";

export const metadata: Metadata = {
  title: "Contact Us | PermitIQ Fleet",
  description:
    "Get in touch with the PermitIQ Fleet team. Support, questions, and partnership inquiries.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <SiteHeader />

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Contact Us</h1>
        <p className="text-sm text-slate-500 mb-12">
          Have a question, need help, or want to partner with us? We&apos;d love to hear from you.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <Mail className="w-5 h-5 text-brand-deep" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900 mb-1">Email</h3>
            <p className="text-xs text-slate-500 mb-3">For general questions and support</p>
            <a href="mailto:support@permitiqfleet.com" className="text-sm font-medium text-brand-deep hover:text-orange-800 break-all">
              support@permitiqfleet.com
            </a>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <Clock className="w-5 h-5 text-brand-deep" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900 mb-1">Response Time</h3>
            <p className="text-xs text-slate-500 mb-3">We typically respond within</p>
            <p className="text-sm font-medium text-slate-900">24 hours on business days</p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <MessageSquare className="w-5 h-5 text-brand-deep" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900 mb-1">Partnerships</h3>
            <p className="text-xs text-slate-500 mb-3">For business and integration inquiries</p>
            <a href="mailto:partnerships@permitiqfleet.com" className="text-sm font-medium text-brand-deep hover:text-orange-800 break-all">
              partnerships@permitiqfleet.com
            </a>
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {[
                {
                  q: "How do I reset my password?",
                  a: "Click \"Log in\" and then \"Forgot password\" on the login page. You'll receive a password reset link via email.",
                },
                {
                  q: "Can I cancel my subscription at any time?",
                  a: "Yes. You can cancel from your account settings at any time. Your access continues until the end of your current billing period.",
                },
                {
                  q: "Do you offer a free trial?",
                  a: "Yes. All new accounts start with a free plan that includes basic compliance tracking and deadline alerts. No credit card required.",
                },
                {
                  q: "How do I upgrade my plan?",
                  a: "Go to Settings in your dashboard and select the plan you want. Upgrades take effect immediately and are prorated for the current billing period.",
                },
                {
                  q: "Is my data secure?",
                  a: "Yes. We use industry-standard encryption (TLS/SSL) for data in transit and at rest. Payment processing is handled by Stripe. We never store your full credit card number.",
                },
              ].map((faq, i) => (
                <div key={i} className="border border-slate-200 rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-slate-900 mb-1">{faq.q}</h3>
                  <p className="text-sm text-slate-500">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <SiteFooter />
    </div>
  );
}
