-- ============================================================================
-- PulseWorld OS — Pulse Messenger & Mobile Signal Router <-> Desktop Bunker SQL
-- Run once in Supabase SQL Editor (100% safe & idempotent).
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.pulse_messages (
  id BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  thread_id TEXT NOT NULL,
  sender_id TEXT NOT NULL,
  sender_name TEXT,
  recipient_id TEXT NOT NULL,
  recipient_name TEXT,
  message_type TEXT NOT NULL DEFAULT 'text', -- text | bunker_command | ai_reply | boost_tip | system
  body TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_pulse_messages_thread_created
  ON public.pulse_messages (thread_id, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_pulse_messages_recipient_created
  ON public.pulse_messages (recipient_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_pulse_messages_sender_created
  ON public.pulse_messages (sender_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.pulse_bunker_links (
  pulse_id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  handle TEXT,
  desktop_online_at TIMESTAMPTZ,
  mobile_seen_at TIMESTAMPTZ,
  last_command_id TEXT,
  status TEXT NOT NULL DEFAULT 'standby',
  meta JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_pulse_bunker_links_handle
  ON public.pulse_bunker_links (handle);

-- Strict service_role Row Level Security (only Netlify backend can read/write)
ALTER TABLE public.pulse_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pulse_bunker_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pulse_messages_service_role_all" ON public.pulse_messages;
CREATE POLICY "pulse_messages_service_role_all"
  ON public.pulse_messages
  FOR ALL
  TO service_role
  USING (TRUE)
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "pulse_bunker_links_service_role_all" ON public.pulse_bunker_links;
CREATE POLICY "pulse_bunker_links_service_role_all"
  ON public.pulse_bunker_links
  FOR ALL
  TO service_role
  USING (TRUE)
  WITH CHECK (TRUE);
