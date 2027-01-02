// Pop-ups (<dialog>): a button with data-example="id" opens one; data-close, or a click outside the box, closes it.
for (const opener of document.querySelectorAll("[data-example]")) {
  opener.addEventListener("click", () => document.getElementById(opener.dataset.example).showModal());
}
for (const dialog of document.querySelectorAll("dialog")) {
  // A click on the dialog itself, not on something in it, is a click outside the box or on its edge.
  dialog.addEventListener("click", ({ target }) => (target === dialog || target.closest("[data-close]")) && dialog.close());
}
