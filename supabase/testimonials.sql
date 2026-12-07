-- =============================================================================
-- Client Testimonial Management Platform — Complete PostgreSQL Schema & RLS
-- =============================================================================
-- Single source of truth for schema, constraints, indexes, functions, triggers,
-- grants, and Row Level Security (RLS) policies.
-- Run this file once in the Supabase SQL Editor or via `supabase db push`.
-- =============================================================================

-- Ensure pgcrypto / gen_random_uuid availability
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =============================================================================
-- 1. TABLES
-- =============================================================================

-- 1A. Admin & User Profiles (linked 1:1 with auth.users)
-- Role defaults to 'viewer' so no newly created auth user can become admin
-- accidentally. Admin elevation requires explicit service_role / SQL provisioning.
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (char_length(btrim(full_name)) BETWEEN 1 AND 120),
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'viewer')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 1B. Client Testimonials
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL CHECK (char_length(btrim(client_name)) BETWEEN 1 AND 100),
  company_name TEXT NULL CHECK (
    company_name IS NULL OR char_length(btrim(company_name)) BETWEEN 1 AND 100
  ),
  project_name TEXT NOT NULL CHECK (char_length(btrim(project_name)) BETWEEN 1 AND 120),
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message TEXT NOT NULL CHECK (char_length(btrim(message)) BETWEEN 10 AND 500),
  publication_consent BOOLEAN NOT NULL CHECK (publication_consent = true),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ NULL,
  reviewed_by UUID NULL REFERENCES public.profiles(id) ON DELETE SET NULL
);

-- 1C. Audit Logs (immutable append-only log written by database triggers)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK (
    action IN ('submitted', 'approved', 'rejected', 'edited', 'status_changed', 'deleted')
  ),
  entity_type TEXT NOT NULL CHECK (char_length(btrim(entity_type)) BETWEEN 1 AND 60),
  entity_id UUID NOT NULL,
  old_values JSONB NULL,
  new_values JSONB NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 1D. Public Submission Rate Limits (internal only — accessed exclusively by Edge Function)
CREATE TABLE IF NOT EXISTS public.submission_rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_hash TEXT NOT NULL CHECK (char_length(ip_hash) BETWEEN 16 AND 128),
  fingerprint TEXT NOT NULL CHECK (char_length(fingerprint) BETWEEN 16 AND 128),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================================================
-- 2. INDEXES
-- =============================================================================

CREATE INDEX IF NOT EXISTS idx_testimonials_status_submitted_at
  ON public.testimonials (status, submitted_at DESC);

CREATE INDEX IF NOT EXISTS idx_testimonials_rating
  ON public.testimonials (rating);

CREATE INDEX IF NOT EXISTS idx_testimonials_approved_public
  ON public.testimonials (submitted_at DESC, rating)
  WHERE status = 'approved';

CREATE INDEX IF NOT EXISTS idx_audit_logs_entity
  ON public.audit_logs (entity_type, entity_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at
  ON public.audit_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_rate_limits_ip_created
  ON public.submission_rate_limits (ip_hash, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_rate_limits_fp_created
  ON public.submission_rate_limits (fingerprint, created_at DESC);

-- =============================================================================
-- 3. SECURITY & INTEGRITY FUNCTIONS
-- =============================================================================

-- Checks whether the current authenticated user is a provisioned admin.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'admin'
  );
$$;

-- Automatically updates updated_at on row modification.
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

-- Prevents users from escalating their own role via PostgREST profile updates.
CREATE OR REPLACE FUNCTION public.guard_profile_role_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND auth.role() <> 'service_role' THEN
    RAISE EXCEPTION 'Forbidden: role changes require privileged provisioning'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

-- Enforces admin review metadata and immutable submission fields on testimonial updates.
CREATE OR REPLACE FUNCTION public.enforce_testimonial_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF auth.role() <> 'service_role' AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: only administrators may modify testimonials'
      USING ERRCODE = '42501';
  END IF;

  -- Preserve immutable fields
  NEW.id := OLD.id;
  NEW.submitted_at := OLD.submitted_at;
  NEW.publication_consent := OLD.publication_consent;

  -- Normalize text inputs
  NEW.client_name := btrim(NEW.client_name);
  NEW.project_name := btrim(NEW.project_name);
  NEW.message := btrim(NEW.message);
  IF NEW.company_name IS NOT NULL AND btrim(NEW.company_name) = '' THEN
    NEW.company_name := NULL;
  ELSIF NEW.company_name IS NOT NULL THEN
    NEW.company_name := btrim(NEW.company_name);
  END IF;

  -- Record review metadata automatically on moderation transitions
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF NEW.status IN ('approved', 'rejected') THEN
      NEW.reviewed_at := now();
      NEW.reviewed_by := auth.uid();
    ELSIF NEW.status = 'pending' THEN
      NEW.reviewed_at := NULL;
      NEW.reviewed_by := NULL;
    END IF;
  ELSE
    NEW.reviewed_at := OLD.reviewed_at;
    NEW.reviewed_by := OLD.reviewed_by;
  END IF;

  RETURN NEW;
END;
$$;

-- Automatically writes tamper-evident audit logs for all testimonial lifecycle events.
CREATE OR REPLACE FUNCTION public.log_testimonial_audit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_action TEXT;
  v_actor UUID;
  v_old JSONB;
  v_new JSONB;
  v_entity_id UUID;
BEGIN
  v_actor := auth.uid();

  IF TG_OP = 'INSERT' THEN
    v_action := 'submitted';
    v_entity_id := NEW.id;
    v_old := NULL;
    v_new := to_jsonb(NEW);
  ELSIF TG_OP = 'UPDATE' THEN
    v_entity_id := NEW.id;
    v_old := to_jsonb(OLD);
    v_new := to_jsonb(NEW);

    IF NEW.status IS DISTINCT FROM OLD.status THEN
      IF NEW.status = 'approved' THEN
        v_action := 'approved';
      ELSIF NEW.status = 'rejected' THEN
        v_action := 'rejected';
      ELSE
        v_action := 'status_changed';
      END IF;
    ELSE
      v_action := 'edited';
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    v_action := 'deleted';
    v_entity_id := OLD.id;
    v_old := to_jsonb(OLD);
    v_new := NULL;
  END IF;

  INSERT INTO public.audit_logs (
    actor_id,
    action,
    entity_type,
    entity_id,
    old_values,
    new_values
  ) VALUES (
    v_actor,
    v_action,
    'testimonial',
    v_entity_id,
    v_old,
    v_new
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;

-- =============================================================================
-- 4. RPC FUNCTIONS FOR REAL AGGREGATE STATISTICS
-- =============================================================================

-- Public statistics calculated strictly from approved testimonials.
CREATE OR REPLACE FUNCTION public.get_public_testimonial_stats()
RETURNS TABLE (
  total_approved BIGINT,
  average_rating NUMERIC(3, 2),
  distinct_projects BIGINT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    COUNT(*)::BIGINT AS total_approved,
    COALESCE(ROUND(AVG(t.rating)::NUMERIC, 2), 0.00)::NUMERIC(3, 2) AS average_rating,
    COUNT(DISTINCT lower(btrim(t.project_name)))::BIGINT AS distinct_projects
  FROM public.testimonials t
  WHERE t.status = 'approved';
$$;

-- Admin overview statistics (verifies admin authorization server-side).
CREATE OR REPLACE FUNCTION public.get_admin_testimonial_stats()
RETURNS TABLE (
  total_count BIGINT,
  pending_count BIGINT,
  approved_count BIGINT,
  rejected_count BIGINT,
  average_rating NUMERIC(3, 2)
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: administrator access required'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    COUNT(*)::BIGINT AS total_count,
    COUNT(*) FILTER (WHERE t.status = 'pending')::BIGINT AS pending_count,
    COUNT(*) FILTER (WHERE t.status = 'approved')::BIGINT AS approved_count,
    COUNT(*) FILTER (WHERE t.status = 'rejected')::BIGINT AS rejected_count,
    COALESCE(ROUND(AVG(t.rating)::NUMERIC, 2), 0.00)::NUMERIC(3, 2) AS average_rating
  FROM public.testimonials t;
END;
$$;

-- =============================================================================
-- 5. TRIGGERS
-- =============================================================================

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_profiles_guard_role ON public.profiles;
CREATE TRIGGER trg_profiles_guard_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profile_role_update();

DROP TRIGGER IF EXISTS trg_testimonials_updated_at ON public.testimonials;
CREATE TRIGGER trg_testimonials_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_testimonials_enforce_update ON public.testimonials;
CREATE TRIGGER trg_testimonials_enforce_update
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_testimonial_update();

DROP TRIGGER IF EXISTS trg_testimonials_audit ON public.testimonials;
CREATE TRIGGER trg_testimonials_audit
  AFTER INSERT OR UPDATE OR DELETE ON public.testimonials
  FOR EACH ROW
  EXECUTE FUNCTION public.log_testimonial_audit();

-- =============================================================================
-- 6. ROW LEVEL SECURITY (RLS) & LEAST-PRIVILEGE GRANTS
-- =============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submission_rate_limits ENABLE ROW LEVEL SECURITY;

-- Force RLS even for table owners where applicable
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials FORCE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs FORCE ROW LEVEL SECURITY;
ALTER TABLE public.submission_rate_limits FORCE ROW LEVEL SECURITY;

-- Revoke broad default privileges from client roles
REVOKE ALL ON public.profiles FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.testimonials FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.audit_logs FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.submission_rate_limits FROM PUBLIC, anon, authenticated;

-- Grant server-side service_role full access (BYPASSRLS does not bypass table GRANTs)
GRANT ALL ON public.profiles TO service_role;
GRANT ALL ON public.testimonials TO service_role;
GRANT ALL ON public.audit_logs TO service_role;
GRANT ALL ON public.submission_rate_limits TO service_role;

-- Public (anon) can ONLY read public-safe columns of approved testimonials.
-- `status` is included so PostgREST filters (`status=eq.approved`) succeed
-- without exposing internal columns (`publication_consent`, `reviewed_at`, `reviewed_by`).
-- Direct INSERT/UPDATE/DELETE is denied for anon; submissions must go through
-- the `submit-testimonial` Edge Function.
GRANT SELECT (id, client_name, company_name, project_name, rating, message, status, submitted_at)
  ON public.testimonials TO anon;

-- Authenticated users get table-level grants gated strictly by RLS policies.
GRANT SELECT, UPDATE (full_name) ON public.profiles TO authenticated;
GRANT SELECT, UPDATE, DELETE ON public.testimonials TO authenticated;
GRANT SELECT ON public.audit_logs TO authenticated;

-- Function execution grants
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

REVOKE ALL ON FUNCTION public.get_public_testimonial_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_testimonial_stats() TO anon, authenticated;

REVOKE ALL ON FUNCTION public.get_admin_testimonial_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_admin_testimonial_stats() TO authenticated;

-- 6A. Profiles Policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "Admins can update own profile name" ON public.profiles;
CREATE POLICY "Admins can update own profile name"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid() AND public.is_admin())
  WITH CHECK (id = auth.uid() AND role = 'admin');

-- 6B. Testimonials Policies
DROP POLICY IF EXISTS "Public can read approved testimonials" ON public.testimonials;
CREATE POLICY "Public can read approved testimonials"
  ON public.testimonials
  FOR SELECT
  TO anon, authenticated
  USING (status = 'approved');

DROP POLICY IF EXISTS "Admins can read all testimonials" ON public.testimonials;
CREATE POLICY "Admins can read all testimonials"
  ON public.testimonials
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update testimonials" ON public.testimonials;
CREATE POLICY "Admins can update testimonials"
  ON public.testimonials
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete testimonials" ON public.testimonials;
CREATE POLICY "Admins can delete testimonials"
  ON public.testimonials
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 6C. Audit Logs Policies (read-only for admins; written solely by triggers)
DROP POLICY IF EXISTS "Admins can read audit logs" ON public.audit_logs;
CREATE POLICY "Admins can read audit logs"
  ON public.audit_logs
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- 6D. Rate Limits Table — NO policies for anon/authenticated (service_role bypasses RLS)

-- =============================================================================
-- 7. ADMIN PROVISIONING HELPER (RUN MANUALLY AFTER CREATING AUTH USER)
-- =============================================================================
-- After creating an admin user in Supabase Auth (Dashboard -> Authentication -> Users),
-- run a statement like the following in the SQL Editor (replace values):
--
-- INSERT INTO public.profiles (id, full_name, role)
-- VALUES ('00000000-0000-0000-0000-000000000000', 'Your Name', 'admin')
-- ON CONFLICT (id) DO UPDATE SET role = 'admin', full_name = EXCLUDED.full_name;
-- =============================================================================
