import { Link } from '../lib/router';
import { BrandMark } from './BrandMark';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#050810] pb-20 md:pb-0">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Link to="/" className="inline-flex min-h-[44px] items-center">
              <BrandMark compact />
            </Link>
            <p className="max-w-md text-sm text-slate-400">
              AI order confirmation and RTO reduction built for Pakistani cash-on-delivery e-commerce brands.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-sm text-slate-400">
            <Link to="/" className="inline-flex min-h-[44px] items-center hover:text-white transition-colors">
              Home
            </Link>
            <Link to="/demo" className="inline-flex min-h-[44px] items-center hover:text-white transition-colors">
              Live Demo
            </Link>
            <Link to="/track" className="inline-flex min-h-[44px] items-center hover:text-white transition-colors">
              Tracking
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/[0.06] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} COD Shield. All rights reserved.</p>
          <p className="text-amber-300/85">Demo data — stored in your browser (localStorage)</p>
        </div>
      </div>
    </footer>
  );
}
