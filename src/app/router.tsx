import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { RouteFallback } from '@/components/shared/RouteFallback';
import { ProtectedAdminRoute } from '@/features/auth/components/ProtectedAdminRoute';

const HomePage = lazy(() =>
  import('@/pages/public/HomePage').then((m) => ({ default: m.HomePage })),
);
const ReviewPage = lazy(() =>
  import('@/pages/public/ReviewPage').then((m) => ({ default: m.ReviewPage })),
);
const ReviewSuccessPage = lazy(() =>
  import('@/pages/public/ReviewSuccessPage').then((m) => ({
    default: m.ReviewSuccessPage,
  })),
);
const TestimonialsPage = lazy(() =>
  import('@/pages/public/TestimonialsPage').then((m) => ({
    default: m.TestimonialsPage,
  })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/public/NotFoundPage').then((m) => ({
    default: m.NotFoundPage,
  })),
);

const AdminLoginPage = lazy(() =>
  import('@/pages/admin/AdminLoginPage').then((m) => ({
    default: m.AdminLoginPage,
  })),
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  })),
);
const AdminTestimonialsPage = lazy(() =>
  import('@/pages/admin/AdminTestimonialsPage').then((m) => ({
    default: m.AdminTestimonialsPage,
  })),
);
const AdminSettingsPage = lazy(() =>
  import('@/pages/admin/AdminSettingsPage').then((m) => ({
    default: m.AdminSettingsPage,
  })),
);

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{node}</Suspense>;
}

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: withSuspense(<HomePage />) },
      { path: '/review', element: withSuspense(<ReviewPage />) },
      { path: '/review/success', element: withSuspense(<ReviewSuccessPage />) },
      { path: '/testimonials', element: withSuspense(<TestimonialsPage />) },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
  {
    path: '/admin/login',
    element: withSuspense(<AdminLoginPage />),
  },
  {
    path: '/admin',
    element: <ProtectedAdminRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: withSuspense(<AdminDashboardPage />) },
          {
            path: 'testimonials',
            element: withSuspense(<AdminTestimonialsPage />),
          },
          {
            path: 'testimonials/pending',
            element: withSuspense(
              <AdminTestimonialsPage lockedStatus="pending" />,
            ),
          },
          {
            path: 'testimonials/approved',
            element: withSuspense(
              <AdminTestimonialsPage lockedStatus="approved" />,
            ),
          },
          {
            path: 'testimonials/rejected',
            element: withSuspense(
              <AdminTestimonialsPage lockedStatus="rejected" />,
            ),
          },
          {
            path: 'settings',
            element: withSuspense(<AdminSettingsPage />),
          },
        ],
      },
    ],
  },
]);
