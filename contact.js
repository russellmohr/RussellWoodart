// Compose locally. The visitor reviews and sends the message in their mail app.
const form = document.querySelector("#inquiry");
form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const subject = data.get("piece").trim() || "Custom order";
  const body = [data.get("details").trim(), "", data.get("name").trim(),
    "Reply to " + data.get("email").trim()].join("\r\n");
  const draft = form.getAttribute("action") + "?subject=" +
    encodeURIComponent("Woodart inquiry — " + subject) + "&body=" + encodeURIComponent(body);
  document.querySelector("#email-help").hidden = false;
  window.location.href = draft;
});
