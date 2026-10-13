-- Tabel pencatatan penggunaan AI (konsumsi token per permintaan).
-- 2026-10-13. Jalankan di Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS llm_usage (
  id BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  provider_name TEXT NOT NULL,
  model TEXT NOT NULL,
  prompt_tokens INT DEFAULT 0,
  completion_tokens INT DEFAULT 0,
  total_tokens INT DEFAULT 0,
  latency_ms INT,
  success BOOLEAN NOT NULL,
  error_type TEXT,
  locale TEXT
);

CREATE INDEX IF NOT EXISTS idx_llm_usage_created ON llm_usage(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_llm_usage_provider ON llm_usage(provider_name);

-- RLS: hanya service_role (admin) yang bisa baca/tulis; publik tidak bisa akses.
ALTER TABLE llm_usage ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS llm_usage_none ON llm_usage;
CREATE POLICY llm_usage_none ON llm_usage FOR ALL USING (false);
