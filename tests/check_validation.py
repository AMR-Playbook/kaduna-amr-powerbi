"""Checks that need no Power BI: the files agree with each other and with the web data.

    python3 tests/check_validation.py                 files only
    python3 tests/check_validation.py expected.txt    also compare with measures/expected.sql output
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
read = lambda p: (ROOT / p).read_text(encoding="utf-8")

# The expected values, against the web report's own data.
table = {int(c[0]): c for c in ([x.strip() for x in line.strip("|\n ").split("|")]
         for line in read("measures/validation.md").splitlines() if re.match(r"\| \d+ \|", line))}
assert len(table) == 26, "validation.md must have 26 rows"
data = json.loads(read("web/data.js").split("window.AMR=", 1)[1].rstrip().rstrip(";"))
assert data["synthetic"] is True
assert table[1][3] == str(sum(data["n"])) == str(sum(data["monthly"]["tests"]))
assert table[2][3] == str(sum(data["isolates"]["n"]))
assert table[3][3] == str(sum(data["r"])) and table[4][3] == str(sum(data["s"]))
assert table[17][3] == f"{100 * sum(data['mdr']['mdr']) / sum(data['mdr']['n']):.2f}%"
assert table[21][3] == f"{100 * sum(data['turnaround']['aged']) / sum(data['turnaround']['n']):.2f}%"
print("PASS  validation.md agrees with the web report data")

if len(sys.argv) > 1:
    for line in Path(sys.argv[1]).read_text(encoding="utf-8").splitlines():
        n, *rest = line.split(" | ")
        assert table[int(n)][1:4] == rest, f"row {n}: {table[int(n)][1:4]} is not {rest}"
    print("PASS  validation.md agrees with expected.sql")

# Every measure is documented, and every name used in the DAX exists.
dax = re.sub(r"//.*", "", read("measures/measures.dax"))
measures = set(re.findall(r"^(?!VAR )([A-Z][\w ]*?) =", dax, re.M))
docs = read("measures/README.md")
missing = [m for m in measures if m not in docs]
assert not missing, f"not documented: {missing}"
columns = {
    "ast_results": {"isolate_id", "collection_date", "result"},
    "isolates": {"mdr_flag", "turnaround_days", "age_years"}, "dim_specimen": {"specimen"}, "dim_ward": {"ward"},
    "dim_hospital": {"hospital_code"}, "Date": {"Date", "Year"}}
used = re.findall(r"'?(\w+)'?\[([^\]]+)\]", dax)
assert not [u for u in used if u[1] not in columns.get(u[0], set())], "a column in the DAX is not in the model"
bare = set(re.findall(r"(?<![\w'])\[([^\]]+)\]", dax))
assert bare <= measures, f"unknown measure: {bare - measures}"
assert dax.count("(") == dax.count(")")
print(f"PASS  {len(measures)} measures are documented and use known names")

# Real and synthetic figures stay apart.
assert "REAL" in read("web/evidence.html") and "data.js" not in read("web/evidence.html")
assert "SYNTHETIC PRACTICE DATA" in read("web/index.html")
json.loads(read("theme/kaduna-amr.json"))
print("PASS  labels and theme")
