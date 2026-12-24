// Receives sign-ups from signup.html: one row per applicant in this Sheet,
// uploads in a private Drive folder. Setup steps are in README.md.
const OPENS = "2027-01-01T00:00:00+07:00";
const CLOSES = "2027-01-19T00:00:00+07:00";
const SHEET_NAME = "Pendaftar";
const UPLOAD_FOLDER = "Berkas Pendaftar SHARP StuBas 2027";
const MAX_FILE = 5 * 1024 * 1024;
const MAX_TEXT = 5000;
// Form field -> column heading. Email must stay second: the duplicate check reads that column.
const FIELDS = {
  fullName: "Full Name",
  email: "Email Address",
  whatsapp: "WhatsApp Number",
  university: "University",
  major: "Major and Year of Enrollment",
  graduation: "When do you expect to graduate?",
  residence: "Current City or District of Residence",
  instagram: "Instagram Username",
  motivation: "Why do you want to become a SHARP Student Ambassador, and what do you hope to achieve in this role? What can you contribute to the program?",
  experience: "Describe your most meaningful experience in an organization, committee, or other activity. What was your role, what challenges did you face, and what results did you achieve?",
  strategy: "Imagine your friends associate SHARP with home electronics and show little interest in its smartphones. What strategy would you use to capture their interest? Explain your concrete steps.",
  teamwork: "Tell us about a time you had to collaborate or resolve a conflict within a team. How did you handle it, and what did you learn?",
  ideal: "What makes an ideal ambassador? What are your strengths and weaknesses, and how will you make the most of your role throughout the program?",
  availability: "Are you available on these dates? 13, 20 (online), 21, and 27 February; 3 April (tentative); and 22 May 2027",
};
// Upload field -> column heading, how many files are allowed, and which types.
const UPLOADS = {
  cv: { heading: "Curriculum Vitae", max: 1, types: ["pdf"] },
  portfolio: { heading: "Portfolio", max: 1, types: ["pdf", "jpg", "png"] },
  twibbon: { heading: "Proof of twibbon", max: 1, types: ["pdf", "jpg", "png"] },
  follow: { heading: "Proof of follow", max: 4, types: ["pdf", "jpg", "png"] },
};
const MIME = { pdf: "application/pdf", jpg: "image/jpeg", png: "image/png" };

// Run once from the editor: prepares the sheet and the uploads folder, and asks for permissions.
// It stops if applicants' data would be open to anyone with the link.
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const isOpen = item => item.getSharingAccess() !== DriveApp.Access.PRIVATE;
  if (isOpen(getHome()) || isOpen(DriveApp.getFileById(book.getId()))) {
    throw new Error("Not set up yet: set General access to Restricted on both the Drive folder and this Sheet, then run setup again.");
  }
  book.setSpreadsheetTimeZone("Asia/Jakarta");
  getSheet();
  getFolder();
  console.log("Ready. Now deploy this script as a web app.");
}

function doPost(e) {
  try {
    return reply(register(JSON.parse(e.postData.contents)));
  } catch (error) {
    console.error(error);
    return reply({ ok: false, error: "Something went wrong on our side. Please try again in a few minutes." });
  }
}

function register(data) {
  const now = new Date();
  if (now < new Date(OPENS) || now >= new Date(CLOSES)) return fail("Applications are not open right now.");
  if (data.website) return { ok: true }; // hidden field: only bots fill it in

  const row = {};
  for (const field of Object.keys(FIELDS)) {
    row[field] = String(data[field] || "").trim().slice(0, MAX_TEXT);
    if (!row[field]) return fail("Some answers are missing. Please check the form again.");
  }
  row.email = row.email.toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(row.email)) return fail("That email address is not valid.");
  if (row.graduation !== "July 2027 or later") return fail("This program is for students who will not graduate before July 2027.");
  if (!data.confirm) return fail("Please tick the confirmation box.");
  const link = String(data.portfolioLink || "").trim().slice(0, 500);
  if (link && !/^https?:\/\//i.test(link)) return fail("The portfolio link must start with https://.");

  const uploads = {};
  for (const [field, rule] of Object.entries(UPLOADS)) {
    const files = ((data.files && data.files[field]) || []).map(readFile);
    const missing = !files.length && !(field === "portfolio" && link);
    if (missing || files.length > rule.max || files.some(file => !file || !rule.types.includes(file.type))) {
      return fail("Please check your files: " + rule.heading + ".");
    }
    uploads[field] = files;
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = getSheet();
    const last = sheet.getLastRow();
    const emails = last > 1 ? sheet.getRange(2, 3, last - 1, 1).getValues().flat() : [];
    if (emails.includes(row.email)) return fail("This email address has already been used to apply.");
    const folder = getFolder();
    const links = Object.entries(uploads).map(([field, files]) => {
      const urls = files.map((file, i) => {
        const name = row.fullName.replace(/[\/\\]/g, " ") + " - " + UPLOADS[field].heading + (i ? " " + (i + 1) : "") + "." + file.type;
        return folder.createFile(Utilities.newBlob(file.bytes, MIME[file.type], name)).getUrl();
      });
      if (field === "portfolio" && link) urls.push(link);
      return urls.join("\n");
    });
    sheet.appendRow([now].concat(Object.keys(FIELDS).map(field => asText(row[field])), links));
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

function fail(error) {
  return { ok: false, error: error };
}

// Checks the real contents, not the file name. Returns null for anything not allowed.
function readFile(file) {
  const encoded = String((file && file.base64) || "");
  if (!encoded || encoded.length > MAX_FILE * 1.4) return null;
  const bytes = Utilities.base64Decode(encoded);
  if (bytes.length > MAX_FILE) return null;
  const hex = bytes.slice(0, 4).map(b => ("0" + (b & 255).toString(16)).slice(-2)).join("");
  const type = hex === "25504446" ? "pdf" : hex === "89504e47" ? "png" : hex.startsWith("ffd8ff") ? "jpg" : null;
  return type && { type: type, bytes: bytes };
}

// Stops a value such as "=IMPORTXML(...)" or "08123" being read as a formula or number.
function asText(value) {
  return /^[=+\-@0]/.test(value) ? "'" + value : value;
}

function getSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    const first = book.getSheets()[0];
    sheet = first.getLastRow() === 0 ? first.setName(SHEET_NAME) : book.insertSheet(SHEET_NAME);
    sheet.appendRow(["Timestamp"].concat(Object.values(FIELDS), Object.values(UPLOADS).map(rule => rule.heading)));
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// The Drive folder this Sheet is in.
function getHome() {
  return DriveApp.getFileById(SpreadsheetApp.getActiveSpreadsheet().getId()).getParents().next();
}

// The uploads folder, created next to the Sheet.
function getFolder() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("FOLDER_ID");
  if (id) return DriveApp.getFolderById(id);
  const folder = getHome().createFolder(UPLOAD_FOLDER);
  props.setProperty("FOLDER_ID", folder.getId());
  return folder;
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
