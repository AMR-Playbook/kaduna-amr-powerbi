# Star schema or one flat table?

One flat table would join every test to its isolate: 94,454 rows with the isolate facts repeated. What the practice data shows, checked in SQL:

| Question | Star schema | One flat table, counting rows |
|---|---|---|
| How many isolates? | 9,108 | 94,454 |
| Average turnaround | 3.488 days | 3.488 days. The same here, only because turnaround has nothing to do with how many tests were run |
| Multidrug resistant | 85.74% | 88.28%. Wrong, because isolates with more tests count more often |

The flat table also stores each hospital, organism and drug description on every row, so one typing mistake splits a slicer in two. The star schema stores each once.

**Still to do in Power BI Desktop:** build the flat version in a separate file and note what was harder or slower there. The figures above come from SQL, not from that experiment.
