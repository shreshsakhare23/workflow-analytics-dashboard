INSERT INTO workflows (id, title, owner, category, status, priority, duration_ms, created_at, updated_at)
VALUES
  ('wf-101', 'Nightly LLM Regression Suite', 'Shresh Sakhare', 'evaluation', 'completed', 'high', 14200, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
  ('wf-102', 'RAG Index Incremental Refresh', 'Platform Bot', 'indexing', 'completed', 'medium', 6800, NOW() - INTERVAL '36 hours', NOW() - INTERVAL '35 hours'),
  ('wf-103', 'API Latency Benchmark (v2)', 'Shresh Sakhare', 'benchmarking', 'running', 'high', 4100, NOW() - INTERVAL '18 hours', NOW() - INTERVAL '17 hours'),
  ('wf-104', 'Billing Webhook Replay Job', 'Ops Automation', 'integration', 'failed', 'high', 9200, NOW() - INTERVAL '12 hours', NOW() - INTERVAL '11 hours'),
  ('wf-105', 'Schema Migration Verification', 'Backend Team', 'database', 'completed', 'medium', 3100, NOW() - INTERVAL '10 hours', NOW() - INTERVAL '10 hours'),
  ('wf-106', 'Prompt Dataset Ambiguity Audit', 'Eval Team', 'evaluation', 'queued', 'low', 0, NOW() - INTERVAL '6 hours', NOW() - INTERVAL '6 hours'),
  ('wf-107', 'Docker Image Security Scan', 'CI Pipeline', 'security', 'completed', 'medium', 5400, NOW() - INTERVAL '5 hours', NOW() - INTERVAL '4 hours'),
  ('wf-108', 'Embedding Quality Drift Check', 'Eval Team', 'evaluation', 'completed', 'high', 11300, NOW() - INTERVAL '3 hours', NOW() - INTERVAL '2 hours')
ON CONFLICT (id) DO NOTHING;
