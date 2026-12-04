(() => {
  'use strict';
  const DATA_URL = '/db/web-index.json';
  const number = n => new Intl.NumberFormat('id-ID').format(Number(n) || 0);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const norm = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('id').trim();
  const statusName = value => ({verified:'Terverifikasi',staging:'Staging · belum diverifikasi',duplicate:'Duplikat',unknown:'Status tidak diketahui',closed:'Ditutup',resolved:'Diselesaikan',open:'Terbuka'})[value] || value || 'Status tidak diketahui';
  const nicePos = value => ({n:'Nomina',a:'Adjektiva',v:'Verba',adv:'Adverbia',pron:'Pronomina',num:'Numeralia',prep:'Preposisi',conj:'Konjungsi',interj:'Interjeksi'})[value] || value || 'Kelas kata belum dicatat';
  const badge = (value, prefix='') => `<span class="db-badge ${value === 'verified' ? 'ok' : value === 'staging' || value === 'open' ? 'warn' : ''}">${esc(prefix)}${esc(statusName(value))}</span>`;
  const entryHref = e => `/kata.html?id=${encodeURIComponent(e.id)}&word=${encodeURIComponent(e.word || e.original)}`;
  const gloss = e => e.senses.map(s => s.definition).filter(Boolean).join('; ') || 'Makna belum tersedia di basis data.';
  const firstExample = e => e.examples.find(x => x.aceh || x.indonesian);
  const searchable = e => [e.word,e.original,e.search,e.pos,...e.senses.flatMap(s=>[s.definition,s.domain,s.label]),...e.examples.flatMap(x=>[x.aceh,x.indonesian])].join(' ').toLocaleLowerCase('id');
  const css = `
    :root{--db-bg:#f2f5f1;--db-paper:#fff;--db-ink:#172f2a;--db-muted:#647771;--db-teal:#126657;--db-line:#dbe5df;--db-orange:#b74e2f;--db-green:#26744a;--db-warn:#8b5714}
    *{box-sizing:border-box}body{margin:0;background:var(--db-bg);color:var(--db-ink);font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}a{color:inherit}.db-shell{max-width:1120px;margin:auto;padding:0 24px}.db-top{display:flex;justify-content:space-between;align-items:center;gap:18px;padding:20px 0;border-bottom:1px solid var(--db-line)}.db-brand{text-decoration:none;font-weight:800;font-size:18px;letter-spacing:-.03em}.db-brand span{display:block;color:var(--db-muted);font-size:11px;font-weight:500;letter-spacing:0}.db-nav{display:flex;flex-wrap:wrap;gap:16px;font-size:13px;color:var(--db-muted)}.db-nav a{text-decoration:none}.db-nav a:hover{color:var(--db-teal)}.db-main{padding:30px 0 56px}.db-hero,.db-panel,.db-card,.db-empty{background:var(--db-paper);border:1px solid var(--db-line);border-radius:12px}.db-hero{padding:32px 34px;margin-bottom:20px}.db-kicker{font:700 10px/1.4 ui-monospace,monospace;letter-spacing:.12em;color:var(--db-orange);text-transform:uppercase}.db-hero h1{font:700 clamp(30px,5vw,48px)/1.08 Georgia,serif;letter-spacing:-.04em;margin:10px 0 12px}.db-lead{color:var(--db-muted);max-width:760px;margin:0}.db-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:16px 0 20px}.db-stat{background:var(--db-paper);border:1px solid var(--db-line);border-radius:10px;padding:16px}.db-stat strong{display:block;color:var(--db-teal);font:700 26px Georgia,serif}.db-stat span{display:block;color:var(--db-muted);font-size:11px;margin-top:4px}.db-panel{padding:22px;margin:14px 0}.db-panel h2{font:700 23px Georgia,serif;margin:0 0 12px}.db-panel h3{font:700 18px Georgia,serif;margin:0 0 8px}.db-panel p{color:var(--db-muted);margin:8px 0}.db-search{display:flex;gap:9px;margin-top:18px}.db-search input,.db-select{min-width:0;flex:1;border:1px solid #c7d7ce;border-radius:7px;background:#fff;padding:12px 14px;font:inherit;color:var(--db-ink)}.db-button{border:0;border-radius:7px;background:var(--db-teal);color:white;padding:11px 16px;font-weight:700;cursor:pointer}.db-button:hover{background:#0b4e43}.db-filters{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.db-chip{border:1px solid var(--db-line);background:#fff;border-radius:99px;padding:7px 11px;color:var(--db-teal);font-size:12px;text-decoration:none;cursor:pointer}.db-chip.active,.db-chip:hover{background:var(--db-teal);border-color:var(--db-teal);color:white}.db-results{display:grid;gap:10px}.db-entry{display:block;text-decoration:none;background:#fff;border:1px solid var(--db-line);border-radius:10px;padding:16px 18px}.db-entry:hover{border-color:#8fb6a7;transform:translateY(-1px)}.db-entry-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.db-entry-head strong{font:700 21px Georgia,serif;color:var(--db-teal)}.db-entry p{margin:6px 0 0;color:var(--db-muted);font-size:14px}.db-badge{display:inline-flex;align-items:center;border-radius:5px;padding:4px 7px;background:#edf0ee;color:#5b6c66;font:10px/1.35 ui-monospace,monospace}.db-badge.ok{background:#e8f3ec;color:var(--db-green)}.db-badge.warn{background:#fff2df;color:var(--db-warn)}.db-meta{color:var(--db-muted);font-size:11px;margin-top:7px}.db-notice{border-left:4px solid #d99344;background:#fff4e4;color:#69491d;border-radius:5px;padding:12px 14px;font-size:13px;margin:12px 0}.db-good{border-left-color:#4c9970;background:#edf6ef;color:#305f41}.db-empty{padding:28px;color:var(--db-muted);text-align:center}.db-columns{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(250px,.8fr);gap:14px}.db-sense,.db-example{border-top:1px solid var(--db-line);padding:16px 0}.db-sense:first-of-type,.db-example:first-of-type{border-top:0}.db-sense p,.db-example p{color:var(--db-ink);margin:7px 0}.db-sense small,.db-example small{display:block;color:var(--db-muted);font-size:11px;margin-top:7px}.db-table{width:100%;border-collapse:collapse}.db-table th,.db-table td{text-align:left;padding:10px;border-bottom:1px solid var(--db-line);font-size:13px;vertical-align:top}.db-table th{font:700 10px ui-monospace,monospace;color:var(--db-muted);letter-spacing:.06em}.db-footer{border-top:1px solid var(--db-line);padding:20px 0 30px;color:var(--db-muted);font-size:11px}.db-footer a{color:var(--db-teal)}.db-pagination{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:14px 0;color:var(--db-muted);font-size:12px}.db-warn-text{color:var(--db-warn)!important}.db-muted{color:var(--db-muted)}@media(max-width:760px){.db-shell{padding:0 16px}.db-top{align-items:flex-start;flex-direction:column}.db-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.db-hero{padding:24px 20px}.db-columns{grid-template-columns:1fr}.db-search{flex-direction:column}.db-table{min-width:620px}.db-panel{overflow-x:auto}}@media(max-width:420px){.db-grid{grid-template-columns:1fr 1fr}.db-stat{padding:12px}.db-stat strong{font-size:22px}}
  `;
  function getEntryFromPath(data) {
    const path = decodeURIComponent(location.pathname);
    const pathId = path.match(/^\/(?:entri|riwayat)\/([^/]+)\/?$/)?.[1];
    if (pathId) return data.entries.find(e => e.id === pathId) || null;
    const requestedId = new URLSearchParams(location.search).get('id');
    if (requestedId) return data.entries.find(e => e.id === requestedId) || null;
    const raw = new URLSearchParams(location.search).get('word') || new URLSearchParams(location.search).get('q') || '';
    if (!raw) return null;
    const q = norm(raw);
    return data.entries.find(e => norm(e.word) === q || norm(e.search) === q || norm(e.original) === q) || null;
  }
  function findHits(data, q, limit=60) {
    const term = norm(q);
    if (!term) return [];
    const ranked = data.entries.map(e => ({e, score: norm(e.word) === term || norm(e.search) === term ? 0 : norm(e.word).startsWith(term) || norm(e.search).startsWith(term) ? 1 : searchable(e).includes(term) ? 2 : 9})).filter(x => x.score < 9).sort((a,b)=>a.score-b.score || a.e.word.localeCompare(b.e.word,'id') || a.e.id.localeCompare(b.e.id));
    return ranked.slice(0,limit).map(x=>x.e);
  }
  function entryCard(e) {
    const s = gloss(e), x = firstExample(e);
    return `<a class="db-entry" href="${entryHref(e)}"><div class="db-entry-head"><strong>${esc(e.word || e.original)}</strong>${e.homonym ? `<span class="db-badge">Homonim ${esc(e.homonym)}</span>` : ''}<span class="db-badge">${esc(nicePos(e.pos))}</span>${badge(e.status,'Status entri: ')}</div><p>${esc(s)}</p>${x ? `<div class="db-meta">Contoh · ${badge(x.status)} ${esc(x.aceh)}${x.indonesian ? ` — ${esc(x.indonesian)}` : ''}</div>` : ''}</a>`;
  }
  function stats(meta, specs) { return `<div class="db-grid">${specs.map(([label,value,sub])=>`<div class="db-stat"><strong>${esc(number(value))}</strong><span>${esc(label)}${sub ? ` · ${esc(sub)}` : ''}</span></div>`).join('')}</div>`; }
  function statusTable(counts) {
    return `<table class="db-table"><thead><tr><th>STATUS</th><th>JUMLAH</th></tr></thead><tbody>${Object.keys(counts).sort().map(k=>`<tr><td>${badge(k)}</td><td>${esc(number(counts[k]))}</td></tr>`).join('')||'<tr><td colspan="2">Belum ada catatan.</td></tr>'}</tbody></table>`;
  }
  function shell(title, lead, content, kicker='KAMUS ACEH–INDONESIA · DATA DB') {
    return `<div class="db-shell"><header class="db-top"><a class="db-brand" href="/">Kamus Aceh<span>— Indonesia · data kamus</span></a><nav class="db-nav" aria-label="Navigasi utama"><a href="/">Beranda</a><a href="/cari.html">Cari</a><a href="/jelajah.html">Jelajah</a><a href="/audit.html">Mutu data</a><a href="/riwayat.html">Koreksi</a><a href="/kontributor/">Komunitas</a></nav></header><main class="db-main"><section class="db-hero"><div class="db-kicker">${esc(kicker)}</div><h1>${esc(title)}</h1><p class="db-lead">${esc(lead)}</p></section>${content}</main><footer class="db-footer">Data kamus bersumber dari <code>db/tabel/</code>. Status lema, makna, dan contoh ditampilkan terpisah. <a href="/audit.html">Lihat ringkasan mutu data</a>.</footer></div>`;
  }
  function searchPage(data, title='Cari dalam kamus') {
    const params = new URLSearchParams(location.search), q = params.get('q') || params.get('word') || '';
    const hits = findHits(data,q,60);
    const content = `<section class="db-panel"><h2>Pencarian lema dan makna</h2><p>Cari pada lema, ejaan pencarian, makna, kelas kata, serta teks contoh yang tersedia.</p><form class="db-search" id="db-search"><input type="search" name="q" value="${esc(q)}" placeholder="Masukkan lema atau padanan bahasa Indonesia" aria-label="Cari kamus"><button class="db-button">Cari</button></form></section><section class="db-panel"><h2>${q ? `Hasil untuk “${esc(q)}”` : 'Mulai dengan kata kunci'}</h2>${q ? `<p class="db-muted">${number(hits.length)} hasil ditampilkan (maksimum 60).</p>` : ''}<div class="db-results">${q && hits.length ? hits.map(entryCard).join('') : q ? '<div class="db-empty">Tidak ada lema yang cocok. Coba ejaan lain atau sebagian kata.</div>' : '<div class="db-empty">Masukkan kata untuk mencari dalam data kamus.</div>'}</div></section>`;
    return shell(title,'Telusuri data lema dari basis data kamus Aceh–Indonesia.',content,'PENCARIAN · DB KAMUS');
  }
  function browsePage(data) {
    const letters = data.metadata.letters || {}, selected = new URLSearchParams(location.search).get('huruf') || '';
    const q = new URLSearchParams(location.search).get('q') || '';
    const letterList = Object.keys(letters).sort((a,b)=>a==='lain'?1:b==='lain'?-1:a.localeCompare(b,'id'));
    let rows = data.entries;
    if (selected) rows = rows.filter(e => selected === 'lain' ? !/^[a-z]$/i.test(norm(e.search).slice(0,1)) : norm(e.search).startsWith(norm(selected)));
    if (q) { const t=norm(q); rows=rows.filter(e=>searchable(e).includes(t)); }
    const shown=rows.slice(0,50);
    const chips = `<a class="db-chip ${!selected?'active':''}" href="/jelajah.html">Semua (${number(data.entries.length)})</a>` + letterList.map(l=>`<a class="db-chip ${selected===l?'active':''}" href="/jelajah.html?huruf=${encodeURIComponent(l)}">${esc(l.toUpperCase())} (${number(letters[l])})</a>`).join('');
    return shell('Jelajah kamus','Pilih huruf atau cari untuk menelusuri lema yang tercatat dalam indeks DB.',`<section class="db-panel"><form class="db-search" id="db-search"><input type="search" name="q" value="${esc(q)}" placeholder="Saring lema dan makna…" aria-label="Saring lema"><input type="hidden" name="huruf" value="${esc(selected)}"><button class="db-button">Saring</button></form><div class="db-filters">${chips}</div><p class="db-muted">${number(rows.length)} lema sesuai filter · menampilkan ${number(shown.length)}.</p><div class="db-results">${shown.map(entryCard).join('')||'<div class="db-empty">Tidak ada lema pada filter ini.</div>'}</div></section>`,`JELAJAH · INDEKS RESMI DB`);
  }
  function detailPage(data, entry) {
    if (!entry) return searchPage(data,'Detail lema');
    const senses=entry.senses.length ? entry.senses.map(s=>`<article class="db-sense"><div class="db-entry-head"><strong>Makna ${esc(s.no || '')}</strong>${badge(s.status,'Status makna: ')}<span class="db-badge">Keyakinan: ${esc(s.confidence)}</span></div><p>${esc(s.definition || 'Makna belum tersedia.')}</p>${s.domain||s.label?`<small>${esc([s.domain,s.label].filter(Boolean).join(' · '))}</small>`:''}</article>`).join('') : '<div class="db-empty">Belum ada makna yang terhubung ke lema ini.</div>';
    const examples=entry.examples.length ? entry.examples.map(x=>`<article class="db-example"><p><strong>${esc(x.aceh || 'Contoh tanpa teks Aceh')}</strong></p>${x.indonesian?`<p>${esc(x.indonesian)}</p>`:''}<small>${badge(x.status,'Status contoh: ')} Keyakinan: ${esc(x.confidence)}</small></article>`).join('') : '<div class="db-empty">Belum ada contoh kalimat yang tercatat.</div>';
    const related = data.entries.filter(e=>e.id!==entry.id && (norm(e.search).startsWith(norm(entry.search).slice(0,Math.min(3,norm(entry.search).length))) || e.word.toLocaleLowerCase('id').startsWith(entry.word.slice(0,1).toLocaleLowerCase('id')))).slice(0,6);
    const refs = entry.references.length ? `<section class="db-panel"><h2>Rujukan yang tercatat</h2>${entry.references.map(r=>`<p>${esc(r.target || 'Rujukan tanpa teks target')} · ${esc(r.relation)} · ${esc(statusName(r.status))}</p>`).join('')}</section>` : '';
    const content = `<section class="db-panel"><div class="db-entry-head"><span class="db-badge">${esc(nicePos(entry.pos))}</span>${entry.homonym?`<span class="db-badge">Homonim ${esc(entry.homonym)}</span>`:''}${badge(entry.status,'Status lema: ')}</div><p class="db-meta">ID DB: ${esc(entry.id)} · jilid ${esc(entry.volume || '—')} · halaman ${esc(entry.pageStart || '—')}${entry.pageEnd && entry.pageEnd!==entry.pageStart?`–${esc(entry.pageEnd)}`:''}</p>${entry.needsVisualCheck?'<div class="db-notice">Rekaman ini ditandai perlu pemeriksaan visual. Status entri tidak menghapus penanda tersebut.</div>':''}<div class="db-notice">Status lema, makna, dan contoh berbeda. Makna/contoh berstatus staging belum terverifikasi.</div></section><div class="db-columns"><section class="db-panel"><h2>Makna</h2>${senses}</section><aside><section class="db-panel"><h2>Contoh kalimat</h2>${examples}</section><section class="db-panel"><h2>Rincian lema</h2><p><strong>Bentuk kepala:</strong> ${esc(entry.word)}</p><p><strong>Bentuk asli DB:</strong> ${esc(entry.original || '—')}</p><p><strong>Bentuk pencarian:</strong> ${esc(entry.search || '—')}</p>${entry.jawi?`<p><strong>Jawi:</strong> ${esc(entry.jawi)}</p>`:''}</section></aside></div>${refs}${related.length?`<section class="db-panel"><h2>Lema lain</h2><div class="db-results">${related.map(entryCard).join('')}</div></section>`:''}`;
    return shell(entry.word,'Detail dibaca langsung dari rekaman DB. Status verifikasi setiap makna dan contoh ditampilkan terpisah dari status lema.',content,'ENTRI · DB KAMUS');
  }
  function qualityPage(data) {
    const m=data.metadata, s=m.sensesByStatus||{}, x=m.examplesByStatus||{}, e=m.entriesByStatus||{};
    const content = `${stats(m,[['Entri kamus',m.entries],['Makna terhubung',m.senses],['Contoh tercatat',m.examples],['Catatan ketidakpastian',m.uncertainties]])}<div class="db-columns"><section class="db-panel"><h2>Status lema</h2>${statusTable(e)}<div class="db-notice">Status “verified” pada lema tidak berarti makna atau contohnya juga diverifikasi.</div></section><section class="db-panel"><h2>Status makna</h2>${statusTable(s)}<div class="db-notice">Makna staging belum diverifikasi dan harus dibedakan dari 28 makna berstatus verified.</div></section></div><div class="db-columns"><section class="db-panel"><h2>Status contoh</h2>${statusTable(x)}<div class="db-notice">Sebagian besar contoh masih berstatus staging.</div></section><section class="db-panel"><h2>Ketidakpastian</h2>${statusTable(m.uncertaintiesByStatus||{})}<p>Catatan terbuka perlu ditinjau; ringkasan ini tidak menampilkan data operator atau log internal.</p></section></div>`;
    return shell('Mutu dan status data','Ringkasan ini mempertahankan perbedaan status per tabel agar mutu lema tidak disalahartikan sebagai mutu makna atau contoh.',content,'AUDIT · RINGKASAN DB');
  }
  function correctionPage(data) {
    const m=data.metadata;
    const content=`${stats(m,[['Koreksi tercatat',m.corrections],['Ditutup',m.correctionsByStatus.closed||0],['Diselesaikan',m.correctionsByStatus.resolved||0],['Masih terbuka',m.correctionsByStatus.open||0]])}<section class="db-panel"><h2>Distribusi status koreksi</h2>${statusTable(m.correctionsByStatus||{})}<div class="db-notice">Baris koreksi individual mengandung metadata operasional. Halaman publik hanya menampilkan agregat dan tidak mempublikasikan identitas operator, ID run, atau nilai internal.</div><p>Ketidakpastian terbuka: ${number(m.uncertaintiesByStatus.open||0)} · terselesaikan: ${number(m.uncertaintiesByStatus.resolved||0)}.</p></section>`;
    return shell('Koreksi dan riwayat editorial','Ringkasan koreksi bersumber dari tabel DB. Detail individual tidak dipublikasikan di sini karena metadata sumber berisi informasi internal.',content,'KOREKSI · AGREGAT DB');
  }
  function communityPage(data, profile=false) {
    const c=data.metadata.community;
    const content=`${stats(data.metadata,[['Kontribusi tercatat',c.contributions],['Profil non-demo aktif',c.activeNonDemoUsers],['Papan peringkat',c.leaderboard],['Aktivitas pengguna',c.userEvents]])}<section class="db-panel"><h2>${profile?'Profil publik':'Komunitas kamus'}</h2><div class="db-empty"><strong>Belum ada data komunitas publik.</strong><br>Tabel kontribusi, profil non-demo, papan peringkat, dan aktivitas pengguna yang tersedia saat ini kosong. Tidak ada nama atau aktivitas yang ditampilkan sebagai data nyata.</div></section>`;
    return shell(profile?'Profil publik':'Komunitas dan kontributor','Halaman ini menampilkan status data komunitas yang tersedia, bukan akun demo atau statistik simulasi.',content,'KOMUNITAS · DB');
  }
  function workflowPage(data, title) {
    const content=`<section class="db-panel"><h2>Fitur ini belum terhubung ke penyimpanan kontribusi</h2><div class="db-notice">Berkas DB statis hanya digunakan untuk membaca data. Tabel kontribusi yang tersedia kosong; pengiriman di halaman ini tidak akan disimpan ke DB.</div><p>Untuk menjaga keakuratan, formulir demo dan profil contoh tidak ditampilkan sebagai alur produksi. Anda tetap dapat menelusuri atau mencari lema.</p><p><a class="db-button" href="/jelajah.html">Jelajahi kamus</a> <a href="/cari.html">Cari lema</a></p></section>`;
    return shell(title,'Status koneksi fitur komunitas dan penyuntingan.',content,'FITUR · MODE BACA DB');
  }
  function dashboardPage(data) {
    const m=data.metadata;
    const content=`${stats(m,[['Entri kamus',m.entries],['Makna terdaftar',m.senses],['Contoh tercatat',m.examples],['Koreksi tercatat',m.corrections]])}<div class="db-columns"><section class="db-panel"><h2>Makna dan contoh</h2><p>${number(m.sensesByStatus.verified||0)} makna berstatus verified; ${number(m.sensesByStatus.staging||0)} masih staging.</p><p>${number(m.examplesByStatus.verified||0)} contoh berstatus verified; ${number(m.examplesByStatus.staging||0)} masih staging.</p><div class="db-notice">Status verified pada entri tidak menyatakan bahwa definisinya terverifikasi.</div></section><section class="db-panel"><h2>Aktivitas komunitas</h2><div class="db-empty">Tidak tersedia: tabel kontribusi, aktivitas, dan papan peringkat kosong. Dashboard pribadi belum dapat menampilkan statistik akun nyata.</div></section></div><section class="db-panel"><h2>Jelajahi data</h2><p><a class="db-chip" href="/jelajah.html">Jelajah lema</a> <a class="db-chip" href="/audit.html">Ringkasan mutu</a> <a class="db-chip" href="/riwayat.html">Koreksi DB</a></p></section>`;
    return shell('Ringkasan kamus','Dashboard ini merangkum isi DB yang tersedia dan tidak menampilkan identitas/aktivitas demo.',content,'DASHBOARD · DATA KAMUS');
  }
  function homePage(data) {
    const m=data.metadata;
    const content=`${stats(m,[['Entri kamus',m.entries],['Makna terhubung',m.senses],['Contoh kalimat',m.examples],['Koreksi editorial',m.corrections]])}<section class="db-panel"><h2>Temukan kata</h2><p>Cari lema Aceh, makna yang tersedia, atau teks contoh. Status makna dan contoh akan tetap terlihat pada hasil.</p><form class="db-search" id="db-search"><input type="search" name="q" placeholder="Misalnya, cari lema atau padanan makna" aria-label="Cari di kamus"><button class="db-button">Cari</button></form></section><section class="db-panel"><h2>Jelajahi berdasarkan huruf</h2><div class="db-filters">${Object.entries(m.letters).sort((a,b)=>a[0]==='lain'?1:b[0]==='lain'?-1:a[0].localeCompare(b[0],'id')).map(([letter,count])=>`<a class="db-chip" href="/jelajah.html?huruf=${encodeURIComponent(letter)}">${esc(letter.toUpperCase())} · ${number(count)}</a>`).join('')}</div></section><div class="db-notice">Data DB menunjukkan ${number(m.entriesByStatus.verified||0)} lema berstatus verified, tetapi hanya ${number(m.sensesByStatus.verified||0)} makna dan ${number(m.examplesByStatus.verified||0)} contoh berstatus verified. Status setiap lapisan dapat berbeda.</div><section class="db-panel"><h2>Lema dari indeks</h2><div class="db-results">${data.entries.slice(0,8).map(entryCard).join('')}</div><p><a href="/jelajah.html">Lihat indeks lengkap →</a></p></section>`;
    return shell('Kamus Aceh–Indonesia','Telusuri lema dan makna dari data kamus yang tersedia. Setiap status verifikasi ditampilkan sesuai tabel sumber.',content,'KAMUS · DATA DB');
  }
  function methodPage(data) {
    const content=`<section class="db-panel"><h2>Bagaimana membaca status DB</h2><p>Entri, makna, dan contoh kalimat memiliki status tersendiri. Status pada tabel entri tidak boleh digunakan untuk menyimpulkan bahwa semua definisi atau contoh telah diverifikasi.</p>${statusTable(data.metadata.sensesByStatus||{})}<div class="db-notice">Makna staging merupakan catatan kerja, bukan padanan final yang sudah divalidasi.</div></section><section class="db-panel"><h2>Sumber dan cakupan</h2><p>Ringkasan diambil dari file JSON dalam <code>db/tabel/</code> dan indeks lema menurut huruf. Berkas indeks web hanya memuat konten leksikal dan agregat yang diperlukan antarmuka.</p><p>Log audit dan data akun tidak dipublikasikan secara rinci.</p><p><a href="/audit.html">Buka ringkasan mutu data →</a></p></section>`;
    return shell('Tentang data kamus','Penjelasan singkat tentang asal data, cakupan, dan cara menafsirkan status verifikasi.',content,'TENTANG · SUMBER DB');
  }
  function build(data) {
    const path=location.pathname.replace(/index\.html$/,'');
    if(path==='/' || path==='/home.html') return homePage(data);
    if(path==='/cari.html') return searchPage(data);
    if(path==='/jelajah.html' || path==='/huruf/') return browsePage(data);
    if(path==='/kata.html' || path==='/entri/' || /^\/entri\/.+\/$/.test(path)) return detailPage(data,getEntryFromPath(data));
    if(path==='/dashboard.html') return dashboardPage(data);
    if(path==='/audit.html') return qualityPage(data);
    if(path==='/riwayat.html' || path==='/riwayat/' || /^\/riwayat\/.+\/$/.test(path) || path==='/perubahan.html') return correctionPage(data);
    if(path==='/kontributor.html' || path==='/kontributor/' || path==='/peringkat.html') return communityPage(data,false);
    if(path==='/profil.html' || path==='/profil/') return communityPage(data,true);
    if(path==='/cara-kerja.html' || path==='/tentang.html') return methodPage(data);
    const workflowTitles={'/kontribusi.html':'Kontribusi','/usulan.html':'Usulan lema','/review.html':'Peninjauan','/periksa.html':'Pemeriksaan','/edit.html':'Penyuntingan','/daftar.html':'Pendaftaran','/masuk.html':'Masuk','/pengaturan.html':'Pengaturan'};
    if(workflowTitles[path]) return workflowPage(data,workflowTitles[path]);
    return homePage(data);
  }
  function bind(data) {
    const form=document.getElementById('db-search');
    if(form) form.addEventListener('submit',event=>{event.preventDefault();const q=form.elements.q.value.trim();const isBrowse=location.pathname==='/jelajah.html'||location.pathname.startsWith('/huruf/');const target=new URL(isBrowse?'/jelajah.html':'/cari.html',location.origin);if(q)target.searchParams.set('q',q);const letter=form.elements.huruf?.value||'';if(isBrowse&&letter)target.searchParams.set('huruf',letter);location.href=target.pathname+target.search;});
  }
  const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
  const app=document.getElementById('app') || document.body.appendChild(Object.assign(document.createElement('div'),{id:'app'}));
  const title=document.title;
  app.innerHTML='<div class="db-shell"><main class="db-main"><div class="db-panel">Memuat indeks DB…</div></main></div>';
  fetch(DATA_URL,{cache:'no-cache'}).then(response=>{if(!response.ok)throw new Error('Indeks DB tidak dapat dimuat ('+response.status+').');return response.json();}).then(data=>{
    if(!data || !Array.isArray(data.entries) || !data.metadata) throw new Error('Struktur indeks DB tidak sesuai.');
    app.innerHTML=build(data);
    bind(data);
    if(document.title===title) document.title=app.querySelector('h1')?.textContent+' — Kamus Aceh–Indonesia';
  }).catch(error=>{
    app.innerHTML=`<div class="db-shell"><main class="db-main"><section class="db-panel"><h1>Data kamus tidak dapat dimuat</h1><p>${esc(error.message)}</p><p>Periksa ketersediaan <code>${esc(DATA_URL)}</code> pada deployment statis.</p></section></main></div>`;
  });
})();
