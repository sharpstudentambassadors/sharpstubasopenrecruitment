const form = document.getElementById("form");
const button = document.getElementById("submit");
const statusBox = document.getElementById("status");
const dateBoxes = [...form.querySelectorAll("[name=unavailable]")];
const MB = 1024 * 1024;
const MAX_TOTAL = 25 * MB; // keeps the request under Apps Script's 50 MB limit
const SEND_TIMEOUT = 3 * 60 * 1000;
// Keep the sizes (mb, 5 unless given) the same as in apps-script/Code.js.
const UPLOADS = {
  photo: { max: 1, types: /\.(jpe?g|png)$/i, label: "JPG or PNG" },
  ktm: { max: 1, mb: 1, types: /\.(pdf|jpe?g|png)$/i, label: "PDF, JPG or PNG" },
  cv: { max: 1, types: /\.pdf$/i, label: "PDF" },
  portfolio: { max: 1, types: /\.(pdf|jpe?g|png)$/i, label: "PDF, JPG or PNG" },
  twibbon: { max: 1, types: /\.(pdf|jpe?g|png)$/i, label: "PDF, JPG or PNG" },
};
if (!ASK_PHOTO_AND_KTM) {
  document.getElementById("identity").remove();
  delete UPLOADS.photo;
  delete UPLOADS.ktm;
}
// Proof of following: one upload per Instagram account, all sent as "follow".
for (const input of form.querySelectorAll("[name^=follow-]")) UPLOADS[input.name] = { ...UPLOADS.twibbon, mb: 1 };

function showStatus(text, bad = false) {
  statusBox.textContent = tr(text);
  statusBox.classList.toggle("bad", bad);
  statusBox.hidden = false;
}

function closedReason(now = Date.now()) {
  if (now >= Date.parse(CLOSES)) return "Applications are now closed. Thank you for your interest!";
  if (!ENDPOINT) return "This form isn't active yet. Follow @sharp_ambassador for updates.";
  return "";
}

function fileProblem(el) {
  const rule = UPLOADS[el.name];
  const files = [...el.files];
  if (!files.length) return el.required ? "Please choose a file." : "";
  if (files.length > rule.max) return `Please choose up to ${rule.max} files.`;
  if (files.some(file => !rule.types.test(file.name))) return `This must be a ${rule.label} file.`;
  const mb = rule.mb || 5;
  return files.some(file => file.size > mb * MB) ? `This file is too big. The limit is ${mb} MB.` : "";
}

function cantMake() {
  return dateBoxes.filter(box => box.checked).map(box => box.value);
}

// Counts words the way the response Sheet does, where an essay over the limit scores 0.
function countWords(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function tooLong(el) {
  return countWords(el.value) > Number(el.dataset.words || Infinity);
}

function updateCount(el) {
  const counter = document.getElementById(el.id + "-words");
  counter.querySelector("b").textContent = `${countWords(el.value)}/${el.dataset.words}`;
  counter.classList.toggle("over", tooLong(el));
}

function problemWith(el) {
  if (el.name === "unavailable") return form.availability.value !== "No" || cantMake().length ? "" : "Please tick the dates you can't make.";
  if (el.type === "checkbox") return el.checked ? "" : "Please tick this to continue.";
  if (el.type === "radio") return form.availability.value ? "" : "Please choose an answer.";
  if (el.type === "file") return fileProblem(el);
  const value = el.value.trim();
  if (!value) return el.required ? "Please answer this question." : "";
  if (tooLong(el)) return `Please shorten your answer to ${el.dataset.words} words or fewer.`;
  if (el.name === "graduation" && value === "Before July 2027") return "This program is for students who will not graduate before July 2027.";
  if (el.name === "email" && !/^\S+@\S+\.\S+$/.test(value)) return "Enter a valid email, like name@email.com.";
  if (el.name === "whatsapp" && !/^\+?\d{9,15}$/.test(value.replace(/[\s-]/g, ""))) return "Enter a valid number, like 081234567890.";
  if (el.name === "enrollmentYear" && !/^20[12]\d$/.test(value)) return "Enter a year, like 2024.";
  if (el.name === "portfolioLink" && !/^https?:\/\/\S+\.\S+$/i.test(value)) return "Enter a full link, starting with https://.";
  return "";
}

function check(el) {
  const message = problemWith(el);
  let note = document.getElementById(el.id + "-err");
  if (!note) {
    note = document.createElement("span");
    note.id = el.id + "-err";
    note.className = "err";
    el.closest(".field").append(note);
    el.setAttribute("aria-describedby", `${el.getAttribute("aria-describedby") || ""} ${note.id}`.trim());
  }
  note.textContent = tr(message);
  el.setAttribute("aria-invalid", String(!!message));
  return !message;
}

function readBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function collect() {
  const data = Object.fromEntries([...new FormData(form)].filter(([, value]) => typeof value === "string"));
  if (data.availability === "No") data.availability = `No: ${cantMake().join(", ")}. Reason: ${data.availabilityNote.trim()}`;
  delete data.availabilityNote;
  delete data.unavailable;
  // A script deployed before the year got its own column reads only "major", so that one keeps both.
  data.majorName = data.major;
  data.major = `${data.major.trim()}, ${data.enrollmentYear.trim()}`;
  data.files = {};
  for (const name of Object.keys(UPLOADS)) {
    const [kind, account] = name.split("-");
    const files = await Promise.all([...form[name].files].map(async file => ({ name: file.name, account, base64: await readBase64(file) })));
    data.files[kind] = (data.files[kind] || []).concat(files);
  }
  return data;
}

async function submitForm(event) {
  event.preventDefault();
  if (closedReason()) return refreshClosed();
  const fields = [...form.querySelectorAll(".field input, .field select, .field textarea")].filter(el => el.id !== "availabilityNo" && !dateBoxes.slice(1).includes(el));
  const wrong = fields.filter(el => !check(el));
  if (wrong.length) return wrong[0].focus();
  const total = Object.keys(UPLOADS).flatMap(name => [...form[name].files]).reduce((sum, file) => sum + file.size, 0);
  if (total > MAX_TOTAL) {
    showStatus("Your files add up to more than 25 MB. Please use smaller files, or a link for your portfolio.", true);
    return statusBox.focus();
  }

  button.disabled = true;
  button.textContent = tr("Submitting…");
  showStatus("Sending your answers and files. This can take up to a minute or two, so please keep this page open.");
  const giveUp = new AbortController();
  const timer = setTimeout(() => giveUp.abort(), SEND_TIMEOUT);
  try {
    // A plain string body avoids a CORS preflight, which Apps Script can't answer.
    const response = await fetch(ENDPOINT, { method: "POST", body: JSON.stringify(await collect()), signal: giveUp.signal });
    const result = await response.json();
    if (!result.ok) throw Object.assign(new Error(), { userMessage: result.error });
    form.hidden = true;
    document.getElementById("letter").hidden = true;
    showStatus("We've received your application! Please check your email regularly for the next stage.");
  } catch (error) {
    showStatus(error.userMessage || "We couldn't confirm that your application arrived. Check your connection and submit again. If it then says your email has already been used, we have your application.", true);
    button.disabled = false;
    button.textContent = tr("Submit application");
  } finally {
    clearTimeout(timer);
  }
  statusBox.focus();
}

function refreshClosed() {
  const reason = closedReason();
  button.disabled = !!reason;
  if (reason) showStatus(reason);
}

function toggleExplanation() {
  const needed = form.availability.value === "No";
  document.getElementById("explain").hidden = !needed;
  document.getElementById("pickHint").hidden = !needed;
  for (const box of dateBoxes) {
    box.hidden = !needed;
    if (!needed) box.checked = false;
  }
  if (!needed && dateBoxes[0].hasAttribute("aria-invalid")) check(dateBoxes[0]);
  form.availabilityNote.required = needed;
  if (!needed) form.availabilityNote.value = "";
}

for (const opener of form.querySelectorAll("[data-example]")) {
  opener.addEventListener("click", () => document.getElementById(opener.dataset.example).showModal());
}
for (const dialog of document.querySelectorAll("dialog")) {
  // A click on the dialog itself, not on something in it, is a click outside the box or on its edge.
  dialog.addEventListener("click", ({ target }) => (target === dialog || target.closest("[data-close]")) && dialog.close());
}
form.addEventListener("submit", submitForm);
// Re-check while typing, not on blur: an error vanishing on blur moves the page mid-click.
form.addEventListener("input", ({ target }) => {
  if (target.dataset.words) updateCount(target);
  if (target.type === "radio") {
    toggleExplanation();
    return check(document.getElementById("availability"));
  }
  if (target.name === "unavailable") return dateBoxes[0].hasAttribute("aria-invalid") && check(dateBoxes[0]);
  if (target.closest(".field") && (target.type === "file" || target.tagName === "SELECT" || target.hasAttribute("aria-invalid") || tooLong(target))) check(target);
});
for (const el of form.querySelectorAll("[data-words]")) updateCount(el); // the browser may have restored a draft
toggleExplanation();
refreshClosed();
