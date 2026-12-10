import { Check, Edit3, RotateCcw, Trash2, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { StarRatingDisplay } from '@/components/ui/StarRating';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/StateDisplay';
import { formatDateTime } from '@/lib/utils/format';
import { useTestimonialAuditLogs } from '@/features/testimonials/hooks/useAdminTestimonials';
import type { Testimonial } from '@/types/database';

interface TestimonialDetailModalProps {
  testimonial: Testimonial | null;
  onClose: () => void;
  onApprove: (testimonial: Testimonial) => void;
  onReject: (testimonial: Testimonial) => void;
  onPending: (testimonial: Testimonial) => void;
  onEdit: (testimonial: Testimonial) => void;
  onDelete: (testimonial: Testimonial) => void;
  isUpdating?: boolean;
}

export function TestimonialDetailModal({
  testimonial,
  onClose,
  onApprove,
  onReject,
  onPending,
  onEdit,
  onDelete,
  isUpdating = false,
}: TestimonialDetailModalProps) {
  const auditQuery = useTestimonialAuditLogs(testimonial?.id ?? null);

  if (!testimonial) return null;

  return (
    <Modal
      isOpen={Boolean(testimonial)}
      onClose={onClose}
      title="Testimonial Details"
      description={`Submitted on ${formatDateTime(testimonial.submitted_at)}`}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StarRatingDisplay rating={testimonial.rating} size="md" showNumeric />
          <StatusBadge status={testimonial.status} />
        </div>

        <div className="rounded-xl border border-[#E5EAF2] bg-[#F5F8FF]/50 p-4">
          <p className="text-sm leading-relaxed text-[#101828] whitespace-pre-line break-words">
            “{testimonial.message}”
          </p>
        </div>

        <dl className="grid gap-4 rounded-xl border border-[#E5EAF2] p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-[#667085]">Client Name</dt>
            <dd className="mt-1 font-medium text-[#101828]">
              {testimonial.client_name}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#667085]">Company</dt>
            <dd className="mt-1 text-[#101828]">
              {testimonial.company_name || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#667085]">Project Name</dt>
            <dd className="mt-1 font-medium text-[#101828]">
              {testimonial.project_name}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#667085]">
              Publication Consent
            </dt>
            <dd className="mt-1 text-[#101828]">
              {testimonial.publication_consent ? 'Granted' : 'Not granted'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#667085]">Last Updated</dt>
            <dd className="mt-1 text-[#101828]">
              {formatDateTime(testimonial.updated_at)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#667085]">Reviewed At</dt>
            <dd className="mt-1 text-[#101828]">
              {formatDateTime(testimonial.reviewed_at)}
            </dd>
          </div>
        </dl>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5EAF2] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {testimonial.status !== 'approved' && (
              <Button
                variant="success"
                size="sm"
                disabled={isUpdating}
                onClick={() => onApprove(testimonial)}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                Approve
              </Button>
            )}
            {testimonial.status !== 'rejected' && (
              <Button
                variant="outline"
                size="sm"
                disabled={isUpdating}
                onClick={() => onReject(testimonial)}
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Reject
              </Button>
            )}
            {testimonial.status !== 'pending' && (
              <Button
                variant="outline"
                size="sm"
                disabled={isUpdating}
                onClick={() => onPending(testimonial)}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Move to Pending
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              disabled={isUpdating}
              onClick={() => onEdit(testimonial)}
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              Edit
            </Button>
          </div>

          <Button
            variant="danger"
            size="sm"
            disabled={isUpdating}
            onClick={() => onDelete(testimonial)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete
          </Button>
        </div>

        {/* Audit Trail */}
        <div className="space-y-3 border-t border-[#E5EAF2] pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
            Audit History
          </h3>
          {auditQuery.isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : auditQuery.isError ? (
            <ErrorState
              compact
              title="Unable to Load Audit History"
              message="Could not retrieve the audit trail for this testimonial."
              onRetry={() => auditQuery.refetch()}
            />
          ) : (auditQuery.data ?? []).length === 0 ? (
            <p className="text-xs text-[#667085]">No audit records yet.</p>
          ) : (
            <ul className="space-y-2">
              {(auditQuery.data ?? []).map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between rounded-lg border border-[#E5EAF2] bg-white px-3 py-2 text-xs"
                >
                  <span className="font-medium capitalize text-[#101828]">
                    {entry.action.replace('_', ' ')}
                  </span>
                  <span className="text-[#667085]">
                    {formatDateTime(entry.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Modal>
  );
}
