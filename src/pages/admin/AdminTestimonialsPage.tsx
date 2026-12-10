import { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Skeleton } from '@/components/ui/Skeleton';
import { StarRatingDisplay } from '@/components/ui/StarRating';
import { TestimonialDetailModal } from '@/features/testimonials/components/TestimonialDetailModal';
import { EditTestimonialModal } from '@/features/testimonials/components/EditTestimonialModal';
import {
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

interface AdminTestimonialsPageProps {
  lockedStatus?: TestimonialStatus;
}

type ConfirmAction =
  | { type: 'approve'; testimonial: Testimonial }
  | { type: 'reject'; testimonial: Testimonial }
  | { type: 'pending'; testimonial: Testimonial }
  | { type: 'delete'; testimonial: Testimonial }
  | null;

const PAGE_TITLES: Record<TestimonialStatus | 'all', string> = {
  all: 'All Testimonials',
  pending: 'Pending Testimonials',
  approved: 'Approved Testimonials',
  rejected: 'Rejected Testimonials',
};

export function AdminTestimonialsPage({
  lockedStatus,
}: AdminTestimonialsPageProps) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TestimonialStatus | 'all'>(
    lockedStatus ?? 'all',
  );
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<AdminSortOrder>('newest');

  const [selectedTestimonial, setSelectedTestimonial] =
    useState<Testimonial | null>(null);
  const [editingTestimonial, setEditingTestimonial] =
    useState<Testimonial | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);

  useEffect(() => {
    setStatusFilter(lockedStatus ?? 'all');
    setPage(1);
  }, [lockedStatus]);

  const { showToast } = useToast();
  const effectiveStatus = lockedStatus ?? statusFilter;

  const listQuery = useAdminTestimonialsList({
    page,
    status: effectiveStatus,
    rating: ratingFilter,
    search,
    sortBy,
  });

  const updateStatusMutation = useUpdateTestimonialStatus();
  const editMutation = useEditTestimonial();
  const deleteMutation = useDeleteTestimonial();

  const items = listQuery.data?.items ?? [];
  const totalPages = listQuery.data?.totalPages ?? 1;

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
          description: `${confirmAction.testimonial.client_name}'s review is now published.`,
        });
      } else if (confirmAction.type === 'reject') {
        await updateStatusMutation.mutateAsync({
          id: confirmAction.testimonial.id,
          status: 'rejected',
        });
        showToast({
          type: 'info',
          title: 'Testimonial rejected',
          description: `${confirmAction.testimonial.client_name}'s review is hidden from public pages.`,
        });
      } else if (confirmAction.type === 'pending') {
        await updateStatusMutation.mutateAsync({
          id: confirmAction.testimonial.id,
          status: 'pending',
        });
        showToast({
          type: 'info',
          title: 'Moved to pending',
          description: `${confirmAction.testimonial.client_name}'s review is back in pending review and hidden publicly.`,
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
        title: 'Testimonial saved',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Failed to save changes',
        description: getErrorMessage(error),
      });
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#101828]">
          {PAGE_TITLES[effectiveStatus]}
        </h1>
        <p className="mt-1 text-sm text-[#667085]">
          Review, edit, approve, reject, or delete client testimonials.
        </p>
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by client, company, or project..."
              aria-label="Search testimonials"
              className="h-10 w-full rounded-lg border border-[#E5EAF2] bg-white pl-9 pr-3 text-sm text-[#101828] placeholder:text-[#667085]/70"
            />
          </div>

          {!lockedStatus && (
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as TestimonialStatus | 'all');
                setPage(1);
              }}
              className="h-10 rounded-lg border border-[#E5EAF2] bg-white px-3 text-sm text-[#101828]"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          )}

          <select
            aria-label="Filter by rating"
            value={ratingFilter === null ? 'all' : String(ratingFilter)}
            onChange={(e) => {
              setRatingFilter(
                e.target.value === 'all' ? null : Number(e.target.value),
              );
              setPage(1);
            }}
            className="h-10 rounded-lg border border-[#E5EAF2] bg-white px-3 text-sm text-[#101828]"
          >
            <option value="all">All ratings</option>
            <option value="5">5 stars</option>
            <option value="4">4 stars</option>
            <option value="3">3 stars</option>
            <option value="2">2 stars</option>
            <option value="1">1 star</option>
          </select>

          <select
            aria-label="Sort by date"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as AdminSortOrder);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-[#E5EAF2] bg-white px-3 text-sm text-[#101828]"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        {listQuery.isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton key={idx} className="h-14 w-full" />
            ))}
          </div>
        ) : listQuery.isError ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#DC2626]">
              Failed to load testimonials.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => listQuery.refetch()}
            >
              Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-base font-semibold text-[#101828]">
              No testimonials found
            </p>
            <p className="mt-1 text-sm text-[#667085]">
              {search || ratingFilter !== null || (!lockedStatus && statusFilter !== 'all')
                ? 'Try clearing your active search or filters.'
                : `There are currently no ${lockedStatus ?? ''} testimonials.`}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-[#E5EAF2] bg-[#F5F8FF]/60 text-xs font-medium text-[#667085]">
                  <tr>
                    <th className="px-5 py-3">Client</th>
                    <th className="px-5 py-3">Project</th>
                    <th className="px-5 py-3">Feedback</th>
                    <th className="px-5 py-3">Rating</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAF2]">
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[#F5F8FF]/40"
                    >
                      <td className="px-5 py-4 align-top">
                        <p className="font-medium text-[#101828]">
                          {item.client_name}
                        </p>
                        {item.company_name && (
                          <p className="text-xs text-[#667085]">
                            {item.company_name}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 align-top text-[#101828]">
                        {item.project_name}
                      </td>
                      <td className="max-w-xs px-5 py-4 align-top text-xs leading-relaxed text-[#667085]">
                        <p className="line-clamp-2">{item.message}</p>
                      </td>
                      <td className="px-5 py-4 align-top">
                        <StarRatingDisplay rating={item.rating} />
                      </td>
                      <td className="px-5 py-4 align-top text-xs text-[#667085]">
                        {formatDate(item.submitted_at)}
                      </td>
                      <td className="px-5 py-4 align-top">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-5 py-4 align-top">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`View ${item.client_name}`}
                            onClick={() => setSelectedTestimonial(item)}
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Edit ${item.client_name}`}
                            onClick={() => setEditingTestimonial(item)}
                          >
                            <Edit3 className="h-4 w-4" aria-hidden="true" />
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
                              className="text-[#F59E0B] hover:bg-[#FEF3C7]/60 hover:text-[#B45309]"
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
                          {item.status !== 'pending' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`Move ${item.client_name} to pending`}
                              className="text-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                              onClick={() =>
                                setConfirmAction({
                                  type: 'pending',
                                  testimonial: item,
                                })
                              }
                            >
                              <RotateCcw className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Delete ${item.client_name}`}
                            className="text-[#DC2626] hover:bg-[#FEE2E2]/60 hover:text-[#B91C1C]"
                            onClick={() =>
                              setConfirmAction({
                                type: 'delete',
                                testimonial: item,
                              })
                            }
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[#E5EAF2] px-5 py-3.5">
                <p className="text-xs text-[#667085]">
                  Page <span className="font-medium text-[#101828]">{page}</span>{' '}
                  of{' '}
                  <span className="font-medium text-[#101828]">
                    {totalPages}
                  </span>{' '}
                  · {listQuery.data?.totalCount ?? 0} total
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            )}
          </>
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
            ? `Approve and publish ${confirmAction.testimonial.client_name}'s testimonial on the public site?`
            : confirmAction?.type === 'reject'
              ? `Reject ${confirmAction.testimonial.client_name}'s testimonial? It will remain hidden from public visitors.`
              : confirmAction?.type === 'pending'
                ? `Move ${confirmAction.testimonial.client_name}'s testimonial back to pending? It will be unpublished from the public site.`
                : `Permanently delete ${confirmAction?.testimonial.client_name}'s testimonial? This cannot be undone.`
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
