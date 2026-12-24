// Counts down to CLOSES (config.js), the same moment the form stops accepting applications.
const timer = document.getElementById("countdown");
const english = document.documentElement.lang === "en";
const units = [["Hari", "Days", 86400], ["Jam", "Hours", 3600], ["Menit", "Minutes", 60], ["Detik", "Seconds", 1]];
const digits = units.map(([id, en]) => {
  const tile = document.createElement("div");
  const number = document.createElement("b");
  const label = document.createElement("span");
  label.textContent = english ? en : id;
  tile.append(number, label);
  timer.append(tile);
  return number;
});

function tick() {
  let left = Math.ceil((Date.parse(CLOSES) - Date.now()) / 1000);
  if (left <= 0) {
    timer.hidden = true;
    timer.previousElementSibling.textContent = english ? "Applications are now closed" : "Pendaftaran sudah ditutup";
    return;
  }
  units.forEach(([, , seconds], i) => {
    digits[i].textContent = String(Math.floor(left / seconds)).padStart(2, "0");
    left %= seconds;
  });
  timer.hidden = false;
  setTimeout(tick, 1000 - (Date.now() % 1000));
}
tick();
