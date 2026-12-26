// Only the selected IDs are stored locally. Prices and availability come from catalog.js.
(() => {
  const byId = id => document.getElementById(id);
  if (typeof artwork === "undefined" || !byId("headerCartBtn")) return;
  const preview = document.body.hasAttribute("data-preview");
  const key = preview ? "rw_preview_cart" : "rw_cart_v4";
  const email = "russellm.woodart@gmail.com";
  const available = id => typeof id === "string" && Object.hasOwn(artwork,id)
    && artwork[id].status === "Available" && Number.isSafeInteger(artwork[id].price) && artwork[id].price > 0;
  const clean = ids => [...new Set(Array.isArray(ids) ? ids.filter(available) : [])];
  const dollars = n => "$" + n.toLocaleString("en-US") + " USD";
  let cart = [], memoryOnly = false;
  function save(ids) {
    cart = clean(ids);
    if (!memoryOnly) {
      try { localStorage.setItem(key, JSON.stringify(cart)); }
      catch { memoryOnly = true; }
    }
  }
  function read() {
    cart = clean(cart);
    if (memoryOnly) return;
    let stored;
    try { stored = localStorage.getItem(key); }
    catch { memoryOnly = true; return; }
    try { cart = clean(JSON.parse(stored || "[]")); }
    catch { cart = []; }
    if (stored !== null && stored !== JSON.stringify(cart)) save(cart);
  }
  const dialog = document.createElement("dialog");
  dialog.id = "cartDrawer";
  dialog.setAttribute("aria-labelledby","cartTitle");
  dialog.innerHTML = `
    <div class="cart-heading"><h2 id="cartTitle">Your cart</h2>
      <button type="button" id="closeCart" autofocus>Close</button></div>
    <div id="cartItems"></div>
    <div id="cartSummary">
      <p class="cart-total">Subtotal <strong id="cartTotal"></strong></p>
      <p>I’ll confirm availability and shipping by email. Adding a piece to your cart doesn’t reserve it or take payment.</p>
      <a class="btn" id="requestOrder">Request order by email</a>
      <p class="cart-help">Review and send the draft in your email app, or write to
        <a href="mailto:${email}">${email}</a>.</p>
    </div>`;
  document.body.append(dialog);
  const items = byId("cartItems"), order = byId("requestOrder");
  function render() {
    byId("headerCartBtn").hidden = false;
    byId("cartCount").textContent = String(cart.length);
    for (const button of document.querySelectorAll("[data-add]")) {
      const id = button.dataset.add;
      button.hidden = !available(id);
      button.textContent = cart.includes(id) ? "View Cart" : "Add to Cart";
    }
    items.replaceChildren();
    let total = 0;
    const lines = [];
    for (const id of cart) {
      const piece = artwork[id];
      const row = document.createElement("div");
      row.className = "cart-row";
      const title = document.createElement("strong");
      title.textContent = piece.title;
      const price = document.createElement("span");
      price.textContent = dollars(piece.price);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.dataset.remove = id;
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", "Remove " + piece.title);
      row.append(title, price, remove);
      items.append(row);
      total += piece.price;
      lines.push(piece.title + " — " + dollars(piece.price));
    }
    byId("cartTotal").textContent = dollars(total);
    byId("cartSummary").hidden = !cart.length;
    if (!cart.length) {
      items.textContent = "Your cart is empty.";
      order.removeAttribute("href");
      return;
    }
    const body = ["Hello Russell,", "", "I’d like to purchase the following:", ...lines, "",
      "Subtotal: " + dollars(total), "", "Please confirm availability and shipping.", "Thank you!"].join("\r\n");
    order.href = "mailto:" + email + "?subject=" + encodeURIComponent("Russell’s Woodart order request") +
      "&body=" + encodeURIComponent(body);
  }
  function sync() { read(); render(); }
  function openCart(id) {
    read();
    if (available(id) && !cart.includes(id)) save([...cart,id]);
    render();
    if (!dialog.open) dialog.showModal();
  }
  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.id === "headerCartBtn") openCart();
    else if (button.id === "closeCart") dialog.close();
    else if (available(button.dataset.add)) openCart(button.dataset.add);
    else if (button.dataset.remove) {
      read();
      save(cart.filter(id => id !== button.dataset.remove));
      render();
      byId("closeCart").focus();
    }
  });
  order.addEventListener("click", event => {
    const before = cart.join(",");
    read();
    if (!cart.length || before !== cart.join(",")) {
      event.preventDefault();
      render();
      byId("closeCart").focus();
    }
  });
  window.addEventListener("storage", e => { if (e.key === key || e.key === null) sync(); });
  window.addEventListener("pageshow",sync);
  if (preview) window.addEventListener("hashchange",sync);
  const requested = new URLSearchParams(location.search).get("add");
  if (available(requested)) openCart(requested);
  else sync();
})();
