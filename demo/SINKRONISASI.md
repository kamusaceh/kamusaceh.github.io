# Sinkronisasi Kamus Aceh

Dokumentasi ini mencatat lokasi resmi proyek dan cara menyamakan salinan GitHub dengan folder kerja di Google Drive.

## Lokasi resmi

- Website: https://kamusaceh.github.io/
- Repository GitHub: https://github.com/kamusaceh/kamusaceh.github.io
- Folder Google Drive induk: https://drive.google.com/drive/folders/1InNzNS6LdcfpqH8d_bjAnJixYGxdfzow
- Folder Google Drive proyek/sinkronisasi: https://drive.google.com/drive/folders/1MmKI_jrX0jpezf9XUuVmTJxfTuaWCviz

## Salinan yang disinkronkan

File halaman utama dan halaman entri disamakan antara repository dan folder Drive. `404.html` juga disimpan di kedua lokasi untuk mendukung rute cantik seperti `/kata/tutok`.

Dokumentasi proyek dan catatan pengembangan berada di repository GitHub. Perubahan pada halaman publik sebaiknya dibuat di repository, divalidasi, lalu disalin ke file pasangan di Drive.

## Riwayat perubahan entri

Setiap kata dapat memiliki riwayat perubahan sendiri. Tautan riwayat ditampilkan dari halaman entri melalui parameter kata, misalnya `perubahan.html?word=tutok`.

## Kebijakan tampilan publik

Halaman publik menampilkan informasi yang membantu pembaca: kata, kelas kata, arti, contoh penggunaan, dan riwayat perubahan. Detail operasional pengelolaan data disimpan dalam dokumentasi dan tidak ditampilkan sebagai keterangan teknis pada halaman entri.
Catatan sumber dan detail internal pada halaman entri hanya ditampilkan setelah pengguna masuk ke akun demo.

## Sinkronisasi terakhir

- Commit GitHub: lihat riwayat commit terbaru pada branch `main`
- File utama: `home.html`, `kata.html`, `masuk.html`, `404.html`
- Folder Drive: tautan di atas
