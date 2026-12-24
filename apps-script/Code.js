// Receives sign-ups from signup.html: one row per applicant in this Sheet,
// uploads in a private Drive folder. Setup steps are in README.md.
const CLOSES = "2027-01-19T00:00:00+07:00"; // end of 18 January, WIB
const SHEET_NAME = "Applicants";
const HEADER_ROW = 2; // row 1 holds the group titles
const UPLOAD_FOLDER = "Berkas Pendaftar SHARP StuBas 2027";
const MAX_FILE = 5 * 1024 * 1024;
const MAX_TEXT = 5000;
// Form field -> column heading. Columns are found by heading, so they can be moved but not renamed.
const FIELDS = {
  fullName: "Full Name",
  email: "Email",
  whatsapp: "WhatsApp",
  university: "University",
  majorName: "Major",
  enrollmentYear: "Year of Enrollment",
  graduation: "Graduation",
  residence: "Residence",
  instagram: "Instagram",
  availability: "Dates Available",
  motivation: "Motivation",
  experience: "Experience",
  strategy: "Strategy",
  teamwork: "Teamwork",
  ideal: "Ideal Ambassador",
};
// Upload field -> column heading, Drive subfolder, how many files are allowed, and which types.
const UPLOADS = {
  cv: { heading: "CV", folder: "1. CV", max: 1, types: ["pdf"] },
  portfolio: { heading: "Portfolio", folder: "2. Portfolio", max: 1, types: ["pdf", "jpg", "png"] },
  twibbon: { heading: "Twibbon Proof", folder: "3. Twibbon Proof", max: 1, types: ["pdf", "jpg", "png"] },
  follow: { heading: "Follow Proof", folder: "4. Follow Proof", max: 4, types: ["pdf", "jpg", "png"] },
};
// Proof of following goes into one subfolder per account, inside "4. Follow Proof".
const ACCOUNTS = ["sharp_ambassador", "dwdg_ugm", "sharpindonesia", "atakribjogja"];
const MIME = { pdf: "application/pdf", jpg: "image/jpeg", png: "image/png" };

// Run from the editor: prepares the sheet and the upload folders, and asks for permissions.
// It stops if applicants' data would be open to anyone with the link.
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const isOpen = item => item.getSharingAccess() !== DriveApp.Access.PRIVATE;
  if (isOpen(getHome()) || isOpen(DriveApp.getFileById(book.getId()))) {
    throw new Error("Not set up yet: set General access to Restricted on both the Drive folder and this Sheet, then run setup again.");
  }
  book.setSpreadsheetTimeZone("Asia/Jakarta");
  getColumns(getSheet());
  Object.values(UPLOADS).forEach(rule => getSubfolder(rule.folder));
  ACCOUNTS.forEach(account => getSubfolder("@" + account, getSubfolder(UPLOADS.follow.folder)));
  console.log("Ready. Now deploy a new version of the web app.");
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
  if (now >= new Date(CLOSES)) return fail("Applications are now closed. Thank you for your interest!");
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
    const missing = !files.length && field !== "portfolio"; // the portfolio is optional
    if (missing || files.length > rule.max || files.some(file => !file || !rule.types.includes(file.type))) {
      return fail("Please check your files: " + rule.heading + ".");
    }
    uploads[field] = files;
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = getSheet();
    const columns = getColumns(sheet);
    const count = sheet.getLastRow() - HEADER_ROW;
    const emails = count > 0 ? sheet.getRange(HEADER_ROW + 1, columns[FIELDS.email], count, 1).getValues().flat() : [];
    if (emails.some(email => String(email).toLowerCase() === row.email)) return fail("This email address has already been used to apply.");

    const values = { Status: "New", Applied: now };
    for (const [field, heading] of Object.entries(FIELDS)) values[heading] = asText(row[field]);
    const links = {};
    for (const [field, files] of Object.entries(uploads)) {
      const rule = UPLOADS[field];
      links[rule.heading] = files.map((file, i) => {
        const account = file.account && "@" + file.account;
        const name = row.fullName.replace(/[\/\\]/g, " ") + " - " + rule.heading + (account ? " " + account : i ? " " + (i + 1) : "") + "." + file.type;
        const folder = getSubfolder(rule.folder);
        const url = (account ? getSubfolder(account, folder) : folder).createFile(Utilities.newBlob(file.bytes, MIME[file.type], name)).getUrl();
        return { label: account || (files.length > 1 ? "File " + (i + 1) : "Open file"), url: url };
      });
      if (field === "portfolio" && link) links[rule.heading].push({ label: "Open link", url: link });
      values[rule.heading] = links[rule.heading].map(item => item.url).join("\n");
    }
    const headings = Object.keys(columns).sort((a, b) => columns[a] - columns[b]);
    const cells = Array(columns[headings[headings.length - 1]]).fill("");
    headings.forEach(heading => { if (heading in values) cells[columns[heading] - 1] = values[heading]; });
    sheet.appendRow(cells);
    showLinks(sheet, sheet.getLastRow(), columns, links);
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
  return type && { type: type, bytes: bytes, account: ACCOUNTS.includes(file.account) ? file.account : "" };
}

// Stops a value such as "=IMPORTXML(...)" or "08123" being read as a formula or number.
function asText(value) {
  return /^[=+\-@0]/.test(value) ? "'" + value : value;
}

function getSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  return book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
}

// Heading -> column number. Adds any heading that is missing, so no answer is ever dropped.
function getColumns(sheet) {
  const width = sheet.getLastColumn();
  const headings = width ? sheet.getRange(HEADER_ROW, 1, 1, width).getValues()[0] : [];
  const old = headings.indexOf("Major and Year"); // the column's name before the year was split off
  if (old >= 0 && !headings.includes("Major")) {
    headings[old] = "Major";
    sheet.getRange(HEADER_ROW, old + 1).setValue("Major");
  }
  const needed = ["Status", "Applied"].concat(Object.values(FIELDS), Object.values(UPLOADS).map(rule => rule.heading));
  for (const heading of needed) {
    if (headings.includes(heading)) continue;
    headings.push(heading);
    sheet.getRange(HEADER_ROW, headings.length).setValue(heading);
  }
  const columns = {};
  headings.forEach((heading, i) => { if (heading) columns[heading] = i + 1; });
  return columns;
}

// Turns long file addresses into short links. If this fails, the plain addresses stay in the row.
function showLinks(sheet, rowNumber, columns, links) {
  try {
    for (const [heading, items] of Object.entries(links)) {
      if (!items.length) continue;
      const text = SpreadsheetApp.newRichTextValue().setText(items.map(item => item.label).join(" · "));
      let start = 0;
      for (const item of items) {
        text.setLinkUrl(start, start + item.label.length, item.url);
        start += item.label.length + 3;
      }
      sheet.getRange(rowNumber, columns[heading]).setRichTextValue(text.build());
    }
  } catch (error) {
    console.error(error);
  }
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

// One subfolder per kind of file, created the first time it is needed.
function getSubfolder(name, parent = getFolder()) {
  const found = parent.getFoldersByName(name);
  return found.hasNext() ? found.next() : parent.createFolder(name);
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
