import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client';
import type { Profile } from '@/types/database';
import { AuthContext, type AuthContextValue } from './authContextStore';

async function fetchAdminProfile(userId: string): Promise<Profile | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data as Profile;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);

  const validateAndSyncSession = useCallback(async (nextSession: Session | null) => {
    if (!nextSession?.user) {
      setSession(null);
      setProfile(null);
      setIsLoading(false);
      return;
    }

    const loadedProfile = await fetchAdminProfile(nextSession.user.id);
    if (!loadedProfile || loadedProfile.role !== 'admin') {
      await getSupabaseClient().auth.signOut();
      setSession(null);
      setProfile(null);
      setAuthError(
        'Access denied. This account does not have administrator permissions.',
      );
      setIsLoading(false);
      return;
    }

    setAuthError(null);
    setSession(nextSession);
    setProfile(loadedProfile);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    const supabase = getSupabaseClient();
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) {
          setSession(null);
          setProfile(null);
          setAuthError('Your session expired. Please sign in again.');
          setIsLoading(false);
          return;
        }
        void validateAndSyncSession(data.session);
      })
      .catch(() => {
        if (!mounted) return;
        setSession(null);
        setProfile(null);
        setIsLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      void validateAndSyncSession(nextSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [validateAndSyncSession]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured.');
    }

    setAuthError(null);
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.session || !data.user) {
      throw new Error(error?.message || 'Invalid email or password.');
    }

    const loadedProfile = await fetchAdminProfile(data.user.id);
    if (!loadedProfile || loadedProfile.role !== 'admin') {
      await supabase.auth.signOut();
      throw new Error(
        'Access denied. This account is not authorized as an administrator.',
      );
    }

    setSession(data.session);
    setProfile(loadedProfile);
  }, []);

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    await getSupabaseClient().auth.signOut();
    setSession(null);
    setProfile(null);
    setAuthError(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!session?.user) return;
    const loaded = await fetchAdminProfile(session.user.id);
    if (loaded && loaded.role === 'admin') {
      setProfile(loaded);
    }
  }, [session?.user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      session,
      profile,
      isAdmin: Boolean(session?.user && profile?.role === 'admin'),
      isLoading,
      authError,
      signIn,
      signOut,
      refreshProfile,
    }),
    [session, profile, isLoading, authError, signIn, signOut, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
