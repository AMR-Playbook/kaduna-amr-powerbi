-- The value every Power BI measure must return, worked out from the database.
-- Run against a database built by kaduna-amr-sql:
--   psql -X -d kaduna_amr -At -F ' | ' -f measures/expected.sql
-- tests/check_validation.py compares the output with measures/validation.md.
WITH t AS (SELECT * FROM v_ast_results), i AS (SELECT * FROM v_isolates),
cell AS (
  SELECT organism_clean o, antibiotic a, year y, count(*) n, count(*) FILTER (WHERE result = 'R') r,
         count(*) FILTER (WHERE result = 'S') s FROM t GROUP BY 1, 2, 3),
picks (k, o, a) AS (VALUES (1, 'Escherichia coli', 'Ceftriaxone'), (2, 'Klebsiella pneumoniae', 'Meropenem'),
  (3, 'Staphylococcus aureus', 'Cefoxitin (MRSA screen)'), (4, 'Escherichia coli', 'Amikacin'),
  (5, 'Salmonella Typhi', 'Ciprofloxacin')),
urine AS (SELECT * FROM t WHERE specimen = 'Urine' AND year = 2025),
small AS (SELECT count(*) n FROM t WHERE organism_clean = 'Salmonella Typhi' AND antibiotic = 'Ceftriaxone'
          AND hospital_code = 'HOSP-D' AND year = 2024),
out (n, measure, filters, value) AS (
  SELECT 1, 'Tests', 'none', count(*)::text FROM t UNION ALL
  SELECT 2, 'Isolates', 'none', count(DISTINCT isolate_id)::text FROM t UNION ALL
  SELECT 3, 'Resistant', 'none', count(*) FILTER (WHERE result = 'R')::text FROM t UNION ALL
  SELECT 4, 'Susceptible', 'none', count(*) FILTER (WHERE result = 'S')::text FROM t UNION ALL
  SELECT 5, 'Pct Resistant', 'none (the total row)', round(100.0 * count(*) FILTER (WHERE result = 'R') / count(*), 2) || '%' FROM t UNION ALL
  SELECT 5 + row_number() OVER (ORDER BY hospital_code), 'Pct Resistant', hospital_code,
         round(100.0 * count(*) FILTER (WHERE result = 'R') / count(*), 2) || '% of ' || count(*) FROM t GROUP BY hospital_code UNION ALL
  SELECT 9 + k, 'Resistant, Tests, Pct Resistant', o || ', ' || a || ', 2024',
         r || ', ' || n || ', ' || round(100.0 * r / n, 1) || '%' FROM picks JOIN cell USING (o, a) WHERE y = 2024 UNION ALL
  SELECT 15, 'Cell Label', 'Escherichia coli, Ceftriaxone, 2024', round(100.0 * s / n) || '% (' || n || ')'
    FROM cell WHERE o = 'Escherichia coli' AND a = 'Ceftriaxone' AND y = 2024 UNION ALL
  SELECT 16, 'Cell Label, Small Sample', 'Salmonella Typhi, Ceftriaxone, HOSP-D, 2024', '— (' || n || '), 1' FROM small UNION ALL
  SELECT 17, 'MDR Rate', 'none', round(100.0 * count(*) FILTER (WHERE mdr_flag = 'Yes') / count(*), 2) || '%' FROM i UNION ALL
  SELECT 18, 'MDR Rate', 'ICU', round(100.0 * count(*) FILTER (WHERE mdr_flag = 'Yes') / count(*), 2) || '%' FROM i WHERE ward = 'ICU' UNION ALL
  SELECT 19, 'Avg Turnaround', 'none', round(avg(turnaround_days), 3)::text FROM i UNION ALL
  SELECT 20, 'P90 Turnaround', 'none', (percentile_cont(0.9) WITHIN GROUP (ORDER BY turnaround_days))::text FROM i UNION ALL
  SELECT 21, 'Age Completeness', 'none', round(100.0 * count(age_years) / count(*), 2) || '%' FROM i UNION ALL
  SELECT 22, 'Tests, Tests Last Year', '2025', count(*) FILTER (WHERE year = 2025) || ', ' || count(*) FILTER (WHERE year = 2024) FROM t UNION ALL
  SELECT 23, 'Tested Share', 'Linezolid, Urine, 2025',
         round(100.0 * count(*) FILTER (WHERE antibiotic = 'Linezolid') / count(DISTINCT isolate_id), 1) || '%' FROM urine UNION ALL
  SELECT 24, 'Tested Share', 'Nitrofurantoin, Urine, 2025',
         round(100.0 * count(*) FILTER (WHERE antibiotic = 'Nitrofurantoin') / count(DISTINCT isolate_id), 1) || '%' FROM urine UNION ALL
  SELECT 25, 'First Date, Last Date', 'none', min(collection_date) || ', ' || max(collection_date) FROM t UNION ALL
  SELECT 26, 'Rows in Date', 'none', (DATE '2026-12-31' - DATE '2020-01-01' + 1)::text
)
SELECT n, measure, filters, value FROM out ORDER BY n;
