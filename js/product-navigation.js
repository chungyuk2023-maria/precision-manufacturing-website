/* CHUNG YUK | Exclusive click-only header disclosures. */
(() => {
  'use strict';
  const header = document.querySelector('.site-header');
  const nav = header && header.querySelector('.main-nav');
  if (!nav) return;
  const product = nav.querySelector('.cy-product-nav');
  const button = product && product.querySelector('.cy-product-toggle');
  const panel = product && product.querySelector('.cy-product-submenu');
  if (!button || !panel) return;
  const details = Array.from(nav.querySelectorAll(':scope > details.nav-dropdown'));
  const mobileToggle = header.querySelector('.header-menu-toggle');
  const wide = window.matchMedia('(min-width:1101px)');
  function closeProduct() {
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', 'Open Product sections');
  }
  function openProduct() {
    details.forEach(item => { item.open = false; });
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    button.setAttribute('aria-label', 'Close Product sections');
  }
  function closeAll() {
    closeProduct();
    details.forEach(item => { item.open = false; });
  }
  closeAll();
  // Click/keyboard activation only. Moving the mouse cannot open a second menu.
  button.addEventListener('click', event => {
    event.preventDefault();
    if (panel.hidden) openProduct();
    else closeProduct();
  });
  details.forEach(item => {
    const summary = item.querySelector(':scope > summary');
    if (!summary) return;
    summary.addEventListener('click', event => {
      event.preventDefault(); // avoid a second native toggle after explicit update
      const opening = !item.open;
      closeAll();
      item.open = opening;
    });
    // Keep exclusivity even if a native or programmatic details toggle occurs.
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      closeProduct();
      details.forEach(other => {
        if (other !== item) other.open = false;
      });
    });
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) closeAll();
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target)) closeAll();
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target)) closeAll();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const opened = details.find(item => item.open);
    const trigger = !panel.hidden ? button : opened && opened.querySelector(':scope > summary');
    if (!trigger) return; // existing mobile header handler can close the main menu
    event.preventDefault();
    event.stopPropagation();
    closeAll();
    trigger.focus();
  }, true);
  // Existing header script still controls the responsive main menu.
  if (mobileToggle) mobileToggle.addEventListener('click', closeAll);
  if (typeof wide.addEventListener === 'function') wide.addEventListener('change', closeAll);
  else if (typeof wide.addListener === 'function') wide.addListener(closeAll);
})();
