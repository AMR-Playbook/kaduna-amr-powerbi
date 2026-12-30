# Data model

A star schema with two fact tables that share the same lookup tables.

```mermaid
flowchart LR
    D["Date"] --> T["ast_results<br/>one row per isolate per antibiotic"]
    H["dim_hospital"] --> T
    O["dim_organism"] --> T
    W["dim_ward"] --> T
    S["dim_specimen"] --> T
    A["dim_antibiotic"] --> T
    D --> I["isolates<br/>one row per isolate"]
    H --> I
    O --> I
    W --> I
    S --> I
```

`isolates` is needed because multidrug resistance and turnaround are facts about an isolate, not about a test. It is **not** joined to `ast_results`. Both already hear the same filters from the shared lookups, and a second route between them would make Power BI warn about ambiguity or give wrong numbers.

## Relationships

Every one is many to one, with a **Single** filter direction from the lookup to the fact table.

| From (many) | To (one) |
|---|---|
| `ast_results[collection_date]` | `Date[Date]` |
| `ast_results[hospital_code]` | `dim_hospital[hospital_code]` |
| `ast_results[organism_clean]` | `dim_organism[organism_clean]` |
| `ast_results[ward]` | `dim_ward[ward]` |
| `ast_results[specimen]` | `dim_specimen[specimen]` |
| `ast_results[antibiotic]` | `dim_antibiotic[antibiotic]` |
| `isolates[collection_date]` | `Date[Date]` |
| `isolates[hospital_code]` | `dim_hospital[hospital_code]` |
| `isolates[organism_clean]` | `dim_organism[organism_clean]` |
| `isolates[ward]` | `dim_ward[ward]` |
| `isolates[specimen]` | `dim_specimen[specimen]` |

`dim_antibiotic` filters tests only. An isolate does not belong to one antibiotic, so `MDR Rate` ignores an antibiotic slicer. That is right.

`evidence` stands alone with no relationship to anything, because real figures must never mix with invented ones.

## Settings

- Mark `Date` as the date table, on `Date[Date]`. It has 2,557 rows, 1 January 2020 to 31 December 2026.
- Sort `Date[Month]` by `Date[Month No]`.
- Turn on **Discourage implicit measures** for the model.
- Hide the key columns in both fact tables, so slicers use the lookups. A slicer on `ast_results[ward]` would not filter `isolates`.

## Files

| File | Use |
|---|---|
| [`queries.pq`](queries.pq) | Power Query for every table, with each column type set |
| [`date_table.dax`](date_table.dax) | The date table and its columns |
| [`../measures/measures.dax`](../measures/measures.dax) | Every measure |

None of these has been opened in Power BI Desktop yet. See [the build guide](../docs/build-guide.md).
