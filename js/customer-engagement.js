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
    '<form class="cy-engage-question"><input type="text" aria-label="Ask a manufacturing question" placeholder="Ask about products, materials or quotes..." maxlength="200" required autocomplete="off"><button type="submit">Ask</button></form><p class="cy-engage-privacy">Automated answers from published company information. Questions are not sent to our team. Please do not enter confidential details.</p></div></section>' +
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
  // Curated answers use the published website, not an external AI service.
  // More specific questions take priority over general capability questions.
  const responses = [
    [/\b(?:iatf|iso\s*14001|iso\s*13485|as\s*9100|iso\s*45001|other certifications?)\b/i,
      "The certification currently published for CHUNG YUK PRECISION VIETNAM is ISO 9001:2015. For other certification or compliance requirements, please confirm directly with our sales team.",
      "quality.html", "View quality certification"],
    [/\b(?:drawings?|blueprints?|cad|step files?|dwg|pdf|attachments?|attach|upload|send (?:a |my |our )?files?|3d models?|technical files?|dfm)\b/i,
      "Please email your engineering drawings and specifications directly to sale01@chungyuk.com. Include your material, dimensions, tolerances, surface finish, estimated quantity and required delivery date. Do not share confidential drawings in this chat.",
      "contact.html#contact-rfq", "Open quotation form"],
    [/\b(?:where (?:are|is) (?:you|your|the factory)|where are you based|location|address|how to find|visit (?:your|the) factory|google maps|directions|located|based in)\b/i,
      "Our manufacturing facility is Factory No. 5 (Production Area Type 1), Lot TR-C-07, Tien Phong 7 Street, BW Supply Chain City Industrial Park, Ho Chi Minh City, Vietnam. Contact Maria to arrange a visit.",
      "contact.html", "View contact and factory location"],
    [/\b(?:contact|e-?mail|phone|telephone|whats\s*app|zalo|maria|sales hours|working hours|opening hours|talk to (?:a |your )?(?:person|human|sales|representative)|speak to)\b/i,
      "Ms. Hsu Myat Hlaing (Maria), Foreign Trade Sales: sale01@chungyuk.com. Phone, WhatsApp and Zalo: +84 899 752 880. Sales hours: Monday–Saturday, 08:00–17:30 ICT (UTC+7).",
      "contact.html", "Contact Maria"],
    [/\b(?:price|prices|pricing|cost|how much|quote|quotation|rfq|minimum order|moq|lead\s*times?|delivery (?:time|date|schedule)|how soon|payment|sample order|sample machining|prototype|order quantity|how (?:do|can) (?:i|we) order|how to order)\b/i,
      "We prepare custom quotations after reviewing your drawing, material, quantity and delivery requirements. Price, minimum order quantity, sample feasibility and lead time are confirmed per project. Please send your requirements to Maria.",
      "contact.html#contact-rfq", "Request a quotation"],
    [/\b(?:export\w*|ship\w*|freight|logistics|overseas|international delivery|united states|usa|u\.s\.a\.?|europe(?:an union)?|eu|southeast asia|global markets?|countries)\b/i,
      "We manufacture in Vietnam and support export customers in the United States, European Union and Southeast Asia. Other markets may be considered upon request. Shipment timing and terms depend on the order.",
      "contact.html#contact-rfq", "Discuss export requirements"],
    [/\b(?:certificat\w*|iso\b|quality|inspection|fai\b|first article|traceability|measurements?|qc\b|quality control|testing|material certificate|inspection report)\b/i,
      "We operate an ISO 9001:2015-certified quality management system. Our three-stage inspection includes incoming material verification, in-process inspection and final inspection. FAI reports and batch traceability support customer-specific requirements.",
      "quality.html", "View Quality Assurance"],
    [/\b(?:toleran\w*|accuracy|precision tolerance|precision limit|micron\w*|surface roughness|roughness|surface finish|ra\s*\d|runout|concentricity|how precise|how accurate)\b/i,
      "Published best capabilities include diameter tolerance down to ±0.003 mm, surface roughness Ra 0.1 µm and concentricity/runout of 5 µm. These depend on material, geometry, process and drawing review; they are not guaranteed for every part. Best surface finish may require secondary operations.",
      "capabilities/index.html", "View precision specifications"],
    [/\b(?:bar diameter|diameter range|diameter|machining length|max(?:imum)? length|length|size range|part size|dimensions?|what size|how long|mm\b)\b/i,
      "Published general capabilities: Swiss-type turning Ø1–26 mm, conventional CNC turning Ø3–55 mm, and maximum machining length up to 400 mm. The achievable dimensions depend on machine configuration, geometry, material and drawing review.",
      "capabilities/index.html", "View machining capabilities"],
    [/\b(?:brass|c3604|copper|titanium|plastic|316l?|exotic materials?)\b/i,
      "Please provide the exact material grade, condition and drawing. Our published material list includes carbon steel, alloy steel, stainless steel and aluminum options. Our team will confirm feasibility and availability for your requested grade.",
      "products/index.html#materials", "View material information"],
    [/\b(?:material\w*|steel|stainless|alumin(?:um|ium)|s45c|sum24l|scm415|suj2|1215|s20|40cr|20crmn|42crmn|sus303|sus304|sus420j2|sus430|sus316|al2011|al6061|al6063|al7075|metal grades?)\b/i,
      "Published material options include carbon steel (1215, S20, S45C); alloy steel (40Cr, 20CrMn, 42CrMn); stainless steel (SUS303, SUS304, SUS420J2, SUS430, SUS316); and aluminum (AL2011, AL6061, AL6063, AL7075). Suitability, availability, material condition and achievable tolerance are confirmed against your specification.",
      "products/index.html#materials", "Explore materials and grades"],
    [/\b(?:grind\w*|knurl\w*|bar[-\s]?feed(?:ing|er|ers)?|bar[-\s]?fed|plating|heat treatment|harden\w*|anodi[sz]\w*|black oxide|zinc|nickel|coating|laser marking|secondary operation\w*|surface treatments?|finishings?)\b/i,
      "Our manufacturing and supporting processes: Grinding · Knurling · Bar feeding · Other surface finishings. Grinding and knurling are performed in-house; other surface finishings are available upon request, subject to technical review.",
      "technology.html", "Explore manufacturing technology"],
    [/\b(?:how many machines|number of machines|machines do you have|machinery|equipment|production capacity|factory size|facility size|floor area|machine count|how many (?:cnc|lathes)|manufacturing capacity|production volume|monthly capacity|annual capacity|factory)\b/i,
      "Our published facility information includes 1,500 m², 30 Swiss-type CNC lathes and 12 secondary-operation machines (42 manufacturing machines total). Available production capacity and order schedules must be confirmed for each project.",
      "factory.html", "Explore our manufacturing facility"],
    [/\b(?:ev\b|electric vehicles?|electric motors?|motor shafts?|rotor shafts?|drive shafts?)\b/i,
      "We manufacture custom precision rotor and drive shafts for electric motor and EV applications, using Swiss-type CNC turning and secondary machining. Geometry, material, tolerances and surface finish are reviewed against the customer drawing.",
      "products/index.html#component-samples", "View actual component samples"],
    [/\b(?:industr(?:y|ies)|applications?|automotive|robotics|automation|sensor\w*|instrumentation|pumps?|valves?|power tools?|appliances?|electronics|connectors?|hydraulics?|pneumatics?|bicycles?|cycling|aerospace|medical)\b/i,
      "Our published application areas include electric motors and EVs, automotive and mobility, industrial automation, power tools, sensors, electronics and fluid-control components. For other applications, contact our team for a drawing-based feasibility review.",
      "products/index.html#other-precision-applications", "Explore products and applications"],
    [/\b(?:product\w*|parts?|components?|shafts?|pins?|bushings?|sleeves?|spacers?|collars?|housings?|axles?|thread\w*|custom|make|manufacture|manufacturing services|produce|supply|what do you do|what do you offer|what do you sell|what are your services|what is your business|what products do you offer)\b/i,
      "We specialize in made-to-order precision machined metal components, including shafts, pins, sleeves, bushings, spacers, collars and complex turned profiles. Share your engineering requirements so we can confirm manufacturing feasibility.",
      "products/index.html", "Explore precision components"],
    [/\b(?:capabilit\w*|cnc|swiss(?:-type)?|turning|machin\w*|milling|drilling|process\w*|technology|services|what can you do|how can you help|what can i ask)\b/i,
      "We specialize in Swiss-type CNC turning, conventional CNC turning and custom precision machining, supported by multi-operation machining, automation, secondary processes and quality inspection. Ask about materials, tolerances, machine capacity or request a quotation.",
      "capabilities/index.html", "Explore manufacturing capabilities"],
    [/\b(?:who are you|what is (?:your|the) company|about (?:you|your company|the company)|company (?:profile|information|overview|name)|tell me about (?:you|your company|chung yuk)|chung\s*yuk|manufacturer|supplier|trading company)\b/i,
      "CHUNG YUK PRECISION VIETNAM is a precision component manufacturer in Vietnam specializing in Swiss-type CNC turning, custom-made metal components and manufacturing support for international customers. This assistant provides information from our published website.",
      "about.html", "Learn about our company"],
    [/^(?:hi|hello|hey|good morning|good afternoon|good evening|greetings|how are you|help|thanks|thank you|thank you very much|nice to meet you)(?:\s+(?:there|everyone|team))?[\s!.?]*$/i,
      "Hello! Thanks for visiting CHUNG YUK PRECISION VIETNAM. You can ask me about our products, machining capabilities, tolerances, materials, ISO certification, export markets or requesting a quotation.",
      "contact.html#contact-rfq", "Request a quote"]
  ];
  const fallback = [
    "I’m sorry, I couldn’t identify the topic from your question. Try asking “What do you manufacture?”, “Which materials can you machine?”, “What tolerances can you achieve?” or “How do I get a quote?”. For project-specific questions, Maria can help you directly.",
    "contact.html", "Contact Maria"
  ];
  function getSalesAnswer(value) {
    const normalized = String(value).normalize("NFKC").replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
    const match = responses.find(item => item[0].test(normalized));
    return match ? match.slice(1) : fallback;
  }
  question.addEventListener("submit", e => {
    e.preventDefault();
    const raw = input.value.trim();
    if (!raw) {
      input.focus();
      return;
    }
    const [message, target, label] = getSalesAnswer(raw);
    const asked = document.createElement("p");
    asked.textContent = "You: " + raw;
    const reply = document.createElement("p");
    reply.textContent = message;
    const link = document.createElement("a");
    link.href = page(target);
    link.textContent = label + " →";
    answer.replaceChildren(asked, reply, link);
    answer.hidden = false;
    input.value = "";
    answer.scrollIntoView({block: "nearest"});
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
