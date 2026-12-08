import Link from "next/link";
import { Truck } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Shared frame for the sign-in, sign-up and password pages, in the
 * round-four design system (night palette, single safety-orange accent)
 * so leaving the marketing site for /login does not change the look.
 */

export const authInputClass =
  "h-11 bg-night-base border-night-line text-night-ink placeholder:text-night-mute/60 focus-visible:ring-brand focus-visible:ring-offset-0";
export const authLabelClass = "text-night-ink";
export const authPrimaryButtonClass =
  "w-full h-11 bg-brand hover:bg-brand-hover text-night-base font-semibold shadow-none";
export const authLinkClass = "font-semibold text-brand hover:text-brand-hover";
export const authErrorClass = "text-sm text-red-400 flex items-center gap-1.5";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  wide = false,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="min-h-screen bg-night-base text-night-ink flex flex-col">
      <header className="border-b border-night-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="p-1.5 bg-brand rounded-md">
              <Truck className="h-4 w-4 text-night-base" />
            </div>
            <span className="text-lg font-bold tracking-tight font-display">
              Permit<span className="text-brand">IQ</span>
            </span>
          </Link>
          <Link href="/" className="text-sm text-night-mute hover:text-night-ink transition-colors">
            Back to site
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className={cn("w-full", wide ? "max-w-lg" : "max-w-md")}>
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-bold tracking-tight font-display">{title}</h1>
            {subtitle && <p className="mt-2 text-night-mute">{subtitle}</p>}
          </div>
          <div className="bg-night-panel border border-night-line rounded-md p-6 sm:p-8">
            {children}
          </div>
          {footer && <div className="mt-6 text-center text-sm text-night-mute">{footer}</div>}
        </div>
      </main>

      <div className="h-2 hazard-stripes opacity-70" aria-hidden="true" />
    </div>
  );
}
