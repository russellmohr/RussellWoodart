// This is the only price and availability list. Prices are whole US dollars.
// Use "Available", "Reserved" or "Sold". Run node catalog.js to refresh
// the HTML copies for visitors with scripting disabled before publishing.
const artwork = {
  SegmentBocoteBowl: { title: "Segmented Bocote Bowl", price: 350, status: "Available" },
  GoldenManHF: { title: "Manzanita Hollow Form with Golden Epoxy", price: 450, status: "Sold" },
  CherryBurlGoblet: { title: "Cherry Burl Goblet", price: 750, status: "Sold" }
};

function listing(id) {
  const item = artwork[id];
  if (!Object.hasOwn(artwork, id) || !["Available", "Reserved", "Sold"].includes(item.status)
      || !Number.isSafeInteger(item.price) || item.price < 1) {
    throw new Error("Check price and availability for " + id);
  }
  const price = item.price.toLocaleString("en-US");
  const state = item.status.toLowerCase();
  const action = item.status === "Available"
    ? ' <button class="btn" data-add="' + id + '" type="button" hidden>Add to Cart</button>' +
      ' <a class="ask" href="contact.html?piece=' + encodeURIComponent(id) + '">Ask about this piece</a>'
    : '';
  return '<span class="status ' + state + '">' + item.status + '</span> ' +
    '<span class="price">$' + price + ' <small>USD</small></span>' + action;
}

if (typeof document !== "undefined") {
  // Inventory is published with the site. A visitor can store selections only.
  function showAvailability() {
    for (const box of document.querySelectorAll("[data-listing]")) {
      const id = box.dataset.listing;
      if (Object.hasOwn(artwork, id)) box.innerHTML = listing(id);
      else box.textContent = "Please inquire about availability.";
    }
    const field = document.getElementById("piece");
    if (field) {
      const id = new URLSearchParams(location.search).get("piece");
      if (Object.hasOwn(artwork, id) && artwork[id].status === "Available") {
        field.value = artwork[id].title;
      }
    }
  }
  showAvailability();
} else if (typeof require === "function" && require.main === module) {
  // No dependencies needed. Only the designated listing blocks are updated.
  const fs = require("node:fs");
  const path = require("node:path");
  const ids = Object.keys(artwork);
  const files = ["shop.html", "gallery.html", ...ids.map(id => "Pieces/" + id + ".html")];
  const pages = files.map(name => {
    const file = path.join(__dirname, name);
    const seen = new Set();
    const html = fs.readFileSync(file, "utf8").replace(
      /(<div class="listing" data-listing="([^"]+)">)[^]*?(<\/div>)/g,
      (_, before, id, after) => {
        seen.add(id);
        return before + listing(id) + after;
      }
    );
    const expected = name.startsWith("Pieces/") ? [path.basename(name,".html")] : ids;
    if (!expected.every(id => seen.has(id))) throw new Error("Missing listing in " + name);
    return [file, html];
  });
  for (const [file, html] of pages) fs.writeFileSync(file, html);
}
