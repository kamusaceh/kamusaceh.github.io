/**
 * KAMUS ACEH — API BACA DAN EDIT UMUM
 *
 * Skrip ini tidak memakai SpreadsheetApp.getActive(). Data dibaca dan diedit
 * hanya pada cell/range yang dikirim melalui permintaan.
 * Spreadsheet dan sheet ditentukan dari URL permintaan.
 *
 * TERAPKAN
 * 1. Buat project Apps Script mandiri.
 * 2. Tempel seluruh isi file ini.
 * 3. Deploy > New deployment > Web app.
 *    Execute as: Me
 *    Who has access: Anyone
 * 4. Pemilik akun deployment harus memiliki akses baca ke spreadsheet sumber.
 *
 * CONTOH PERMINTAAN
 *   .../exec?aksi=ping
 *   .../exec?aksi=data&id=ID_SPREADSHEET&cell=Entri!A1:Z1000
 *   .../exec?aksi=data&folderId=ID_FOLDER_INDUK&fileName=Nama%20DB&cell=Entri!A1:Z1000
 *   .../exec?aksi=data&id=ID_SPREADSHEET&range=Entri!A1:Z1000
 *   .../exec?aksi=data&id=ID_SPREADSHEET&sheet=Entri&cell=all
 *   POST JSON {"aksi":"edit","id":"ID_SPREADSHEET","cell":"Sheet1!B2","value":"teks baru"}
 *   POST JSON {"aksi":"edit","id":"ID_SPREADSHEET","cell":"Sheet1!B2:C3","values":[["a","b"],["c","d"]]}
 *   .../exec?aksi=kontributor&spreadsheetId=ID_SPREADSHEET&sheet=Entri&riwayatSheet=Riwayat
 *
 * Parameter:
 *   spreadsheetId / id : ID Google Spreadsheet sumber (opsional jika folderId dipakai)
 *   folderId            : ID folder Drive induk (alternatif untuk mencari file)
 *   fileName / namaFile : nama file Google Spreadsheet di folder (wajib bila ada lebih dari satu)
 *   cell / range       : A1 range, misalnya Entri!A1:Z1000; cell=all membaca semua isi sheet
 *   sheet / entriSheet : nama sheet bila cell=all atau bila memakai format kamus (default: Entri)
 *   riwayatSheet       : nama sheet riwayat (default: Riwayat; boleh dikosongkan)
 *   batas / limit      : jumlah baris maksimum, default 10000, maksimum 50000
 *
 * Format respons data kompatibel dengan situs Kamus Aceh:
 *   {ok:true, entri:[{id,w,H,j,c,d,x,r,v,h,p,k,q}], riwayat:{id:[...]}}
 *
 * Aksi edit hanya tersedia lewat POST JSON. Jangan membuka endpoint edit
 * untuk publik tanpa perlindungan tambahan karena siapa pun yang mengetahui URL
 * dapat mengubah cell yang diminta.
 */

var MAX_ROWS = 50000;
var DEFAULT_LIMIT = 10000;
var MAX_EXAMPLES = 25;

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function now_() {
  return Utilities.formatDate(new Date(), 'Asia/Jakarta', "yyyy-MM-dd'T'HH:mm:ssXXX");
}

function param_(e, names, fallback) {
  var p = (e && e.parameter) || e || {};
  for (var i = 0; i < names.length; i++) {
    if (p[names[i]] !== undefined && String(p[names[i]]).trim() !== '') return String(p[names[i]]).trim();
  }
  return fallback;
}

function clean_(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function norm_(value) {
  return clean_(value).toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

function limit_(e) {
  var n = Number(param_(e, ['batas', 'limit'], DEFAULT_LIMIT));
  if (!isFinite(n) || n < 1) n = DEFAULT_LIMIT;
  return Math.min(Math.floor(n), MAX_ROWS);
}

function openSpreadsheet_(e) {
  var id = param_(e, ['spreadsheetId', 'spreadsheetID', 'ssId', 'fileId', 'id'], '');
  if (id) {
    if (!/^[a-zA-Z0-9_-]{20,}$/.test(id)) throw new Error('Spreadsheet ID tidak valid.');
    return SpreadsheetApp.openById(id);
  }
  var folderId = param_(e, ['folderId', 'folderID', 'driveFolderId', 'folder'], '');
  if (!folderId) throw new Error('Isi spreadsheetId atau folderId pada permintaan.');
  if (!/^[a-zA-Z0-9_-]{10,}$/.test(folderId)) throw new Error('Folder ID tidak valid.');
  var folder = DriveApp.getFolderById(folderId);
  var wanted = param_(e, ['fileName', 'namaFile', 'spreadsheetName', 'namaSpreadsheet'], '');
  var files = folder.getFilesByType(MimeType.GOOGLE_SHEETS), found = [];
  while (files.hasNext()) {
    var file = files.next();
    if (!wanted || file.getName() === wanted) found.push(file);
  }
  if (!found.length) throw new Error(wanted ? 'Spreadsheet "' + wanted + '" tidak ditemukan di folder.' : 'Tidak ada Google Spreadsheet di folder.');
  if (found.length > 1 && !wanted) throw new Error('Ada beberapa Spreadsheet di folder. Isi fileName agar tepat.');
  return SpreadsheetApp.openById(found[0].getId());
}

function getSheet_(book, name, optional) {
  name = clean_(name);
  if (!name) return null;
  var sh = book.getSheetByName(name);
  if (!sh && !optional) throw new Error('Sheet "' + name + '" tidak ditemukan.');
  return sh;
}

function readRequestedRange_(book, e) {
  var a1 = param_(e, ['cell', 'range', 'a1'], '');
  var sheetName = param_(e, ['sheet', 'entriSheet', 'sheetName'], '');
  if (!a1 || a1.toLowerCase() === 'all') {
    if (!sheetName) sheetName = book.getSheets()[0].getName();
    var allSheet = getSheet_(book, sheetName, false);
    return { name: sheetName, values: allSheet.getDataRange().getDisplayValues() };
  }
  var bang = a1.indexOf('!');
  if (bang > 0) {
    sheetName = a1.slice(0, bang).replace(/^'(.*)'$/, '$1').replace(/''/g, "'");
    a1 = a1.slice(bang + 1);
  }
  if (!sheetName) sheetName = book.getSheets()[0].getName();
  var sh = getSheet_(book, sheetName, false);
  if (!/^[A-Za-z]+[0-9]+(?::[A-Za-z]+[0-9]+)?$/.test(a1)) throw new Error('Parameter cell/range harus berupa A1, contoh: Entri!A1:Z1000.');
  return { name: sheetName, values: sh.getRange(a1).getDisplayValues() };
}

function readSheet_(sh, maxRows) {
  if (!sh || sh.getLastRow() < 1 || sh.getLastColumn() < 1) return { headers: [], rows: [] };
  var width = sh.getLastColumn();
  var count = Math.min(Math.max(sh.getLastRow() - 1, 0), maxRows);
  var headers = sh.getRange(1, 1, 1, width).getDisplayValues()[0].map(norm_);
  var rows = count ? sh.getRange(2, 1, count, width).getDisplayValues() : [];
  return { headers: headers, rows: rows };
}

function firstCol_(headers, aliases) {
  for (var i = 0; i < aliases.length; i++) {
    var wanted = norm_(aliases[i]);
    var at = headers.indexOf(wanted);
    if (at >= 0) return at;
  }
  return -1;
}

function value_(row, headers, aliases) {
  var at = firstCol_(headers, aliases);
  return at < 0 ? '' : clean_(row[at]);
}

function numberedValue_(row, headers, aliases, number) {
  var names = aliases.map(function (x) { return x + number; });
  return value_(row, headers, names);
}

function entry_(row, headers) {
  var word = value_(row, headers, ['kata_kepala', 'kata', 'lema', 'headword', 'entri', 'word']);
  var d = {
    id: value_(row, headers, ['id', 'kode', 'code', 'nomor']) || word,
    w: word,
    H: value_(row, headers, ['huruf', 'abjad', 'letter']) || norm_(word).replace(/_/g, '').charAt(0).toUpperCase(),
    j: value_(row, headers, ['jenis_entri', 'jenis', 'entry_type', 'type']) || 'kata',
    c: value_(row, headers, ['tipe_kata', 'kelas', 'kelas_kata', 'part_of_speech', 'pos']),
    d: value_(row, headers, ['arti_indonesia', 'arti', 'makna', 'terjemahan', 'indonesia']),
    x: [],
    r: value_(row, headers, ['rujukan', 'lihat', 'referensi', 'reference']),
    v: value_(row, headers, ['varian', 'variasi', 'variant']),
    h: value_(row, headers, ['homonim', 'homonym']),
    p: value_(row, headers, ['halaman', 'page', 'page_number']),
    k: value_(row, headers, ['kunci_cari', 'kata_kunci', 'search_key']),
    q: value_(row, headers, ['status_qc', 'status', 'qc'])
  };
  if (!d.k) d.k = norm_(d.w + ' ' + d.v).replace(/_/g, ' ').trim();

  for (var i = 1; i <= MAX_EXAMPLES; i++) {
    var aceh = numberedValue_(row, headers, ['contoh_', 'contoh', 'example_', 'example'], i);
    var indo = numberedValue_(row, headers, ['arti_', 'arti_contoh_', 'terjemahan_', 'translation_'], i);
    if (aceh || indo) d.x.push({ e: aceh, t: indo });
  }
  return d;
}

function readEntries_(book, e) {
  var name = param_(e, ['sheet', 'entriSheet', 'sheetName'], 'Entri');
  var sh = getSheet_(book, name, false);
  var data = readSheet_(sh, limit_(e));
  if (!data.headers.length) return [];
  var list = [];
  data.rows.forEach(function (row) {
    var d = entry_(row, data.headers);
    if (d.w || d.id) list.push(d);
  });
  return list;
}

function readHistory_(book, e) {
  var name = param_(e, ['riwayatSheet', 'historySheet', 'riwayat'], 'Riwayat');
  if (!name || String(name).toLowerCase() === 'none' || String(name).toLowerCase() === 'kosong') return {};
  var sh = getSheet_(book, name, true);
  if (!sh) return {};
  var data = readSheet_(sh, limit_(e));
  var out = {};
  data.rows.forEach(function (row) {
    var id = value_(row, data.headers, ['id_kata', 'kata_id', 'entry_id', 'id']);
    if (!id) return;
    (out[id] = out[id] || []).push({
      r: value_(row, data.headers, ['id_revisi', 'revision_id', 'revisi']),
      t: value_(row, data.headers, ['waktu', 'tanggal', 'date', 'timestamp']),
      u: value_(row, data.headers, ['username', 'user', 'pengguna', 'oleh']),
      a: value_(row, data.headers, ['aksi', 'action', 'aktivitas']),
      s: value_(row, data.headers, ['ringkasan', 'summary', 'keterangan']),
      b: value_(row, data.headers, ['sebelum', 'before']),
      x: value_(row, data.headers, ['sesudah', 'after']),
      m: value_(row, data.headers, ['membatalkan', 'dibatalkan', 'reverts'])
    });
  });
  return out;
}

function readContributors_(book, e) {
  var entries = readEntries_(book, e);
  var history = readHistory_(book, e), people = {};
  Object.keys(history).forEach(function (id) {
    history[id].forEach(function (h) {
      var u = clean_(h.u);
      if (!u) return;
      if (!people[u]) people[u] = { username: u, n: u, r: 'kontributor', j: '', kata: 0, sunting: 0, verif: 0, streak: 0 };
      if (h.a === 'tambah') people[u].kata++;
      if (h.a === 'sunting') people[u].sunting++;
      if (h.a === 'verif' || h.a === 'verifikasi') people[u].verif++;
    });
  });
  return Object.keys(people).map(function (u) {
    var p = people[u]; p.poin = p.kata * 3 + p.sunting + p.verif * 2; return p;
  });
}

function parseA1_(book, e) {
  var a1 = param_(e, ['cell', 'range', 'a1'], '');
  if (!a1 || a1.toLowerCase() === 'all') throw new Error('Parameter cell/range wajib untuk edit.');
  var sheetName = param_(e, ['sheet', 'sheetName'], '');
  var bang = a1.indexOf('!');
  if (bang > 0) {
    sheetName = a1.slice(0, bang).replace(/^'(.*)'$/, '$1').replace(/''/g, "'");
    a1 = a1.slice(bang + 1);
  }
  if (!sheetName) throw new Error('Nama sheet wajib, misalnya Sheet1!A1.');
  if (!/^[A-Za-z]+[0-9]+(?::[A-Za-z]+[0-9]+)?$/.test(a1)) throw new Error('Parameter cell/range harus berupa A1, contoh: Sheet1!B2:C3.');
  var sh = getSheet_(book, sheetName, false);
  return { sheet: sh, name: sheetName, a1: a1 };
}

function editRequestedRange_(book, q) {
  var target = parseA1_(book, q);
  var values = q.values;
  if (values === undefined) {
    if (q.value === undefined) throw new Error('Isi value atau values untuk edit.');
    target.sheet.getRange(target.a1).setValue(q.value);
  } else {
    if (!Array.isArray(values) || !values.length || !Array.isArray(values[0])) throw new Error('values harus berupa array dua dimensi.');
    var range = target.sheet.getRange(target.a1);
    if (range.getNumRows() !== values.length || range.getNumColumns() !== values[0].length) throw new Error('Ukuran values tidak sama dengan ukuran cell/range.');
    range.setValues(values);
  }
  return { ok: true, sheet: target.name, cell: target.a1, values: target.sheet.getRange(target.a1).getDisplayValues() };
}

function doGet(e) {
  try {
    var action = param_(e, ['aksi', 'action'], 'data').toLowerCase();
    if (action === 'ping') return json_({ ok: true, mode: 'read-write', waktu: now_() });
    var book = openSpreadsheet_(e);
    if (action === 'data') {
      var requested = param_(e, ['cell', 'range', 'a1'], '');
      var format = param_(e, ['format', 'mode'], 'kamus').toLowerCase();
      if (requested || format === 'raw' || format === 'cells') {
        var raw = readRequestedRange_(book, e);
        if (requested || format === 'raw' || format === 'cells') return json_({ ok: true, spreadsheetId: param_(e, ['spreadsheetId', 'spreadsheetID', 'ssId', 'id'], ''), sheet: raw.name, cell: requested || 'all', values: raw.values });
      }
      return json_({ ok: true, entri: readEntries_(book, e), riwayat: readHistory_(book, e) });
    }
    if (action === 'kontributor') return json_({ ok: true, kontributor: readContributors_(book, e) });
    return json_({ ok: false, pesan: 'Aksi tidak dikenal. Gunakan aksi=data, aksi=kontributor, atau aksi=ping.' });
  } catch (err) {
    return json_({ ok: false, pesan: clean_(err.message || err) });
  }
}

function doPost(e) {
  try {
    var q = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var action = param_(q, ['aksi', 'action'], '').toLowerCase();
    if (action !== 'edit' && action !== 'tulis' && action !== 'update') return json_({ ok: false, pesan: 'Gunakan aksi=edit.' });
    var book = openSpreadsheet_(q);
    return json_(editRequestedRange_(book, q));
  } catch (err) {
    return json_({ ok: false, pesan: clean_(err.message || err) });
  }
}
