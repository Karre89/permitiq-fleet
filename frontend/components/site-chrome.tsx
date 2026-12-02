import Link from "next/link";
import { Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Shared marketing-site chrome (round four, Operator-grade design system).
 * Used by the homepage, /pricing, /new-authority, and /integrations so all
 * four pages carry the same dark header and footer.
 */

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 bg-night-base/95 backdrop-blur-sm border-b border-night-line">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="p-1.5 bg-brand rounded-md">
              <Truck className="h-4 w-4 text-night-base" />
            </div>
            <span className="text-lg font-bold text-night-ink tracking-tight font-display">
              Permit<span className="text-brand">IQ</span>
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/#features"
              className="text-sm text-night-mute hover:text-night-ink transition-colors"
            >
              Features
            </Link>
            <Link
              href="/#how-it-works"
              className="text-sm text-night-mute hover:text-night-ink transition-colors"
            >
              How It Works
            </Link>
            <Link
              href="/pricing"
              className="text-sm text-night-mute hover:text-night-ink transition-colors"
            >
              Pricing
            </Link>
            <Link
              href="/new-authority"
              className="text-sm text-night-mute hover:text-night-ink transition-colors"
            >
              New Authority
            </Link>
            <Link
              href="/integrations"
              className="text-sm text-night-mute hover:text-night-ink transition-colors"
            >
              Integrations
            </Link>
            <Link
              href="/blog"
              className="text-sm text-night-mute hover:text-night-ink transition-colors"
            >
              Blog
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-night-mute hover:text-night-ink transition-colors hidden sm:block"
            >
              Log in
            </Link>
            <Link href="/register">
              <Button className="bg-brand hover:bg-brand-hover text-night-base text-sm h-9 px-4 font-semibold rounded-md shadow-none">
                Try Free
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-night-base">
      {/* The one hazard-stripe detail in the design system */}
      <div className="h-2 hazard-stripes opacity-70" aria-hidden="true" />
      <div className="border-t border-night-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 bg-brand rounded-md">
                  <Truck className="h-4 w-4 text-night-base" />
                </div>
                <span className="text-base font-bold text-night-ink font-display">
                  Permit<span className="text-brand">IQ</span>
                </span>
              </div>
              <p className="text-xs text-night-mute leading-relaxed">
                Trucking compliance automation for fleets of every size.
              </p>
              <p className="text-xs text-night-mute mt-2">
                Support:{" "}
                <a
                  href="mailto:support@permitiqfleet.com"
                  className="text-brand hover:text-brand-hover"
                >
                  support@permitiqfleet.com
                </a>
              </p>
            </div>

            {/* Product */}
            <div>
              <h4 className="text-xs font-semibold text-night-ink uppercase tracking-wider mb-3">
                Product
              </h4>
              <ul className="space-y-2 text-sm text-night-mute">
                <li>
                  <Link href="/#features" className="hover:text-night-ink transition-colors">
                    IFTA Filing
                  </Link>
                </li>
                <li>
                  <Link href="/#features" className="hover:text-night-ink transition-colors">
                    Permit Tracking
                  </Link>
                </li>
                <li>
                  <Link href="/#features" className="hover:text-night-ink transition-colors">
                    Compliance Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/integrations" className="hover:text-night-ink transition-colors">
                    Integrations
                  </Link>
                </li>
                <li>
                  <Link href="/new-authority" className="hover:text-night-ink transition-colors">
                    New Authority
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-night-ink transition-colors">
                    Pricing
                  </Link>
                </li>
              </ul>
            </div>

            {/* Account */}
            <div>
              <h4 className="text-xs font-semibold text-night-ink uppercase tracking-wider mb-3">
                Account
              </h4>
              <ul className="space-y-2 text-sm text-night-mute">
                <li>
                  <Link href="/login" className="hover:text-night-ink transition-colors">
                    Login
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-night-ink transition-colors">
                    Sign Up
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-xs font-semibold text-night-ink uppercase tracking-wider mb-3">
                Company
              </h4>
              <ul className="space-y-2 text-sm text-night-mute">
                <li>
                  <Link href="/blog" className="hover:text-night-ink transition-colors">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-night-ink transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-xs font-semibold text-night-ink uppercase tracking-wider mb-3">
                Legal
              </h4>
              <ul className="space-y-2 text-sm text-night-mute">
                <li>
                  <Link href="/privacy" className="hover:text-night-ink transition-colors">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-night-ink transition-colors">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-night-line mt-10 pt-6">
            <p className="text-xs text-night-mute text-center">
              &copy; 2026 PermitIQ Fleet. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
