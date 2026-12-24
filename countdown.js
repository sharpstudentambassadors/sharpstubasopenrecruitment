// Counts down to CLOSES (config.js), the same moment the form stops accepting applications.
const timer = document.getElementById("countdown");
const units = [["Days", 86400], ["Hours", 3600], ["Minutes", 60], ["Seconds", 1]];
const digits = units.map(([name]) => {
  const tile = document.createElement("div");
  const number = document.createElement("b");
  const label = document.createElement("span");
  label.textContent = tr(name);
  tile.append(number, label);
  timer.append(tile);
  return number;
});

function tick() {
  let left = Math.ceil((Date.parse(CLOSES) - Date.now()) / 1000);
  if (left <= 0) {
    timer.hidden = true;
    timer.previousElementSibling.textContent = tr("Applications are now closed");
    return;
  }
  units.forEach(([, seconds], i) => {
    digits[i].textContent = String(Math.floor(left / seconds)).padStart(2, "0");
    left %= seconds;
  });
  timer.hidden = false;
  setTimeout(tick, 1000 - (Date.now() % 1000));
}
tick();
