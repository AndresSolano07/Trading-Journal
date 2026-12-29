// Tu Google Sheet > Extensiones > Apps Script
const TOKEN = 'CAMBIA-ESTA-CLAVE';
const TABS = {
  t: ['Operaciones', ['id','acc','date','s','p','note','img']],
  a: ['Cuentas', ['id','name','start','goal','goalY','max']]
};
function tab(k) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(TABS[k][0]);
  if (!sh) { sh = ss.insertSheet(TABS[k][0]); sh.appendRow(TABS[k][1]); }
  if (sh.getLastColumn() < TABS[k][1].length) sh.getRange(1, 1, 1, TABS[k][1].length).setValues([TABS[k][1]]);
  return sh;
}
function folder() {
  const it = DriveApp.getFoldersByName('Imagenes Trading Calendar');
  return it.hasNext() ? it.next() : DriveApp.createFolder('Imagenes Trading Calendar');
}
// Solo devuelve imagenes que esten registradas en tu hoja
function known(id) {
  return !!id && tab('t').getDataRange().getDisplayValues().some(r => r[6] === id);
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
    if (d.action === 'upload') {
      const blob = Utilities.newBlob(Utilities.base64Decode(d.data), 'image/jpeg', 'trade-' + Date.now() + '.jpg');
      return out({ ok: true, id: folder().createFile(blob).getId() });
    }
    if (d.action === 'image') {
      if (!known(d.id)) throw new Error('imagen no encontrada');
      return out({ ok: true, data: Utilities.base64Encode(DriveApp.getFileById(d.id).getBlob().getBytes()) });
    }
    const sh = tab(d.k);
    const ids = sh.getDataRange().getDisplayValues().slice(1).map(r => r[0]);
    const n = ids.indexOf(String(d.row.id));
    if (d.action === 'del') {
      if (n >= 0) {
        const img = d.k === 't' ? sh.getRange(n + 2, 7).getDisplayValue() : '';
        sh.deleteRow(n + 2);
        if (img) DriveApp.getFileById(img).setTrashed(true);
      }
    }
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
