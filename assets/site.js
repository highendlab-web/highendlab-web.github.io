(() => {
  "use strict";

  const page = document.querySelector(".home11-page");
  const header = page.querySelector("#header");
  const nav = header.querySelector(".nav-menu");
  const menuButton = header.querySelector(".mobile-menu-toggle");
  const quickMenu = page.querySelector("#floatingQuickMobilePanel");
  const quickButton = page.querySelector("#floatingQuickToggle");
  const mobileNav = window.matchMedia("(max-width: 768px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sections = [...page.querySelectorAll("section[id]")];
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
  let activeDialog = null;
  let dialogOpener = null;

  nav.id ||= "home11Navigation";
  menuButton.setAttribute("aria-controls", nav.id);

  function setMenu(open) {
    nav.classList.toggle("active", open);
    nav.inert = mobileNav.matches && !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    menuButton.querySelector("i").className = open ? "fas fa-times" : "fas fa-bars";
  }

  function setQuickMenu(open) {
    quickMenu.hidden = !open;
    // Its flex layout would otherwise override the browser's hidden rule.
    quickMenu.style.display = open ? "" : "none";
    quickButton.classList.toggle("is-open", open);
    quickButton.setAttribute("aria-expanded", String(open));
    quickButton.setAttribute("aria-label", open ? "퀵메뉴 닫기" : "퀵메뉴 열기");
    quickButton.querySelector("i").className = open ? "fas fa-times" : "fas fa-bars";
  }

  setMenu(false);
  setQuickMenu(false);
  menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("active")));
  quickButton.addEventListener("click", () => setQuickMenu(quickMenu.hidden));
  mobileNav.addEventListener("change", () => setMenu(false));
  window.addEventListener("resize", () => setQuickMenu(false));

  document.addEventListener("click", (event) => {
    if (!nav.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
    if (!quickMenu.contains(event.target) && !quickButton.contains(event.target)) setQuickMenu(false);
  });

  function scrollToContent(target, extraOffset = 0) {
    const top = target.getBoundingClientRect().top + window.scrollY - header.offsetHeight - extraOffset;
    window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion.matches ? "instant" : "smooth" });
  }

  page.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href").slice(1);
    const target = id === "contact" ? page.querySelector("#contact .section-header") : document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    setMenu(false);
    setQuickMenu(false);
    scrollToContent(target, id === "contact" ? 8 : 0);
  });

  function updateHeader() {
    header.classList.toggle("scrolled", window.scrollY > 100);
    const threshold = header.offsetHeight + 101;
    const current = sections.find(section => {
      const rect = section.getBoundingClientRect();
      return rect.top <= threshold && rect.bottom > threshold;
    });
    if (!current) return;
    for (const link of navLinks) {
      const active = link.hash.slice(1) === current.id;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  const about = page.querySelector("#about");
  const aboutHeader = about.querySelector(".section-header");
  let lastHeroSnap = -Infinity;

  function canSnap(event) {
    return !event.defaultPrevented && !activeDialog && window.innerWidth > 991 &&
      about.getBoundingClientRect().top > header.offsetHeight + 80 &&
      !event.target.closest?.("a, button, [role=button], input, textarea, select, iframe, .map-container");
  }

  function snapToAbout(event) {
    event.preventDefault();
    if (performance.now() - lastHeroSnap < 850) return;
    lastHeroSnap = performance.now();
    scrollToContent(aboutHeader, 12);
  }

  window.addEventListener("wheel", (event) => {
    if (!event.ctrlKey && event.deltaY >= 14 && canSnap(event)) snapToAbout(event);
  }, { passive: false });

  const fadeElements = page.querySelectorAll(".fade-up");
  const statNumbers = page.querySelectorAll(".stat-number[data-target]");

  function showStatValues(progress) {
    for (const stat of statNumbers) {
      stat.textContent = String(Math.floor(Number(stat.dataset.target) * progress));
    }
  }

  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const reveal = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("visible");
        reveal.unobserve(entry.target);
      }
    }, { threshold: 0.1, rootMargin: "0px 0px -100px 0px" });
    fadeElements.forEach(element => reveal.observe(element));

    const count = new IntersectionObserver((entries) => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      count.disconnect();
      const start = performance.now();
      function animate(now) {
        const progress = Math.min(1, (now - start) / 2000);
        showStatValues(progress);
        if (progress < 1) window.requestAnimationFrame(animate);
      }
      window.requestAnimationFrame(animate);
    }, { threshold: 0.25 });
    count.observe(page.querySelector(".stats-grid"));
  } else {
    fadeElements.forEach(element => element.classList.add("visible"));
    showStatValues(1);
  }

  const gallery = page.querySelector("#galleryModal");
  const policy = page.querySelector("#privacyPolicyModal");
  const policyTrigger = page.querySelector("#privacyPolicyTrigger");
  const policyBody = policy.querySelector(".policy-modal-body");
  policyBody.tabIndex = 0;

  function openDialog(dialog, opener) {
    activeDialog = dialog;
    dialogOpener = opener;
    dialog.hidden = false;
    dialog.setAttribute("aria-hidden", "false");
    document.body.classList.add(dialog === gallery ? "gallery-modal-open" : "policy-modal-open");
    dialog.querySelector("button").focus({ preventScroll: true });
  }

  function closeDialog() {
    if (!activeDialog) return;
    const closing = activeDialog;
    activeDialog = null;
    document.body.classList.remove("gallery-modal-open", "policy-modal-open");
    dialogOpener.focus({ preventScroll: true });
    closing.hidden = true;
    closing.setAttribute("aria-hidden", "true");
    dialogOpener = null;
  }

  function openGallery(item) {
    let image = gallery.querySelector("#galleryModalImage");
    if (!image) {
      image = document.createElement("img");
      image.id = "galleryModalImage";
      gallery.querySelector(".gallery-modal-media").append(image);
    }
    image.alt = item.dataset.title;
    image.src = item.dataset.image;
    gallery.querySelector("#galleryModalTitle").textContent = item.dataset.title;
    gallery.querySelector("#galleryModalDescription").textContent = item.dataset.description;
    openDialog(gallery, item);
  }

  for (const item of page.querySelectorAll(".gallery-item")) {
    item.addEventListener("click", () => openGallery(item));
    item.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (!event.repeat) openGallery(item);
    });
  }
  policyTrigger.addEventListener("click", () => {
    policyBody.scrollTop = 0;
    openDialog(policy, policyTrigger);
  });
  for (const element of page.querySelectorAll(".gallery-modal-close, .gallery-modal-backdrop, .policy-modal-close, .policy-modal-backdrop")) {
    element.addEventListener("click", closeDialog);
  }

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (activeDialog) closeDialog();
      else if (!quickMenu.hidden) {
        setQuickMenu(false);
        quickButton.focus();
      } else if (nav.classList.contains("active")) {
        setMenu(false);
        menuButton.focus();
      }
      return;
    }
    if (activeDialog && event.key === "Tab") {
      const stops = activeDialog.querySelectorAll('button, a[href], [tabindex="0"]');
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
      return;
    }
    if (["ArrowDown", "PageDown", " "].includes(event.key) && canSnap(event)) snapToAbout(event);
  });
})();
