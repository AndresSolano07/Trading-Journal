// Tu Google Sheet > Extensiones > Apps Script
const TOKEN = 'CAMBIA-ESTA-CLAVE';
const TABS = {
  t: ['Operaciones', ['id','acc','date','s','p','note']],
  a: ['Cuentas', ['id','name','start','goal','goalY','max']]
};
function tab(k) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(TABS[k][0]);
  if (!sh) { sh = ss.insertSheet(TABS[k][0]); sh.appendRow(TABS[k][1]); }
  return sh;
}
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    if (TOKEN === 'CAMBIA-ESTA-CLAVE' || d.token !== TOKEN) throw new Error('clave incorrecta');
    lock.waitLock(20000);
    if (d.action === 'list') {
      const read = k => tab(k).getDataRange().getDisplayValues().slice(1)
        .map(r => Object.fromEntries(TABS[k][1].map((c, i) => [c, r[i]])));
      return out({ ok: true, t: read('t'), a: read('a') });
    }
    const sh = tab(d.k);
    const ids = sh.getDataRange().getDisplayValues().slice(1).map(r => r[0]);
    const n = ids.indexOf(String(d.row.id));
    if (d.action === 'del') { if (n >= 0) sh.deleteRow(n + 2); }
    else {
      const cols = TABS[d.k][1];
      sh.getRange(n >= 0 ? n + 2 : sh.getLastRow() + 1, 1, 1, cols.length)
        .setNumberFormat('@').setValues([cols.map(c => String(d.row[c] ?? ''))]);
    }
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: err.message });
  } finally { lock.releaseLock(); }
}
const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
