(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#nav');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });

  // Map markers: click, tap, Enter or Space. No hover needed.
  const markers = [...document.querySelectorAll('[data-marker]')];
  const items = [...document.querySelectorAll('[data-evidence]')];
  const select = (id) => {
    markers.forEach((m) => m.setAttribute('aria-pressed', String(m.dataset.marker === id)));
    items.forEach((i) => { i.hidden = i.dataset.evidence !== id; });
  };
  if (markers.length) {
    markers.forEach((m) => m.addEventListener('click', () => select(m.dataset.marker)));
    select(markers[0].dataset.marker);
  }

  // Events carry no personal data. Nothing is sent unless an analytics tag is added later.
  const track = (event) => { (window.dataLayer = window.dataLayer || []).push({ event }); };
  document.querySelectorAll('[data-contact="email"]').forEach((a) => a.addEventListener('click', () => track('contact_intent_email')));

  const form = document.querySelector('form[name="employer-enquiry"]');
  if (!form) return;
  const error = form.querySelector('.form-error');
  const done = document.querySelector('.form-done');
  const submit = form.querySelector('button[type="submit"]');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    error.hidden = true;
    submit.disabled = true;
    try {
      // Netlify removes data-netlify when it registers a form. If it is still here,
      // nothing would receive the enquiry, so never report success.
      if (form.hasAttribute('data-netlify')) throw new Error('form not registered');
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.hidden = true;
      done.hidden = false;
      done.focus();
      track('employer_enquiry_submitted');
    } catch {
      error.hidden = false;
      submit.disabled = false;
    }
  });
})();
