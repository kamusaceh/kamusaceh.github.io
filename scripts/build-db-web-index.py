#!/usr/bin/env python3
"""Build a compact, browser-safe index from the repository's canonical DB JSON tables.

Only public lexical content and aggregate data-quality counts are emitted. Internal
operator IDs, emails, run IDs, raw audit records, notes, file IDs, and source quotes
are intentionally excluded.
"""
from __future__ import annotations

import json
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TABLES = ROOT / "db" / "tabel"
OUTPUT = ROOT / "db" / "web-index.json"


def read_rows(name: str) -> list[dict]:
    path = TABLES / f"{name}.json"
    if not path.exists():
        return []
    payload = json.loads(path.read_text(encoding="utf-8"))
    return payload if isinstance(payload, list) else []


def safe_text(value) -> str:
    if value is None:
        return ""
    return str(value).strip()


def bool_value(value) -> bool:
    if isinstance(value, bool):
        return value
    return safe_text(value).lower() in {"true", "1", "yes", "ya"}


def status_counts(rows: list[dict], field: str = "status") -> dict[str, int]:
    result = Counter(safe_text(row.get(field)) or "unknown" for row in rows)
    return dict(sorted(result.items()))


def main() -> None:
    source_entries = read_rows("entries")
    source_senses = read_rows("senses")
    source_examples = read_rows("examples")
    source_references = read_rows("references")
    corrections = read_rows("corrections")
    uncertainties = read_rows("uncertainties")
    contributions = read_rows("contributions")
    leaderboard = read_rows("leaderboard")
    notifications = read_rows("notifications")
    user_events = read_rows("user_events")
    users = read_rows("users")

    senses_by_entry: dict[str, list[dict]] = defaultdict(list)
    for row in source_senses:
        senses_by_entry[safe_text(row.get("entry_id"))].append({
            "no": safe_text(row.get("sense_no")),
            "definition": safe_text(row.get("definition_verified")) or safe_text(row.get("definition_raw")),
            "status": safe_text(row.get("status")) or "unknown",
            "confidence": safe_text(row.get("confidence")) or "unknown",
            "domain": safe_text(row.get("domain")),
            "label": safe_text(row.get("label")),
        })
    for items in senses_by_entry.values():
        items.sort(key=lambda x: (int(float(x["no"])) if x["no"].replace(".", "", 1).isdigit() else 9999, x["no"]))

    examples_by_entry: dict[str, list[dict]] = defaultdict(list)
    for row in source_examples:
        examples_by_entry[safe_text(row.get("entry_id"))].append({
            "aceh": safe_text(row.get("example_verified")) or safe_text(row.get("example_raw")),
            "indonesian": safe_text(row.get("translation_verified")) or safe_text(row.get("translation_raw")),
            "status": safe_text(row.get("status")) or "unknown",
            "confidence": safe_text(row.get("confidence")) or "unknown",
        })

    references_by_entry: dict[str, list[dict]] = defaultdict(list)
    for row in source_references:
        source_id = safe_text(row.get("source_entry_id"))
        if source_id:
            references_by_entry[source_id].append({
                "target": safe_text(row.get("target_text")),
                "relation": safe_text(row.get("relation")),
                "status": safe_text(row.get("resolution_status")) or "unknown",
            })

    entries = []
    for row in source_entries:
        entry_id = safe_text(row.get("entry_id"))
        if not entry_id:
            continue
        headword = safe_text(row.get("headword_verified")) or safe_text(row.get("headword_original"))
        entries.append({
            "id": entry_id,
            "word": headword,
            "original": safe_text(row.get("headword_original")),
            "search": safe_text(row.get("search_form")) or headword,
            "homonym": safe_text(row.get("homonym_no")),
            "pos": safe_text(row.get("part_of_speech")),
            "volume": safe_text(row.get("volume_id")),
            "pageStart": safe_text(row.get("page_start")),
            "pageEnd": safe_text(row.get("page_end")),
            "status": safe_text(row.get("status")) or "unknown",
            "confidence": safe_text(row.get("confidence")) or "unknown",
            "needsVisualCheck": bool_value(row.get("needs_visual_check")),
            "jawi": safe_text(row.get("jawi")),
            "senses": senses_by_entry.get(entry_id, []),
            "examples": examples_by_entry.get(entry_id, []),
            "references": references_by_entry.get(entry_id, []),
        })

    # Stable alpha/homonym ordering makes UI results deterministic and supports paging.
    entries.sort(key=lambda x: (x["search"].casefold(), x["homonym"], x["id"]))
    letter_index = json.loads((ROOT / "db" / "lema" / "indeks.json").read_text(encoding="utf-8"))
    letter_counts = letter_index.get("huruf", {})
    real_users = [u for u in users if safe_text(u.get("auth_provider")) != "demo_ui" and safe_text(u.get("status")) == "active"]

    metadata = {
        "source": "db/tabel/*.json",
        "entries": len(entries),
        "entriesByStatus": status_counts(source_entries),
        "senses": len(source_senses),
        "sensesByStatus": status_counts(source_senses),
        "examples": len(source_examples),
        "examplesByStatus": status_counts(source_examples),
        "corrections": len(corrections),
        "correctionsByStatus": status_counts(corrections),
        "uncertainties": len(uncertainties),
        "uncertaintiesByStatus": status_counts(uncertainties, "resolution_status"),
        "letters": dict(sorted(letter_counts.items())),
        "community": {
            "contributions": len(contributions),
            "leaderboard": len(leaderboard),
            "notifications": len(notifications),
            "userEvents": len(user_events),
            "activeNonDemoUsers": len(real_users),
        },
        "qualityNotice": "Status entri, makna, dan contoh adalah bidang terpisah. Makna/contoh staging belum terverifikasi.",
    }
    payload = {"metadata": metadata, "entries": entries}
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Wrote {OUTPUT.relative_to(ROOT)}: {len(entries)} entries, {OUTPUT.stat().st_size:,} bytes")
    print(json.dumps(metadata, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
