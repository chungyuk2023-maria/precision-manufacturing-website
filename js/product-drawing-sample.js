(() => {
  "use strict";
  const dialog = document.getElementById("cy-drawing-lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;
  const viewport = dialog.querySelector(".cy-drawing-viewport");
  const zoom = dialog.querySelector(".cy-drawing-zoom");
  const close = dialog.querySelector(".cy-drawing-close");
  let launcher = null;
  function setZoom(active) {
    dialog.classList.toggle("is-zoomed", active);
    zoom.textContent = active ? "Fit drawing" : "Zoom in";
    zoom.setAttribute("aria-pressed", String(active));
    viewport.scrollLeft = 0;
    viewport.scrollTop = 0;
  }
  document.querySelectorAll("[data-cy-drawing-open]").forEach(button => {
    button.addEventListener("click", () => {
      if (dialog.open) return;
      launcher = button;
      setZoom(false);
      dialog.showModal();
      document.documentElement.classList.add("cy-drawing-viewer-open");
      close.focus();
    });
  });
  zoom.addEventListener("click", () => setZoom(!dialog.classList.contains("is-zoomed")));
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("cy-drawing-viewer-open");
    setZoom(false);
    if (launcher && document.contains(launcher)) launcher.focus();
    launcher = null;
  });
})();
