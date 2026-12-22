/* SpoofMe · the New / Classic switch. Works on every page; the choice is kept in this browser only. */
(() => {
  "use strict";
  const KEY = "spoofme-look", root = document.documentElement, home = "home" in root.dataset;
  const now = () => root.dataset.look === "classic" ? "classic" : "new";
  const keep = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };

  const css = document.createElement("style");
  css.textContent = `
  .lookpop{position:fixed;z-index:120;top:60px;right:max(14px,calc((100vw - 1120px)/2));width:252px;padding:16px;border-radius:26px;background:rgba(255,255,255,.94);-webkit-backdrop-filter:saturate(180%) blur(26px);backdrop-filter:saturate(180%) blur(26px);box-shadow:0 24px 70px rgba(0,0,0,.24),0 0 0 .5px rgba(0,0,0,.1);color:#1D1D1F;font:500 15px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,sans-serif;letter-spacing:-.01em;display:grid;grid-template-columns:1fr 1fr;gap:6px;visibility:hidden;opacity:0;transform:scale(.9) translateY(-10px);transform-origin:82% 0;transition:opacity .22s,transform .3s cubic-bezier(.4,0,1,1),visibility 0s .3s}
  .lookpop.open{visibility:visible;opacity:1;transform:none;transition:opacity .2s,transform .55s cubic-bezier(.2,1.25,.35,1)}
  .lookpop button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;justify-items:center;gap:9px;padding:10px 0 8px;border-radius:18px;-webkit-tap-highlight-color:transparent}
  .lookpop button:focus-visible{outline:3px solid #2F7CF6;outline-offset:-2px}
  .lookpop svg{width:78px;height:118px;border-radius:14px;box-shadow:0 0 0 1px rgba(0,0,0,.12),0 6px 16px rgba(0,0,0,.12);transition:transform .4s cubic-bezier(.16,1,.3,1)}
  .lookpop button:active svg{transform:scale(.95)}
  .lookpop i{width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #B9B9C1;transition:.25s}
  .lookpop [aria-checked=true] i{box-shadow:none;background:#1D1D1F url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238BF0C8' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 12.500 4 4 8-9'/%3E%3C/svg%3E") center/16px no-repeat}
  .lookseg{position:relative;display:inline-flex;background:rgba(120,120,130,.18);border-radius:99px;padding:3px;font:500 14px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,sans-serif;letter-spacing:-.01em}
  .lookseg button{all:unset;cursor:pointer;padding:8px 16px;border-radius:99px;color:inherit;opacity:.86;-webkit-tap-highlight-color:transparent}
  .lookseg button[aria-checked=true]{background:#fff;color:#1D1D1F;opacity:1;box-shadow:0 2px 7px rgba(0,0,0,.16)}
  .lookseg button:focus-visible{outline:3px solid #2F7CF6;outline-offset:1px}
  html[data-look=classic] .lookpop{background:rgba(24,24,29,.95);color:#EDEDEF;box-shadow:0 24px 70px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.1)}
  html[data-look=classic] .lookpop [aria-checked=true] i{background-color:#fff}
  html[data-look=classic] .lookseg button[aria-checked=true]{background:#EDEDEF}`;
  document.head.appendChild(css);

  const art = {
    new: '<svg viewBox="0 0 78 118" aria-hidden="true"><rect width="78" height="118" fill="#fff"/><rect x="19" y="18" width="40" height="7" rx="3.500" fill="#1D1D1F"/><rect x="25" y="29" width="28" height="7" rx="3.500" fill="#1D1D1F"/><rect x="28" y="42" width="22" height="8" rx="4" fill="#8BF0C8"/><rect x="24" y="60" width="30" height="66" rx="8" fill="#E9F1EC" stroke="#1D1D1F" stroke-width="2.600"/><circle cx="39" cy="84" r="5" fill="#2FCF97" stroke="#fff" stroke-width="2"/></svg>',
    classic: '<svg viewBox="0 0 78 118" aria-hidden="true"><rect width="78" height="118" fill="#09090B"/><rect x="9" y="22" width="46" height="8" rx="4" fill="#EDEDEF"/><rect x="9" y="35" width="32" height="5" rx="2.500" fill="#8BF0C8"/><rect x="9" y="48" width="27" height="9" rx="4.500" fill="#8BF0C8"/><rect x="9" y="70" width="60" height="40" rx="5" fill="#121216" stroke="#2A2A32"/><circle cx="39" cy="90" r="4" fill="#8BF0C8"/><path d="M9 78h60" stroke="#2A2A32"/></svg>'
  };
  const NAMES = { new: "New", classic: "Classic" }, sync = [];

  function set(v) {
    if (v === now()) return;
    keep(v);
    if (home) { location.href = v === "classic" ? "/classic" : "/"; return; }
    const go = () => { root.dataset.look = v; if (window.spoofLook) window.spoofLook(v); sync.forEach(f => f()); dispatchEvent(new Event("resize")); };
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) { const t = document.startViewTransition(go); [t.ready, t.finished].forEach(q => q && q.catch(() => {})); } else go();
  }
  const radios = (box, inner) => {
    box.setAttribute("role", "radiogroup"); box.setAttribute("aria-label", "Look");
    const bs = ["new", "classic"].map(v => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.dataset.v = v; b.innerHTML = inner(v); b.addEventListener("click", () => set(v)); box.appendChild(b); return b; });
    box.addEventListener("keydown", e => { if (/^Arrow/.test(e.key)) { e.preventDefault(); const o = bs.find(b => b !== document.activeElement); o.focus(); o.click(); } });
    const f = () => bs.forEach(b => { const on = b.dataset.v === now(); b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; }); f(); sync.push(f); return bs;
  };

  /* menu on small screens, and the bar's background on the inner pages */
  const $ = id => document.getElementById(id), menu = $("menu"), burger = $("burger"), bar = $("nav");
  if (menu && burger) {
    const setMenu = o => { menu.classList.toggle("open", o); burger.setAttribute("aria-expanded", o); burger.setAttribute("aria-label", o ? "Close menu" : "Menu"); root.style.overflow = o ? "hidden" : ""; dispatchEvent(new CustomEvent("spoof:menu", { detail: o })); };
    burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
    menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
    addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); burger.focus(); } });
    matchMedia("(min-width: 861px)").addEventListener("change", e => { if (e.matches && menu.classList.contains("open")) setMenu(false); });
  }
  if (bar && !home && bar.classList.contains("nav")) { const t = () => bar.dataset.tone = scrollY < 8 || (menu && menu.classList.contains("open")) ? "clear" : "light"; addEventListener("scroll", t, { passive: true }); addEventListener("spoof:menu", t); t(); }

  document.querySelectorAll("[data-look-seg]").forEach(e => { e.classList.add("lookseg"); radios(e, v => NAMES[v]); });

  const openers = document.querySelectorAll("[data-look-open]");
  if (openers.length) {
    const pop = document.createElement("div"); pop.className = "lookpop"; const bs = radios(pop, v => art[v] + NAMES[v] + "<i></i>"); document.body.appendChild(pop);
    let from = null;
    const close = () => { if (!pop.classList.contains("open")) return; pop.classList.remove("open"); if (from) { from.setAttribute("aria-expanded", "false"); from.focus({ preventScroll: true }); } };
    openers.forEach(o => { o.setAttribute("aria-expanded", "false"); o.addEventListener("click", e => { e.stopPropagation(); if (pop.classList.contains("open")) return close(); from = o; const r = o.getBoundingClientRect(); pop.style.top = r.bottom + 10 + "px"; pop.style.right = Math.max(12, innerWidth - r.right - 96) + "px"; pop.classList.add("open"); o.setAttribute("aria-expanded", "true"); bs.find(b => b.tabIndex === 0).focus({ preventScroll: true }); }); });
    addEventListener("click", e => { if (!pop.contains(e.target)) close(); });
    addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    addEventListener("scroll", () => { if (pop.classList.contains("open")) { pop.classList.remove("open"); from && from.setAttribute("aria-expanded", "false"); } }, { passive: true });
  }
})();
