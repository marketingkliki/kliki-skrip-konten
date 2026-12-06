/**
 * KLIKI Skrip Konten - API status shoot untuk PWA.
 * Terikat pada Google Sheet "KLIKI Status Skrip Konten" (Extensions > Apps Script).
 * Deploy > Manage deployments > edit > Version: New version (URL kekal sama).
 * Tiada token: sesiapa yang ada URL /exec boleh baca dan tukar status.
 * Kunci status = id video dalam data/YYYY-MM.json, contoh 2026-12-05.
 * ClickUp: token peribadi dalam Project Settings > Script Properties, nama CLICKUP_TOKEN.
 * Tanpa token, status tetap disimpan dalam sheet; ClickUp dilangkau.
 * Dua hala: doGet?ids=<id task ClickUp, dipisah koma> pulangkan due date (yyyy-MM-dd waktu Malaysia)
 * dan status setiap task dari list Content Pipeline (cache 5 minit). App ikut status ClickUp.
 */
var TAB = 'Status';
var OK_STATUS = ['belum', 'shoot', 'settle'];
var KEY_RE = /^\d{4}-\d{2}-[A-Za-z0-9_-]{1,24}$/;
var CU_RE = /^[a-z0-9]{6,16}$/;
// Status app -> status ClickUp (list CONTENT PIPELINE). Reset dalam app pulangkan ke approval to shoot.
var CU_STATUS = { belum: 'approval to shoot (gm/hq)', shoot: 'shooting (athirah)', settle: 'approval to edit (hq)' };
// Status ClickUp yang dikira "Dah settle" dalam app. Status lain sebelum shooting = Belum shoot.
var CU_SETTLE = ['approval to edit (hq)', 'editing', 'approval to post (hq)', 'revision', 'approved', 'published'];
var CU_LIST = '1100380000013681'; // list Content Pipeline
var TZ = 'Asia/Kuala_Lumpur';

function token_() {
  return String(PropertiesService.getScriptProperties().getProperty('CLICKUP_TOKEN') || '').replace(/[\s"']/g, '');
}

function clickup_(taskId, s) {
  var token = token_();
  var target = CU_STATUS[s];
  if (!token || !target || !CU_RE.test(taskId || '')) return 'skip';
  try {
    var res = UrlFetchApp.fetch('https://api.clickup.com/api/v2/task/' + taskId, {
      method: 'put', contentType: 'application/json', muteHttpExceptions: true,
      headers: { Authorization: token }, payload: JSON.stringify({ status: target })
    });
    return res.getResponseCode() === 200 ? 'ok' : 'err ' + res.getResponseCode();
  } catch (e) { return 'err ' + String(e).slice(0, 80); }
}

/** Jalankan sekali dari editor untuk minta izin sambungan luar dan uji token (tak ubah apa-apa task). */
function ujiClickup() {
  var token = token_();
  if (!token) { Logger.log('CLICKUP_TOKEN belum diisi dalam Script Properties'); return; }
  Logger.log('Token bermula ' + token.slice(0, 3) + ', panjang ' + token.length + ' aksara');
  var res = UrlFetchApp.fetch('https://api.clickup.com/api/v2/user', { headers: { Authorization: token }, muteHttpExceptions: true });
  Logger.log('ClickUp ' + res.getResponseCode() + ': ' + (res.getResponseCode() === 200 ? JSON.parse(res.getContentText()).user.username : res.getContentText()));
}

/** Due date dan status semua task dalam list Content Pipeline: { idTask: { d: 'yyyy-MM-dd', s: 'status ClickUp' } }. Cache 5 minit. */
function cuAll_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('cu');
  if (hit) return JSON.parse(hit);
  var token = token_();
  if (!token) return null;
  var out = {};
  for (var page = 0; page < 20; page++) {
    var res = UrlFetchApp.fetch('https://api.clickup.com/api/v2/list/' + CU_LIST + '/task?include_closed=true&subtasks=true&page=' + page,
      { headers: { Authorization: token }, muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return null;
    var j = JSON.parse(res.getContentText());
    (j.tasks || []).forEach(function (t) {
      out[t.id] = {
        d: t.due_date ? Utilities.formatDate(new Date(Number(t.due_date)), TZ, 'yyyy-MM-dd') : '',
        s: t.status && t.status.status ? String(t.status.status).toLowerCase() : ''
      };
    });
    if (j.last_page || !(j.tasks || []).length) break;
  }
  try { cache.put('cu', JSON.stringify(out), 300); } catch (e) {}
  return out;
}

/** Status ClickUp -> status app. */
function toApp_(st) {
  if (st === 'shooting (athirah)') return 'shoot';
  if (CU_SETTLE.indexOf(st) >= 0) return 'settle';
  return st ? 'belum' : '';
}

/** Untuk id yang diminta: { due: { id: tarikh }, cust: { id: status app } }, atau null kalau ClickUp tak dapat dibaca. */
function cu_(idsParam) {
  var ids = String(idsParam || '').split(',').filter(function (x) { return CU_RE.test(x); }).slice(0, 200);
  if (!ids.length) return undefined;
  try {
    var all = cuAll_();
    if (!all) return null;
    var due = {}, cust = {};
    ids.forEach(function (id) {
      var t = all[id]; if (!t) return;
      if (t.d) due[id] = t.d;
      var a = toApp_(t.s); if (a) cust[id] = a;
    });
    return { due: due, cust: cust };
  } catch (e) { return null; }
}

/** Jalankan dari editor untuk uji bacaan due date dan status ClickUp. */
function ujiDueDate() {
  CacheService.getScriptCache().remove('cu');
  var all = cuAll_();
  Logger.log(all ? Object.keys(all).length + ' task dibaca. Contoh: ' + JSON.stringify(all).slice(0, 300) : 'Gagal baca ClickUp (semak CLICKUP_TOKEN)');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(TAB);
  if (!sh) {
    sh = ss.insertSheet(TAB);
    sh.appendRow(['Kunci', 'Tajuk task', 'Status', 'Dikemas kini', 'Oleh']);
    sh.setFrozenRows(1);
  } else if (sh.getRange(1, 1).getValue() !== 'Kunci') {
    sh.getRange(1, 1, 1, 5).setValues([['Kunci', 'Tajuk task', 'Status', 'Dikemas kini', 'Oleh']]);
  }
  sh.getRange('A:A').setNumberFormat('@');
  return sh;
}

function key_(v) {
  if (v && typeof v.getTime === 'function') return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return String(v || '');
}

function iso_(t) {
  if (t && typeof t.getTime === 'function') return new Date(t.getTime()).toISOString();
  return String(t || '');
}

function all_() {
  var rows = sheet_().getDataRange().getValues();
  var out = {};
  for (var i = 1; i < rows.length; i++) {
    var k = key_(rows[i][0]);
    if (!KEY_RE.test(k)) continue;
    out[k] = { s: String(rows[i][2] || 'belum'), t: iso_(rows[i][3]), by: String(rows[i][4] || '') };
  }
  return out;
}

function doGet(e) {
  try {
    var cu = cu_(e && e.parameter && e.parameter.ids);
    return json_({ ok: true, data: all_(), due: cu ? cu.due : cu, cust: cu ? cu.cust : cu });
  }
  catch (err) { return json_({ ok: false, error: String(err) }); }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var b = JSON.parse(e.postData.contents || '{}');
    var k = String(b.k || '');
    var s = String(b.s || '');
    if (!KEY_RE.test(k)) throw new Error('Kunci tak sah');
    if (OK_STATUS.indexOf(s) < 0) throw new Error('Status tak sah');
    var by = String(b.by || '').slice(0, 40);
    var title = String(b.title || '').slice(0, 120);
    var sh = sheet_();
    var rows = sh.getDataRange().getValues();
    var row = 0;
    for (var i = 1; i < rows.length; i++) { if (key_(rows[i][0]) === k) { row = i + 1; break; } }
    var vals = [[k, title, s, new Date(), by]];
    if (row) sh.getRange(row, 1, 1, 5).setValues(vals); else sh.appendRow(vals[0]);
    var cu = clickup_(String(b.cu || ''), s);
    if (cu === 'ok') { try { CacheService.getScriptCache().remove('cu'); } catch (x) {} }
    return json_({ ok: true, data: all_(), clickup: cu });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
