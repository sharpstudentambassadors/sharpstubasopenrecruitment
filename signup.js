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

// The "please wait" box covers the page while an application is being sent, and can't be closed by hand.
const sendingBox = document.getElementById("sending");
const warnBeforeLeaving = event => event.preventDefault();
let awake; // keeps the phone's screen on, because a locked phone can break off the upload

function setSending(on) {
  if (on) {
    statusBox.hidden = true;
    sendingBox.showModal();
    addEventListener("beforeunload", warnBeforeLeaving);
    awake = navigator.wakeLock?.request("screen").catch(() => null);
  } else {
    sendingBox.close();
    removeEventListener("beforeunload", warnBeforeLeaving);
    awake?.then(lock => lock?.release());
  }
}
sendingBox.addEventListener("keydown", event => event.key === "Escape" && event.preventDefault());
sendingBox.addEventListener("cancel", event => event.preventDefault()); // the back gesture on Android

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

// Large pictures are replaced by a smaller copy before they are checked and sent, so submitting is quicker.
// Portfolio pictures are creative work, so they are only made smaller when over the limit.
const smaller = new WeakMap(); // chosen file -> its smaller copy
let shrinking = Promise.resolve(); // pictures are done one at a time, to save memory on phones

const limitOf = el => (UPLOADS[el.name].mb || 5) * MB;
const filesOf = el => [...el.files].map(file => smaller.get(file) || file);
const aimOf = el => el.name === "portfolio" ? limitOf(el) : 400 * 1024;
const needsShrinking = (el, file) => /\.(jpe?g|png)$/i.test(file.name) && file.size > aimOf(el) && !smaller.has(file);

async function shrinkFiles(el) {
  for (const file of [...el.files].filter(file => needsShrinking(el, file))) {
    try {
      const copy = await shrink(file, limitOf(el));
      if (copy.size < file.size) smaller.set(file, copy);
    } catch (error) {
      console.error(error); // the original stays, so the person is told that it is too big
    }
  }
}

async function shrink(file, limit) {
  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode();
    const canvas = document.createElement("canvas");
    const pen = canvas.getContext("2d");
    for (let side = 1800; side > 700; side *= 0.8) {
      const scale = Math.min(1, side / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      pen.fillStyle = "#fff"; // JPG has no transparency
      pen.fillRect(0, 0, canvas.width, canvas.height);
      pen.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.82));
      if (blob && blob.size <= limit) return new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" });
    }
    throw new Error("Could not make this picture small enough.");
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

function fileProblem(el) {
  const rule = UPLOADS[el.name];
  const files = filesOf(el);
  if (!files.length) return el.required ? "Please choose a file." : "";
  if (files.length > rule.max) return `Please choose up to ${rule.max} files.`;
  if (files.some(file => !rule.types.test(file.name))) return `This must be a ${rule.label} file.`;
  return files.some(file => file.size > limitOf(el)) ? `This file is too big. The limit is ${rule.mb || 5} MB.` : "";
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
  if (el.name === "age" && !/^(1[5-9]|[2-9]\d)$/.test(value)) return "Enter your age, like 20.";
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
  data.motivation = data.experience = "-"; // no longer asked, but older versions of the Apps Script refuse an application without them
  data.files = {};
  for (const name of Object.keys(UPLOADS)) {
    const [kind, account] = name.split("-");
    const files = await Promise.all(filesOf(form[name]).map(async file => ({ name: file.name, account, base64: await readBase64(file) })));
    data.files[kind] = (data.files[kind] || []).concat(files);
  }
  return data;
}

async function submitForm(event) {
  event.preventDefault();
  if (closedReason()) return refreshClosed();
  button.disabled = true; // a picture may still be getting smaller
  await shrinking;
  button.disabled = false;
  const fields = [...form.querySelectorAll(".field input, .field select, .field textarea")].filter(el => el.id !== "availabilityNo" && !dateBoxes.slice(1).includes(el));
  const wrong = fields.filter(el => !check(el));
  if (wrong.length) return wrong[0].focus();
  const total = Object.keys(UPLOADS).flatMap(name => filesOf(form[name])).reduce((sum, file) => sum + file.size, 0);
  if (total > MAX_TOTAL) {
    showStatus("Your files add up to more than 25 MB. Please use smaller files, or a link for your portfolio.", true);
    return statusBox.focus();
  }

  button.disabled = true;
  button.textContent = tr("Submitting…");
  setSending(true);
  const giveUp = new AbortController();
  const timer = setTimeout(() => giveUp.abort(), SEND_TIMEOUT);
  try {
    // A plain string body avoids a CORS preflight, which Apps Script can't answer.
    const response = await fetch(ENDPOINT, { method: "POST", body: JSON.stringify(await collect()), signal: giveUp.signal });
    const result = await response.json();
    if (!result.ok) throw Object.assign(new Error(), { userMessage: result.error });
    form.hidden = true;
    clearDraft();
    document.getElementById("letter").hidden = true;
    showStatus("We've received your application! Please check your email regularly for the next stage.");
  } catch (error) {
    showStatus(error.userMessage || "We couldn't confirm that your application arrived. Check your connection and submit again. If it then says your email has already been used, we have your application.", true);
    button.disabled = false;
    button.textContent = tr("Submit application");
  } finally {
    clearTimeout(timer);
    setSending(false);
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

form.addEventListener("submit", submitForm);
// Re-check while typing, not on blur: an error vanishing on blur moves the page mid-click.
form.addEventListener("input", ({ target }) => {
  if (target.dataset.words) updateCount(target);
  if (target.type === "radio") {
    toggleExplanation();
    return check(document.getElementById("availability"));
  }
  if (target.name === "unavailable") return dateBoxes[0].hasAttribute("aria-invalid") && check(dateBoxes[0]);
  if (target.type === "file") {
    if (![...target.files].some(file => needsShrinking(target, file))) return check(target);
    shrinking = shrinking.then(() => shrinkFiles(target)).then(() => check(target));
    return;
  }
  if (target.closest(".field") && (target.tagName === "SELECT" || target.hasAttribute("aria-invalid") || tooLong(target))) check(target);
});
for (const el of form.querySelectorAll("[data-words]")) updateCount(el); // the browser may have restored a draft
toggleExplanation();
refreshClosed();
