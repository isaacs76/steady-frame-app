-- Read-only regression checks: every row must return passed = true.
SELECT 'RLS enabled on all four SOS tables' AS rule,
  count(*) = 4 AND bool_and(rowsecurity) AS passed
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('sos_categories', 'sos_items', 'entitlements', 'sos_sessions')
UNION ALL
SELECT 'Entitlements are client read-only',
  has_table_privilege('authenticated', 'public.entitlements', 'SELECT')
  AND NOT has_table_privilege('authenticated', 'public.entitlements', 'INSERT')
  AND NOT has_table_privilege('authenticated', 'public.entitlements', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'public.entitlements', 'DELETE')
UNION ALL
SELECT 'SOS sessions allow insert/select only',
  has_table_privilege('authenticated', 'public.sos_sessions', 'INSERT')
  AND has_table_privilege('authenticated', 'public.sos_sessions', 'SELECT')
  AND NOT has_table_privilege('authenticated', 'public.sos_sessions', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'public.sos_sessions', 'DELETE')
UNION ALL
SELECT 'Anonymous users cannot read SOS data',
  NOT has_table_privilege('anon', 'public.sos_categories', 'SELECT')
  AND NOT has_table_privilege('anon', 'public.sos_items', 'SELECT')
  AND NOT has_table_privilege('anon', 'public.entitlements', 'SELECT')
  AND NOT has_table_privilege('anon', 'public.sos_sessions', 'SELECT')
UNION ALL
SELECT 'SOS audio bucket is private',
  EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'sos-audio' AND public = false)
UNION ALL
SELECT 'Four requested categories have one free and three pro items',
  count(*) = 4 AND bool_and(free_count = 1 AND pro_count = 3)
FROM (
  SELECT c.slug, count(*) FILTER (WHERE i.is_free) AS free_count,
    count(*) FILTER (WHERE NOT i.is_free) AS pro_count
  FROM public.sos_categories c JOIN public.sos_items i ON i.category_id = c.id
  WHERE c.slug IN ('craving-sucre', 'soiree', 'stress', 'fatigue')
  GROUP BY c.slug
) catalogue;