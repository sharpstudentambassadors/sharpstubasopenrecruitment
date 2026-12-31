// Each part fades in and rises a little the first time it is scrolled into view.
// The top of the page is animated in style.css. Without this file everything is simply visible.
const parts = document.querySelectorAll(`
  main > section h2, main > section .wrap > p, main > section .card, .glass, .gold, .bubble, .cubie,
  .map svg, .map li, .looking li, details, .cta .wrap > div > p, .cta .actions,
  #guidebook, #letter, #form > :not(.trap)`);

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const seen = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }, i) => {
      seen.unobserve(target);
      target.style.transitionDelay = Math.min(i, 6) * 90 + "ms"; // parts that appear together follow one another
      target.classList.add("in");
      target.addEventListener("transitionend", function done(event) {
        if (event.target !== target || event.propertyName !== "opacity") return;
        target.removeEventListener("transitionend", done);
        target.classList.remove("reveal", "in");
        target.style.transitionDelay = "";
      });
    });
  }, { rootMargin: "0px 0px -50px" });
  parts.forEach((part) => {
    part.classList.add("reveal");
    seen.observe(part);
  });
}
