# Google Apps Script baca umum

File [`Code-baca-umum.gs`](../Code-baca-umum.gs) adalah API **baca dan edit** berbasis cell/range. Skrip tidak memakai `SpreadsheetApp.getActive()`; skrip hanya membaca atau mengedit range yang dikirim dalam permintaan.

## Pemasangan

1. Buat project Apps Script baru, lalu tempel seluruh isi `Code-baca-umum.gs`.
2. Deploy sebagai **Web app**.
3. Pilih **Execute as: Me** dan akses **Anyone**.
4. Pastikan akun pemilik deployment memiliki akses baca ke spreadsheet sumber.
5. Jangan masukkan Spreadsheet ID ke dalam kode. ID diberikan melalui permintaan URL.

## Permintaan

```text
URL_APPS_SCRIPT/exec?aksi=ping
URL_APPS_SCRIPT/exec?aksi=data&spreadsheetId=ID_SPREADSHEET&sheet=Entri&riwayatSheet=Riwayat
URL_APPS_SCRIPT/exec?aksi=data&id=ID_SPREADSHEET&cell=Entri!A1:Z1000
URL_APPS_SCRIPT/exec?aksi=data&id=ID_SPREADSHEET&cell=Sheet1!B2:F20&format=raw
```

Parameter yang tersedia:

- `spreadsheetId` atau `id`: ID spreadsheet, opsional jika memakai folder.
- `folderId`: ID folder Drive induk tempat file DB berada.
- `fileName` atau `namaFile`: nama file Google Spreadsheet di dalam folder. Wajib bila folder berisi lebih dari satu Spreadsheet.
- `cell` atau `range`: referensi A1 dari permintaan, misalnya `Entri!A1:Z1000`. Jika parameter ini dipakai, respons langsung berisi `values` mentah sehingga cocok untuk spreadsheet dengan struktur apa pun.
- `sheet` atau `entriSheet`: nama sheet entri, default `Entri`; dipakai saat `cell=all` atau mode kompatibel kamus.
- `riwayatSheet`: nama sheet riwayat, default `Riwayat`. Isi `none` bila tidak ada riwayat.
- `limit` atau `batas`: jumlah baris maksimum yang dibaca; default 10.000 dan maksimum 50.000.
- `aksi`: `ping`, `data`, atau `kontributor`.

Contoh jika URL deployment adalah `https://script.google.com/macros/s/DEPLOYMENT_ID/exec`:

```text
https://script.google.com/macros/s/DEPLOYMENT_ID/exec?aksi=data&spreadsheetId=1abcDEFghiJKLmnopQRStuvWxyz1234567890&sheet=Entri&riwayatSheet=Riwayat
```

Jika nama spreadsheet atau sheet mengandung spasi, URL-encode nilainya, misalnya `Kamus%20Aceh`. Folder harus berisi Google Spreadsheet, bukan file `.xlsx` biasa; buka/konversi file Excel menjadi Google Sheets terlebih dahulu.

## Format kolom

Skrip mengenali beberapa nama kolom umum. Untuk sheet entri, kolom yang paling penting adalah `id` dan salah satu dari `kata_kepala`, `kata`, `lema`, atau `headword`. Kolom lain yang dikenali antara lain `arti_indonesia`/`arti`, `rujukan`, `varian`, `homonim`, `jenis_entri`, `tipe_kata`/`kelas`, `status_qc`, `halaman`, dan `kunci_cari`.

Contoh pasangan contoh kalimat: `contoh_1` dan `arti_1`, `contoh_2` dan `arti_2`, dan seterusnya sampai 25.

Respons `aksi=data` kompatibel dengan situs Kamus Aceh:

```json
{
  "ok": true,
  "entri": [{"id":"A-001","w":"gampong","d":"kampung","x":[]}],
  "riwayat": {}
}
```

## Edit cell

Edit dilakukan memakai `POST` JSON, bukan membuka URL GET:

```json
{
  "aksi": "edit",
  "id": "ID_SPREADSHEET",
  "cell": "Sheet1!B2",
  "value": "teks baru"
}
```

Untuk mengedit beberapa cell sekaligus:

```json
{
  "aksi": "edit",
  "id": "ID_SPREADSHEET",
  "cell": "Sheet1!B2:C3",
  "values": [["a", "b"], ["c", "d"]]
}
```

Tidak ada login bawaan pada skrip ini. Karena itu, endpoint yang mengizinkan edit harus dianggap sensitif: siapa pun yang mengetahui URL deployment dan ID spreadsheet dapat mengubah range yang dikirim. Gunakan deployment terpisah untuk edit atau tambahkan autentikasi Anda sendiri sebelum dipakai produksi. Skrip tidak menyediakan operasi hapus sheet/baris atau penghapusan spreadsheet.
