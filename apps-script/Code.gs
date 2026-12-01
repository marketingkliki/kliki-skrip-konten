/**
 * KLIKI Skrip Konten - API status shoot untuk PWA.
 * Pasang dalam Google Sheet baru: Extensions > Apps Script, tampal fail ni, Save.
 * Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * Tiada token: sesiapa yang ada URL /exec boleh baca dan tukar status.
 * Runtime lama pun boleh: guna var, bukan const/let.
 */
var TAB = 'Status';
var OK_STATUS = ['belum', 'shoot', 'settle'];

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(TAB);
  if (!sh) {
    sh = ss.insertSheet(TAB);
    sh.appendRow(['Hari post', 'Tajuk task', 'Status', 'Dikemas kini', 'Oleh']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function all_() {
  var rows = sheet_().getDataRange().getValues();
  var out = {};
  for (var i = 1; i < rows.length; i++) {
    var d = Number(rows[i][0]);
    if (!d) continue;
    var t = rows[i][3];
    out[d] = { s: String(rows[i][2] || 'belum'), t: t instanceof Date ? t.toISOString() : String(t || ''), by: String(rows[i][4] || '') };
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
    var d = Number(b.d);
    var s = String(b.s || '');
    if (!(d >= 1 && d <= 31)) throw new Error('Hari tak sah');
    if (OK_STATUS.indexOf(s) < 0) throw new Error('Status tak sah');
    var by = String(b.by || '').slice(0, 40);
    var title = String(b.title || '').slice(0, 120);
    var sh = sheet_();
    var rows = sh.getDataRange().getValues();
    var row = 0;
    for (var i = 1; i < rows.length; i++) { if (Number(rows[i][0]) === d) { row = i + 1; break; } }
    var vals = [[d, title, s, new Date(), by]];
    if (row) sh.getRange(row, 1, 1, 5).setValues(vals); else sh.appendRow(vals[0]);
    return json_({ ok: true, data: all_() });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
