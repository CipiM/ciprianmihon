// Sends the contact form with fetch() so the page stays where it is.
// Without JavaScript the same form still works: the server redirects back with ?trimis=1.

export function initContactForm(form) {
  if (!form) return;
  const status = form.querySelector("[data-status]");
  const button = form.querySelector("[type=submit]");
  const label = button.textContent;

  const showErrors = (errors = {}) => {
    for (const p of form.querySelectorAll("[data-error-for]")) {
      const name = p.dataset.errorFor;
      const field = form.elements[name];
      p.textContent = errors[name] || "";
      if (errors[name]) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
    }
    const first = Object.keys(errors)[0];
    if (first) form.elements[first].focus();
  };

  const setStatus = (text, isError = false) => {
    status.textContent = text;
    status.classList.toggle("is-error", isError);
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    button.disabled = true;
    button.textContent = form.dataset.sending;
    setStatus("");

    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      const data = await res.json();
      showErrors(data.errors);
      if (data.ok) {
        form.reset();
        setStatus(data.message);
      } else if (data.message) {
        setStatus(data.message, true);
      }
    } catch {
      setStatus(form.dataset.failed, true);
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
}
