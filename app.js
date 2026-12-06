/* KLIKI Skrip Konten. Kandungan setiap bulan dalam data/YYYY-MM.json; status dikongsi melalui Apps Script. */
const API_URL = 'https://script.google.com/macros/s/AKfycbxGhyCTIte0KxPnYCBfskkn2DWlJLWiXy7JGgo5F3j9G88vgaLjALqEioWr3l_F3s37/exec';

const SL = { belum: 'Belum shoot', shoot: 'Dah shoot', settle: 'Dah settle' };
const HR = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];
const HN = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
const BL = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
const OUTLET = { AOR: 'Alor Setar', PDG: 'Pendang', KUL: 'Kelang Lama', SGP: 'Sungai Petani' };

let MONTHS = [], M = null, ST = {}, DUE = {}, CUST = {}, SHEET = {}, FILT = { mix: 'Semua', sub: 'Semua', st: 'Semua' };
const OPEN = new Set();
const $ = (id) => document.getElementById(id);
const LS = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const LSS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

/* ---------- util ---------- */
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fx = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<span class="flag">[$1]</span>');
const D = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const dl = (iso) => { const x = D(iso); return `${HR[x.getDay()]} ${x.getDate()} ${BL[x.getMonth()]}`; };
const dlong = (iso) => { const x = D(iso); return `${HN[x.getDay()]}, ${x.getDate()} ${BL[x.getMonth()]} ${x.getFullYear()}`; };
const todayISO = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; };
const stOf = (id) => (ST[id] && ST[id].s) || 'belum';
const fmtT = (t) => { if (!t) return ''; const x = new Date(t); if (isNaN(x)) return ''; return `${x.getDate()} ${BL[x.getMonth()]}, ${x.toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' })}`; };
const words = (it) => it.script.join(' ').split(/\s+/).filter(Boolean).length;
const items = () => (M ? M.items : []);
const byId = (id) => items().find((x) => x.id === id);
function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 2200); }
function setSync(cls, msg) { const s = $('sync'); s.className = 'sync ' + cls; $('syncT').textContent = msg; s.title = msg; }

/* ---------- data ---------- */
async function loadMonths() {
  try { MONTHS = await (await fetch('data/months.json', { cache: 'no-cache' })).json(); } catch (e) { MONTHS = []; }
  const sel = $('month');
  sel.innerHTML = MONTHS.map((m) => { const [y, mo] = m.id.split('-').map(Number); return `<option value="${esc(m.id)}">${BL[mo - 1]} ${y}</option>`; }).join('');
  const t = todayISO().slice(0, 7);
  const saved = LS('kskMonth');
  let pick = MONTHS.find((m) => m.id === t) || MONTHS.filter((m) => m.id <= t).pop() || MONTHS[0];
  if (saved && MONTHS.some((m) => m.id === saved) && !MONTHS.some((m) => m.id === t)) pick = MONTHS.find((m) => m.id === saved);
  if (pick) { sel.value = pick.id; await loadMonth(pick.id); }
  sel.onchange = () => { LSS('kskMonth', sel.value); loadMonth(sel.value).then(loadST).then(renderAll); };
}
async function loadMonth(id) {
  try { M = await (await fetch(`data/${id}.json`, { cache: 'no-cache' })).json(); M.items.forEach((x) => { x.shoot0 = x.shoot; }); }
  catch (e) { M = null; toast('Tak dapat buka data bulan ni'); }
  OPEN.clear(); applyDue(); renderAll();
}
/* Tarikh shoot ikut due date ClickUp terkini (melalui Apps Script); data bulan jadi sandaran. */
function applyDue() {
  if (!M) return;
  M.items.forEach((x) => { const d = x.clickup && DUE[x.clickup]; x.shoot = d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : x.shoot0; });
  // Tarikh turun padang ikut tarikh shoot yang paling banyak bagi outlet tu.
  (M.sessions || []).forEach((s) => {
    if (!s.date0) s.date0 = s.date;
    const c = {}; M.items.filter((x) => x.outlet === s.outlet).forEach((x) => { c[x.shoot] = (c[x.shoot] || 0) + 1; });
    const top = Object.keys(c).sort((a, b) => c[b] - c[a] || a.localeCompare(b))[0];
    s.date = top || s.date0;
  });
}
/* Status ikut ClickUp bila ada (dua hala); sheet jadi sandaran dan simpan masa/nama. */
function applyCU() {
  ST = Object.assign({}, SHEET);
  items().forEach((x) => {
    const c = x.clickup && CUST[x.clickup]; if (!c || !SL[c]) return;
    const sh = SHEET[x.id];
    if (sh ? sh.s !== c : c !== 'belum') ST[x.id] = { s: c, t: '', by: 'ClickUp' };
  });
}
async function loadST() {
  try { SHEET = JSON.parse(LS('kskST2') || '{}'); } catch (e) { SHEET = {}; }
  try { DUE = JSON.parse(LS('kskDue') || '{}'); } catch (e) { DUE = {}; }
  try { CUST = JSON.parse(LS('kskCU') || '{}'); } catch (e) { CUST = {}; }
  applyDue(); applyCU();
  if (!API_URL) { setSync('err', 'Status dalam phone ni sahaja'); return; }
  try {
    const ids = items().map((x) => x.clickup).filter(Boolean).join(',');
    const r = await fetch(API_URL + '?t=' + Date.now() + (ids ? '&ids=' + ids : ''), { redirect: 'follow' });
    const j = await r.json(); if (!j.ok) throw new Error(j.error);
    SHEET = j.data || {}; LSS('kskST2', JSON.stringify(SHEET));
    if (j.cust && typeof j.cust === 'object') { ids.split(',').forEach((id) => { if (!j.cust[id]) delete CUST[id]; }); CUST = Object.assign(CUST, j.cust); LSS('kskCU', JSON.stringify(CUST)); }
    applyCU();
    if (j.due && typeof j.due === 'object') { ids.split(',').forEach((id) => { if (!j.due[id]) delete DUE[id]; }); DUE = Object.assign(DUE, j.due); LSS('kskDue', JSON.stringify(DUE)); applyDue(); }
    setSync('ok', 'Sync ' + new Date().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' }));
  } catch (e) { setSync('err', 'Offline, status terakhir'); }
}
async function saveST(id, s) {
  const it = byId(id); const by = LS('kskNama') || '';
  const prevCU = it && it.clickup ? CUST[it.clickup] : undefined;
  SHEET[id] = { s, t: new Date().toISOString(), by }; LSS('kskST2', JSON.stringify(SHEET));
  if (it && it.clickup) CUST[it.clickup] = s;
  applyCU(); renderAll();
  if (s !== 'belum') toast(`${SL[s]}: ${it ? it.name : id}`);
  if (!API_URL) return;
  setSync('', 'Menyimpan');
  try {
    const r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ k: id, s, by, title: it ? it.name : '', cu: it && it.clickup ? it.clickup : '' }), redirect: 'follow' });
    const j = await r.json(); if (!j.ok) throw new Error(j.error);
    SHEET = j.data || SHEET; LSS('kskST2', JSON.stringify(SHEET));
    if (it && it.clickup) { if (j.clickup === 'ok') CUST[it.clickup] = s; else if (prevCU) CUST[it.clickup] = prevCU; else delete CUST[it.clickup]; LSS('kskCU', JSON.stringify(CUST)); }
    applyCU(); setSync('ok', j.clickup === 'ok' ? 'Disimpan, ClickUp dikemas kini' : 'Disimpan'); if (j.clickup && j.clickup !== 'ok' && j.clickup !== 'skip') toast('Status disimpan, tapi ClickUp gagal dikemas kini'); renderAll();
  } catch (e) { setSync('err', 'Gagal simpan'); toast('Gagal simpan. Cuba lagi bila ada internet.'); }
}

/* ---------- komponen ---------- */
const chip = (id) => `<span class="st st-${stOf(id)}">${SL[stOf(id)]}</span>`;
const locOf = (it) => (it.outlet ? OUTLET[it.outlet] + ' (turun padang)' : it.loc || 'SP (base)');
function taskCard(it, late) {
  return `<article class="task${late ? ' late' : ''}">
    <div class="tn">${esc(it.name)}</div>
    <div class="tm">${late ? `<span class="st st-late">Lewat, shoot ${dl(it.shoot)}</span>` : ''}<span class="tag m-${it.mix}">${it.mix}</span><span>${esc(locOf(it))}</span><span>Post ${dl(it.post)}</span>${chip(it.id)}</div>
    <div class="tb"><button class="btn" type="button" data-rec="${it.id}">Mod rakam</button><button class="btn ghost" type="button" data-open="${it.id}">Skrip & footage</button>${stOf(it.id) === 'belum' ? `<button class="btn ghost" type="button" data-st="${it.id}" data-s="shoot">Dah shoot</button>` : ''}</div>
  </article>`;
}

/* ---------- Hari ni ---------- */
function renderToday() {
  const v = $('v-hari-ni');
  if (!M) { v.innerHTML = '<div class="card empty"><b>Tiada data</b>Pilih bulan lain.</div>'; return; }
  const t = todayISO(), all = items();
  const today = all.filter((x) => x.shoot === t);
  const late = all.filter((x) => x.shoot < t && stOf(x.id) === 'belum').sort((a, b) => a.shoot.localeCompare(b.shoot));
  const nextDate = [...new Set(all.map((x) => x.shoot))].filter((d) => d > t).sort()[0];
  const next = nextDate ? all.filter((x) => x.shoot === nextDate) : [];
  const out = (M.sessions || []).find((s) => s.date === t);
  const inMonth = t.slice(0, 7) === M.id;
  const isOff = inMonth && (M.offDays || []).includes(D(t).getDay());
  const doneToday = today.filter((x) => stOf(x.id) !== 'belum').length;
  let sub = today.length ? `${today.length} video untuk shoot hari ni, ${doneToday} dah siap` : isOff ? 'Hari cuti hos' : inMonth ? 'Tiada shoot dijadualkan hari ni' : `Bulan dipilih: ${M.label}`;
  v.innerHTML = `
    <div class="today-hero" data-day="${D(t).getDate()}"><h1 class="d">${dlong(t)}</h1><div class="s">${esc(sub)}</div>${out ? `<div class="s"><span class="st st-shoot">${esc(out.label)}</span> ${esc(out.tips || '')}</div>` : ''}</div>
    ${today.length ? `<div class="sect-t">Shoot hari ni <span class="c">${today.length}</span></div>${today.map((x) => taskCard(x)).join('')}` : ''}
    ${late.length ? `<div class="sect-t">Lewat, belum shoot <span class="c">${late.length}</span></div>${late.map((x) => taskCard(x, true)).join('')}` : ''}
    ${next.length ? `<div class="sect-t">Shoot seterusnya, ${dl(nextDate)} <span class="c">${next.length}</span></div>${next.map((x) => taskCard(x)).join('')}` : ''}
    ${!today.length && !late.length && !next.length ? '<div class="card empty"><b>Semua siap</b>Tiada shoot lagi untuk bulan ni.</div>' : ''}`;
}

/* ---------- Kalendar ---------- */
function filterBar(id, label, opts, key) {
  return `<div class="filters" data-fk="${key}"><span class="lbl">${label}</span>${['Semua', ...opts].map((o) => `<button type="button" data-fv="${esc(o)}" aria-pressed="${FILT[key] === o}">${esc(o)}</button>`).join('')}</div>`;
}
function dayCard(it) {
  const s = stOf(it.id), st = ST[it.id];
  const hooks = it.hooks.map((h, i) => `<div class="hk${i ? '' : ' rec'}"><div class="mech">${esc(h.mech)}${i ? '' : '<span class="rectag">Pilihan utama</span>'}</div><div class="say">"${fx(h.say)}"</div><div class="ost">Teks skrin: ${fx(h.screen)}</div></div>`).join('');
  const beats = it.beats.map((b, i) => `<tr><td class="n">${b.seiuwtoa ? `<span class="sl">${esc(b.seiuwtoa)}</span>` : i === it.beats.length - 1 ? 'End' : i + 1}</td><td class="v">${fx(b.visual)}</td><td class="o">${fx(b.screen)}</td></tr>`).join('');
  const a = it.ad;
  const ad = a ? `<div class="ad"><div class="tags"><span class="tag m-Promo">Sedia iklan SEIUWTOA</span><span class="tag">Angle: ${esc(a.angle)}</span><span class="tag">Teknik: ${esc(a.teknik)}</span></div>
    <div class="adgrid"><div><div class="lab">Thumbnail</div>${fx(a.thumb)}</div><div><div class="lab">Pilihan CTA</div><ul>${a.ctas.map((c) => `<li>${fx(c)}</li>`).join('')}</ul></div><div><div class="lab">Shot list</div><ul>${a.shots.map((c) => `<li>${fx(c)}</li>`).join('')}</ul></div></div>
    <div><div class="lab">Primary text (Meta)</div><pre class="pt">${fx(a.primary)}</pre></div>
    <div class="adgrid"><div><div class="lab">Headline</div>${fx(a.headline)}</div><div><div class="lab">Pre-text WhatsApp</div>"${fx(a.pretext)}"</div><div><div class="lab">Pelan ujian</div>${fx(a.test)}</div></div>
    <div><div class="lab">Semakan 4 kategori</div><ul>${a.semak.map((c) => `<li>${fx(c)}</li>`).join('')}</ul></div>
    <button class="btn sm warn" type="button" data-copy="ad" data-id="${it.id}" style="justify-self:start">Salin primary text</button></div>` : '';
  const d = D(it.shoot);
  return `<details class="day is-${s}" id="c-${it.id}"${OPEN.has(it.id) ? ' open' : ''}>
    <summary><div class="date"><small>${HR[d.getDay()]}</small><b>${d.getDate()}</b><small>Shoot</small></div>
      <div class="sum"><div class="t">${esc(it.name)}</div><div class="tags"><span class="tag m-${it.mix}">${it.mix}</span><span class="tag">Post ${dl(it.post)}</span><span class="tag">${esc(it.outlet ? OUTLET[it.outlet] : 'SP base')}</span>${chip(it.id)}</div></div>
      <svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></summary>
    <div class="body">
      <div class="sbar"><button class="btn sm" type="button" data-rec="${it.id}">Mod rakam</button>
        <button class="sbtn s-shoot" type="button" data-st="${it.id}" data-s="shoot" data-on="${s === 'shoot' ? 1 : 0}">Dah shoot</button>
        <button class="sbtn s-settle" type="button" data-st="${it.id}" data-s="settle" data-on="${s === 'settle' ? 1 : 0}">Dah settle</button>
        ${s !== 'belum' ? `<button class="sbtn" type="button" data-st="${it.id}" data-s="belum">Reset</button>` : ''}
        <span class="smeta">${st && st.t && s !== 'belum' ? `${SL[s]} pada ${fmtT(st.t)}${st.by ? ' oleh ' + esc(st.by) : ''}` : st && st.by === 'ClickUp' ? 'Ikut status ClickUp' : ''}</span></div>
      <div class="full"><div class="lab">Skrip penuh loghat Kedah, lebih kurang ${Math.round(words(it) / 2.4)} saat</div>${it.script.map((l) => `<p>${fx(l)}</p>`).join('')}<button class="btn sm" type="button" data-copy="script" data-id="${it.id}" style="justify-self:start;margin-top:4px">Salin skrip penuh</button></div>
      <div><div class="lab">Hook (3 saat pertama)</div><div class="hooks">${hooks}</div></div>
      ${window.SB ? SB.strip(it) : ''}
      <div><div class="lab">Plan footage ikut beat</div><div class="beats"><table><thead><tr><th>#</th><th>Visual</th><th>Teks skrin</th></tr></thead><tbody>${beats}</tbody></table></div></div>
      <div class="stat"><span>CTA: ${fx(it.cta)}</span><span>Lokasi: ${esc(locOf(it))}</span>${it.note ? `<span>Nota: ${fx(it.note)}</span>` : ''}</div>
      ${ad}
    </div></details>`;
}
let CALV = LS('kskCalV') || 'grid', CALDAY = null;
const shortName = (n) => n.split(' (')[0];
const ABBR = { Buyback: 'BB', Repair: 'RP', 'Trade-in': 'TI', Phone: 'PH' };
const abbr = (n) => { const m = shortName(n).match(/^(.*?)\s*(\d+)$/); return m ? (ABBR[m[1]] || m[1].slice(0, 2)) + m[2] : shortName(n); };
function calGrid(list) {
  const [y, m] = M.id.split('-').map(Number), first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate(), t = todayISO();
  const iso = (d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  let cells = '';
  for (let i = 0; i < first.getDay(); i++) cells += '<div class="cd pad"></div>';
  for (let d = 1; d <= days; d++) {
    const k = iso(d), vids = list.filter((x) => x.shoot === k), ses = (M.sessions || []).find((s) => s.date === k);
    const off = (M.offDays || []).includes(new Date(y, m - 1, d).getDay());
    const done = vids.length && vids.every((x) => stOf(x.id) !== 'belum');
    const cls = ['cd', k === t ? 'today' : '', k === CALDAY ? 'sel' : '', off ? 'off' : '', vids.length ? 'has' : '', ses ? 'ses' : '', done ? 'done' : ''].filter(Boolean).join(' ');
    const chips = vids.map((x) => `<span class="cv m-${x.mix} cs-${stOf(x.id)}" title="${esc(x.name)}"><i></i><span class="ab">${esc(abbr(x.name))}</span><span class="fn">${esc(shortName(x.name))}</span></span>`).join('');
    cells += `<button type="button" class="${cls}" data-cday="${k}" aria-pressed="${k === CALDAY}" aria-label="${dl(k)}, ${vids.length} video${ses ? ', ' + esc(ses.label) : ''}${off ? ', hos cuti' : ''}">
      <span class="dn">${d}</span>${ses ? `<span class="tp"><span class="fn">${esc(OUTLET[ses.outlet] || ses.outlet)}</span><span class="ab">${esc(ses.outlet)}</span></span>` : off ? '<span class="tp offt">Cuti</span>' : ''}<span class="cvs">${chips}</span></button>`;
  }
  return `<div class="cal card"><div class="cal-h">${HR.map((h) => `<span>${h}</span>`).join('')}</div><div class="cal-g">${cells}</div>
    <div class="cal-k"><span><i class="kd m-Educational"></i>Edu</span><span><i class="kd m-Trend"></i>Trend</span><span><i class="kd m-Review"></i>Review</span><span><i class="kd m-Promo"></i>Promo</span><span><i class="kd kt"></i>Turun padang</span><span><i class="kd ko"></i>Dah shoot</span></div></div>`;
}
function dayGroup(list, k) {
  const ses = (M.sessions || []).find((s) => s.date === k), n = list.length;
  return `<div class="gh">Shoot ${dl(k)}<span class="n">${n} video</span>${ses ? `<span class="out">${esc(ses.label)}</span>` : ''}</div>${list.map(dayCard).join('')}`;
}
function renderCal() {
  const v = $('v-kalendar');
  if (!M) { v.innerHTML = ''; return; }
  const mixes = [...new Set(items().map((x) => x.mix))], subs = [...new Set(items().map((x) => x.sub))];
  const list = items().filter((x) => (FILT.mix === 'Semua' || x.mix === FILT.mix) && (FILT.sub === 'Semua' || x.sub === FILT.sub) && (FILT.st === 'Semua' || SL[stOf(x.id)] === FILT.st))
    .slice().sort((a, b) => a.shoot.localeCompare(b.shoot) || a.post.localeCompare(b.post));
  const dates = [...new Set(list.map((x) => x.shoot))];
  if (!CALDAY || !CALDAY.startsWith(M.id)) { const t = todayISO(); CALDAY = t.startsWith(M.id) ? (dates.find((d) => d >= t) || t) : dates[0] || M.id + '-01'; }
  let body;
  if (CALV === 'grid') {
    const day = list.filter((x) => x.shoot === CALDAY), ses = (M.sessions || []).find((s) => s.date === CALDAY);
    const off = (M.offDays || []).includes(D(CALDAY).getDay());
    body = calGrid(list) + `<div class="list" id="calDay">${day.length ? dayGroup(day, CALDAY) : `<div class="gh">${dl(CALDAY)}${ses ? `<span class="out">${esc(ses.label)}</span>` : ''}</div><div class="card empty"><b>Tiada shoot</b>${off ? 'Hos cuti hari ni.' : 'Pilih tarikh lain yang ada video.'}</div>`}</div>`;
  } else {
    body = `<div class="list">${dates.map((k) => dayGroup(list.filter((x) => x.shoot === k), k)).join('') || '<div class="card empty"><b>Tiada video</b>Tukar penapis.</div>'}</div>`;
  }
  v.innerHTML = `<div class="vh"><div><h1>Kalendar shoot</h1><p>${esc(M.label)}, tarikh shoot ikut due date task ClickUp (dikemas kini sendiri).</p></div>
      <div class="seg" role="group" aria-label="Paparan"><button type="button" data-calv="grid" aria-pressed="${CALV === 'grid'}">Kalendar</button><button type="button" data-calv="list" aria-pressed="${CALV === 'list'}">Senarai</button></div></div>
    <div class="card fbox">${filterBar('fm', 'Mix', mixes, 'mix')}${filterBar('fs', 'Subjek', subs, 'sub')}${filterBar('fst', 'Status', Object.values(SL), 'st')}</div>
    ${body}`;
}

/* ---------- Progress ---------- */
function rowBar(label, arr, target) {
  const t = arr.length, n2 = arr.filter((x) => stOf(x.id) === 'settle').length, n1 = arr.filter((x) => stOf(x.id) === 'shoot').length;
  return `<div class="krow"><b>${esc(label)}</b><span>${target != null ? `Target ${target}, ` : ''}plan <strong>${t}</strong>, siap <strong>${n1 + n2}</strong></span>
    <div class="mini"><i class="b2" style="width:${t ? (n2 / t) * 100 : 0}%"></i><i class="b1" style="width:${t ? (n1 / t) * 100 : 0}%"></i></div></div>`;
}
function renderProgress() {
  const v = $('v-progress'); if (!M) { v.innerHTML = ''; return; }
  const all = items(), t = all.length;
  const n2 = all.filter((x) => stOf(x.id) === 'settle').length, n1 = all.filter((x) => stOf(x.id) === 'shoot').length;
  const tg = M.targets || {};
  const grp = (key, tmap) => [...new Set(all.map((x) => x[key]))].map((k) => rowBar(k, all.filter((x) => x[key] === k), tmap ? tmap[k] : null)).join('');
  const outs = [...new Set(all.map((x) => x.outlet || ''))].map((o) => rowBar(o ? OUTLET[o] : 'SP (base)', all.filter((x) => (x.outlet || '') === o))).join('');
  v.innerHTML = `<div class="vh"><div><h1>Progress</h1><p>${esc(M.label)}</p></div></div>
    <div class="card" style="display:grid;gap:12px">
      <div class="big"><b>${n1 + n2}</b><span>/ ${t} video dah shoot</span></div>
      <div class="bar"><i class="b2" style="width:${(n2 / t) * 100}%"></i><i class="b1" style="width:${(n1 / t) * 100}%"></i></div>
      <div class="legend"><span><i class="lg-settle"></i>${n2} dah settle</span><span><i class="lg-shoot"></i>${n1} dah shoot, belum settle</span><span><i class="lg-belum"></i>${t - n1 - n2} belum shoot</span></div>
    </div>
    <div class="grid3">
      <div class="card"><div class="lab">Content mix</div>${grp('mix', tg.mix)}</div>
      <div class="card"><div class="lab">Subjek</div>${grp('sub', tg.subject)}</div>
      <div class="card"><div class="lab">Lokasi shoot</div>${outs}</div>
    </div>
    ${tg.output ? `<p class="note">Target strategic sebulan ${tg.output.strategic}. POV Customer (target ${tg.output.pov}) dijejak berasingan.</p>` : ''}`;
}

/* ---------- Panduan ---------- */
function renderGuide() {
  const v = $('v-panduan');
  const ses = M && M.sessions ? M.sessions.map((s) => `<li><b>${dl(s.date)}</b>: ${esc(s.label)}. ${esc(s.tips || '')}</li>`).join('') : '';
  v.innerHTML = `<div class="vh"><div><h1>Panduan</h1><p>Untuk hos dan team marketing.</p></div></div>
    <div class="grid3">
      <div class="card"><h3>Cara guna app</h3><ul><li><b>Hari ni</b> tunjuk video yang kena shoot, yang lewat dan yang seterusnya.</li><li><b>Mod rakam</b> jadikan phone teleprompter. Tekan perenggan atau Seterusnya. Skrin kekal hidup.</li><li>Video <b>Trend</b> ada <b>storyboard</b> bergambar: setiap frame tunjuk rupa video siap. Tekan frame untuk lihat besar dan baca arahan kamera.</li><li>Tekan <b>Dah shoot</b> lepas rakam (ClickUp jadi shooting), <b>Dah settle</b> bila footage dah siap dihantar untuk edit (ClickUp jadi approval to edit). Status dua hala: tukar dalam ClickUp, app ikut dalam masa lebih kurang 5 minit.</li><li>Tekan bulatan nama di atas untuk isi nama anda.</li></ul></div>
      <div class="card"><h3>Masa rakam</h3><ul><li>Hafal hook dan ayat terakhir. Tengah boleh ikut gaya sendiri.</li><li>Terus cakap hook, tiada salam atau tarik nafas dulu.</li><li>Tenaga lebih sikit dari biasa. Cakap pada seorang orang.</li><li>Ulang ikut beat. Satu ayat gagal 3 kali, ubah ayat tu.</li><li>Fakta, harga dan warranty jangan ubah. Teks kuning [ ] kena isi dulu.</li></ul></div>
      <div class="card"><h3>Tema paparan</h3><p class="note">Pilih latar yang paling selesa. Tersimpan dalam phone ni.</p><div class="skins">${SKINS.map(([k, l]) => `<button type="button" data-skin="${k}" aria-pressed="${curSkin() === k}">${l}</button>`).join('')}</div></div>
      <div class="card"><h3>Turun padang</h3><ul>${ses || '<li>Tiada sesi bulan ni.</li>'}</ul>${M && M.notes ? M.notes.map((n) => `<p class="note" style="margin-top:8px">${esc(n)}</p>`).join('') : ''}</div>
    </div>
    <p class="note">Pasang di phone: Safari > Share > Add to Home Screen, atau Chrome > Install app.</p>`;
}

/* ---------- tema ---------- */
const SKINS = [['biru', 'Biru'], ['putih', 'Putih bersih'], ['lembut', 'Lembut'], ['gelap', 'Gelap']];
const curSkin = () => document.documentElement.getAttribute('data-mode') || 'biru';
function setSkin(k) {
  const r = document.documentElement; r.setAttribute('data-mode', k); r.setAttribute('data-theme', k === 'gelap' ? 'dark' : 'light');
  const m = document.querySelector('meta[name=color-scheme]'); if (m) m.content = k === 'gelap' ? 'dark' : 'light only';
  LSS('kskTema', k); renderGuide(); route(); toast('Tema ' + SKINS.find((x) => x[0] === k)[1]);
}

/* ---------- render & route ---------- */
const VIEWS = ['hari-ni', 'kalendar', 'progress', 'panduan'];
function route() {
  const h = (location.hash || '#hari-ni').slice(1); const vw = VIEWS.includes(h) ? h : 'hari-ni';
  VIEWS.forEach((x) => { $('v-' + x).hidden = x !== vw; });
  document.querySelectorAll('.tabs a').forEach((a) => a.setAttribute('aria-current', a.dataset.v === vw ? 'page' : 'false'));
}
function renderAll() { renderToday(); renderCal(); renderProgress(); renderGuide(); route(); }
window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); });

/* ---------- events ---------- */
document.addEventListener('click', (e) => {
  const r = e.target.closest('[data-rec]'); if (r) { openRec(r.dataset.rec); return; }
  const sb = e.target.closest('[data-sb]'); if (sb) { SB.open(byId(sb.dataset.sb), +sb.dataset.i); return; }
  const s = e.target.closest('[data-st]'); if (s) { e.preventDefault(); saveST(s.dataset.st, s.dataset.s); return; }
  const o = e.target.closest('[data-open]');
  if (o) { FILT = { mix: 'Semua', sub: 'Semua', st: 'Semua' }; OPEN.add(o.dataset.open); const oi = byId(o.dataset.open); if (oi) CALDAY = oi.shoot; renderCal(); location.hash = '#kalendar'; setTimeout(() => { const c = $('c-' + o.dataset.open); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); return; }
  const cv = e.target.closest('[data-calv]'); if (cv) { CALV = cv.dataset.calv; LSS('kskCalV', CALV); renderCal(); return; }
  const cd = e.target.closest('[data-cday]'); if (cd) { CALDAY = cd.dataset.cday; renderCal(); const L = $('calDay'); if (L && window.innerWidth < 900) L.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  const sk = e.target.closest('[data-skin]'); if (sk && sk.tagName === 'BUTTON') { setSkin(sk.dataset.skin); return; }
  const f = e.target.closest('[data-fv]'); if (f) { FILT[f.parentElement.dataset.fk] = f.dataset.fv; renderCal(); return; }
  const c = e.target.closest('[data-copy]');
  if (c) {
    const it = byId(c.dataset.id); const txt = c.dataset.copy === 'ad' ? it.ad.primary : it.script.join('\n\n');
    navigator.clipboard.writeText(txt).then(() => toast('Disalin')).catch(() => toast('Tak dapat salin, pilih teks manual'));
  }
});
document.addEventListener('toggle', (e) => { if (e.target.matches && e.target.matches('details.day')) { const id = e.target.id.slice(2); if (e.target.open) OPEN.add(id); else OPEN.delete(id); } }, true);

/* ---------- nama ---------- */
function paintMe() { const n = LS('kskNama') || ''; $('meI').textContent = n ? n.trim()[0].toUpperCase() : '?'; $('me').title = n || 'Isi nama anda'; }
$('me').onclick = () => { $('nameIn').value = LS('kskNama') || ''; $('nameDlg').hidden = false; setTimeout(() => $('nameIn').focus(), 50); };
$('nameX').onclick = () => { $('nameDlg').hidden = true; };
$('nameForm').onsubmit = (e) => { e.preventDefault(); LSS('kskNama', $('nameIn').value.trim()); $('nameDlg').hidden = true; paintMe(); toast('Nama disimpan'); };

/* ---------- mod rakam ---------- */
let RID = null, RI = 0, WL = null, RS = +(LS('kskRS') || 1);
const RB = $('rb');
function recPaint() {
  [...RB.children].forEach((p, i) => p.classList.toggle('cur', i === RI));
  const c = RB.children[RI]; if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
  $('rn').textContent = RI >= RB.children.length - 1 ? 'Habis' : 'Seterusnya';
}
async function openRec(id) {
  const it = byId(id); if (!it) return; RID = id; RI = 0;
  $('rt').textContent = it.name; $('rl').textContent = `Shoot ${dl(it.shoot)} di ${locOf(it)}, lebih kurang ${Math.round(words(it) / 2.4)} saat`;
  RB.innerHTML = it.script.map((l) => `<p>${fx(l)}</p>`).join(''); RB.style.zoom = RS;
  $('rec').hidden = false; document.body.style.overflow = 'hidden'; recPaint();
  try { if ('wakeLock' in navigator) WL = await navigator.wakeLock.request('screen'); } catch (e) {}
}
function closeRec() { $('rec').hidden = true; document.body.style.overflow = ''; try { WL && WL.release(); } catch (e) {} WL = null; }
$('rx').onclick = closeRec;
$('rn').onclick = () => { if (RI < RB.children.length - 1) { RI++; recPaint(); } };
$('rp').onclick = () => { if (RI > 0) { RI--; recPaint(); } };
$('rd').onclick = () => { saveST(RID, 'shoot'); closeRec(); };
RB.onclick = (e) => { const p = e.target.closest('p'); if (p) { RI = [...RB.children].indexOf(p); recPaint(); } };
$('rbg').onclick = () => { RS = Math.min(1.6, RS + 0.15); RB.style.zoom = RS; LSS('kskRS', RS); };
$('rsm').onclick = () => { RS = Math.max(0.7, RS - 0.15); RB.style.zoom = RS; LSS('kskRS', RS); };
document.addEventListener('keydown', (e) => {
  if ($('rec').hidden) return;
  if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); $('rn').click(); }
  if (e.key === 'ArrowLeft') $('rp').click();
  if (e.key === 'Escape') closeRec();
});
document.addEventListener('visibilitychange', async () => {
  if (document.hidden) return;
  loadST().then(renderAll);
  if (!$('rec').hidden && !WL) { try { WL = await navigator.wakeLock.request('screen'); } catch (e) {} }
});

/* ---------- mula ---------- */
paintMe();
loadMonths().then(() => loadST()).then(renderAll);
setInterval(() => { if (!document.hidden && $('rec').hidden) loadST().then(renderAll); }, 60000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
