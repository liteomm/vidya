-- Provider API Configuration Storage
-- Stores encrypted API keys and provider-specific settings

CREATE TABLE IF NOT EXISTS provider_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id text NOT NULL UNIQUE,
  api_key text,  -- Will be stored encrypted at app level
  api_endpoint text,
  is_enabled boolean NOT NULL DEFAULT true,
  priority integer NOT NULL DEFAULT 0,
  tier text NOT NULL DEFAULT 'fallback',
  daily_quota integer,
  daily_used integer DEFAULT 0,
  last_status text DEFAULT 'disconnected',
  last_test_at timestamptz,
  last_error text,
  config jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Index for quick lookups
CREATE INDEX IF NOT EXISTS idx_provider_config_provider_id ON provider_config(provider_id);
CREATE INDEX IF NOT EXISTS idx_provider_config_enabled ON provider_config(is_enabled, priority);

-- Enable RLS
ALTER TABLE provider_config ENABLE ROW LEVEL SECURITY;

-- Policies for anon + authenticated
DROP POLICY IF EXISTS "anon_select_provider_config" ON provider_config;
CREATE POLICY "anon_select_provider_config" ON provider_config FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_provider_config" ON provider_config;
CREATE POLICY "anon_insert_provider_config" ON provider_config FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_provider_config" ON provider_config;
CREATE POLICY "anon_update_provider_config" ON provider_config FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_provider_config" ON provider_config;
CREATE POLICY "anon_delete_provider_config" ON provider_config FOR DELETE TO anon, authenticated USING (true);

-- Insert default providers
INSERT INTO provider_config (provider_id, tier, priority, is_enabled, last_status) VALUES
  ('gemini-2.5-flash', 'primary', 0, true, 'connected'),
  ('gpt-4.1', 'primary', 1, true, 'connected'),
  ('groq', 'primary', 2, true, 'connected'),
  ('deepseek', 'fallback', 3, true, 'connected'),
  ('qwen', 'fallback', 4, true, 'limited'),
  ('mistral', 'fallback', 5, true, 'connected'),
  ('cohere', 'fallback', 6, true, 'connected')
ON CONFLICT (provider_id) DO NOTHING;

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_provider_config_updated_at ON provider_config;
CREATE TRIGGER update_provider_config_updated_at
    BEFORE UPDATE ON provider_config
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();