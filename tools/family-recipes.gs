// Castelino Family Cookbook: receives recipes from the app's "Family Recipes" page.
// Runs in Ryan's own Google account. Recipes go to a private Google Sheet and
// photos to a private Drive folder.
//
// Before deploying, put a family code between the quotes. Share it only with family.
const FAMILY_CODE = '';

const LIMITS = { name: 60, title: 120, section: 60, text: 20000, link: 1000, photos: 4, photoChars: 4000000 };
const HEADERS = ['Added', 'Status', 'From', 'Recipe', 'Section', 'Link', 'Recipe text', 'Photos', 'Id'];

// Run this once from the editor. It asks for permission and creates the sheet and folder.
function setup() {
  if (!FAMILY_CODE) throw new Error('Put a family code between the quotes near the top, save, then run setup again.');
  Logger.log('Ready. Recipes will be saved here: ' + store_().getParent().getUrl());
}

function store_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('SHEET_ID');
  if (!id) {
    const book = SpreadsheetApp.create('Cookbook: Family Recipes');
    const sheet = book.getSheets()[0];
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    id = book.getId();
    props.setProperty('SHEET_ID', id);
    props.setProperty('FOLDER_ID', DriveApp.createFolder('Cookbook: Family Recipe Photos').getId());
  }
  return SpreadsheetApp.openById(id).getSheets()[0];
}

function doPost(e) {
  let out;
  try {
    const req = JSON.parse(e.postData.contents);
    out = !codeOk_(req.code) ? { ok: false, error: 'code' }
      : req.action === 'add' ? add_(req)
      : req.action === 'photo' ? photo_(req)
      : { ok: true, recipes: list_() };
  } catch (err) {
    console.error(err);
    out = { ok: false, error: 'server' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// Wrong guesses are counted, and everyone waits up to 10 minutes after 40 of them.
function codeOk_(code) {
  const cache = CacheService.getScriptCache();
  const misses = Number(cache.get('misses') || 0);
  if (!FAMILY_CODE || misses >= 40) return false;
  const norm = s => String(s || '').trim().toLowerCase();
  if (norm(code) === norm(FAMILY_CODE)) return true;
  cache.put('misses', String(misses + 1), 600);
  return false;
}

function add_(req) {
  const text = (v, max) => String(v || '').trim().slice(0, max);
  const r = {
    id: text(req.id, 60), name: text(req.name, LIMITS.name), title: text(req.title, LIMITS.title),
    section: text(req.section, LIMITS.section), link: text(req.link, LIMITS.link), text: text(req.text, LIMITS.text)
  };
  const photos = Array.isArray(req.photos) ? req.photos : [];
  if (!r.id || !r.name || !r.title || !(r.link || r.text || photos.length)) return { ok: false, error: 'missing' };
  if (r.link && !/^https?:\/\//i.test(r.link)) return { ok: false, error: 'link' };
  if (photos.length > LIMITS.photos || photos.some(p => typeof p !== 'string' || p.length > LIMITS.photoChars)) return { ok: false, error: 'photos' };

  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const sheet = store_();
    // A phone that lost its signal may send the same recipe twice.
    if (rows_(sheet).some(row => plain_(row[8]) === r.id)) return { ok: true, recipes: list_() };
    const folder = photos.length ? DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('FOLDER_ID')) : null;
    const links = photos.map((p, i) => folder.createFile(
      Utilities.newBlob(Utilities.base64Decode(p), 'image/jpeg', r.title + ' ' + (i + 1) + '.jpg')).getUrl());
    sheet.appendRow([new Date(), 'New', r.name, r.title, r.section, r.link, r.text, links.join('\n'), r.id]
      .map(v => typeof v === 'string' && /^[=+\-@']/.test(v) ? "'" + v : v)); // never let typed text run as a formula
    SpreadsheetApp.flush();
    return { ok: true, recipes: list_() };
  } finally {
    lock.releaseLock();
  }
}

function rows_(sheet) {
  const n = sheet.getLastRow() - 1;
  return n > 0 ? sheet.getRange(2, 1, n, HEADERS.length).getValues() : [];
}

function plain_(v) { return String(v == null ? '' : v); }

function photoLinks_(row) { return plain_(row[7]).split('\n').filter(Boolean); }

// Sends one photo to the app. The Drive folder itself stays private.
function photo_(req) {
  const row = rows_(store_()).find(r => plain_(r[8]) === String(req.id) && plain_(r[1]).trim().toLowerCase() === 'new');
  const link = row && photoLinks_(row)[Number(req.n)];
  const fileId = link && (link.match(/[-\w]{25,}/) || [])[0];
  if (!fileId) return { ok: false, error: 'missing' };
  return { ok: true, photo: Utilities.base64Encode(DriveApp.getFileById(fileId).getBlob().getBytes()) };
}

// The app shows rows whose Status is "New". Change the status to anything else to take one off the page.
function list_() {
  return rows_(store_()).filter(row => plain_(row[1]).trim().toLowerCase() === 'new').reverse().map(row => ({
    id: plain_(row[8]), name: plain_(row[2]), title: plain_(row[3]), section: plain_(row[4]),
    link: plain_(row[5]), text: plain_(row[6]), photos: photoLinks_(row).length
  }));
}
