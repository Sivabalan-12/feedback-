import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Inbox,
  MessageSquareText,
  Search,
  SearchX,
  Star,
  X,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import {
  SelectDropdown,
  type DropdownOption,
} from '@/components/ui/SelectDropdown';
import { Skeleton, TableSkeleton } from '@/components/ui/Skeleton';
import { EmptyState, ErrorState } from '@/components/ui/StateDisplay';
import { StarRatingDisplay } from '@/components/ui/StarRating';
import { TestimonialDetailModal } from '@/features/testimonials/components/TestimonialDetailModal';
import { EditTestimonialModal } from '@/features/testimonials/components/EditTestimonialModal';
import {
  useAdminStats,
  useAdminTestimonialsList,
  useDeleteTestimonial,
  useEditTestimonial,
  useUpdateTestimonialStatus,
} from '@/features/testimonials/hooks/useAdminTestimonials';
import type { AdminSortOrder } from '@/features/testimonials/services/adminTestimonialsService';
import type { AdminTestimonialEditInput } from '@/features/testimonials/schemas/testimonialSchema';
import { useToast } from '@/app/providers/toastContext';
import { formatDate, getErrorMessage } from '@/lib/utils/format';
import type { Testimonial, TestimonialStatus } from '@/types/database';

type PendingConfirmAction =
  | { type: 'approve'; testimonial: Testimonial }
  | { type: 'reject'; testimonial: Testimonial }
  | { type: 'pending'; testimonial: Testimonial }
  | { type: 'delete'; testimonial: Testimonial }
  | null;

const STATUS_OPTIONS: readonly DropdownOption<TestimonialStatus | 'all'>[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const SORT_OPTIONS: readonly DropdownOption<AdminSortOrder>[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
];

export function AdminDashboardPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TestimonialStatus | 'all'>(
    'all',
  );
  const [sortBy, setSortBy] = useState<AdminSortOrder>('newest');
  const [selectedTestimonial, setSelectedTestimonial] =
    useState<Testimonial | null>(null);
  const [editingTestimonial, setEditingTestimonial] =
    useState<Testimonial | null>(null);
  const [confirmAction, setConfirmAction] =
    useState<PendingConfirmAction>(null);

  const { showToast } = useToast();
  const statsQuery = useAdminStats();
  const recentQuery = useAdminTestimonialsList({
    page: 1,
    pageSize: 8,
    status: statusFilter,
    search,
    sortBy,
  });

  const updateStatusMutation = useUpdateTestimonialStatus();
  const editMutation = useEditTestimonial();
  const deleteMutation = useDeleteTestimonial();

  const reviewLink = `${window.location.origin}/review`;

  const handleCopyReviewLink = async () => {
    try {
      await navigator.clipboard.writeText(reviewLink);
      showToast({
        type: 'success',
        title: 'Reusable review link copied',
        description: reviewLink,
      });
    } catch {
      showToast({
        type: 'info',
        title: 'Copy this link for clients',
        description: reviewLink,
      });
    }
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;

    try {
      if (confirmAction.type === 'approve') {
        await updateStatusMutation.mutateAsync({
          id: confirmAction.testimonial.id,
          status: 'approved',
        });
        showToast({
          type: 'success',
          title: 'Testimonial approved',
          description: `${confirmAction.testimonial.client_name}'s review is now live.`,
        });
      } else if (confirmAction.type === 'reject') {
        await updateStatusMutation.mutateAsync({
          id: confirmAction.testimonial.id,
          status: 'rejected',
        });
        showToast({
          type: 'info',
          title: 'Testimonial rejected',
          description: `${confirmAction.testimonial.client_name}'s review remains hidden.`,
        });
      } else if (confirmAction.type === 'pending') {
        await updateStatusMutation.mutateAsync({
          id: confirmAction.testimonial.id,
          status: 'pending',
        });
        showToast({
          type: 'info',
          title: 'Moved to pending',
          description: `${confirmAction.testimonial.client_name}'s review is back in pending review.`,
        });
      } else if (confirmAction.type === 'delete') {
        await deleteMutation.mutateAsync(confirmAction.testimonial.id);
        showToast({
          type: 'success',
          title: 'Testimonial deleted',
        });
      }
      setConfirmAction(null);
      setSelectedTestimonial(null);
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Action failed',
        description: getErrorMessage(error),
      });
    }
  };

  const handleSaveEdit = async (
    id: string,
    values: AdminTestimonialEditInput,
  ) => {
    try {
      const updated = await editMutation.mutateAsync({ id, values });
      setEditingTestimonial(null);
      setSelectedTestimonial(updated);
      showToast({
        type: 'success',
        title: 'Testimonial updated',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Update failed',
        description: getErrorMessage(error),
      });
    }
  };

  const stats = statsQuery.data;
  const recentItems = recentQuery.data?.items ?? [];

  const statCards = [
    {
      label: 'Total Testimonials',
      value: stats?.total_count ?? 0,
      icon: MessageSquareText,
      iconColor: 'text-[#3B82F6]',
    },
    {
      label: 'Pending Review',
      value: stats?.pending_count ?? 0,
      icon: Clock,
      iconColor: 'text-[#F5A623]',
    },
    {
      label: 'Approved',
      value: stats?.approved_count ?? 0,
      icon: CheckCircle2,
      iconColor: 'text-[#16A34A]',
    },
    {
      label: 'Rejected',
      value: stats?.rejected_count ?? 0,
      icon: XCircle,
      iconColor: 'text-[#DC2626]',
    },
    {
      label: 'Average Rating',
      value:
        stats && stats.total_count > 0
          ? `${stats.average_rating.toFixed(1)} / 5`
          : '—',
      icon: Star,
      iconColor: 'text-[#F5A623]',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header & Reusable Link */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#101828]">
            Overview
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Monitor incoming client feedback and manage what appears publicly.
          </p>
        </div>

        <Link to="/admin/testimonials">
          <Button variant="outline">
            Manage All Testimonials
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>

      {/* Reusable Public Link Banner */}
      <Card className="flex flex-col gap-4 border-[#DBEAFE] bg-[#EFF6FF] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#3B82F6]">
            Reusable Client Review Link
          </p>
          <p className="mt-1 truncate font-mono text-sm text-[#111827]">
            {reviewLink}
          </p>
        </div>
        <Button variant="dark" size="sm" onClick={handleCopyReviewLink} className="shrink-0">
          <Copy className="h-4 w-4" aria-hidden="true" />
          Copy Link
        </Button>
      </Card>

      {/* Stats Grid */}
      {statsQuery.isError ? (
        <ErrorState
          compact
          title="Unable to Load Statistics"
          message="We could not retrieve dashboard metrics right now. Please try again."
          onRetry={() => statsQuery.refetch()}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {statCards.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label} className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#667085]">
                    {item.label}
                  </span>
                  <Icon
                    className={`h-4 w-4 ${item.iconColor}`}
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3">
                  {statsQuery.isLoading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <p className="text-2xl font-bold tracking-tight text-[#101828] tabular-nums">
                      {item.value}
                    </p>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Recent Submissions Table */}
      <Card>
        <div className="relative z-20 flex flex-col gap-4 border-b border-[#E5EAF2] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#101828]">
              Recent Submissions
            </h2>
            <p className="text-xs text-[#667085]">
              Filter, inspect, or quickly moderate incoming reviews.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search client or project..."
                aria-label="Search submissions by client or project"
                className="h-9 w-full rounded-xl border border-[#E5E7EB] bg-white pl-9 pr-3 text-sm text-[#101828] placeholder:text-[#667085]/70 transition-colors focus:border-[#1677E8] focus:outline-none sm:w-56"
              />
            </div>

            <SelectDropdown
              size="sm"
              ariaLabel="Filter by status"
              value={statusFilter}
              onChange={(next) => setStatusFilter(next)}
              options={STATUS_OPTIONS}
            />

            <SelectDropdown
              size="sm"
              ariaLabel="Sort submissions"
              value={sortBy}
              onChange={(next) => setSortBy(next)}
              options={SORT_OPTIONS}
            />
          </div>
        </div>

        {recentQuery.isLoading ? (
          <TableSkeleton rows={4} />
        ) : recentQuery.isError ? (
          <div className="p-6">
            <ErrorState
              compact
              title="Unable to Load Submissions"
              message="We could not retrieve recent submissions right now. Please try again."
              onRetry={() => recentQuery.refetch()}
            />
          </div>
        ) : recentItems.length === 0 ? (
          <div className="p-6">
            {search || statusFilter !== 'all' ? (
              <EmptyState
                compact
                icon={<SearchX className="h-5 w-5" />}
                title="No Results Found"
                description="Try changing your search or filters."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearch('');
                      setStatusFilter('all');
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                compact
                icon={<Inbox className="h-5 w-5" />}
                title="No Testimonials Found"
                description="Testimonials will appear here when they are submitted."
              />
            )}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-b-xl">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-medium text-[#667085]">
                <tr>
                  <th className="px-5 py-3">Client</th>
                  <th className="px-5 py-3">Project</th>
                  <th className="px-5 py-3">Rating</th>
                  <th className="px-5 py-3">Submitted</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2]">
                {recentItems.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-[#F5F8FF]/40"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#101828]">
                        {item.client_name}
                      </p>
                      {item.company_name && (
                        <p className="text-xs text-[#667085]">
                          {item.company_name}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-[#101828]">
                      {item.project_name}
                    </td>
                    <td className="px-5 py-3.5">
                      <StarRatingDisplay rating={item.rating} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#667085]">
                      {formatDate(item.submitted_at)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`View details for ${item.client_name}`}
                          onClick={() => setSelectedTestimonial(item)}
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        {item.status !== 'approved' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Approve ${item.client_name}`}
                            className="text-[#16A34A] hover:bg-[#DCFCE7]/60 hover:text-[#15803D]"
                            onClick={() =>
                              setConfirmAction({
                                type: 'approve',
                                testimonial: item,
                              })
                            }
                          >
                            <Check className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        )}
                        {item.status !== 'rejected' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Reject ${item.client_name}`}
                            className="text-[#DC2626] hover:bg-[#FEE2E2]/60 hover:text-[#B91C1C]"
                            onClick={() =>
                              setConfirmAction({
                                type: 'reject',
                                testimonial: item,
                              })
                            }
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <TestimonialDetailModal
        testimonial={selectedTestimonial}
        onClose={() => setSelectedTestimonial(null)}
        onApprove={(t) => setConfirmAction({ type: 'approve', testimonial: t })}
        onReject={(t) => setConfirmAction({ type: 'reject', testimonial: t })}
        onPending={(t) => setConfirmAction({ type: 'pending', testimonial: t })}
        onEdit={(t) => setEditingTestimonial(t)}
        onDelete={(t) => setConfirmAction({ type: 'delete', testimonial: t })}
        isUpdating={
          updateStatusMutation.isPending || deleteMutation.isPending
        }
      />

      <EditTestimonialModal
        testimonial={editingTestimonial}
        onClose={() => setEditingTestimonial(null)}
        onSave={handleSaveEdit}
        isSaving={editMutation.isPending}
      />

      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirm}
        isLoading={
          updateStatusMutation.isPending || deleteMutation.isPending
        }
        variant={
          confirmAction?.type === 'approve'
            ? 'success'
            : confirmAction?.type === 'delete' ||
                confirmAction?.type === 'reject'
              ? 'danger'
              : 'primary'
        }
        title={
          confirmAction?.type === 'approve'
            ? 'Approve Testimonial'
            : confirmAction?.type === 'reject'
              ? 'Reject Testimonial'
              : confirmAction?.type === 'pending'
                ? 'Move Testimonial to Pending'
                : 'Delete Testimonial'
        }
        description={
          confirmAction?.type === 'approve'
            ? `Publish ${confirmAction.testimonial.client_name}'s testimonial on the public website?`
            : confirmAction?.type === 'reject'
              ? `Reject ${confirmAction.testimonial.client_name}'s testimonial? It will remain hidden from the public site.`
              : confirmAction?.type === 'pending'
                ? `Move ${confirmAction.testimonial.client_name}'s testimonial back to pending? It will be unpublished from the public site.`
                : `Permanently delete ${confirmAction?.testimonial.client_name}'s testimonial? This action cannot be undone.`
        }
        confirmLabel={
          confirmAction?.type === 'approve'
            ? 'Approve & Publish'
            : confirmAction?.type === 'reject'
              ? 'Reject'
              : confirmAction?.type === 'pending'
                ? 'Move to Pending'
                : 'Delete Permanently'
        }
      />
    </div>
  );
}
