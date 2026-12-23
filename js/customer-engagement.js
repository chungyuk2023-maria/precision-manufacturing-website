/* Shared sales assistant and subscription prompt. No chat messages leave the browser. */
(function () {
  "use strict";
  const script = document.currentScript;
  const root = new URL("../", script.src);
  const page = name => new URL(name, root).href;
  const mail = "mailto:sale01@chungyuk.com";
  const destination = "https://api.web3forms.com/submit";
  const access = document.querySelector('form[action="' + destination + '"] input[name="access_key"]');
  const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 13v-2a9 9 0 0 1 18 0v2M3 13a2 2 0 0 1 2-2h1v7H5a2 2 0 0 1-2-2zm18 0a2 2 0 0 0-2-2h-1v7h1a2 2 0 0 0 2-2zM18 18c0 2-2 3-5 3h-2"/></svg>';

  const widget = document.createElement("div");
  widget.className = "cy-engage";
  widget.innerHTML = '<section id="cy-sales-panel" class="cy-engage-panel" aria-label="Sales assistant" hidden>' +
    '<div class="cy-engage-head"><div><strong>CHUNG YUK Sales Assistant</strong><small>International Sales Support · Automated guide</small></div><button class="cy-engage-close" type="button" aria-label="Close assistant">&times;</button></div>' +
    '<div class="cy-engage-body"><p>Welcome to CHUNG YUK PRECISION VIETNAM. How can we help with your manufacturing requirements?</p>' +
    '<div class="cy-engage-options"><a data-page="contact.html#contact-rfq">Request a quote <span aria-hidden="true">→</span></a><a data-page="contact.html">Contact Maria <span aria-hidden="true">→</span></a></div>' +
    '<div class="cy-engage-answer" role="status" aria-live="polite" hidden></div>' +
    '<form class="cy-engage-question"><input type="text" aria-label="Ask a manufacturing question" placeholder="Ask about capabilities..." maxlength="200" required autocomplete="off"><button type="submit">Ask</button></form><p class="cy-engage-privacy">Automated answers from published company information. Questions are not sent to our team. Please do not enter confidential details.</p></div></section>' +
    '<button class="cy-engage-launch" type="button" aria-controls="cy-sales-panel" aria-expanded="false">' + icon + ' Sales Assistant</button>';
  document.body.append(widget);
  widget.querySelectorAll("[data-page]").forEach(a => { a.href = page(a.dataset.page); });
  const panel = widget.querySelector(".cy-engage-panel");
  const launch = widget.querySelector(".cy-engage-launch");
  const close = widget.querySelector(".cy-engage-close");
  const question = widget.querySelector(".cy-engage-question");
  const input = question.querySelector("input");
  const answer = widget.querySelector(".cy-engage-answer");
  function setPanel(open) {
    panel.hidden = !open;
    launch.setAttribute("aria-expanded", String(open));
    if (open) close.focus(); else launch.focus();
  }
  launch.addEventListener("click", () => setPanel(panel.hidden));
  close.addEventListener("click", () => setPanel(false));
  widget.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { e.stopPropagation(); setPanel(false); } });
  const responses = [
    [/\b(price|pricing|cost|quote|quotation|lead time|delivery|moq|minimum order)\b/i, "Pricing, minimum order quantities and lead times depend on your drawing, material and quantity. Please request a quotation from Maria."],
    [/\b(certificat\w*|iso|quality|inspection|fai|traceability)\b/i, "Our ISO 9001:2015 quality management system supports production inspection, First Article Inspection reports and material traceability. Details are available on our Quality Assurance page."],
    [/\b(toleran\w*|accuracy|precision limit|roughness|surface finish)\b/i, "Published capabilities include diameter tolerance down to ±0.005 mm and surface roughness Ra 0.4–1.6 µm, subject to material, geometry and drawing review."],
    [/\b(material\w*|steel|stainless|brass|s45c|scm415|suj2|c3604)\b/i, "We work with carbon steel, alloy steel, stainless steel and brass grades including S45C, SCM415, SUJ2, SUS303/304 and C3604, subject to requirements."],
    [/\b(diameter|length|capacity|machine\w*|swiss|cnc|turning|shaft\w*|pin\w*)\b/i, "Our Swiss-type CNC turning capability covers bar diameters Ø2–26 mm and machining lengths up to 400 mm, subject to drawing review. See our Capabilities page."],
    [/\b(contact|email|phone|whatsapp|zalo|maria|hours|location|address)\b/i, "Maria, Foreign Trade Sales: sale01@chungyuk.com, +84 899 752 880 (phone, WhatsApp or Zalo). Sales hours: Mon–Sat, 08:00–17:30 ICT (UTC+7)."],
    [/\b(grind\w*|knurl\w*|hon\w*|plating|heat treatment|hardening)\b/i, "We offer in-house secondary operations including centerless grinding, knurling and honing. Additional treatments are available upon request, subject to drawing review."]
  ];
  question.addEventListener("submit", e => {
    e.preventDefault();
    const match = responses.find(item => item[0].test(input.value));
    answer.textContent = match ? match[1] : "For specific engineering requirements, please contact Maria or request a quotation. Our guide cannot reliably answer every technical question.";
    answer.hidden = false;
    input.value = "";
  });

  /* Use the already-configured public Web3Forms key; never create another key
     or alter the tested footer form. Native forms remain usable without JS. */
  function bindForm(form, status, success, onSuccess) {
    if (!form || !window.fetch) return;
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const submit = form.querySelector('[type="submit"]');
      if (submit.disabled) return;
      submit.disabled = true;
      status.dataset.error = "false";
      status.textContent = "Sending…";
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20000);
        let result, data;
        try {
          result = await fetch(destination, {method:"POST", body:JSON.stringify(Object.fromEntries(new FormData(form))), headers:{"Content-Type":"application/json", Accept:"application/json"}, signal:controller.signal});
          data = await result.json();
        } finally { clearTimeout(timeout); }
        if (!result.ok || data.success !== true) throw new Error("Submission was not confirmed");
        form.reset();
        status.textContent = success;
        if (onSuccess) onSuccess();
      } catch (error) {
        status.dataset.error = "true";
        status.textContent = "We could not confirm your submission. Please try again or email sale01@chungyuk.com directly.";
      } finally { submit.disabled = false; }
    });
  }
  const rfq = document.querySelector("#cy-contact-form");
  if (rfq) bindForm(rfq, document.querySelector("#cy-rfq-status"), "Thank you. Your inquiry has been submitted to our sales team.");
  const mapButton = document.querySelector("#cy-load-map");
  if (mapButton) mapButton.addEventListener("click", () => {
    if (!window.cyPrivacy?.allowsMap()) { window.cyPrivacy?.openPreferences("Enable external map content to load the interactive map preview. You can still open Google Maps using the separate link."); return; }
    const frame = document.createElement("iframe");
    frame.title = "Google Maps — BW Supply Chain City Industrial Park";
    frame.loading = "lazy";
    frame.referrerPolicy = "no-referrer";
    frame.src = "https://maps.google.com/maps?q=" + encodeURIComponent("Factory No. 5, Lot TR-C-07, Tien Phong 7 Street, BW Supply Chain City Industrial Park, Ho Chi Minh City, Vietnam") + "&output=embed";
    document.querySelector("#cy-map-slot").replaceChildren(frame);
    mapButton.hidden = true;
  });
  if (mapButton) window.addEventListener("cy:privacy-change", event => {
    if (!event.detail.externalMap) { document.querySelector("#cy-map-slot").replaceChildren(); mapButton.hidden = false; }
  });

  if (!access || !access.value || typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;
  const dialog = document.createElement("dialog");
  dialog.className = "cy-updates-dialog";
  dialog.setAttribute("aria-labelledby", "cy-updates-title");
  dialog.innerHTML = '<div class="cy-updates-head"><h2 id="cy-updates-title">Get the Latest Updates</h2><button class="cy-updates-close" type="button" aria-label="Close subscription">&times;</button></div>' +
    '<div class="cy-updates-body"><p>Receive occasional updates on our manufacturing capabilities and company news.</p>' +
    '<form action="' + destination + '" method="POST"><input type="hidden" name="access_key"><input type="hidden" name="subject" value="New website updates subscription - Chung Yuk Precision Vietnam"><input type="hidden" name="form_type" value="Updates subscription"><input type="hidden" name="consent" value="Visitor requested occasional company and manufacturing updates"><input type="checkbox" name="botcheck" hidden style="display:none" tabindex="-1" autocomplete="off"><label for="cy-updates-email">Your email address</label><input id="cy-updates-email" name="email" type="email" placeholder="you@company.com" autocomplete="email" required><button class="cy-updates-submit" type="submit">Subscribe</button><p class="cy-updates-consent">By subscribing, you agree to receive occasional updates. Your address is submitted via Web3Forms to our sales team. You may unsubscribe at any time by emailing <a href="' + mail + '">sale01@chungyuk.com</a>. See our <a href="' + page("privacy-policy.html") + '">Privacy Policy</a>.</p></form><p class="cy-form-status" role="status" aria-live="polite"></p><button class="cy-updates-done" type="button" hidden>Close</button></div>';
  dialog.querySelector('[name="access_key"]').value = access.value;
  document.body.append(dialog);
  const form = dialog.querySelector("form");
  const status = dialog.querySelector(".cy-form-status");
  const done = dialog.querySelector(".cy-updates-done");
  const key = "cy-updates-prompt-v1";
  const subscribedKey = "cy-updates-subscribed-v1";
  let seen = false;
  let trigger = null;
  function markSeen() { seen = true; try { localStorage.setItem(key, String(Date.now())); } catch (_) {} }
  function recentlySeen() { try { return localStorage.getItem(subscribedKey) === "yes" || Date.now() - Number(localStorage.getItem(key) || "0") < 7 * 86400000; } catch (_) { return seen; } }
  function openUpdates(manual) {
    if (dialog.open || document.querySelector("dialog[open]")) return;
    if (!manual && (!panel.hidden || (window.cyPrivacy && !window.cyPrivacy.canPrompt()) || document.activeElement?.closest("form, input, textarea, select, [contenteditable=true]") || document.visibilityState !== "visible")) return;
    if (!panel.hidden) setPanel(false);
    trigger = document.activeElement;
    markSeen();
    dialog.showModal();
  }
  dialog.querySelector(".cy-updates-close").addEventListener("click", () => dialog.close());
  done.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => { if (trigger?.isConnected) trigger.focus(); });
  bindForm(form, status, "Thank you! Your subscription request has been submitted.", () => { markSeen(); try { localStorage.setItem(subscribedKey, "yes"); } catch (_) {} form.hidden = true; done.hidden = false; if (dialog.open) done.focus(); });
  const footer = document.querySelector(".footer-quick ul");
  if (footer) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cy-updates-footer-link";
    button.textContent = "Get the Latest Updates";
    button.addEventListener("click", () => openUpdates(true));
    item.append(button);
    footer.append(item);
  }
  if (!document.querySelector(".cy-contact-page") && !recentlySeen()) {
    const isHome = window.location.pathname === root.pathname || window.location.pathname === new URL("index.html", root).pathname;
    const start = Date.now();
    const timer = window.setInterval(() => {
      if (seen || recentlySeen()) { clearInterval(timer); return; }
      const elapsed = Date.now() - start;
      const available = document.documentElement.scrollHeight - window.innerHeight;
      if (isHome ? elapsed >= 5000 : elapsed >= 35000 && available > 0 && window.scrollY / available >= .55) openUpdates(false);
    }, 1000);
  }
})();
