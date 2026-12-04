# Konsep Web Kamus Aceh–Indonesia

## Arah Produk

Web ini menjadi kamus digital berbasis komunitas untuk mencari lema Aceh–Indonesia, membaca makna dan konteks, melihat sumber scan, serta membantu pengguna berkontribusi melalui koreksi, usulan lema, dan verifikasi data.

Prinsip utama:

1. **Sumber tetap dapat diaudit.** Setiap lema memiliki sumber jilid, halaman PDF, halaman cetak, provenance, confidence, dan riwayat perubahan.
2. **Kontributor tidak langsung menimpa data.** Edit masuk sebagai usulan dan menunggu review sesuai peran.
3. **Homonim dipisahkan.** Contoh `¹blèk` dan `²blèk` menjadi record berbeda, bukan digabung menjadi satu arti.
4. **Bentuk asli dan diakritik dipertahankan.** Bentuk pencarian tanpa diakritik menjadi field bantu, bukan pengganti bentuk sumber.
5. **Peringkat menghargai kualitas.** Poin utama berasal dari kontribusi yang disetujui, bukan sekadar jumlah edit.
6. **Setiap halaman dapat dibuka sendiri.** Tahap awal menggunakan file HTML tunggal; CSS dan JavaScript berada di dalam file masing-masing.

## Peran Pengguna

### Pengunjung

- Mencari lema.
- Membaca arti, contoh, homonim, dan catatan sumber.
- Melihat profil kontributor.
- Melihat peringkat publik.
- Belum dapat mengedit sebelum masuk akun.

### Kontributor

- Mengusulkan koreksi OCR.
- Mengusulkan arti, contoh, pelafalan, atau kelas kata.
- Mengunggah atau menautkan bukti halaman scan.
- Melihat status usulannya.
- Melihat kontribusi dan riwayat pribadi.

### Reviewer

- Memeriksa usulan berdasarkan scan sumber.
- Menyetujui, menolak, meminta perbaikan, atau menggabungkan usulan.
- Memberi catatan keputusan.
- Menjaga agar tidak terjadi duplikasi lema.

### Editor Utama

- Mengelola struktur data dan batch.
- Memperbaiki konflik antar-usulan.
- Mengubah status staging/verified/published.
- Meninjau audit kelengkapan dan provenance.

### Admin

- Mengelola akun, peran, kategori, dan pengaturan web.
- Menangani laporan penyalahgunaan.
- Mengelola backup dan kebijakan akses.

## Navigasi Utama

- **Beranda** — pencarian cepat dan pengantar proyek.
- **Jelajah Kamus** — daftar lema berdasarkan alfabet, jilid, status, dan kelas kata.
- **Kontributor** — daftar orang yang membantu proyek.
- **Peringkat** — peringkat kontribusi berdasarkan periode dan kualitas.
- **Riwayat** — perubahan data yang dapat ditelusuri.
- **Tentang Proyek** — metodologi OCR, verifikasi visual, dan provenance.
- **Profil** — kontribusi dan reputasi pengguna.

## Struktur File HTML Tunggal

Semua file berikut berdiri sendiri. Tidak ada keharusan memuat CSS atau JavaScript eksternal lokal.

```text
kamusaceh/
├── kamus-aceh-homepage.html
├── kamus-aceh-word-blek.html
├── kamus-aceh-jelajah.html
├── kamus-aceh-search.html
├── kamus-aceh-login.html
├── kamus-aceh-register.html
├── kamus-aceh-dashboard.html
├── kamus-aceh-contributors.html
├── kamus-aceh-contributor-profile.html
├── kamus-aceh-leaderboard.html
├── kamus-aceh-edit-entry.html
├── kamus-aceh-submit-contribution.html
├── kamus-aceh-contribution-detail.html
├── kamus-aceh-history.html
├── kamus-aceh-history-detail.html
├── kamus-aceh-review-queue.html
├── kamus-aceh-review-detail.html
├── kamus-aceh-audit.html
├── kamus-aceh-about.html
├── kamus-aceh-methodology.html
├── kamus-aceh-settings.html
└── README-STRUKTUR.md
```

## Fungsi Setiap File

### 1. `kamus-aceh-homepage.html`

Halaman utama publik. Berisi identitas Kamus Aceh–Indonesia, pencarian utama, kata pilihan, statistik proyek, kontribusi terbaru, dan ajakan untuk ikut membantu.

### 2. `kamus-aceh-word-blek.html`

Contoh halaman detail satu lema. Menampilkan dua homonim `¹blèk` dan `²blèk`, arti, contoh, diakritik, status verifikasi, provenance, dan perubahan terakhir.

### 3. `kamus-aceh-jelajah.html`

Daftar seluruh lema dengan filter:

- huruf awal;
- jilid;
- halaman;
- kelas kata;
- status staging/verified/published;
- ada atau tidaknya contoh;
- tingkat confidence.

### 4. `kamus-aceh-search.html`

Halaman hasil pencarian. Memisahkan hasil berdasarkan:

- kecocokan bentuk Aceh;
- kecocokan search form;
- kecocokan terjemahan Indonesia;
- homonim;
- lema terkait.

### 5. `kamus-aceh-login.html`

Halaman masuk pengguna. Tahap konsep dapat menyediakan email/username dan kata sandi. Opsi OAuth dapat ditambahkan saat backend tersedia.

### 6. `kamus-aceh-register.html`

Pendaftaran kontributor baru, persetujuan aturan kontribusi, nama tampilan, dan pilihan visibilitas profil.

### 7. `kamus-aceh-dashboard.html`

Ringkasan pengguna setelah masuk:

- usulan aktif;
- usulan disetujui;
- usulan perlu diperbaiki;
- poin reputasi;
- notifikasi reviewer;
- pintasan tambah kontribusi.

### 8. `kamus-aceh-contributors.html`

Daftar kontributor dengan avatar/inisial, nama tampilan, jumlah usulan disetujui, tingkat akurasi, kontribusi terbaru, dan lencana.

### 9. `kamus-aceh-contributor-profile.html`

Profil publik satu kontributor:

- nama dan bio;
- wilayah atau minat bahasa, bila dipilih untuk ditampilkan;
- lencana;
- total kontribusi;
- tingkat penerimaan;
- grafik aktivitas;
- daftar kontribusi terbaru;
- riwayat penghargaan.

### 10. `kamus-aceh-leaderboard.html`

Peringkat kontribusi dengan tab:

- minggu ini;
- bulan ini;
- sepanjang waktu;
- reviewer terbaik;
- koreksi OCR terbaik;
- kontributor contoh terbaik.

Peringkat tidak hanya memakai jumlah edit. Formula konseptual:

```text
poin = kontribusi disetujui
     + bonus bukti scan yang lengkap
     + bonus koreksi yang bertahan tanpa revisi
     + bonus review berkualitas
     - penalti usulan duplikat atau terbukti salah
```

### 11. `kamus-aceh-edit-entry.html`

Form edit satu lema. Field yang dapat diusulkan:

- original/raw OCR;
- verified headword;
- search form;
- homonym number;
- kelas kata;
- arti;
- contoh;
- diakritik;
- catatan ketidakpastian;
- halaman sumber;
- alasan perubahan;
- bukti visual.

Form harus menampilkan nilai lama dan nilai usulan berdampingan. Tombol akhir berbunyi **Ajukan untuk ditinjau**, bukan **Simpan langsung**.

### 12. `kamus-aceh-submit-contribution.html`

Form kontribusi umum untuk:

- lema baru;
- koreksi arti;
- contoh penggunaan;
- koreksi OCR;
- informasi dialek;
- rujukan sumber.

Sistem menampilkan peringatan duplikasi sebelum usulan dikirim.

### 13. `kamus-aceh-contribution-detail.html`

Detail satu usulan kontribusi:

- perubahan sebelum/sesudah;
- pengusul;
- tanggal;
- bukti;
- komentar reviewer;
- status;
- timeline keputusan.

### 14. `kamus-aceh-history.html`

Riwayat perubahan publik. Filter berdasarkan lema, kontributor, tipe perubahan, jilid, tanggal, status, dan reviewer.

### 15. `kamus-aceh-history-detail.html`

Perbandingan versi satu perubahan dengan tampilan diff:

- nilai sebelum;
- nilai sesudah;
- alasan;
- provenance;
- siapa yang mengubah;
- siapa yang menyetujui;
- tautan ke scan.

### 16. `kamus-aceh-review-queue.html`

Antrean reviewer berisi usulan yang menunggu pemeriksaan, diurutkan berdasarkan prioritas, umur antrean, confidence, dan potensi duplikasi.

### 17. `kamus-aceh-review-detail.html`

Workspace reviewer dengan panel:

- scan sumber;
- OCR mentah;
- nilai aktif;
- usulan kontributor;
- catatan koreksi;
- tombol setujui/tolak/minta perbaikan/duplikasi;
- kolom alasan keputusan.

### 18. `kamus-aceh-audit.html`

Dashboard audit kelengkapan:

- halaman sudah diproses;
- lema kandidat;
- lema belum diverifikasi;
- entri tanpa provenance;
- entri tanpa sense;
- kemungkinan duplikasi;
- karakter terlarang seperti `ü` atau `ù` pada field aktif;
- status audit terakhir.

### 19. `kamus-aceh-about.html`

Penjelasan tujuan proyek, sejarah sumber, tim, kontribusi komunitas, dan lisensi data.

### 20. `kamus-aceh-methodology.html`

Penjelasan teknis yang mudah dipahami tentang:

1. OCR awal.
2. Pemeriksaan visual scan.
3. Pemisahan raw OCR, verified, dan search form.
4. Penanganan diakritik.
5. Pemisahan homonim.
6. Provenance dan correction log.
7. Review dan audit.

### 21. `kamus-aceh-settings.html`

Pengaturan pengguna:

- nama tampilan;
- bio;
- avatar atau inisial;
- bahasa antarmuka;
- notifikasi;
- visibilitas kontribusi;
- preferensi tampilan.

## Struktur Data Konseptual

Walaupun tahap awal memakai HTML tunggal, setiap file sebaiknya mengikuti bentuk data yang sama.

### Entry

```text
entry_id
volume
letter_section
raw_ocr
verified_headword
search_form
homonym_no
part_of_speech
status
confidence
source_pdf_page
printed_page
created_at
updated_at
```

### Sense

```text
sense_id
entry_id
sense_no
definition_original
definition_verified
examples
usage_notes
confidence
status
```

### Provenance

```text
provenance_id
entry_id
source_file_id
source_pdf_page
printed_page
scan_reference
verification_method
verified_by
verified_at
```

### Contribution

```text
contribution_id
entry_id
contributor_id
change_type
before_value
proposed_value
reason
source_evidence
status
reviewer_id
review_note
created_at
reviewed_at
```

### Contributor

```text
contributor_id
display_name
username
bio
avatar_or_initials
role
reputation_score
approved_count
accuracy_rate
joined_at
last_active_at
```

### Audit Log

```text
audit_id
run_id
entity_type
entity_id
action
operator
old_value
new_value
reason
created_at
```

## Status Data

Status entri:

- `candidate` — ditemukan dari OCR atau import awal.
- `staging` — sudah memiliki struktur tetapi belum final.
- `verified` — sudah dicocokkan dengan scan.
- `published` — boleh tampil sebagai data utama publik.
- `needs_review` — ada konflik atau ketidakpastian.
- `deprecated` — tidak digunakan, tetapi tetap disimpan sebagai histori.

Status kontribusi:

- `draft`;
- `submitted`;
- `under_review`;
- `approved`;
- `rejected`;
- `needs_revision`;
- `merged_as_duplicate`.

## Alur Edit yang Disarankan

```text
Pengguna membuka lema
        ↓
Klik "Usulkan perubahan"
        ↓
Form menampilkan nilai aktif + nilai usulan
        ↓
Sistem mencari kemungkinan duplikasi
        ↓
Pengguna menambahkan alasan dan bukti scan
        ↓
Usulan berstatus submitted
        ↓
Reviewer memeriksa scan dan riwayat
        ↓
Approved / Rejected / Needs revision / Merged duplicate
        ↓
Audit log tercatat
        ↓
Profil dan peringkat kontributor diperbarui
```

## Konsep Peringkat dan Lencana

Lencana tidak boleh hanya berdasarkan banyaknya kiriman. Contoh lencana:

- **Penjaga Diakritik** — banyak koreksi diakritik yang disetujui.
- **Pembaca Scan** — banyak verifikasi visual dengan provenance lengkap.
- **Penjaga Homonim** — berhasil mencegah atau menggabungkan duplikasi homonim dengan benar.
- **Pemberi Contoh** — contoh pemakaian berkualitas dan disetujui.
- **Reviewer Teliti** — keputusan review konsisten dan jarang dibatalkan.
- **Kontributor Awal** — membantu batch awal digitalisasi.

## Urutan Implementasi Setelah Konsep Disetujui

### Fase 1 — Publik

1. Beranda.
2. Detail lema dua homonim.
3. Jelajah kamus.
4. Hasil pencarian.
5. Tentang dan metodologi.

### Fase 2 — Kontributor

1. Login dan register.
2. Dashboard.
3. Profil kontributor.
4. Form usul kontribusi.
5. Detail kontribusi.

### Fase 3 — Review dan Audit

1. Antrean review.
2. Detail review dengan diff.
3. Riwayat perubahan.
4. Audit kelengkapan.
5. Peringkat dan lencana.

### Fase 4 — Integrasi Data

1. Membaca data `entries`, `senses`, `provenance`, `corrections`, dan `audit_log`.
2. Menghubungkan halaman detail ke ID stabil.
3. Menambahkan autentikasi dan hak akses.
4. Menyimpan usulan kontribusi.
5. Menjalankan workflow review dan audit secara nyata.

## Batasan Tahap Konsep

- Belum ada database atau autentikasi nyata.
- Belum ada edit yang benar-benar menyimpan perubahan.
- Belum ada perhitungan peringkat produksi.
- Data pada HTML hanya contoh terkurasi.
- Semua halaman tetap dapat dibuat dan diuji sebagai file tunggal sebelum backend diaktifkan.
