import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Settings,
  X,
  XCircle,
} from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { SetupNotice } from '@/components/shared/SetupNotice';
import { useAuth } from '@/features/auth/context/authContextStore';
import { useAdminStats } from '@/features/testimonials/hooks/useAdminTestimonials';
import { useToast } from '@/app/providers/toastContext';

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { profile, user, signOut } = useAuth();
  const { data: stats } = useAdminStats();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const reviewLink = `${window.location.origin}/review`;

  const handleCopyReviewLink = async () => {
    try {
      await navigator.clipboard.writeText(reviewLink);
      showToast({
        type: 'success',
        title: 'Review link copied',
        description: reviewLink,
      });
    } catch {
      showToast({
        type: 'error',
        title: 'Could not copy link',
        description: `Copy manually: ${reviewLink}`,
      });
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    {
      to: '/admin/testimonials',
      label: 'All Testimonials',
      icon: MessageSquareText,
      end: true,
    },
    {
      to: '/admin/testimonials/pending',
      label: 'Pending',
      icon: Clock,
      badge: stats?.pending_count ?? 0,
      end: true,
    },
    {
      to: '/admin/testimonials/approved',
      label: 'Approved',
      icon: CheckCircle2,
      end: true,
    },
    {
      to: '/admin/testimonials/rejected',
      label: 'Rejected',
      icon: XCircle,
      end: true,
    },
    { to: '/admin/settings', label: 'Settings', icon: Settings, end: true },
  ];

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Admin navigation" className="flex-1 space-y-1 px-3 py-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/10 text-white'
                  : 'text-[#A1A1AA] hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <span className="flex items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item.label}
            </span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#B45309] tabular-nums">
                {item.badge}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#101828]">
      <SetupNotice />
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#000000] text-white lg:flex">
          <div className="flex h-16 items-center border-b border-white/10 px-5">
            <Link to="/admin">
              <BrandLogo size="sm" />
            </Link>
          </div>

          {renderNavLinks()}

          <div className="border-t border-white/10 p-4 space-y-3">
            <div className="px-1">
              <p className="truncate text-sm font-medium text-white">
                {profile?.full_name ?? 'Administrator'}
              </p>
              <p className="truncate text-xs text-[#A1A1AA]">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#A1A1AA] transition-colors hover:bg-white/5 hover:text-[#F87171] cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Logout
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/60"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-white/10 bg-[#000000] text-white shadow-xl">
              <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
                <BrandLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close sidebar"
                  className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              {renderNavLinks(() => setSidebarOpen(false))}
              <div className="border-t border-white/10 p-4 space-y-3">
                <div className="px-1">
                  <p className="truncate text-sm font-medium text-white">
                    {profile?.full_name ?? 'Administrator'}
                  </p>
                  <p className="truncate text-xs text-[#A1A1AA]">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#A1A1AA] hover:bg-white/5 hover:text-[#F87171] cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5E7EB] bg-white px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-lg p-2 text-[#667085] hover:bg-[#F5F8FF] hover:text-[#101828] lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <span className="text-sm font-semibold text-[#101828]">
                Admin Dashboard
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyReviewLink}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1.5 text-xs font-medium text-[#3B82F6] transition-colors hover:bg-[#DBEAFE]/60 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Review Link
              </button>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#667085] transition-colors hover:bg-[#F8FAFC] hover:text-[#101828]"
              >
                Public Site
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
