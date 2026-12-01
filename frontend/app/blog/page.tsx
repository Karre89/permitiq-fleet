import { Metadata } from "next";
import Link from "next/link";
import { Truck, ArrowRight, Calculator, Shield, FileText, AlertTriangle, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChecklistCaptureBox } from "@/components/lead-capture";

export const metadata: Metadata = {
  title: "DOT Compliance Insights | PermitIQ Fleet Blog",
  description:
    "Expert advice on IFTA filing, DOT compliance, fuel tax credits, and fleet management best practices for owner-operators and fleet managers.",
  openGraph: {
    title: "DOT Compliance Insights | PermitIQ Fleet Blog",
    description:
      "Expert advice on IFTA filing, DOT compliance, fuel tax credits, and fleet management.",
  },
};

const articles = [
  {
    slug: "how-to-file-ifta-2026",
    title: "How to File IFTA in 2026: Complete Step-by-Step Guide",
    description:
      "Everything you need to know about filing your IFTA quarterly fuel tax return in 2026. Deadlines, forms, calculations, and common mistakes to avoid.",
    category: "IFTA Filing",
    readTime: "12 min read",
    date: "March 3, 2026",
    icon: FileText,
  },
  {
    slug: "ifta-tax-credits-you-are-missing",
    title: "IFTA Fuel Tax Credits: Money You're Leaving on the Table",
    description:
      "Most owner-operators overpay on IFTA taxes because they don't track state-by-state mileage properly. Here's how to claim every credit you're owed.",
    category: "Tax Credits",
    readTime: "8 min read",
    date: "March 3, 2026",
    icon: Calculator,
  },
  {
    slug: "dot-audit-survival-guide",
    title: "DOT Audit Survival Guide: What to Expect and How to Prepare",
    description:
      "A DOT audit doesn't have to be a nightmare. This guide covers what auditors look for, how to prepare your records, and the penalties you need to avoid.",
    category: "DOT Compliance",
    readTime: "10 min read",
    date: "March 3, 2026",
    icon: Shield,
  },
  {
    slug: "ifta-late-filing-penalties",
    title: "What Happens If You File IFTA Late? Penalties, Interest & How to Fix It",
    description:
      "Missed your IFTA filing deadline? Here's exactly what happens: penalties, interest charges, license revocation risks, and how to fix it fast.",
    category: "IFTA Filing",
    readTime: "6 min read",
    date: "March 3, 2026",
    icon: AlertTriangle,
  },
  {
    slug: "trucking-permits-licenses-guide",
    title: "Every Permit and License You Need to Start a Trucking Company in 2026",
    description:
      "The complete checklist of every federal and state permit, license, and registration required to legally put a truck on the road.",
    category: "Getting Started",
    readTime: "15 min read",
    date: "March 3, 2026",
    icon: ClipboardList,
  },
  {
    slug: "irp-registration-apportioned-plates",
    title: "IRP Registration: How Apportioned Plates Work for Trucking",
    description:
      "Everything you need to know about IRP registration and apportioned plates. How it works, what it costs, and common mistakes new carriers make.",
    category: "Registration",
    readTime: "10 min read",
    date: "March 3, 2026",
    icon: FileText,
  },
  {
    slug: "new-entrant-safety-audit",
    title: "New Entrant Safety Audit: What Every New Carrier Needs to Know",
    description:
      "Every new motor carrier gets a safety audit within 18 months. Here's what FMCSA inspectors check and how to pass on the first try.",
    category: "DOT Compliance",
    readTime: "9 min read",
    date: "March 3, 2026",
    icon: Shield,
  },
];

const freeTools = [
  {
    title: "IFTA Tax Calculator",
    description: "Calculate quarterly fuel tax by state.",
    href: "/register",
  },
  {
    title: "Compliance Deadline Tracker",
    description: "Never miss an IFTA, IRP, or UCR deadline.",
    href: "/register",
  },
  {
    title: "FMCSA Authority Lookup",
    description: "Look up any carrier by DOT number.",
    href: "/register",
  },
];

export default function BlogIndex() {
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
              <Link href="/#features" className="text-sm text-slate-600 hover:text-slate-900">
                Features
              </Link>
              <Link href="/blog" className="text-sm text-slate-900 font-medium">
                Blog
              </Link>
              <Link href="/pricing" className="text-sm text-slate-600 hover:text-slate-900">
                Pricing
              </Link>
            </nav>
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm text-slate-600 hover:text-slate-900 hidden sm:block">
                Log in
              </Link>
              <Link href="/register">
                <Button className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-9 px-4 font-medium">
                  Try Free
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-12 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
            DOT Compliance Insights
          </h1>
          <p className="text-sm text-slate-500 max-w-lg">
            Expert advice on IFTA filing, DOT regulations, and fleet compliance
            best practices.
          </p>
        </div>
      </section>

      {/* Free Tools */}
      <section className="py-8 bg-slate-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
            Free Tools
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {freeTools.map((tool, idx) => (
              <Link
                key={idx}
                href={tool.href}
                className="bg-white rounded-lg border border-slate-200 p-4 hover:shadow-sm transition-shadow"
              >
                <h3 className="text-sm font-semibold text-slate-900">
                  {tool.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {tool.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Articles */}
      <section className="py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => {
              const Icon = article.icon;
              return (
                <Link
                  key={article.slug}
                  href={`/blog/${article.slug}`}
                  className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="h-40 bg-gradient-to-br from-slate-100 to-slate-50 flex items-center justify-center">
                    <Icon className="w-12 h-12 text-slate-300" />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-medium text-violet-600 uppercase tracking-wider">
                        {article.category}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {article.readTime}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 mb-2 group-hover:text-violet-600 transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      {article.description}
                    </p>
                    <div className="mt-3">
                      <span className="text-sm font-medium text-violet-600 inline-flex items-center gap-1">
                        Read article <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Checklist lead magnet */}
      <section className="py-12 bg-slate-50 border-t border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <ChecklistCaptureBox source="blog-index" />
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 bg-violet-600">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="text-2xl font-bold text-white mb-2">
            Ready to automate your compliance?
          </h2>
          <p className="text-sm text-violet-100 mb-5">
            Start free. No credit card required. See every deadline in one dashboard.
          </p>
          <Link href="/register">
            <Button className="bg-white text-violet-700 hover:bg-violet-50 font-medium text-sm h-10 px-6">
              Start free trial
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-slate-900 rounded-lg">
                <Truck className="h-3 w-3 text-white" />
              </div>
              <span className="text-sm font-bold text-slate-900">
                Permit<span className="text-violet-600">IQ</span>
              </span>
            </div>
            <div className="flex gap-6 text-xs text-slate-400">
              <Link href="/" className="hover:text-slate-900">Home</Link>
              <Link href="/pricing" className="hover:text-slate-900">Pricing</Link>
              <Link href="/integrations" className="hover:text-slate-900">Integrations</Link>
              <Link href="/new-authority" className="hover:text-slate-900">New Authority</Link>
              <Link href="/blog" className="hover:text-slate-900">Blog</Link>
              <Link href="/terms" className="hover:text-slate-900">Terms</Link>
              <Link href="/privacy" className="hover:text-slate-900">Privacy</Link>
            </div>
            <p className="text-xs text-slate-400">
              &copy; 2026 PermitIQ Fleet · Support:{" "}
              <a href="mailto:support@permitiqfleet.com" className="hover:text-slate-900">
                support@permitiqfleet.com
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
