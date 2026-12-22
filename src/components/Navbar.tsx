import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { BrandMark } from './BrandMark';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Live Demo', to: '/demo' },
  { label: 'Tracking', to: '/track' },
] as const;

export function Navbar() {
  const { pathname } = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#060A13]/88 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6">
        {/* Zone 1: Single brand wordmark */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="inline-flex min-h-[44px] items-center rounded-md whitespace-nowrap shrink-0"
          aria-label="COD Shield home"
        >
          <BrandMark />
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative inline-flex min-h-[44px] items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-2.5 h-[2px] rounded-full bg-emerald-400" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="hidden items-center shrink-0 md:flex">
          <Link
            to="/demo"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-500 px-4 text-sm font-semibold text-[#04130D] transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0"
          >
            Try Live Demo
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition-colors hover:bg-white/5 md:hidden"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-white/[0.08] bg-[#080E1B] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium transition-colors ${
                    active
                      ? 'bg-emerald-500/12 text-emerald-300'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              to="/demo"
              onClick={() => setMenuOpen(false)}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-500 px-4 text-base font-semibold text-[#04130D] transition-colors hover:bg-emerald-400"
            >
              Try Live Demo
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
