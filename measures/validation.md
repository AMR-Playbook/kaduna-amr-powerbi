# Validation

All figures are **synthetic practice data**.

**Expected** is worked out in SQL by [`expected.sql`](expected.sql), from the database built by `kaduna-amr-sql`. That database matches the workbook's answer key and the Python results. **Answer key** is sheet 11, where it holds the same number.

**The Power BI column is empty because the measures have not been run in Power BI Desktop yet.** Fill it in from a plain table visual, with the filters shown. If a number differs, stop and find out why before building a page. Do not copy the expected value across.

| # | Measure | Filters | Expected | Answer key | Power BI | Match? |
|---|---|---|---|---|---|---|
| 1 | Tests | none | 94454 | 94454 | not run | |
| 2 | Isolates | none | 9108 | 9108 | not run | |
| 3 | Resistant | none | 45931 |  | not run | |
| 4 | Susceptible | none | 46037 |  | not run | |
| 5 | Pct Resistant | none (the total row) | 48.63% |  | not run | |
| 6 | Pct Resistant | HOSP-A | 51.24% of 41587 |  | not run | |
| 7 | Pct Resistant | HOSP-B | 46.94% of 22647 |  | not run | |
| 8 | Pct Resistant | HOSP-C | 48.07% of 18618 |  | not run | |
| 9 | Pct Resistant | HOSP-D | 43.48% of 11602 |  | not run | |
| 10 | Resistant, Tests, Pct Resistant | Escherichia coli, Ceftriaxone, 2024 | 201, 326, 61.7% | 201 of 326 | not run | |
| 11 | Resistant, Tests, Pct Resistant | Klebsiella pneumoniae, Meropenem, 2024 | 40, 246, 16.3% | 40 of 246 | not run | |
| 12 | Resistant, Tests, Pct Resistant | Staphylococcus aureus, Cefoxitin (MRSA screen), 2024 | 172, 295, 58.3% | 172 of 295 | not run | |
| 13 | Resistant, Tests, Pct Resistant | Escherichia coli, Amikacin, 2024 | 41, 309, 13.3% | 41 of 309 | not run | |
| 14 | Resistant, Tests, Pct Resistant | Salmonella Typhi, Ciprofloxacin, 2024 | 25, 46, 54.3% | 25 of 46 | not run | |
| 15 | Cell Label | Escherichia coli, Ceftriaxone, 2024 | 36% (326) |  | not run | |
| 16 | Cell Label, Small Sample | Salmonella Typhi, Ceftriaxone, HOSP-D, 2024 | — (6), 1 |  | not run | |
| 17 | MDR Rate | none | 85.74% | 0.8574 | not run | |
| 18 | MDR Rate | ICU | 93.46% | 0.9346 | not run | |
| 19 | Avg Turnaround | none | 3.488 | 3.488 | not run | |
| 20 | P90 Turnaround | none | 5 |  | not run | |
| 21 | Age Completeness | none | 97.76% |  | not run | |
| 22 | Tests, Tests Last Year | 2025 | 15257, 14991 |  | not run | |
| 23 | Tested Share | Linezolid, Urine, 2025 | 16.8% |  | not run | |
| 24 | Tested Share | Nitrofurantoin, Urine, 2025 | 86.2% |  | not run | |
| 25 | First Date, Last Date | none | 2020-01-01, 2026-08-31 |  | not run | |
| 26 | Rows in Date | none | 2557 |  | not run | |

## The total row

Row 5 must be 48.63%. The plain average of the four hospital percentages in rows 6 to 9 is 47.43%. That is already wrong by more than a point, because the hospitals differ in size. The gap can be far larger: a hospital at 90% on 10 tests and one at 50% on 1,000 tests average to 70%, but the true figure is about 50%.

## Checked without Power BI

The [web report](../web) shows the same figures from the Python results. `tests/web_check.mjs` opens it and checks rows 1, 2, 10, 17, 18 and 19 on the screen.
