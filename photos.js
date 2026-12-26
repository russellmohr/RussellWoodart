// Thumbnail links still open the full photograph without JavaScript.
const main = document.querySelector("#mainImg");
const webp = main.closest("picture").querySelector("source");
const original = document.querySelector("#viewLarge");
const views = document.querySelectorAll(".thumbs a");
for (const view of views) {
  view.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    const stem = view.dataset.photo;
    webp.srcset = [480, 960, 1600].map(w => stem + "-" + w + ".webp " + w + "w").join(", ");
    main.src = stem + "-960.jpg";
    main.alt = view.querySelector("img").alt;
    original.href = view.href;
    for (const link of views) link.removeAttribute("aria-current");
    view.setAttribute("aria-current", "true");
    document.querySelector("#photo-caption").textContent = main.alt;
  });
}
