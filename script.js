// ============================================================
//  Ruta IA · progreso + interacción
//  Sin dependencias. Todo el estado vive en localStorage.
// ============================================================
(function () {
  "use strict";

  const STORAGE_KEY = "ruta-ia-v2";
  const TOTAL = 16;
  const RING_LEN = 2 * Math.PI * 28; // r=28 → circunferencia

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  // ---------- Estado ----------
  const load = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; } };
  const save = (s) => localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  let state = load();

  // ---------- Progreso ----------
  const ring = $("#ring");
  const pct  = $("#pct");
  const doneCount = $("#doneCount");

  function renderProgress() {
    const done = Object.values(state).filter(Boolean).length;
    const p = Math.round((done / TOTAL) * 100);
    if (ring) ring.style.strokeDashoffset = String(RING_LEN * (1 - done / TOTAL));
    if (pct) pct.textContent = p + "%";
    if (doneCount) doneCount.textContent = String(done);

    $$(".module").forEach((m) => {
      const id = m.id;
      const isDone = !!state[id];
      m.classList.toggle("is-done", isDone);
      const box = $(".check", m);
      if (box) box.checked = isDone;
      const link = $('.toc__link[href="#' + id + '"]');
      if (link) link.classList.toggle("is-done", isDone);
    });
  }

  // Marcar completado
  $$(".check").forEach((box) => {
    box.addEventListener("change", () => {
      const id = box.dataset.check;
      state[id] = box.checked;
      save(state);
      renderProgress();
    });
  });

  // Reset
  $("#resetBtn")?.addEventListener("click", () => {
    if (confirm("¿Reiniciar todo tu progreso? No se puede deshacer.")) {
      state = {}; save(state); renderProgress();
    }
  });

  // Imprimir / PDF (abre todos los módulos primero para que el PDF los incluya)
  $("#printBtn")?.addEventListener("click", () => {
    $$(".module").forEach((m) => openModule(m, true));
    window.print();
  });

  // ---------- Tema claro / oscuro (efecto View Transitions) ----------
  // El tema inicial ya lo fija un script inline en <head> para evitar el parpadeo.
  const THEME_KEY = "ruta-ia-theme";
  const themeToggle = $("#themeToggle");
  const root = document.documentElement;
  const syncThemeBtn = () =>
    themeToggle?.setAttribute("aria-pressed", String(root.classList.contains("dark")));

  function switchTheme() {
    const isDark = root.classList.toggle("dark");
    try { localStorage.setItem(THEME_KEY, isDark ? "dark" : "light"); } catch {}
    syncThemeBtn();
  }

  themeToggle?.addEventListener("click", () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Si el navegador no soporta View Transitions o el usuario pidió menos movimiento, cambia sin efecto.
    if (!document.startViewTransition || reduce) { switchTheme(); return; }
    document.startViewTransition(switchTheme);
  });
  syncThemeBtn();

  // ---------- Acordeón de módulos ----------
  function openModule(m, open) {
    const head = $(".module__head", m);
    m.classList.toggle("is-open", open);
    if (head) head.setAttribute("aria-expanded", String(open));
    const lbl = $(".module__chevron .lbl", m);
    if (lbl) lbl.textContent = open ? "Ocultar" : "Ver lección";
  }

  $$(".module__head").forEach((head) => {
    head.addEventListener("click", () => {
      const m = head.closest(".module");
      openModule(m, !m.classList.contains("is-open"));
    });
  });

  // ---------- Toggles de ejercicios ----------
  $$(".ex__toggle").forEach((btn) => {
    btn.addEventListener("click", () => btn.closest(".ex").classList.toggle("is-open"));
  });

  // ---------- Búsqueda + filtro de fase ----------
  const search = $("#search");
  const phaseFilter = $("#phaseFilter");
  const empty = $("#empty");

  function applyFilters() {
    const q = (search?.value || "").trim().toLowerCase();
    const phase = phaseFilter?.value || "all";
    let anyVisible = false;

    $$(".module").forEach((m) => {
      const matchPhase = phase === "all" || m.dataset.phase === phase;
      const haystack = (m.dataset.search + " " + m.textContent).toLowerCase();
      const matchText = !q || haystack.includes(q);
      const show = matchPhase && matchText;
      m.classList.toggle("is-hidden", !show);
      if (show) anyVisible = true;
    });

    // Ocultar fases sin módulos visibles
    $$(".phase").forEach((sec) => {
      const visible = $$(".module", sec).some((m) => !m.classList.contains("is-hidden"));
      sec.style.display = visible ? "" : "none";
    });

    if (empty) empty.classList.toggle("is-visible", !anyVisible);
  }

  search?.addEventListener("input", applyFilters);
  phaseFilter?.addEventListener("change", applyFilters);

  // ---------- Scroll spy (TOC) ----------
  const links = $$(".toc__link");
  const targets = links.map((l) => $(l.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && targets.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const id = "#" + e.target.id;
          links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === id));
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    targets.forEach((t) => spy.observe(t));
  }

  // ---------- Menú móvil (cajón + scrim) ----------
  const sidebar = $("#sidebar");
  const scrim = $("#scrim");
  const setDrawer = (open) => {
    sidebar?.classList.toggle("is-open", open);
    scrim?.classList.toggle("is-visible", open);
  };
  $("#menuToggle")?.addEventListener("click", () => setDrawer(!sidebar?.classList.contains("is-open")));
  scrim?.addEventListener("click", () => setDrawer(false));
  links.forEach((l) => l.addEventListener("click", () => setDrawer(false)));
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") setDrawer(false); });

  // ---------- Reveal on scroll (respeta reduced-motion) ----------
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = $$(".reveal-up");
  if (prefersReduced || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); obs.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    reveals.forEach((el) => io.observe(el));
  }

  // ---------- Init ----------
  if (ring) ring.setAttribute("stroke-dasharray", String(RING_LEN));
  renderProgress();

  // Si hay hash al cargar, abrir ese módulo
  if (location.hash) {
    const m = document.querySelector(location.hash);
    if (m && m.classList.contains("module")) openModule(m, true);
  }
})();
