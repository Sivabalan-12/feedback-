import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, Pencil, X } from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { SetupNotice } from '@/components/shared/SetupNotice';
import { Button } from '@/components/ui/Button';
import { APP_CONFIG } from '@/lib/constants/config';

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-white font-semibold' : 'text-[#A1A1AA] hover:text-white'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-[#000000] text-white">
      <SetupNotice />
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#000000]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="rounded-lg focus-visible:outline-offset-4">
            <BrandLogo />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
            <NavLink to="/testimonials" className={navLinkClass}>
              Testimonials
            </NavLink>
            <Link to="/review">
              <Button size="sm" className="px-4">
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Share a Review
              </Button>
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="rounded-lg p-2 text-[#A1A1AA] hover:bg-white/10 hover:text-white md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#000000] px-4 py-4 md:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
              <NavLink
                to="/"
                end
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </NavLink>
              <NavLink
                to="/testimonials"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                Testimonials
              </NavLink>
              <Link
                to="/review"
                onClick={() => setMobileMenuOpen(false)}
                className="pt-1"
              >
                <Button className="w-full">
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  Share a Review
                </Button>
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1 bg-[#000000]">
        <Outlet />
      </main>

      <footer className="border-t border-white/10 bg-[#000000]">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 text-sm text-[#A1A1AA] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <BrandLogo size="sm" />
            <span className="text-xs text-[#A1A1AA]">
              © {new Date().getFullYear()} {APP_CONFIG.brandName}. Verified client feedback.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <Link to="/testimonials" className="hover:text-white">
              Testimonials
            </Link>
            <Link to="/review" className="hover:text-white">
              Share a Review
            </Link>
            <Link to="/admin/login" className="hover:text-white">
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
