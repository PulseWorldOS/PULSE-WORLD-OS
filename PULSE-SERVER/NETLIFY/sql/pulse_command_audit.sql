-- ============================================================================
-- PulseWorld OS — Privacy-First SQL Command & Email Audit Log
-- Run once in Supabase SQL Editor (safe & idempotent).
-- - Regular users: stores timestamp, user, command_type, to_address, subject ONLY (message_body = NULL)
-- - Owner / Admin email: optionally retains message_body strictly behind RLS service_role admin access
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.pulse_command_audit (
  id BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  command_type TEXT NOT NULL DEFAULT 'email_send',
  user_id TEXT,
  user_name TEXT,
  from_address TEXT,
  to_address TEXT,
  subject TEXT,
  status TEXT NOT NULL DEFAULT 'ok',
  is_owner_email BOOLEAN NOT NULL DEFAULT FALSE,
  message_body TEXT,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_pulse_command_audit_created
  ON public.pulse_command_audit (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_pulse_command_audit_type_user
  ON public.pulse_command_audit (command_type, user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_pulse_command_audit_to
  ON public.pulse_command_audit (to_address, created_at DESC);

-- Strict Admin-Only Row Level Security (only service_role / Netlify backend can read or write)
ALTER TABLE public.pulse_command_audit ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pulse_command_audit_service_role_all" ON public.pulse_command_audit;
CREATE POLICY "pulse_command_audit_service_role_all"
  ON public.pulse_command_audit
  FOR ALL
  TO service_role
  USING (TRUE)
  WITH CHECK (TRUE);
