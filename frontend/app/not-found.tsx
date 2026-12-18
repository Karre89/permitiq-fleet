import Link from "next/link";

/**
 * Shown for any unknown URL. Points visitors to the pages that exist
 * instead of leaving them on a bare 404.
 */
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold text-brand-deep uppercase tracking-wider mb-2">Page not found</p>
        <h1 className="text-2xl font-bold text-slate-900 mb-3">We could not find that page.</h1>
        <p className="text-sm text-slate-500 mb-6">
          The link may be old or mistyped. These pages are a good place to start:
        </p>
        <div className="flex flex-wrap justify-center gap-3 text-sm font-medium">
          <Link href="/" className="text-brand-deep hover:underline">Home</Link>
          <Link href="/blog" className="text-brand-deep hover:underline">Blog</Link>
          <Link href="/pricing" className="text-brand-deep hover:underline">Pricing</Link>
          <Link href="/dashboard" className="text-brand-deep hover:underline">Dashboard</Link>
          <Link href="/contact" className="text-brand-deep hover:underline">Contact</Link>
        </div>
      </div>
    </div>
  );
}
