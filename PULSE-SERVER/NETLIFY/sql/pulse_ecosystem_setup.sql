-- ============================================================================
-- PulseWorld OS — Unified Ecosystem SQL Setup (1-Click Idempotent Script)
-- Run ONCE in Supabase Dashboard -> SQL Editor to activate:
--   1. public.pulse_command_audit  (Admin Reporting & Spending Audit Log)
--   2. public.pulse_messages       (Live Pulse Messenger & Bunker AI Threads)
--   3. public.pulse_bunker_links   (Mobile Signal Router <-> Desktop Bunker)
-- Safe to re-run at any time (IF NOT EXISTS / DROP POLICY IF EXISTS).
-- ============================================================================

-- 1. Global Privacy-First Command, Email, SMS & API Spending Audit Log
CREATE TABLE IF NOT EXISTS public.pulse_command_audit (
  id             BIGSERIAL PRIMARY KEY,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  command_type   TEXT NOT NULL,
  user_id        TEXT,
  user_name      TEXT,
  from_address   TEXT,
  to_address     TEXT,
  subject        TEXT,
  status         TEXT NOT NULL DEFAULT 'ok',
  is_owner_email BOOLEAN NOT NULL DEFAULT false,
  message_body   TEXT,
  meta           JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_pulse_command_audit_created
  ON public.pulse_command_audit (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_pulse_command_audit_type_user
  ON public.pulse_command_audit (command_type, user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_pulse_command_audit_to
  ON public.pulse_command_audit (to_address, created_at DESC);

ALTER TABLE public.pulse_command_audit ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pulse_command_audit_service_role_all" ON public.pulse_command_audit;
CREATE POLICY "pulse_command_audit_service_role_all"
  ON public.pulse_command_audit
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 2. Live Pulse Messenger Threads (User <-> User & User <-> Desktop Bunker AI)
CREATE TABLE IF NOT EXISTS public.pulse_messages (
  id             BIGSERIAL PRIMARY KEY,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  thread_id      TEXT NOT NULL,
  sender_id      TEXT NOT NULL,
  sender_name    TEXT NOT NULL DEFAULT 'PulseUser',
  recipient_id   TEXT NOT NULL,
  recipient_name TEXT NOT NULL DEFAULT 'PulseUser',
  message_type   TEXT NOT NULL DEFAULT 'text',
  body           TEXT NOT NULL,
  read_at        TIMESTAMPTZ,
  meta           JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_pulse_messages_thread_time
  ON public.pulse_messages (thread_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_pulse_messages_recipient_unread
  ON public.pulse_messages (recipient_id, read_at, created_at DESC);

ALTER TABLE public.pulse_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pulse_messages_service_role_all" ON public.pulse_messages;
CREATE POLICY "pulse_messages_service_role_all"
  ON public.pulse_messages
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 3. Mobile Signal Router <-> Desktop Bunker Presence & Pairing Links
CREATE TABLE IF NOT EXISTS public.pulse_bunker_links (
  pulse_id          TEXT PRIMARY KEY,
  handle            TEXT,
  desktop_online_at TIMESTAMPTZ,
  mobile_seen_at    TIMESTAMPTZ,
  last_command_id   TEXT,
  status            TEXT NOT NULL DEFAULT 'linked',
  meta              JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.pulse_bunker_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pulse_bunker_links_service_role_all" ON public.pulse_bunker_links;
CREATE POLICY "pulse_bunker_links_service_role_all"
  ON public.pulse_bunker_links
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
