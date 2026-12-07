import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Lock } from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { SetupNotice } from '@/components/shared/SetupNotice';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/features/auth/context/authContextStore';
import {
  loginSchema,
  type LoginInput,
} from '@/features/auth/schemas/authSchema';
import { getErrorMessage } from '@/lib/utils/format';

export function AdminLoginPage() {
  const { isAdmin, isLoading, signIn, authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fromPath =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname || '/admin';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  if (!isLoading && isAdmin) {
    return <Navigate to={fromPath} replace />;
  }

  const onSubmit = async (values: LoginInput) => {
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await signIn(values.email, values.password);
      navigate(fromPath, { replace: true });
    } catch (err) {
      setSubmitError(
        getErrorMessage(err, 'Unable to sign in. Please check your credentials.'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayedError = submitError || authError;

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F8FF]/60">
      <SetupNotice />
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="flex flex-col items-center text-center">
            <BrandLogo />
            <h1 className="mt-6 text-2xl font-bold tracking-tight text-[#101828]">
              Admin Sign In
            </h1>
            <p className="mt-1.5 text-sm text-[#667085]">
              Sign in with your provisioned administrator account.
            </p>
          </div>

          <Card className="p-6 sm:p-8">
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-5"
            >
              <Input
                label="Email Address"
                type="email"
                autoComplete="email"
                placeholder="admin@yourdomain.com"
                required
                error={errors.email?.message}
                {...register('email')}
              />

              <Input
                label="Password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                error={errors.password?.message}
                {...register('password')}
              />

              {displayedError && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
                >
                  {displayedError}
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                isLoading={isSubmitting}
                className="w-full"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                Sign In
              </Button>
            </form>
          </Card>

          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#667085] hover:text-[#101828]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to public website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
