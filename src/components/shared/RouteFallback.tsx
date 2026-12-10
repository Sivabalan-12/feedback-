import { LoadingState } from '@/components/ui/StateDisplay';

export function RouteFallback() {
  return <LoadingState message="Loading page..." className="min-h-[50vh]" />;
}
