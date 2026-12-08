-- ============================================================================
-- PulseWorld OS — Long-Term Memory & Live Belize Findings Schema (Supabase SQL)
-- Run once in Supabase Dashboard → SQL Editor.
-- Idempotent: safe to re-run at any time.
-- ============================================================================

-- 1. Live Belize Environment Findings (weather, heatIndex, waves, sargassum, moon, storms, wildlife, power)
CREATE TABLE IF NOT EXISTS public.pulse_belize_environment (
  doc_key      TEXT PRIMARY KEY,
  category     TEXT NOT NULL,
  location     TEXT NOT NULL DEFAULT 'San Pedro, Ambergris Caye, Belize',
  data         JSONB NOT NULL DEFAULT '{}'::jsonb,
  raw          JSONB,
  summary      TEXT,
  success      BOOLEAN NOT NULL DEFAULT true,
  error_text   TEXT,
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pulse_belize_env_updated
  ON public.pulse_belize_environment (updated_at DESC);

-- 2. Rolling History of Belize Environment Findings
CREATE TABLE IF NOT EXISTS public.pulse_belize_history (
  id           BIGSERIAL PRIMARY KEY,
  doc_key      TEXT NOT NULL,
  category     TEXT NOT NULL,
  data         JSONB NOT NULL DEFAULT '{}'::jsonb,
  summary      TEXT,
  success      BOOLEAN NOT NULL DEFAULT true,
  error_text   TEXT,
  recorded_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pulse_belize_history_key_time
  ON public.pulse_belize_history (doc_key, recorded_at DESC);

-- 3. Unified Long-Term AI Memory (Belize facts, Crocs Bar, PulseWorld knowledge, taught research)
CREATE TABLE IF NOT EXISTS public.pulse_longterm_memory (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  namespace    TEXT NOT NULL DEFAULT 'belize',
  topic        TEXT NOT NULL,
  title        TEXT NOT NULL,
  content      TEXT NOT NULL,
  source_url   TEXT,
  tags         TEXT[] NOT NULL DEFAULT '{}',
  metadata     JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by   TEXT NOT NULL DEFAULT 'pulse-ai',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_pulse_longterm_memory_ns_topic UNIQUE (namespace, topic)
);

CREATE INDEX IF NOT EXISTS idx_pulse_ltm_namespace_updated
  ON public.pulse_longterm_memory (namespace, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_pulse_ltm_tags
  ON public.pulse_longterm_memory USING GIN (tags);

CREATE INDEX IF NOT EXISTS idx_pulse_ltm_fts
  ON public.pulse_longterm_memory
  USING GIN (to_tsvector('english', coalesce(title, '') || ' ' || coalesce(topic, '') || ' ' || coalesce(content, '')));

-- 4. Community / User Wildlife Sightings (Belize)
CREATE TABLE IF NOT EXISTS public.pulse_wildlife_sightings (
  id           BIGSERIAL PRIMARY KEY,
  animal       TEXT NOT NULL,
  lat          DOUBLE PRECISION,
  lng          DOUBLE PRECISION,
  notes        TEXT,
  source       TEXT NOT NULL DEFAULT 'user',
  sighted_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pulse_wildlife_animal_time
  ON public.pulse_wildlife_sightings (animal, sighted_at DESC);

-- Enable RLS cleanly (Netlify functions use SUPABASE_SERVICE_ROLE_KEY which bypasses RLS,
-- while public anon read access allows read-only widgets if ever queried directly)
ALTER TABLE public.pulse_belize_environment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pulse_belize_history     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pulse_longterm_memory    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pulse_wildlife_sightings ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'pulse_belize_environment' AND policyname = 'Public read belize environment'
  ) THEN
    CREATE POLICY "Public read belize environment"
      ON public.pulse_belize_environment FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'pulse_longterm_memory' AND policyname = 'Public read longterm memory'
  ) THEN
    CREATE POLICY "Public read longterm memory"
      ON public.pulse_longterm_memory FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'pulse_wildlife_sightings' AND policyname = 'Public read wildlife sightings'
  ) THEN
    CREATE POLICY "Public read wildlife sightings"
      ON public.pulse_wildlife_sightings FOR SELECT USING (true);
  END IF;
END $$;
