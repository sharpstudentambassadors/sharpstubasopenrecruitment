// Keeps an unfinished application on the applicant's own device; nothing here is sent anywhere.
// Answers go in localStorage and chosen files in IndexedDB. Both are cleared once the application arrives or the form closes.
const DRAFT = "sharp-application-draft";
const draftNote = document.getElementById("draft");
const fileInputs = Object.keys(UPLOADS).map(name => form[name]);

// Runs one request on the saved files. Gives up after 5 seconds, because some browsers never answer.
function savedFiles(mode, ask) {
  const work = new Promise((resolve, reject) => {
    const opening = indexedDB.open(DRAFT, 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore("files");
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      const deal = db.transaction("files", mode);
      const request = ask(deal.objectStore("files"));
      deal.oncomplete = () => { db.close(); resolve(request.result); };
      deal.onabort = () => { db.close(); reject(deal.error); };
    };
  });
  return Promise.race([work, new Promise((resolve, reject) => setTimeout(reject, 5000, new Error("Saved files did not answer.")))]);
}

function saveAnswers() {
  const answers = {};
  for (const el of form.elements) {
    // The consent must be given again each time, and "website" is the spam trap.
    if (!el.name || ["file", "submit"].includes(el.type) || ["confirm", "website"].includes(el.name)) continue;
    if (["radio", "checkbox"].includes(el.type)) {
      if (el.checked) (answers[el.name] ||= []).push(el.value);
    } else if (el.value) answers[el.name] = el.value;
  }
  try {
    localStorage.setItem(DRAFT, JSON.stringify(answers));
    draftNote.hidden = false;
  } catch (error) {
    console.error(error); // private browsing or full storage: the form still works, it just isn't kept
  }
}

async function saveFile(el) {
  const chosen = el.files[0];
  const file = filesOf(el)[0];
  try {
    if (!file || fileProblem(el)) return await savedFiles("readwrite", store => store.delete(el.name));
    const copy = { name: file.name, type: file.type, data: await file.arrayBuffer() };
    if (el.files[0] === chosen) await savedFiles("readwrite", store => store.put(copy, el.name));
  } catch (error) {
    console.error(error);
  }
}

async function clearDraft() {
  try {
    localStorage.removeItem(DRAFT);
    await savedFiles("readwrite", store => store.clear());
  } catch (error) {
    console.error(error);
  }
}

function restoreAnswers() {
  let answers;
  try {
    answers = JSON.parse(localStorage.getItem(DRAFT));
  } catch (error) {
    console.error(error);
  }
  if (!answers) return;
  for (const el of form.elements) {
    const saved = answers[el.name];
    if (!saved || el.type === "file") continue;
    if (["radio", "checkbox"].includes(el.type)) el.checked = saved.includes(el.value);
    else el.value = saved;
  }
  toggleExplanation();
  for (const el of form.querySelectorAll("[data-words]")) updateCount(el);
  draftNote.hidden = false;
}

async function restoreFiles() {
  for (const el of fileInputs) {
    try {
      const saved = await savedFiles("readonly", store => store.get(el.name));
      if (!saved || el.files.length) continue;
      const file = new File([saved.data], saved.name, { type: saved.type });
      const list = new DataTransfer();
      list.items.add(file);
      el.files = list.files;
      smaller.set(el.files[0], el.files[0]); // it was already made smaller before it was saved
      if (el.hasAttribute("aria-invalid")) check(el);
      draftNote.hidden = false;
    } catch (error) {
      return console.error(error);
    }
  }
}

function keepDraft({ target }) {
  if (form.hidden) return;
  saveAnswers();
  if (target.type === "file") shrinking.then(() => saveFile(target));
}

document.getElementById("draft-clear").addEventListener("click", async () => {
  if (!confirm(tr("Delete everything you have filled in on this device?"))) return;
  await clearDraft();
  form.reset();
  location.reload();
});

if (Date.now() >= Date.parse(CLOSES)) clearDraft();
else {
  restoreAnswers();
  shrinking = shrinking.then(restoreFiles); // submitting waits for this
  form.addEventListener("input", keepDraft);
}
