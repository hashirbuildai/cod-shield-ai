import { ArrowRight } from 'lucide-react';
import { Link, useRouter } from '../lib/router';

export function MobileStickyBar() {
  const { pathname } = useRouter();

  // Only display on marketing and tracking views so it never overlaps Live Demo inputs or Admin tables.
  if (pathname !== '/' && pathname !== '/track') return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#060A13]/92 px-4 py-2 backdrop-blur-xl md:hidden">
      <div className="mx-auto flex max-w-md items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-white">Test risk scoring live</p>
          <p className="truncate text-[11px] text-slate-400">No signup · instant score</p>
        </div>
        <Link
          to="/demo"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-emerald-500 px-4 text-sm font-semibold text-[#04130D] transition-colors hover:bg-emerald-400 whitespace-nowrap"
        >
          Try Live Demo
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
