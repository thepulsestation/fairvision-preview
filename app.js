"use strict";

const root = document.documentElement;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function prepareWords(element) {
  const spokenText = element.innerText.trim().replace(/\s+/g, " ");
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let wordIndex = 0;

  while (walker.nextNode()) {
    textNodes.push(walker.currentNode);
  }

  for (const node of textNodes) {
    const fragment = document.createDocumentFragment();

    for (const part of node.textContent.split(/(\s+)/)) {
      if (!part.trim()) {
        fragment.append(part);
        continue;
      }

      const word = document.createElement("span");
      word.className = "motion-word";
      word.textContent = part;
      word.setAttribute("aria-hidden", "true");
      word.style.setProperty("--word-index", wordIndex);
      wordIndex += 1;
      fragment.append(word);
    }

    node.replaceWith(fragment);
  }

  const accessibleText = document.createElement("span");
  accessibleText.className = "motion-text";
  accessibleText.textContent = spokenText;
  element.prepend(accessibleText);
}

function revealElements(selector, threshold) {
  const elements = document.querySelectorAll(selector);

  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold });

  elements.forEach((element) => observer.observe(element));
}

function playIntro() {
  const preloader = document.querySelector("[data-preloader]");
  const storageKey = "fairvision-intro";
  let alreadyPlayed = false;

  try {
    alreadyPlayed = sessionStorage.getItem(storageKey) === "played";
  } catch {
    // The animation still works when storage is disabled.
  }

  if (!preloader || alreadyPlayed || reducedMotion.matches || window.location.hash) {
    root.classList.add("is-ready");
    if (preloader) preloader.hidden = true;
    return;
  }

  try {
    sessionStorage.setItem(storageKey, "played");
  } catch {
    // The current visit needs no storage to complete.
  }

  root.classList.add("has-intro");
  const startHero = window.setTimeout(() => root.classList.add("is-ready"), 1500);
  const finish = window.setTimeout(finishIntro, 2100);

  function finishIntro() {
    window.clearTimeout(startHero);
    window.clearTimeout(finish);
    window.removeEventListener("keydown", handleIntroKey);
    reducedMotion.removeEventListener("change", handleMotionChange);
    root.classList.add("is-ready");
    root.classList.remove("has-intro");
    preloader.hidden = true;
  }

  function handleIntroKey(event) {
    if (event.key === "Escape" || event.key === "Tab") finishIntro();
  }

  function handleMotionChange() {
    if (reducedMotion.matches) finishIntro();
  }

  window.addEventListener("keydown", handleIntroKey);
  reducedMotion.addEventListener("change", handleMotionChange);
}

function setupMenu(header) {
  const toggle = header.querySelector("[data-menu-toggle]");
  const menu = header.querySelector("[data-menu]");
  const drawerViewport = window.matchMedia("(max-width: 1199px)");
  if (!toggle || !menu) return;

  function setOpen(open) {
    header.classList.toggle("is-menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.inert = drawerViewport.matches && !open;
  }

  function isOpen() {
    return toggle.getAttribute("aria-expanded") === "true";
  }

  toggle.addEventListener("click", () => setOpen(!isOpen()));
  drawerViewport.addEventListener("change", () => setOpen(false));
  menu.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || !isOpen() || event.defaultPrevented ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }

    setOpen(false);

    if (link.getAttribute("href").startsWith("#")) {
      const destination = document.getElementById(link.hash.slice(1));
      if (destination) {
        if (destination.tabIndex < 0 && !destination.hasAttribute("tabindex")) destination.tabIndex = -1;
        destination.focus({ preventScroll: true });
      }
    }
  });
  document.addEventListener("click", (event) => {
    if (isOpen() && !header.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });
  setOpen(false);
}

function setupViewport(header) {
  const parallax = document.querySelector("[data-parallax]");
  let frame = 0;

  function update() {
    frame = 0;
    header?.classList.toggle("is-scrolled", window.scrollY > 40);
    if (!parallax) return;

    if (reducedMotion.matches) {
      parallax.style.removeProperty("--parallax-offset");
      return;
    }

    const section = parallax.parentElement.getBoundingClientRect();
    const progress = (window.innerHeight - section.top) / (window.innerHeight + section.height);
    const offset = (Math.min(1, Math.max(0, progress)) * 2 - 1) * 80;
    parallax.style.setProperty("--parallax-offset", `${offset.toFixed(2)}px`);
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  update();
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  reducedMotion.addEventListener("change", scheduleUpdate);
}

function setupSmoothWheel() {
  const scrollingElement = document.scrollingElement;
  if (!scrollingElement) return;

  let frame = 0;
  let position = 0;
  let target = 0;

  function cancel() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  function tick() {
    if (Math.abs(window.scrollY - position) > 2) {
      cancel();
      return;
    }

    const limit = Math.max(0, scrollingElement.scrollHeight - window.innerHeight);
    target = Math.min(limit, target);
    const remaining = target - position;
    const finished = Math.abs(remaining) < 0.5;
    position = finished ? target : position + remaining * 0.088;

    window.scrollTo({ top: position, left: window.scrollX, behavior: "instant" });
    frame = finished ? 0 : requestAnimationFrame(tick);
  }

  function isNestedScroll(path) {
    for (const element of path) {
      if (element === document.body || element === root) break;
      if (!(element instanceof HTMLElement)) continue;
      if (element.matches("select, input[type='number'], input[type='range']")) return true;

      if (element.scrollHeight > element.clientHeight + 1 &&
          /auto|scroll|overlay/.test(getComputedStyle(element).overflowY)) {
        return true;
      }
    }

    return false;
  }

  window.addEventListener("wheel", (event) => {
    if (!event.cancelable || event.defaultPrevented || reducedMotion.matches ||
        root.classList.contains("has-intro") || event.ctrlKey || event.shiftKey ||
        !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        isNestedScroll(event.composedPath()) ||
        [root, document.body].some((element) => /hidden|clip/.test(getComputedStyle(element).overflowY))) {
      return;
    }

    if (!frame || Math.abs(window.scrollY - position) > 2) {
      cancel();
      position = window.scrollY;
      target = position;
    }

    const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? window.innerHeight : 1;
    const limit = Math.max(0, scrollingElement.scrollHeight - window.innerHeight);
    target = Math.min(limit, Math.max(0, target + event.deltaY * unit));
    if (target === position && !frame) return;

    event.preventDefault();
    if (!frame) frame = requestAnimationFrame(tick);
  }, { passive: false });

  window.addEventListener("pointerdown", cancel, { passive: true });
  window.addEventListener("keydown", cancel);
  window.addEventListener("hashchange", cancel);
  reducedMotion.addEventListener("change", cancel);
}

function setupTicker() {
  const ticker = document.querySelector("[data-ticker]");
  const group = ticker?.querySelector(".ticker__group");
  const toggle = ticker?.querySelector("[data-ticker-toggle]");
  if (!group || !toggle) return;

  if (!group.nextElementSibling) {
    const copy = group.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll("img").forEach((image) => { image.alt = ""; });
    group.after(copy);
  }

  function updateDuration() {
    const gap = Number.parseFloat(getComputedStyle(group.parentElement).columnGap) || 0;
    const distance = group.getBoundingClientRect().width + gap;
    if (distance > 0) ticker.style.setProperty("--ticker-duration", `${distance / 30}s`);
  }

  toggle.addEventListener("click", () => {
    const paused = ticker.classList.toggle("is-paused");
    toggle.setAttribute("aria-pressed", String(paused));
  });

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(updateDuration);
    observer.observe(group);
  } else {
    window.addEventListener("resize", updateDuration, { passive: true });
  }
  updateDuration();
}

function setupContact() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const copy = form.querySelector("[data-copy-brief]");
  const status = form.querySelector("[data-contact-status]");
  if (!copy || !status) return;

  function makeBrief() {
    const fields = new FormData(form);

    return [
      "Fairvision — Resumen del proyecto",
      "",
      `Nombre: ${fields.get("nombre").trim()}`,
      `Correo electrónico: ${fields.get("email").trim()}`,
      `Tipo de revisión: ${fields.get("disciplina")}`,
      "",
      "Proyecto",
      fields.get("mensaje").trim(),
      "",
    ].join("\r\n");
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const file = new Blob([makeBrief()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "fairvision-resumen.txt";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = "Descarga del resumen iniciada.";
  });

  copy.addEventListener("click", async () => {
    if (!form.reportValidity()) return;

    const brief = makeBrief();
    let copied = false;

    try {
      await navigator.clipboard.writeText(brief);
      copied = true;
    } catch {
      const temporaryField = document.createElement("textarea");
      temporaryField.value = brief;
      temporaryField.readOnly = true;
      temporaryField.style.cssText = "position:fixed;left:0;top:0;opacity:0";
      document.body.append(temporaryField);
      temporaryField.select();

      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      } finally {
        temporaryField.remove();
        copy.focus();
      }
    }

    status.textContent = copied
      ? "Resumen copiado al portapapeles."
      : "No se ha podido copiar el resumen. Puedes descargarlo.";
  });
}

document.querySelectorAll("[data-statement], [data-cta-title]").forEach(prepareWords);
root.classList.add("has-motion");
playIntro();
revealElements("[data-statement], [data-cta-title]", 0.4);
revealElements("[data-reveal]", 0.2);

const header = document.querySelector("[data-header]");
if (header) setupMenu(header);
setupViewport(header);
setupSmoothWheel();
setupTicker();
setupContact();
