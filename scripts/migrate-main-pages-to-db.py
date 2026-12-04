#!/usr/bin/env python3
"""Replace active application HTML shells with the shared DB-backed renderer.

The allowlist intentionally excludes 404.html, archives, unrelated projects,
and standalone demonstration directories. Entry and public-history detail URLs
are retained as static shells; the shared renderer resolves them against DB IDs.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXCLUDED_DIRS = {"arsip-root", "proyek-lain", "demo-homonim-ama", "peugot", ".git", "node_modules"}
ROUTE_TITLES = {
    "index.html": "Beranda", "home.html": "Beranda", "cari.html": "Pencarian",
    "jelajah.html": "Jelajah", "kata.html": "Detail lema", "dashboard.html": "Dashboard",
    "audit.html": "Mutu data", "perubahan.html": "Koreksi", "riwayat.html": "Riwayat",
    "kontributor.html": "Komunitas", "peringkat.html": "Peringkat", "profil.html": "Profil",
    "kontribusi.html": "Kontribusi", "usulan.html": "Usulan lema", "edit.html": "Penyuntingan",
    "review.html": "Peninjauan", "periksa.html": "Pemeriksaan", "masuk.html": "Masuk",
    "daftar.html": "Pendaftaran", "pengaturan.html": "Pengaturan", "tentang.html": "Tentang",
    "cara-kerja.html": "Cara kerja",
}


def shell(title: str) -> str:
    return f'''<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#126657">
  <meta name="description" content="Kamus Aceh–Indonesia berbasis data DB dengan status lema, makna, dan contoh ditampilkan secara terpisah.">
  <title>{title} — Kamus Aceh–Indonesia</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <script src="/assets/kamus-db-app.js" defer></script>
</head>
<body><div id="app" aria-live="polite"><main><p>Memuat data kamus…</p></main></div></body>
</html>
'''


def main() -> None:
    targets = []
    for path in ROOT.glob("*.html"):
        if path.name == "404.html":
            continue
        targets.append(path)
    for route in ("huruf", "entri", "kontributor", "profil", "riwayat"):
        p = ROOT / route / "index.html"
        if p.exists():
            targets.append(p)
    # Static detail snapshots are now live data-driven routes by entry ID.
    for p in (ROOT / "entri").glob("*/index.html"):
        if p.parent.name != "entri" and p.parent.name not in EXCLUDED_DIRS:
            targets.append(p)
    for route in ("riwayat", "profil"):
        for p in (ROOT / route).glob("*/index.html"):
            if p.parent.name != route:
                targets.append(p)
    targets = sorted(set(targets))
    for path in targets:
        title = ROUTE_TITLES.get(path.name, "Detail kamus")
        if path.parent.name == "entri" and path.name == "index.html":
            title = "Detail lema"
        path.write_text(shell(title), encoding="utf-8")
    print(f"Updated {len(targets)} active application HTML shells")
    for path in targets:
        print(path.relative_to(ROOT))


if __name__ == "__main__":
    main()
