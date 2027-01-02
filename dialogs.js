// Pop-ups (<dialog>): a button with data-example="id" opens one; data-close, or a click outside the box, closes it.
for (const opener of document.querySelectorAll("[data-example]")) {
  opener.addEventListener("click", () => document.getElementById(opener.dataset.example).showModal());
}
for (const dialog of document.querySelectorAll("dialog.example")) {
  // A click on the dialog itself, not on something in it, is a click outside the box or on its edge.
  dialog.addEventListener("click", ({ target }) => (target === dialog || target.closest("[data-close]")) && dialog.close());
}
// A button with data-copy="id" copies that element's text. If the browser refuses, the text is selected to copy by hand.
for (const button of document.querySelectorAll("[data-copy]")) {
  button.addEventListener("click", async () => {
    const source = document.getElementById(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(source.textContent);
      button.textContent = tr("Copied!");
      setTimeout(() => { button.textContent = tr("Copy caption"); }, 2000);
    } catch {
      getSelection().selectAllChildren(source);
    }
  });
}
