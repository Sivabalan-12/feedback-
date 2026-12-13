import { useId, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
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
  const passwordId = useId();
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="flex min-h-screen flex-col bg-[#000000]">
      <SetupNotice />
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="flex flex-col items-center text-center">
            <BrandLogo />
            <h1 className="mt-6 text-2xl font-bold tracking-tight text-white">
              Admin Sign In
            </h1>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">
              Sign in with your provisioned administrator account.
            </p>
          </div>

          <Card className="rounded-2xl p-6 shadow-sm sm:p-8">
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

              <div className="w-full space-y-1.5">
                <label
                  htmlFor={passwordId}
                  className="block text-sm font-medium text-[#101828]"
                >
                  Password
                  <span className="ml-1 text-[#DC2626]" aria-hidden="true">
                    *
                  </span>
                </label>
                <div className="relative">
                  <input
                    id={passwordId}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                    aria-invalid={Boolean(errors.password?.message)}
                    aria-describedby={
                      errors.password?.message ? `${passwordId}-error` : undefined
                    }
                    className={`w-full rounded-lg border bg-white py-2.5 pl-3.5 pr-10 text-sm text-[#101828] placeholder:text-[#667085]/70 transition-colors duration-150 focus:outline-none ${
                      errors.password?.message
                        ? 'border-[#DC2626] focus:border-[#DC2626]'
                        : 'border-[#E5E7EB] focus:border-[#3B82F6]'
                    }`}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-[#667085] hover:text-[#101828] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password?.message && (
                  <p
                    id={`${passwordId}-error`}
                    role="alert"
                    className="text-xs font-medium text-[#DC2626]"
                  >
                    {errors.password.message}
                  </p>
                )}
              </div>

              {displayedError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#B91C1C]"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[#991B1B]">Sign-in failed</p>
                    <p className="mt-0.5 font-medium">{displayedError}</p>
                  </div>
                </div>
              )}

              <Button
                type="submit"
                variant="dark"
                size="lg"
                isLoading={isSubmitting}
                className="w-full"
              >
                {!isSubmitting && <Lock className="h-4 w-4" aria-hidden="true" />}
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
          </Card>

          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA] hover:text-white"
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
