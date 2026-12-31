// The Request Access window. ENDPOINT is where requests are posted (Marta's Google Sheet script, see Google Sheet script.txt).
// Until it is set, sending opens a prefilled email to Igar, so no request is lost.
(() => {
  const ENDPOINT = "";
  const TO = "x@awsoy.com"; // the mailbox on awsoy.com still has to be set up (31 Dec 2026)
  const dialog = document.getElementById("request");
  const form = document.getElementById("request-form");
  const note = document.getElementById("request-note");
  const steps = dialog.querySelectorAll(".modal-step");
  // Messages in the page's language (Spanish page /es/, 6 Dec 2026).
  const ES = document.documentElement.lang === "es";
  const T = ES
    ? { email: "Introduce un correo de trabajo válido.", fill: "Completa todos los campos.", sending: "Enviando…", fail: `Algo salió mal. Escríbenos a ${TO}.`, subject: "Acceso empresarial: ", labels: ["Nombre completo", "Empresa", "Correo de trabajo", "Cargo"] }
    : { email: "Please enter a valid work email.", fill: "Please fill in all fields.", sending: "Sending…", fail: `Something went wrong. Please email ${TO}.`, subject: "Enterprise access: ", labels: ["Full name", "Company", "Work email", "Role"] };
  const show = (name) => steps.forEach((s) => { s.hidden = s.dataset.step !== name; });
  // Which button opened it: "Janus" for the Request Janus button (6 Dec 2026), so those requests come with their own subject.
  let topic = "";

  const open = (e) => {
    e?.preventDefault();
    topic = e?.currentTarget?.dataset?.openRequest || "";
    show("form");
    note.textContent = "";
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute("open", "");
  };
  const close = () => (dialog.close ? dialog.close() : dialog.removeAttribute("open"));

  document.querySelectorAll("[data-open-request]").forEach((a) => a.addEventListener("click", open));
  dialog.querySelector("[data-close]").addEventListener("click", close);
  dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); });
  if (location.hash === "#request") open();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data.website) return; // a bot filled the hidden field
    const missing = [...form.querySelectorAll("[required]")].find((f) => !f.value.trim() || !f.checkValidity());
    if (missing) { note.textContent = missing.name === "email" && missing.value ? T.email : T.fill; missing.focus(); return; }
    delete data.website;
    if (!ENDPOINT) {
      const [l1, l2, l3, l4] = T.labels;
      const body = `${l1}: ${data.name}\n${l2}: ${data.company}\n${l3}: ${data.email}\n${l4}: ${data.role}`;
      const subject = (topic ? `${topic} request: ` : T.subject) + data.company;
      location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      form.reset();
      show("thanks");
      return;
    }
    note.textContent = T.sending;
    try {
      if (ENDPOINT.includes("script.google.com")) {
        // Marta's Google Sheet script (3 Dec): saves a row and emails Igar. Plain text, so the browser sends it without a preflight.
        await fetch(ENDPOINT, { method: "POST", mode: "no-cors", body: JSON.stringify({ ...data, topic, page: location.href }) });
        form.reset();
        show("thanks");
        return;
      }
      const r = await fetch(ENDPOINT, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      show("thanks");
    } catch {
      note.textContent = T.fail;
    }
  });
})();
