#!/usr/bin/env python3
"""Validate data/ageneco-state.json (card 28, data half).

The clone carries only the built docs/ bundle, not UI source, so this
checks what can be checked honestly: unique ids, tri-state values
(NOW/TBD/TBA only), and name/status present on every component.
Prints state counts so recorded-vs-verified claims can be eyeballed.
Exits non-zero on any failure. Usage: python3 scripts/validate-state.py [root]
"""
import json
import sys
from collections import Counter
from pathlib import Path

STATES = {"NOW", "TBD", "TBA"}
TIERS = {"A", "B", "C", "D", "E", "F"}


def main() -> int:
    root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent
    try:
        data = json.loads((root / "data" / "ageneco-state.json").read_text())
    except Exception as e:  # noqa: BLE001
        print(f"FAIL: data/ageneco-state.json unreadable: {e}")
        return 1
    components = data.get("components")
    if not isinstance(components, list) or not components:
        print("FAIL: 'components' must be a non-empty list")
        return 1
    errors, seen = [], set()
    for c in components:
        label = c.get("name") or f"id={c.get('id')}"
        if c.get("id") in seen:
            errors.append(f"{label}: duplicate id {c.get('id')}")
        seen.add(c.get("id"))
        if c.get("state") not in STATES:
            errors.append(f"{label}: state {c.get('state')!r} not in NOW/TBD/TBA")
        for f in ("name", "status", "tier"):
            if not str(c.get(f, "")).strip():
                errors.append(f"{label}: missing {f}")
        if c.get("tier") not in TIERS:
            errors.append(f"{label}: tier {c.get('tier')!r} not in A-F")
        if not str(c.get("oneLiner", "")).strip():
            errors.append(f"{label}: missing oneLiner")
    if not str(data.get("snapshot", "")).strip():
        errors.append("missing snapshot date (provenance must be labelled)")
    counts = Counter(c.get("state") for c in components)
    print(f"{len(components)} components: " +
          ", ".join(f"{s}={counts.get(s, 0)}" for s in ("NOW", "TBD", "TBA")))
    # Metadata/verification honesty summary (WP3/WP4): printed, not fatal —
    # missing metadata is a known gap, structural breakage is the failure.
    missing_lv = sum(1 for c in components if not str(c.get("lastVerified", "")).strip())
    range_lv = sum(1 for c in components if "/" in str(c.get("lastVerified", "")))
    print(f"lastVerified: {missing_lv} missing, {range_lv} ambiguous date-range "
          f"(recorded, not verified); links missing "
          f"{sum(1 for c in components if not str(c.get('links','')).strip())}/{len(components)}, "
          f"dependencies missing "
          f"{sum(1 for c in components if not str(c.get('dependencies','')).strip())}/{len(components)}")
    if errors:
        print(f"FAIL: {len(errors)} problem(s)")
        for e in errors:
            print(f"  - {e}")
        return 1
    print("OK: ids unique, states tri-state only, name/status/tier present")
    return 0


if __name__ == "__main__":
    sys.exit(main())
