/* Cookie preferences: optional map content is off until an explicit choice. */
(function () {
  "use strict";
  const script = document.currentScript;
  const root = new URL("../", script.src);
  const page = name => new URL(name, root).href;
  const key = "cy-cookie-preferences-v1";
  const duration = 180 * 86400000;
  let choice = null;
  let changedAt = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (saved && saved.version === 1 && typeof saved.externalMap === "boolean" && Number.isFinite(saved.at)
        && saved.at <= Date.now() && Date.now() - saved.at < duration) choice = saved;
    else localStorage.removeItem(key);
  } catch (_) {}
  const icon = '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.2 7.5-8 9-4.8-1.5-8-4.5-8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>';
  const notice = document.createElement("aside");
  notice.id = "cy-consent-notice";
  notice.className = "cy-privacy-notice";
  notice.setAttribute("aria-labelledby", "cy-privacy-notice-title");
  notice.innerHTML = '<div class="cy-privacy-title"><div class="cy-privacy-icon">' + icon + '</div><h2 id="cy-privacy-notice-title">We value your privacy</h2></div>' +
    '<p>We use essential technologies to support website functionality. With your permission, we can load optional third-party map content. You can change your choices at any time.</p>' +
    '<div class="cy-privacy-links"><a data-page="privacy-policy.html">Privacy Policy</a><span aria-hidden="true">·</span><a data-page="cookie-policy.html">Cookie Policy</a></div>' +
    '<div class="cy-privacy-actions"><button type="button" data-preferences>Preferences</button><button type="button" data-reject>Reject All</button><button type="button" data-accept>Accept All</button></div>';
  notice.hidden = choice !== null;
  document.body.append(notice);
  const dialog = document.createElement("dialog");
  dialog.id = "cy-cookie-preferences";
  dialog.className = "cy-privacy-dialog";
  dialog.setAttribute("aria-labelledby", "cy-cookie-title");
  dialog.innerHTML = '<header><h2 id="cy-cookie-title">Cookie preferences</h2><button type="button" data-close aria-label="Close cookie preferences">&times;</button></header>' +
    '<p class="cy-privacy-status" id="cy-cookie-status">Choose whether to allow optional third-party map content.</p>' +
    '<div class="cy-privacy-choice"><strong>Essential functionality — always active</strong><span>Stores your privacy choices and subscription prompt preferences. Required form processing occurs only when you submit a form.</span></div>' +
    '<div class="cy-privacy-choice"><label><input type="checkbox" id="cy-external-map"><span><strong>External map content</strong>Allow embedded Google Maps after you request a map preview. Google may use its own cookies or process connection data.</span></label></div>' +
    '<p>We do not currently install analytics or advertising trackers in the website code. See our <a data-page="cookie-policy.html">Cookie Policy</a> for details.</p>' +
    '<div class="cy-privacy-actions"><button type="button" data-save>Save choices</button><button type="button" data-reject>Reject All</button><button type="button" data-accept>Accept All</button></div>';
  document.body.append(dialog);
  [notice, dialog].forEach(el => el.querySelectorAll("[data-page]").forEach(a => { a.href = page(a.dataset.page); }));
  const checkbox = dialog.querySelector("#cy-external-map");
  const status = dialog.querySelector("#cy-cookie-status");
  let trigger = null;
  function openPreferences(message) {
    if (dialog.open || document.querySelector("dialog[open]")) return;
    trigger = document.activeElement;
    checkbox.checked = choice?.externalMap === true;
    status.textContent = typeof message === "string" ? message : "Choose whether to allow optional third-party map content.";
    if (typeof dialog.showModal === "function") dialog.showModal();
    else { dialog.setAttribute("open", ""); dialog.querySelector("[data-close]").focus(); }
  }
  function closePreferences() {
    if (!dialog.open) return;
    if (typeof dialog.close === "function") dialog.close();
    else { dialog.removeAttribute("open"); if (trigger?.isConnected && !trigger.closest("[hidden]")) trigger.focus(); }
  }
  function save(externalMap) {
    choice = {version:1, externalMap:Boolean(externalMap), at:Date.now()};
    changedAt = choice.at;
    try { localStorage.setItem(key, JSON.stringify(choice)); } catch (_) {}
    notice.hidden = true;
    closePreferences();
    window.dispatchEvent(new CustomEvent("cy:privacy-change", {detail:{externalMap:choice.externalMap}}));
  }
  [notice, dialog].forEach(el => {
    el.querySelector("[data-reject]").addEventListener("click", () => save(false));
    el.querySelector("[data-accept]").addEventListener("click", () => save(true));
  });
  notice.querySelector("[data-preferences]").addEventListener("click", () => openPreferences());
  dialog.querySelector("[data-save]").addEventListener("click", () => save(checkbox.checked));
  dialog.querySelector("[data-close]").addEventListener("click", closePreferences);
  dialog.addEventListener("close", () => { if (trigger?.isConnected && !trigger.closest("[hidden]")) trigger.focus(); });
  document.querySelectorAll("[data-cookie-settings]").forEach(button => button.addEventListener("click", () => openPreferences()));
  window.cyPrivacy = Object.freeze({
    allowsMap: () => choice?.externalMap === true,
    openPreferences,
    canPrompt: () => notice.hidden && !dialog.open && (changedAt === 0 || Date.now() - changedAt >= 5000)
  });
})();
