# Measures

The DAX is in [`measures.dax`](measures.dax). The value each one must return is in [`validation.md`](validation.md).

| Measure | Meaning |
|---|---|
| Tests | Number of test results in the current selection |
| Resistant | How many of those were R |
| Susceptible | How many were S. Intermediate is not counted as susceptible. |
| Pct Resistant | Resistant divided by tests |
| Pct Susceptible | Susceptible divided by tests |
| Isolates | Number of different isolates tested. Never a count of rows, which is about ten times higher. |
| MDR Rate | Share of isolates that resist several drug classes. Ignores an antibiotic slicer. |
| Small Sample | 1 when 1 to 29 were tested |
| Shown Pct Susceptible, Shown Pct Resistant, Shown MDR Rate | The percentage, or nothing when it rests on fewer than 30 |
| Cell Label | The percentage with its count, or a dash with its count when fewer than 30 |
| Cell Colour | Green from 80%, amber from 60%, red below, grey under 30 |
| First Date, Last Date | The dates the numbers cover, for tooltips |
| Tested Share | Share of the chosen isolates that were tested against this drug |
| Page Title | Says which filters are on, so a screenshot explains itself |
| Avg Turnaround | Average days from sample to result |
| P90 Turnaround | Nine in ten results came back within this many days |
| Age Completeness | Share of isolates with an age recorded |
| Tests Last Year | Tests in the same period one year earlier |

## Rules

- Percentages are always measures, never columns. A total then divides the total counts. Averaging four hospital percentages gives a different, wrong number.
- Put the **Shown** versions, **Cell Label** and **Cell Colour** in visuals. Keep the raw percentages for checking.

## Why small samples show a dash

A grey 95% is still read as 95%. A blank cell looks as if nobody tested the drug. So a cell under 30 shows a dash, its count and a grey background: the reader sees that tests exist and that there are too few to trust. The colour is never the only signal.

## Two things to watch

- `Tests Last Year` for 2026 compares January to August with a full 2025 in a yearly total. Compare month by month instead.
- `Cell Colour` rounds first, so a cell that shows 80% is never coloured as 79%.
