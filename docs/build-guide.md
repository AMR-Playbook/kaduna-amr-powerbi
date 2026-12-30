# Building the report in Power BI Desktop

**Status: no `.pbix` file exists yet.** Power BI Desktop runs only on Windows, and these files were written and checked without it. The numbers each measure must return were worked out in SQL and Python. Whoever builds the report must fill in the last column of [`measures/validation.md`](../measures/validation.md).

A working version of the same pages, without Power BI, is in [`web/`](../web).

## 1. Model

1. Get the seed workbook from [kaduna-amr-sql/seed](https://github.com/AMR-Playbook/kaduna-amr-sql/tree/main/seed).
2. Make one blank query for each block in [`model/queries.pq`](../model/queries.pq). Close and apply.
3. Add the date table from [`model/date_table.dax`](../model/date_table.dax).
4. Make the relationships and settings in [`model/README.md`](../model/README.md).
5. Add the measures from [`measures/measures.dax`](../measures/measures.dax).
6. **View > Themes > Browse** and pick [`theme/kaduna-amr.json`](../theme/kaduna-amr.json).
7. **Stop. Check every row of `measures/validation.md` before making a page.**

## 2. On every synthetic page

- A red box across the top: **SYNTHETIC PRACTICE DATA, NOT FOR CLINICAL USE**. Copy and paste the same box.
- **Insert > Buttons > Navigator > Page navigator**.
- A small text box: "Data: Clean Handoff Pack v2 (synthetic). Period: January 2020 to August 2026."
- Slicers always use the lookup tables, for example `dim_ward[ward]`.

## 3. Antibiogram

1. Matrix. Rows `dim_organism[organism_clean]`, columns `dim_antibiotic[antibiotic]`, values `Cell Label`.
2. **Cell elements > Background colour > fx > Field value > Cell Colour**.
3. Turn off row and column totals. A total across different bacteria has no clinical meaning.
4. Dropdown slicers for hospital, specimen, year and ward. Allow one specimen at a time.
5. Tooltips: `Tests`, `Susceptible`, `First Date`, `Last Date`.
6. **View > Mobile layout**: a specimen slicer, an organism slicer, and a bar chart of `Shown Pct Susceptible` by antibiotic. A 21-column matrix cannot be read on a phone.
7. Check a greyscale screenshot. Every cell must still make sense.

## 4. Which antibiotic first

1. Bar chart. Axis `dim_antibiotic[antibiotic]`, values `Shown Pct Susceptible`, sorted high to low.
2. Legend `aware_category`: Access `#3F9C62`, Watch `#E0A82E`, Reserve `#C94B40`. Also show the group name, so colour is not the only signal.
3. Filters on this visual: `Tests` at least 30, `Tested Share` at least 0.5, and `aware_category` is not `Screening agent`.
4. Copy the chart. In the copy, set `Tested Share` below 0.5 and title it "Tested on fewer than half of these isolates, so not ranked".
5. Title: **fx > Field value > Page Title**.
6. Text box: "Ranked by percent susceptible. At least 30 tested. Access drugs are preferred when they work well enough. This does not advise on treatment."

The `Tested Share` rule is not in the original task. Without it, linezolid comes out on top, because it is tested only on Gram-positive bacteria. That would mislead a prescriber who does not know the germ yet.

## 5. Management

1. Line chart: `Tests` by `Date[Year Month]`. Turn on **Show items with no data**.
2. Table: hospital, `Avg Turnaround`, `P90 Turnaround`, `Isolates`.
3. Bar chart: `Shown MDR Rate` by ward, with the number of isolates in the tooltip.
4. Table: hospital, `Age Completeness`, `Isolates`.

## 6. Evidence

1. Use only the `evidence` table. No slicers, no synthetic visual.
2. A **green** box across the top with the word **REAL** in large text.
3. Cards for the four figures, each with its source underneath.
4. State that the death figures are model estimates quoted from a later review.

## 7. Yearly printed report

`kaduna-amr-python` already makes this as a dated PDF, one page for each hospital, with a file of the counts beside it. If you build it in Power BI as well: **Canvas settings > Custom, 1123 x 794** (A4 on its side), the matrix with `Cell Label`, a page filter for one hospital and one year, and a text box with facility, period, guideline, method and the isolates left out.
