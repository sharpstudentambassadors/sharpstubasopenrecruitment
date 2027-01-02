// Receives sign-ups from registration.html: one row per applicant in this Sheet,
// uploads in a private Drive folder. Setup steps are in README.md.
const CLOSES = "2027-01-19T00:00:00+07:00"; // end of 18 January, WIB
const SHEET_NAME = "Applicants";
const HEADER_ROW = 2; // row 1 holds the group titles
const UPLOAD_FOLDER = "Berkas Pendaftar SHARP StuBas 2027";
const MB = 1024 * 1024;
const MAX_TEXT = 5000;
// Form field -> column heading. Columns are found by heading, so they can be moved but not renamed.
const FIELDS = {
  fullName: "Full Name",
  gender: "Jenis kelamin",
  age: "Usia",
  email: "Email",
  whatsapp: "WhatsApp",
  university: "University",
  majorName: "Major",
  enrollmentYear: "Year of Enrollment",
  graduation: "Graduation",
  residence: "Residence",
  instagram: "Instagram",
  tiktok: "Username TikTok",
  availability: "Dates Available",
  strategy: "Strategy",
  teamwork: "Teamwork",
  ideal: "Ideal Ambassador",
};
// Upload field -> column heading, name in the file name (the heading unless given), Drive subfolder, how many files are allowed, which types, and the size limit
// (mb, 5 unless given). Keep the sizes the same as in signup.js.
const UPLOADS = {
  photo: { heading: "Foto diri formal", name: "Foto Diri", folder: "5. Foto Diri", max: 1, types: ["jpg", "png"] },
  ktm: { heading: "Kartu Tanda Mahasiswa (KTM)", name: "KTM", folder: "6. KTM", max: 1, mb: 1, types: ["pdf", "jpg", "png"] },
  cv: { heading: "CV", folder: "1. CV", max: 1, types: ["pdf"] },
  portfolio: { heading: "Portfolio", folder: "2. Portfolio", max: 1, types: ["pdf", "jpg", "png"] },
  twibbon: { heading: "Twibbon Proof", folder: "3. Twibbon Proof", max: 1, types: ["pdf", "jpg", "png"] },
  follow: { heading: "Follow Proof", folder: "4. Follow Proof", max: 4, mb: 1, types: ["pdf", "jpg", "png"] },
};
// Proof of following goes into one subfolder per account, inside "4. Follow Proof".
const ACCOUNTS = ["sharp_ambassador", "dwdg_ugm", "sharpindonesia", "atakribjogja"];
// The automatic email. Its subject and text (EMAIL_SUBJECT, EMAIL_TEXT) are in a second script file, not in this public repo.
const EMAIL_START = "2027-01-01T00:00:00+07:00"; // nothing is sent before this
const EMAIL_AFTER_HOURS = 10; // hours after someone applies. The check runs hourly, so the email arrives well within 12 hours
const DEADLINE_HOURS = 72; // hours after the email is sent, shown in the email as [Deadline]
const EMAIL_SKIP = ["Rejected", "Waitlist"]; // no email for applicants with these statuses
const EMAIL_HEADING = "Email Sent"; // column with the time it was sent; clear a cell to send again
const EMAIL_SENDER = "SHARP Student Ambassador x DWDG UGM";
const EMAIL_BANNER = "https://sharpstubasopenrecruitment.vercel.app/assets/email-header.jpg"; // shown at the top of the email
const UGC_HEADING = "Link UGC"; // filled from the UGC form. Its ID (UGC_FORM_ID) is in the second script file too
const UGC_THEME_HEADING = "Tema UGC"; // the theme chosen in the UGC form, so assessors know what to score against
const UGC_TIME_HEADING = "UGC Sent"; // when that link was sent; the Countdown column compares it with the deadline
// The "Change status" list on the Overview tab: row 9 there is row 3 of Applicants, column K is the dropdown.
const PICKER = { sheet: "Overview", column: 11, firstRow: 9 };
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

// Run once from the editor to switch the automatic email on. Safe to run again.
function startEmails() {
  const me = Session.getEffectiveUser().getEmail();
  const owner = DriveApp.getFileById(SpreadsheetApp.getActiveSpreadsheet().getId()).getOwner().getEmail();
  if (me !== owner) throw new Error("Emails would be sent from " + me + ". Sign in as " + owner + " and run this again.");
  checkEmailText();
  getColumns(getSheet());
  stopEmails();
  ScriptApp.newTrigger("sendEmails").timeBased().everyHours(1).create();
  console.log("On. Emails will be sent from " + me + ", starting " + EMAIL_START.slice(0, 10) + ".");
}

// Run from the editor to switch the automatic email off.
function stopEmails() {
  ScriptApp.getProjectTriggers()
    .filter(trigger => trigger.getHandlerFunction() === "sendEmails")
    .forEach(trigger => ScriptApp.deleteTrigger(trigger));
}

// Run from the editor to send yourself the email exactly as applicants get it.
function sendTestEmail() {
  checkEmailText();
  const me = Session.getEffectiveUser().getEmail();
  sendEmail(me, "Nama Pendaftar");
  console.log("Test email sent to " + me + ".");
}

// Runs every hour: emails everyone who applied more than EMAIL_AFTER_HOURS ago and has no email yet.
function sendEmails() {
  if (new Date() < new Date(EMAIL_START)) return;
  checkEmailText();
  const lock = LockService.getDocumentLock(); // not the script lock, so new applications never wait for this
  if (!lock.tryLock(1000)) return;
  try {
    const started = Date.now();
    const sheet = getSheet();
    const columns = getColumns(sheet);
    const readRows = () => {
      const count = sheet.getLastRow() - HEADER_ROW;
      return count > 0 ? sheet.getRange(HEADER_ROW + 1, 1, count, sheet.getLastColumn()).getValues() : [];
    };
    const get = (row, heading) => row[columns[heading] - 1];
    const isDue = row => get(row, "Applied") instanceof Date && get(row, FIELDS.email) && !get(row, EMAIL_HEADING)
      && !EMAIL_SKIP.includes(get(row, "Status"))
      && started - get(row, "Applied").getTime() >= EMAIL_AFTER_HOURS * 3600000;

    let left = MailApp.getRemainingDailyQuota(); // whoever does not fit today is emailed tomorrow
    for (const address of readRows().filter(isDue).map(row => get(row, FIELDS.email))) {
      if (left-- <= 0 || Date.now() - started > 4 * 60000) break;
      // Find the row again: someone may have sorted or edited the sheet in the meantime.
      const rows = readRows();
      const index = rows.findIndex(row => get(row, FIELDS.email) === address && isDue(row));
      if (index < 0) continue;
      const cell = sheet.getRange(HEADER_ROW + 1 + index, columns[EMAIL_HEADING]);
      const sentAt = new Date();
      cell.setValue(sentAt); // marked first, so nobody can get it twice
      SpreadsheetApp.flush();
      try {
        sendEmail(address, String(get(rows[index], FIELDS.fullName)), sentAt);
      } catch (error) {
        console.error(error);
        cell.setValue("Failed: " + error.message);
      }
    }
  } finally {
    lock.releaseLock();
  }
}

function checkEmailText() {
  if (typeof EMAIL_SUBJECT === "undefined" || typeof EMAIL_TEXT === "undefined") {
    throw new Error("The email text is missing: add the script file with EMAIL_SUBJECT and EMAIL_TEXT.");
  }
  getAttachments();
}

// The PDF sent along with the email: the newest one next to this Sheet, or in the "Guidebooks Student Ambassadors" folder there, whose name
// matches EMAIL_FILE (in the second script file).
// Without that PDF this stops, so nobody gets an email that mentions a missing file. Emails go out by themselves once it is there.
let attachments;
function getAttachments() {
  if (attachments) return attachments;
  if (typeof EMAIL_FILE === "undefined") return attachments = [];
  const home = getHome();
  const folders = [home];
  const guidebooks = home.getFoldersByName("Guidebooks Student Ambassadors");
  while (guidebooks.hasNext()) folders.push(guidebooks.next());
  const found = [];
  folders.forEach((folder) => {
    const files = folder.getFilesByType(MIME.pdf);
    while (files.hasNext()) {
      const file = files.next();
      if (EMAIL_FILE.test(file.getName()) && !file.isTrashed()) found.push(file);
    }
  });
  if (!found.length) throw new Error("No emails sent: put the UGC brief PDF in the \"Guidebooks Student Ambassadors\" folder next to this Sheet, with \"UGC Brief\" in its name.");
  found.sort((a, b) => b.getLastUpdated() - a.getLastUpdated());
  console.log("Attached: " + found[0].getName());
  return attachments = [found[0].getBlob().setName(EMAIL_FILE_NAME)];
}

function sendEmail(address, fullName, sentAt = new Date()) {
  // Anyone can type anything as a name, so keep web addresses from turning into links in our email.
  const name = fullName.replace(/[^\p{L}\p{M}\s.,'’-]/gu, " ").replace(/\.(?=\S)/g, ". ").replace(/\s+/g, " ").trim().slice(0, 60);
  const text = EMAIL_TEXT.trim().replace(/\[Name\]/g, name || "there").replace(/\[Deadline\]/g, getDeadline(sentAt));
  const html = text.replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/\*([^*\n]+)\*/g, "<b>$1</b>")
    .replace(/https?:\/\/\S+/g, url => '<a href="' + url + '">' + url + "</a>")
    .split(/\n{2,}/).map(part => '<p style="margin:0 0 16px">' + part.replace(/\n/g, "<br>") + "</p>").join("");
  MailApp.sendEmail({
    to: address,
    name: EMAIL_SENDER,
    subject: EMAIL_SUBJECT,
    body: text,
    attachments: getAttachments(),
    htmlBody: '<div style="max-width:560px;margin:0 auto;font:16px/1.6 Arial,sans-serif;color:#222">'
      + '<img src="' + EMAIL_BANNER + '" width="560" alt="Open Recruitment SHARP Student Ambassadors" style="display:block;width:100%;height:auto;border-radius:14px 14px 0 0">'
      + '<div style="border:1px solid #ddd;border-top:0;border-radius:0 0 14px 14px;padding:24px 24px 8px;overflow-wrap:anywhere">' + html + "</div></div>",
  });
}

// The assignment deadline, rounded up to the next full hour, such as "Sunday, 3 January 2027, 14:00 WIB".
function getDeadline(sentAt) {
  const hour = 3600000;
  const time = Math.ceil((sentAt.getTime() + DEADLINE_HOURS * hour) / hour) * hour;
  return Utilities.formatDate(new Date(time), "Asia/Jakarta", "EEEE, d MMMM yyyy, HH:mm") + " WIB";
}

// Run once from the editor to copy UGC links and themes from the UGC form into the Sheet, now and after every new answer. Safe to run again.
function startUgc() {
  const form = FormApp.openById(UGC_FORM_ID);
  const titles = form.getItems().map(item => item.getTitle());
  if (!titles.some(isUgcLink)) throw new Error('The UGC form has no "Link UGC" question.');
  if (!titles.some(isUgcTheme)) console.warn('The UGC form has no "Tema UGC" question, so that column stays empty.');
  ScriptApp.getProjectTriggers()
    .filter(trigger => trigger.getHandlerFunction() === "saveUgcLinks")
    .forEach(trigger => ScriptApp.deleteTrigger(trigger));
  ScriptApp.newTrigger("saveUgcLinks").forForm(form).onFormSubmit().create();
  console.log("On. UGC links and themes will appear in the Sheet by themselves.");
  if (!form.collectsEmail() && !titles.some(isEmail)) console.warn("The UGC form does not ask for an email address, so applicants are matched by full name only.");
  const publicId = form.getPublishedUrl().split("/e/")[1].split("/")[0];
  if (!EMAIL_TEXT.includes(publicId)) console.warn("The automatic email links to a different form. This form's link is " + form.getPublishedUrl());
  saveUgcLinks();
}

const isUgcLink = title => /^link ugc/i.test(title.trim());
const isUgcTheme = title => /^tema ugc/i.test(title.trim());
const isEmail = title => /e-?mail/i.test(title);

// Runs after every answer to the UGC form. It goes through all answers, so fixing an email or name in the Sheet also fixes earlier misses.
// The form trigger passes the new answer, so only that one is reported. A run from the editor reports every miss.
function saveUgcLinks(e) {
  const newId = e && e.response && e.response.getId();
  const lock = LockService.getDocumentLock();
  lock.waitLock(60000);
  const unknown = [];
  try {
    const sheet = getSheet();
    const columns = getColumns(sheet);
    const count = sheet.getLastRow() - HEADER_ROW;
    const rows = count > 0 ? sheet.getRange(HEADER_ROW + 1, 1, count, sheet.getLastColumn()).getValues() : [];
    const tidy = value => String(value).toLowerCase().replace(/\s+/g, " ").trim();
    const find = (heading, value) => {
      const matches = rows.flatMap((row, i) => value && tidy(row[columns[heading] - 1]) === tidy(value) ? [i] : []);
      return matches.length === 1 ? matches[0] : -1; // two people with the same name: don't guess
    };
    const latest = new Map(); // row -> its newest answer, since someone may send the form twice
    for (const response of FormApp.openById(UGC_FORM_ID).getResponses()) {
      const answers = response.getItemResponses().map(item => ({ title: item.getItem().getTitle(), text: String(item.getResponse()).trim() }));
      const answer = test => (answers.find(item => test(item.title)) || { text: "" }).text;
      const link = answer(isUgcLink);
      const name = answer(title => /^nama lengkap/i.test(title.trim()));
      if (!link) continue;
      let index = find(FIELDS.email, response.getRespondentEmail() || answer(isEmail));
      if (index < 0) index = find(FIELDS.fullName, name);
      if (index < 0) { if (!newId || response.getId() === newId) unknown.push(name); }
      else {
        // Sending the same link again keeps its first time, so a repeat after the deadline is not late.
        const before = latest.get(index);
        latest.set(index, { link: link, theme: answer(isUgcTheme), time: before && before.link === link ? before.time : response.getTimestamp() });
      }
    }
    for (const [index, { link, theme, time }] of latest) {
      if (theme && String(rows[index][columns[UGC_THEME_HEADING] - 1]) !== theme) {
        sheet.getRange(HEADER_ROW + 1 + index, columns[UGC_THEME_HEADING]).setValue(asText(theme));
      }
      const known = String(rows[index][columns[UGC_HEADING] - 1]) === link;
      if (!known || !rows[index][columns[UGC_TIME_HEADING] - 1]) {
        sheet.getRange(HEADER_ROW + 1 + index, columns[UGC_TIME_HEADING]).setValue(time);
      }
      if (known) continue;
      sheet.getRange(HEADER_ROW + 1 + index, columns[UGC_HEADING]).setValue(asText(link))
        .setNote("Dikirim " + Utilities.formatDate(time, "Asia/Jakarta", "d MMMM yyyy, HH:mm") + " WIB");
    }
  } finally {
    lock.releaseLock();
  }
  // Failing here makes Google email the account that owns this script.
  if (unknown.length) throw new Error("The other links are saved, but no single applicant matches: " + unknown.join(", ") + ". Fix the email in the Sheet and run startUgc, or add the link by hand.");
}

// Runs by itself on every manual edit. Saves a status picked on the Overview tab into the Applicants tab,
// then puts the formula back so the dropdown keeps showing what Applicants says.
function onEdit(e) {
  const range = e && e.range;
  if (!range) return;
  if (range.getSheet().getName() === SHEET_NAME) return stampUgcTime(range);
  if (range.getSheet().getName() !== PICKER.sheet) return;
  if (range.getColumn() > PICKER.column || range.getLastColumn() < PICKER.column) return;
  const overview = range.getSheet();
  const applicants = getSheet();
  const headings = applicants.getRange(HEADER_ROW, 1, 1, applicants.getLastColumn()).getValues()[0];
  const statusColumn = headings.indexOf("Status") + 1;
  const nameColumn = headings.indexOf(FIELDS.fullName) + 1;
  for (let row = Math.max(range.getRow(), PICKER.firstRow); row <= range.getLastRow(); row++) {
    const cell = overview.getRange(row, PICKER.column);
    const status = cell.getValue();
    const target = HEADER_ROW + 1 + row - PICKER.firstRow;
    if (status && statusColumn && applicants.getRange(target, nameColumn).getValue()) {
      applicants.getRange(target, statusColumn).setValue(status);
    }
    cell.setFormula(pickerFormula(applicants.getRange(1, statusColumn).getA1Notation().replace(/\d+$/, "")));
  }
}

// A UGC link typed in by hand has no time from the form, so it gets the time of the edit. That time can be corrected by hand.
function stampUgcTime(range) {
  const sheet = range.getSheet();
  const headings = sheet.getRange(HEADER_ROW, 1, 1, sheet.getLastColumn()).getValues()[0];
  const linkColumn = headings.indexOf(UGC_HEADING) + 1;
  const timeColumn = headings.indexOf(UGC_TIME_HEADING) + 1;
  if (!linkColumn || !timeColumn || range.getColumn() > linkColumn || range.getLastColumn() < linkColumn) return;
  for (let row = Math.max(range.getRow(), HEADER_ROW + 1); row <= range.getLastRow(); row++) {
    const link = sheet.getRange(row, linkColumn).getValue();
    const time = sheet.getRange(row, timeColumn);
    if (!link) time.clearContent();
    else if (!time.getValue()) time.setValue(new Date());
  }
}

function pickerFormula(statusLetter) {
  const row = "ROW()-" + (PICKER.firstRow - HEADER_ROW - 1);
  const status = "INDEX(Applicants!$" + statusLetter + ":$" + statusLetter + "," + row + ")";
  return '=IF(INDEX(Applicants!$E:$E,' + row + ')="","",IF(' + status + '="","New",' + status + '))';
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
    const files = ((data.files && data.files[field]) || []).map(file => readFile(file, (rule.mb || 5) * MB));
    // The portfolio is optional. The photo and KTM are only required once the form asks for them (see config.js).
    const asked = !["photo", "ktm"].includes(field) || (data.files && field in data.files);
    const missing = !files.length && field !== "portfolio" && asked;
    if (missing || files.length > rule.max || files.some(file => !file || !rule.types.includes(file.type))) {
      return fail("Please check your files: " + rule.heading + ".");
    }
    uploads[field] = files;
  }

  // Files are saved before the lock is taken, so applicants who submit together don't wait for each other's uploads.
  const taken = sheet => {
    const column = sheet.getLastColumn() ? sheet.getRange(HEADER_ROW, 1, 1, sheet.getLastColumn()).getValues()[0].indexOf(FIELDS.email) + 1 : 0;
    const count = sheet.getLastRow() - HEADER_ROW;
    return column > 0 && count > 0 && sheet.getRange(HEADER_ROW + 1, column, count, 1).getValues().flat()
      .some(email => String(email).toLowerCase() === row.email);
  };
  const used = "This email address has already been used to apply.";
  if (taken(getSheet())) return fail(used);

  const wanted = []; // every file to save: where, under which name, and which link in the Sheet it becomes
  const folders = {};
  const folderId = (name, parent) => folders[name] || (folders[name] = getFolderId(name, parent));
  for (const [field, files] of Object.entries(uploads)) {
    const rule = UPLOADS[field];
    files.forEach((file, i) => {
      const account = file.account && "@" + file.account;
      const name = row.fullName.replace(/[\/\\]/g, " ") + " - " + (rule.name || rule.heading) + (account ? " " + account : i ? " " + (i + 1) : "") + "." + file.type;
      const folder = folderId(rule.folder);
      wanted.push({ heading: rule.heading, label: account || (files.length > 1 ? "File " + (i + 1) : "Open file"),
        name: name, mime: MIME[file.type], bytes: file.bytes, folder: account ? folderId(account, folder) : folder });
    });
  }
  const saved = saveFiles(wanted);

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const sheet = getSheet();
    const columns = getColumns(sheet);
    if (taken(sheet)) { // the same person sent the form twice at once
      saved.forEach(file => DriveApp.getFileById(file.id).setTrashed(true));
      return fail(used);
    }

    const values = { Status: "New", Applied: now };
    for (const [field, heading] of Object.entries(FIELDS)) values[heading] = asText(row[field]);
    const links = {};
    Object.keys(uploads).forEach(field => { links[UPLOADS[field].heading] = []; });
    wanted.forEach((file, i) => links[file.heading].push({ label: file.label, url: saved[i].url }));
    if (link && links[UPLOADS.portfolio.heading]) links[UPLOADS.portfolio.heading].push({ label: "Open link", url: link });
    for (const [heading, items] of Object.entries(links)) values[heading] = items.map(item => item.url).join("\n");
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

// Saves all the files at the same time through the Drive API. Any file that fails that way is saved one by one instead.
function saveFiles(files) {
  let responses = [];
  try {
    const token = ScriptApp.getOAuthToken();
    responses = UrlFetchApp.fetchAll(files.map(file => uploadRequest(file, token)));
  } catch (error) {
    console.error(error);
  }
  return files.map((file, i) => {
    const response = responses[i];
    if (response && response.getResponseCode() === 200) {
      const made = JSON.parse(response.getContentText());
      return { id: made.id, url: made.webViewLink };
    }
    if (response) console.error(response.getContentText());
    const made = DriveApp.getFolderById(file.folder).createFile(Utilities.newBlob(file.bytes, file.mime, file.name));
    return { id: made.getId(), url: made.getUrl() };
  });
}

function uploadRequest(file, token) {
  const edge = "sharp-" + Utilities.getUuid();
  const bytesOf = text => Utilities.newBlob(text).getBytes();
  const head = "--" + edge + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"
    + JSON.stringify({ name: file.name, parents: [file.folder] })
    + "\r\n--" + edge + "\r\nContent-Type: " + file.mime + "\r\n\r\n";
  return {
    url: "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id,webViewLink",
    method: "post",
    contentType: "multipart/related; boundary=" + edge,
    headers: { Authorization: "Bearer " + token },
    payload: bytesOf(head).concat(file.bytes, bytesOf("\r\n--" + edge + "--")),
    muteHttpExceptions: true,
  };
}

// Run from the editor after pasting new code: it asks for permission and says whether files can be saved all at once.
function testUpload() {
  const props = PropertiesService.getScriptProperties();
  props.getKeys().filter(key => key.startsWith("folder:")).forEach(key => props.deleteProperty(key));
  Object.values(UPLOADS).forEach(rule => getFolderId(rule.folder));
  ACCOUNTS.forEach(account => getFolderId("@" + account, getFolderId(UPLOADS.follow.folder)));
  const folder = getFolderId(UPLOADS.cv.folder);
  const files = [1, 2].map(n => ({ name: "TES UPLOAD (hapus) " + n + ".txt", mime: "text/plain", bytes: Utilities.newBlob("tes").getBytes(), folder: folder }));
  const token = ScriptApp.getOAuthToken();
  const responses = UrlFetchApp.fetchAll(files.map(file => uploadRequest(file, token)));
  const failed = responses.find(response => response.getResponseCode() !== 200);
  responses.filter(response => response.getResponseCode() === 200)
    .forEach(response => DriveApp.getFileById(JSON.parse(response.getContentText()).id).setTrashed(true));
  console.log(failed ? "NOT YET: " + failed.getContentText() : "OK: files are saved all at once.");
}

function fail(error) {
  return { ok: false, error: error };
}

// Checks the real contents, not the file name. Returns null for anything not allowed.
function readFile(file, limit) {
  const encoded = String((file && file.base64) || "");
  if (!encoded || encoded.length > limit * 1.4) return null;
  const bytes = Utilities.base64Decode(encoded);
  if (bytes.length > limit) return null;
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
  const needed = ["Status", "Applied"].concat(Object.values(FIELDS), Object.values(UPLOADS).map(rule => rule.heading), EMAIL_HEADING, UGC_HEADING, UGC_THEME_HEADING, UGC_TIME_HEADING);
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

// The uploads folder, next to the Sheet.
function getFolder() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("FOLDER_ID");
  if (id) return DriveApp.getFolderById(id);
  const folder = getSubfolder(UPLOAD_FOLDER, getHome()); // reuses the folder if the script is ever set up again
  props.setProperty("FOLDER_ID", folder.getId());
  return folder;
}

// The ID of an upload folder, remembered so that applicants don't wait while Drive is searched. testUpload finds them all again.
function getFolderId(name, parentId) {
  const props = PropertiesService.getScriptProperties();
  const key = "folder:" + (parentId || "") + "/" + name;
  let id = props.getProperty(key);
  if (!id) {
    id = getSubfolder(name, parentId ? DriveApp.getFolderById(parentId) : getFolder()).getId();
    props.setProperty(key, id);
  }
  return id;
}

// One subfolder per kind of file, created the first time it is needed.
function getSubfolder(name, parent = getFolder()) {
  const found = parent.getFoldersByName(name);
  return found.hasNext() ? found.next() : parent.createFolder(name);
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
