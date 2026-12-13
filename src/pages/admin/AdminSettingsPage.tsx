import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Copy, KeyRound, Shield, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState, ErrorState } from '@/components/ui/StateDisplay';
import { useAuth } from '@/features/auth/context/authContextStore';
import {
  changePasswordSchema,
  profileNameSchema,
  type ChangePasswordInput,
  type ProfileNameInput,
} from '@/features/auth/schemas/authSchema';
import {
  updateAdminPassword,
  updateAdminProfileName,
} from '@/features/testimonials/services/adminTestimonialsService';
import { useRecentAuditLogs } from '@/features/testimonials/hooks/useAdminTestimonials';
import { useToast } from '@/app/providers/toastContext';
import { formatDateTime, getErrorMessage } from '@/lib/utils/format';

export function AdminSettingsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const auditQuery = useRecentAuditLogs();

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const reviewLink = `${window.location.origin}/review`;

  const profileForm = useForm<ProfileNameInput>({
    resolver: zodResolver(profileNameSchema),
    values: {
      full_name: profile?.full_name ?? '',
    },
  });

  const passwordForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(reviewLink);
      showToast({
        type: 'success',
        title: 'Review link copied',
        description: reviewLink,
      });
    } catch {
      showToast({
        type: 'info',
        title: 'Review link',
        description: reviewLink,
      });
    }
  };

  const onSaveProfile = async (values: ProfileNameInput) => {
    if (!user) return;
    setSavingProfile(true);
    try {
      await updateAdminProfileName(user.id, values.full_name);
      await refreshProfile();
      showToast({
        type: 'success',
        title: 'Profile updated',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Failed to update profile',
        description: getErrorMessage(error),
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const onChangePassword = async (values: ChangePasswordInput) => {
    setSavingPassword(true);
    try {
      await updateAdminPassword(values.password);
      passwordForm.reset();
      showToast({
        type: 'success',
        title: 'Password updated',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Failed to update password',
        description: getErrorMessage(error),
      });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#101828]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#667085]">
          Manage your administrator profile, security settings, and review
          collection link.
        </p>
      </div>

      {/* Reusable Review Link */}
      <Card className="p-6">
        <h2 className="text-base font-semibold text-[#101828]">
          Public Review Link
        </h2>
        <p className="mt-1 text-sm text-[#667085]">
          Share this single reusable link with any client after completing their
          project.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            readOnly
            value={reviewLink}
            aria-label="Reusable public review URL"
            className="h-10 flex-1 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 font-mono text-sm text-[#111827] transition-colors focus:border-[#3B82F6] focus:outline-none"
          />
          <Button variant="dark" onClick={handleCopyLink}>
            <Copy className="h-4 w-4" aria-hidden="true" />
            Copy Link
          </Button>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profile Form */}
        <Card className="p-6">
          <div className="flex items-center gap-2 text-[#111827]">
            <User className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
            <h2 className="text-base font-semibold">Administrator Profile</h2>
          </div>

          <form
            onSubmit={profileForm.handleSubmit(onSaveProfile)}
            noValidate
            className="mt-5 space-y-4"
          >
            <Input
              label="Email"
              value={user?.email ?? ''}
              disabled
              helperText="Account email is managed via Supabase Authentication."
            />
            <Input
              label="Full Name"
              required
              error={profileForm.formState.errors.full_name?.message}
              {...profileForm.register('full_name')}
            />
            <Button type="submit" variant="dark" isLoading={savingProfile}>
              Save Profile
            </Button>
          </form>
        </Card>

        {/* Password Update */}
        <Card className="p-6">
          <div className="flex items-center gap-2 text-[#111827]">
            <KeyRound className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
            <h2 className="text-base font-semibold">Change Password</h2>
          </div>

          <form
            onSubmit={passwordForm.handleSubmit(onChangePassword)}
            noValidate
            className="mt-5 space-y-4"
          >
            <Input
              label="New Password"
              type="password"
              autoComplete="new-password"
              required
              error={passwordForm.formState.errors.password?.message}
              {...passwordForm.register('password')}
            />
            <Input
              label="Confirm New Password"
              type="password"
              autoComplete="new-password"
              required
              error={passwordForm.formState.errors.confirmPassword?.message}
              {...passwordForm.register('confirmPassword')}
            />
            <Button type="submit" variant="outline" isLoading={savingPassword}>
              Update Password
            </Button>
          </form>
        </Card>
      </div>

      {/* Audit Log Viewer */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E5EAF2] p-5">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#111827]">
              Recent Audit Log
            </h2>
          </div>
          <span className="text-xs text-[#667085]">Latest 20 events</span>
        </div>

        {auditQuery.isLoading ? (
          <div className="space-y-2 p-5">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : auditQuery.isError ? (
          <div className="p-5">
            <ErrorState
              compact
              title="Unable to Load Audit Logs"
              message="We could not retrieve recent audit events right now."
              onRetry={() => auditQuery.refetch()}
            />
          </div>
        ) : (auditQuery.data ?? []).length === 0 ? (
          <div className="p-5">
            <EmptyState
              compact
              icon={<Shield className="h-5 w-5" />}
              title="No Audit Events Yet"
              description="Administrative actions on testimonials will appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead className="border-b border-[#E5EAF2] bg-[#F5F8FF]/60 font-medium text-[#667085]">
                <tr>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Entity</th>
                  <th className="px-5 py-3">Entity ID</th>
                  <th className="px-5 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2]">
                {(auditQuery.data ?? []).map((log) => (
                  <tr key={log.id}>
                    <td className="px-5 py-3 font-medium capitalize text-[#101828]">
                      {log.action.replace('_', ' ')}
                    </td>
                    <td className="px-5 py-3 capitalize text-[#667085]">
                      {log.entity_type}
                    </td>
                    <td className="px-5 py-3 font-mono text-[#667085]">
                      {log.entity_id.slice(0, 8)}...
                    </td>
                    <td className="px-5 py-3 text-[#667085]">
                      {formatDateTime(log.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
