const form = document.getElementById("form");
const button = document.getElementById("submit");
const statusBox = document.getElementById("status");
const MAX_CV = 5 * 1024 * 1024;

function showStatus(text, bad = false) {
  statusBox.textContent = text;
  statusBox.classList.toggle("bad", bad);
  statusBox.hidden = false;
}

function closedReason(now = Date.now()) {
  if (now >= Date.parse(CLOSES)) return "Pendaftaran sudah ditutup. Terima kasih atas minatmu!";
  if (now < Date.parse(OPENS)) return "Pendaftaran dibuka 1 Januari 2027. Kamu bisa lihat isi formulirnya dulu.";
  if (!ENDPOINT) return "Formulir belum aktif. Pantau @sharp_ambassador untuk info terbaru.";
  return "";
}

function problemWith(el) {
  if (el.type === "checkbox") return el.required && !el.checked ? "Centang untuk melanjutkan." : "";
  if (el.type === "file") {
    const file = el.files[0];
    if (!file) return "Pilih file CV-mu.";
    if (!/\.pdf$/i.test(file.name)) return "CV harus berformat PDF.";
    return file.size > MAX_CV ? "Ukuran CV lebih dari 5 MB." : "";
  }
  const value = el.value.trim();
  if (!value) return el.required ? "Bagian ini wajib diisi." : "";
  if (el.name === "email" && !/^\S+@\S+\.\S+$/.test(value)) return "Tulis email yang valid, contoh nama@email.com.";
  if (el.name === "whatsapp" && !/^(\+?62|0)8\d{7,11}$/.test(value.replace(/[\s-]/g, ""))) return "Tulis nomor WhatsApp yang valid, contoh 081234567890.";
  if (el.name === "semester" && !el.validity.valid) return "Isi semester 1 sampai 14.";
  if (el.name === "graduation" && value === "before") return "Program ini untuk mahasiswa yang belum akan lulus sampai Juli 2027.";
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
    el.setAttribute("aria-describedby", note.id);
  }
  note.textContent = message;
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

async function submitForm(event) {
  event.preventDefault();
  if (closedReason()) return refreshClosed();
  const fields = [...form.querySelectorAll(".field input, .field select, .field textarea")];
  const wrong = fields.filter(el => !check(el));
  if (wrong.length) return wrong[0].focus();

  button.disabled = true;
  button.textContent = "Mengirim…";
  statusBox.hidden = true;
  try {
    const data = Object.fromEntries(new FormData(form));
    const file = form.cv.files[0];
    data.cv = { name: file.name, base64: await readBase64(file) };
    // A plain string body avoids a CORS preflight, which Apps Script can't answer.
    const response = await fetch(ENDPOINT, { method: "POST", body: JSON.stringify(data) });
    const result = await response.json();
    if (!result.ok) throw Object.assign(new Error(), { userMessage: result.error });
    form.hidden = true;
    showStatus("Pendaftaranmu sudah kami terima! Cek emailmu secara berkala untuk info tahap berikutnya.");
  } catch (error) {
    showStatus(error.userMessage || "Pendaftaran belum terkirim. Cek koneksimu, lalu coba lagi. Isianmu masih tersimpan di halaman ini.", true);
    button.disabled = false;
    button.textContent = "Kirim pendaftaran";
  }
  statusBox.focus();
}

function refreshClosed() {
  const reason = closedReason();
  button.disabled = !!reason;
  if (reason) showStatus(reason);
}

form.addEventListener("submit", submitForm);
// Re-check while typing, not on blur: an error vanishing on blur moves the page mid-click.
form.addEventListener("input", ({ target }) => {
  const pickOnce = target.type === "file" || target.tagName === "SELECT";
  if (target.closest(".field") && (pickOnce || target.hasAttribute("aria-invalid"))) check(target);
});
refreshClosed();
