# Kamus Aceh

Situs Kamus Aceh–Indonesia yang dipublikasikan melalui GitHub Pages dan terhubung ke backend Google Apps Script.

## Struktur aktif

- `index.html` — beranda versi aktif.
- `config.js` — konfigurasi endpoint Apps Script untuk data, login, dan perubahan entri.
- `entri/` — halaman detail lema.
- `huruf/`, `kontributor/`, `profil/`, `riwayat/`, dan `peugot/` — modul kamus aktif.
- `demo/` — salinan versi demo visual sebelumnya.
- `proyek-lain/kamus-aceh-lama/` — arsip sumber dan materi lama.

## Menjalankan lokal

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000/`.

## Catatan backend

Website menggunakan endpoint Google Apps Script yang ditetapkan di `config.js`. Endpoint harus terhubung ke Google Spreadsheet kamus agar aksi `data`, login, dan perubahan entri bekerja penuh.
