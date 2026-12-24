// Receives sign-ups from signup.html: one row per applicant in this Sheet,
// CVs in a private Drive folder. Setup steps are in README.md.
const OPENS = "2027-01-01T00:00:00+07:00";
const CLOSES = "2027-01-19T00:00:00+07:00";
const SHEET_NAME = "Pendaftar";
const CV_FOLDER = "CV Pendaftar SHARP StuBas 2027";
const MAX_CV = 5 * 1024 * 1024;
const FIELDS = ["name", "email", "whatsapp", "university", "major", "degree", "semester", "graduation", "instagram", "tiktok", "motivation"];
const OPTIONAL = ["tiktok"];

// Run once from the editor: creates the sheet and folder, and asks for permissions.
function setup() {
  getSheet();
  getFolder();
}

function doPost(e) {
  try {
    return reply(register(JSON.parse(e.postData.contents)));
  } catch (error) {
    console.error(error);
    return reply({ ok: false, error: "Ada kendala di sistem kami. Coba lagi beberapa saat lagi." });
  }
}

function register(data) {
  const now = new Date();
  if (now < new Date(OPENS) || now >= new Date(CLOSES)) return { ok: false, error: "Pendaftaran sedang tidak dibuka." };
  if (data.website) return { ok: true }; // hidden field: only bots fill it in

  const row = {};
  for (const field of FIELDS) {
    row[field] = String(data[field] || "").trim().slice(0, 1500);
    if (!row[field] && !OPTIONAL.includes(field)) return { ok: false, error: "Data belum lengkap. Cek lagi isianmu." };
  }
  row.email = row.email.toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(row.email)) return { ok: false, error: "Email tidak valid." };
  if (row.graduation !== "after") return { ok: false, error: "Program ini untuk mahasiswa yang belum akan lulus sampai Juli 2027." };
  if (!data.commit || !data.consent) return { ok: false, error: "Persetujuan belum dicentang." };

  const encoded = String((data.cv && data.cv.base64) || "");
  if (!encoded || encoded.length > MAX_CV * 1.4) return { ok: false, error: "CV harus PDF, maksimal 5 MB." };
  const bytes = Utilities.base64Decode(encoded);
  const isPdf = String.fromCharCode.apply(null, bytes.slice(0, 5)) === "%PDF-";
  if (bytes.length > MAX_CV || !isPdf) return { ok: false, error: "CV harus PDF, maksimal 5 MB." };

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = getSheet();
    const last = sheet.getLastRow();
    const emails = last > 1 ? sheet.getRange(2, 3, last - 1, 1).getValues().flat() : [];
    if (emails.includes(row.email)) return { ok: false, error: "Email ini sudah terdaftar." };
    const filename = "CV - " + row.name.replace(/[\/\\]/g, " ") + ".pdf";
    const file = getFolder().createFile(Utilities.newBlob(bytes, "application/pdf", filename));
    sheet.appendRow([now].concat(FIELDS.map(field => asText(row[field])), file.getUrl()));
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

// Stops a value such as "=IMPORTXML(...)" or "08123" being read as a formula or number.
function asText(value) {
  return /^[=+\-@0]/.test(value) ? "'" + value : value;
}

function getSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME);
    sheet.appendRow(["timestamp"].concat(FIELDS, "cv"));
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getFolder() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("CV_FOLDER_ID");
  if (id) return DriveApp.getFolderById(id);
  const folder = DriveApp.createFolder(CV_FOLDER);
  props.setProperty("CV_FOLDER_ID", folder.getId());
  return folder;
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
