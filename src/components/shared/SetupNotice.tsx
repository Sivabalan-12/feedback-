import { AlertTriangle } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export function SetupNotice() {
  if (isSupabaseConfigured) return null;

  return (
    <div
      role="status"
      className="border-b border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-xs text-[#92400E]"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
        <p>
          Supabase environment variables are not configured yet. Set{' '}
          <code className="rounded bg-[#FEF3C7] px-1 py-0.5 font-mono">
            VITE_SUPABASE_URL
          </code>{' '}
          and{' '}
          <code className="rounded bg-[#FEF3C7] px-1 py-0.5 font-mono">
            VITE_SUPABASE_PUBLISHABLE_KEY
          </code>{' '}
          in <code className="font-mono">.env</code> to enable live database operations.
        </p>
      </div>
    </div>
  );
}
