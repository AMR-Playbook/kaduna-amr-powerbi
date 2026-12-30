#!/usr/bin/env python3
"""Copy the figures made by kaduna-amr-python into the web report.

    python3 web/update_data.py ../kaduna-amr-python/reports/dashboard_data.json
"""
import json
import sys
from pathlib import Path

source = Path(sys.argv[1] if len(sys.argv) > 1 else "../kaduna-amr-python/reports/dashboard_data.json")
data = json.loads(source.read_text(encoding="utf-8"))
if data.get("synthetic") is not True:
    sys.exit("Refused: this report says SYNTHETIC on every page, and the data is not marked synthetic.")
out = Path(__file__).resolve().parent / "data.js"
out.write_text("// SYNTHETIC practice data. Made by kaduna-amr-python. Do not edit.\nwindow.AMR=" +
               json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")
print(f"{out.name}: {out.stat().st_size / 1024:.0f} KB")
