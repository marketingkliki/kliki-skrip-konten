/**
 * KLIKI Skrip Konten - API status shoot untuk PWA.
 * Terikat pada Google Sheet "KLIKI Status Skrip Konten" (Extensions > Apps Script).
 * Deploy > Manage deployments > edit > Version: New version (URL kekal sama).
 * Tiada token: sesiapa yang ada URL /exec boleh baca dan tukar status.
 * Kunci status = id video dalam data/YYYY-MM.json, contoh 2026-12-05.
 * ClickUp: token peribadi dalam Project Settings > Script Properties, nama CLICKUP_TOKEN.
 * Tanpa token, status tetap disimpan dalam sheet; ClickUp dilangkau.
 */
var TAB = 'Status';
var OK_STATUS = ['belum', 'shoot', 'settle'];
var KEY_RE = /^\d{4}-\d{2}-[A-Za-z0-9_-]{1,24}$/;
var CU_RE = /^[a-z0-9]{6,16}$/;
// Status app -> status ClickUp (list CONTENT PIPELINE). Reset tak sentuh ClickUp.
var CU_STATUS = { shoot: 'approval to edit (hq)', settle: 'published' };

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

function doGet() {
  try { return json_({ ok: true, data: all_() }); }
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
    return json_({ ok: true, data: all_(), clickup: cu });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
