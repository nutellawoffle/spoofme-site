/* SpoofMe · downloads, free trial and checkout. One script for both looks. */
(() => {
  "use strict";
  /* the lines to edit: your repository, and Paddle's public token and prices */
  const REPO = "nutellawoffle/spoof-me";
  const PADDLE_TOKEN = "live_b0f5abadd011a5f28bdac130afd";
  const PRICE = { month: "pri_01m9cd1n91rc9htkh8va9d07tz", year: "pri_01m9cd6w4e5xgvegx2wvec7d3y" };

  const $ = id => document.getElementById(id), all = q => [...document.querySelectorAll(q)];
  const classic = document.documentElement.dataset.look === "classic", ua = navigator.userAgent;
  const onPhone = /iPhone|iPod|Android.+Mobile/i.test(ua) || (/iPad|Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const myOS = onPhone ? "ios" : /Windows/i.test(ua) ? "win" : "mac";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- downloads ---------- */
  const base = `https://github.com/${REPO}/releases/latest/download/`;
  const files = { AppleSilicon: "SpoofMe-macOS-AppleSilicon.dmg", Intel: "SpoofMe-macOS-Intel.dmg", win: "SpoofMe-Windows-Setup.exe" };
  const ipa = `https://github.com/${REPO}/releases/download/ios-latest/SpoofMe-iPhone.ipa`;
  const iloader = "https://github.com/nab138/iloader/releases/latest/download/" + (/Windows/i.test(ua) ? "iloader-windows-x64.msi" : "iloader-darwin-universal.dmg");
  let arch = "AppleSilicon", release = null;
  const has = n => !release || release.assets.some(x => x.name === n);
  // Intel Mac apps also run on Apple silicon (through Rosetta), so fall back to that build if needed.
  const macFile = a => a === "AppleSilicon" && !has(files.AppleSilicon) && has(files.Intel) ? files.Intel : files[a];
  const urlFor = os => os === "ios" ? ipa : base + (os === "win" ? files.win : macFile(arch));
  const meta = (n, t) => { const a = release && release.assets.find(x => x.name === n); return a ? `${release.tag_name} · ${(a.size / 1048576).toFixed(0)} MB · ${t}` : t; };
  function links() {
    if ($("macBtn")) $("macBtn").href = urlFor("mac");
    if ($("winBtn")) $("winBtn").href = urlFor("win");
    all(".dl-mac").forEach(a => a.href = base + macFile("AppleSilicon"));
    all(".dl-win").forEach(a => a.href = urlFor("win"));
    if ($("macMeta")) $("macMeta").textContent = meta(macFile(arch), arch === "Intel" ? "Intel Macs · macOS 12 or later" : "M1 and newer · macOS 12 or later");
    if ($("winMeta")) $("winMeta").textContent = meta(files.win, classic ? "Windows 10 or 11, 64-bit" : "One installer");
  }
  const setArch = a => { arch = a; all("[data-arch]").forEach(x => x.setAttribute("aria-checked", x.dataset.arch === a)); links(); };
  all("[data-arch]").forEach(b => b.addEventListener("click", () => setArch(b.dataset.arch)));
  links();
  /* the iPhone app is downloaded on a computer and goes onto the iPhone with a cable: say so on every iPhone button */
  all(".dl-ios").forEach(a => { const t = [...a.childNodes].reverse().find(n => n.nodeType === 3 && n.textContent.trim()); if (t) t.textContent = onPhone ? "Send to my computer" : "Download on this computer"; });
  all(".dl-ios-note").forEach(e => e.textContent = onPhone ? "It's installed from a Mac or PC, so this sends the link to your computer." : "Press it here, not on your iPhone. A cable and a free tool do the rest.");
  const steps = document.querySelector(".after-steps");           // classic only
  if (steps) {
    const showOS = os => { steps.dataset.os = os; all(".mini-seg button").forEach(b => b.setAttribute("aria-selected", b.dataset.os === os)); };
    all(".mini-seg button").forEach(b => b.addEventListener("click", () => showOS(b.dataset.os)));
    $("winBtn").addEventListener("click", () => showOS("win")); $("macBtn").addEventListener("click", () => showOS("mac"));
  }
  /* version and size, asked for only when the download section is close */
  let asked = false;
  const askRelease = () => { if (asked) return; asked = true; fetch(`https://api.github.com/repos/${REPO}/releases/latest`).then(r => r.ok ? r.json() : null).then(j => { if (j && j.assets) { release = j; links(); } }).catch(() => {}); };
  const near = (el, fn) => { if (!el) return; if (!("IntersectionObserver" in window)) return fn(); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: "900px" }).observe(el); };
  near($("download"), askRelease);

  /* ---------- prices: rupees in India, US dollars elsewhere, then Paddle's real local price ---------- */
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const india = /^Asia\/(Kolkata|Calcutta)$/.test(tz) || /-IN$/i.test(navigator.language || "");
  const P = india ? { zero: "₹0", month: "₹499", year: "₹3,499", each: "₹292", save: "Save 42%", methods: "UPI, card, PayPal or Apple Pay" }
                  : { zero: "$0", month: "$9", year: "$49.99", each: "$4.17", save: "Save 54%", methods: "Card, PayPal or Apple Pay" };
  const ym = () => `About ${P.each} a month`;

  /* ---------- the sheet ---------- */
  const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const done = '<div class="check"><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="40"/><path d="M26 43l11 11 21-23"/></svg></div>';
  const wrap = document.createElement("div"); wrap.className = "sheet-wrap"; wrap.id = "startSheet"; wrap.setAttribute("aria-hidden", "true");
  wrap.innerHTML = `<style>.sheet-wrap [hidden]{display:none!important}.sheet-wrap:not(.open){visibility:hidden;transition:visibility 0s .45s}
  .osp{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  .osp button{appearance:none;cursor:pointer;font:inherit;color:inherit;border:0;border-radius:20px;padding:13px 14px;display:flex;align-items:center;gap:12px;text-align:left;transition:background .25s,box-shadow .25s,transform .3s}
  .osp button:active{transform:scale(.98)} .osp svg{width:32px;height:32px;flex:none;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
  .osp b{display:block;font-weight:600;font-size:17px;line-height:1.2;letter-spacing:-.025em} .osp small{display:block;font-size:13px;line-height:1.3;margin-top:1px}
  .osn{font-size:15px;line-height:1.45;margin:10px 0 16px;padding:11px 18px;border-radius:16px;text-align:center;text-wrap:balance} .osn b{font-weight:600}
  .osn button{appearance:none;border:0;background:none;padding:0;font:inherit;font-weight:500;cursor:pointer;text-decoration:underline;text-underline-offset:.16em;white-space:nowrap}
  ${classic ? `.osp button{border:1px solid var(--line);background:rgba(255,255,255,.02)} .osp button:hover{border-color:#3a3a44} .osp button[aria-checked="true"]{border-color:var(--mint);background:rgba(139,240,200,.08)} .osp [aria-checked="true"] svg{color:var(--mint)} .osp small,.osn{color:var(--muted)} .osn b{color:var(--text)} .osn button{color:var(--mint)} .osn.ios{background:rgba(160,140,255,.1)} .osn.ios b{color:#CFC4FF} .sheet-wrap .sheet-head{margin-bottom:18px}`
  : `.osp button{background:var(--mist)} .osp button:hover{background:#ECECF0} .osp button[aria-checked="true"]{background:#fff;box-shadow:inset 0 0 0 2px var(--ink)} .osp small,.osn{color:var(--soft)} .osn b{color:var(--ink)} .osn button{color:var(--go)} .osn.ios{background:#E4FAF1;color:#2B5A49} .sheet-wrap .sheet-head{margin-bottom:20px}`}
  @media(max-width:720px){.osp{gap:8px} .osp button{flex-direction:column;gap:5px;padding:12px 6px 11px;text-align:center;border-radius:18px} .osp svg{width:30px;height:30px} .osp b{font-size:16px} .osp small{font-size:12px} .osn{font-size:14.5px;padding:11px 14px;margin-bottom:12px} .choice.trial ul{display:none} .choice.trial .btn{margin-top:14px} .sheet-in{padding-top:28px!important} .sheet-wrap .sheet-head{margin-bottom:14px} .sheet-head h3{padding:0 34px}}
  @media(max-height:790px) and (min-width:721px){.sheet-in{padding-top:28px!important;padding-bottom:18px!important} .sheet-wrap .sheet-head{margin-bottom:14px} .choice ul{display:none!important} .choice .grow{min-height:16px} .choice{padding-top:18px!important;padding-bottom:18px!important} .sheet-wrap .sheet-foot{margin-top:12px}}</style>
  <div class="sheet-bg" data-close></div>
  <div class="ssheet" role="dialog" aria-modal="true" aria-labelledby="sheetTitle">
    <div class="sheet-in">
      <button class="sheet-x" data-close aria-label="Close"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13"/></svg></button>
      <div class="confetti" id="confetti" aria-hidden="true"></div>
      <div class="sheet-stage" data-stage="choose">
        <div class="sheet-head">
          <span class="os-pill" id="sheetOS" hidden>Your SpoofMe membership</span>
          <h3 id="sheetTitle">Pick your SpoofMe.</h3>
          <p id="sheetLead">Free for 24 hours, then it needs a membership: <span data-p="month"></span>/month or <span data-p="year"></span>/year. One covers your computer and your iPhone.</p>
        </div>
        <div class="osp" id="osPick" role="radiogroup" aria-label="Which version of SpoofMe?">
          <button type="button" role="radio" data-os="mac"><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="6" y="7" width="20" height="13.5" rx="2"/><path d="M2.500 24.500h27"/></svg><span><b>Mac</b><small>Runs on your Mac</small></span></button>
          <button type="button" role="radio" data-os="win"><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="5.500" width="24" height="16" rx="2"/><path d="M16 21.500v5M10.500 26.500h11"/></svg><span><b>Windows</b><small>Runs on your PC</small></span></button>
          <button type="button" role="radio" data-os="ios"><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="9.500" y="3.500" width="13" height="25" rx="3.500"/><path d="M14.500 6.800h3"/></svg><span><b>iPhone</b><small>Installed from a computer</small></span></button>
        </div>
        <p class="osn" id="osNote" aria-live="polite"></p>
        <div class="choices">
          <div class="choice trial">
            <span class="ctag"><i></i>${classic ? "FREE · 24 HOURS" : "Free for 24 hours"}</span>
            <h4>Start free trial</h4>
            <p class="d">Every feature, no credit card. When your free day ends, SpoofMe asks if you'd like to subscribe.</p>
            <ul><li>${tick}Set any location, anywhere</li><li>${tick}Travel mode with custom speed</li><li>${tick}Nothing to pay, nothing to cancel</li></ul>
            <div class="grow"></div>
            <a class="btn ghostbtn big" id="trialGo" href="#"></a>
          </div>
          <div class="choice pro">
            <span class="ctag"><i></i>${classic ? "MEMBERSHIP" : "Membership"}</span>
            <h4>Buy it now</h4>
            <div class="mini-bill" role="radiogroup" aria-label="Billing"><span class="mpill" aria-hidden="true"></span>
              <button role="radio" aria-checked="true" data-mplan="month">Monthly</button><button role="radio" aria-checked="false" data-mplan="year">Yearly · <span data-p="save"></span></button></div>
            <div class="sheet-price"><b id="sheetAmt"></b><span id="sheetPer">/ month</span></div>
            <p class="sheet-sub" id="sheetSub">Cancel anytime.</p>
            <ul><li>${tick}No waiting, unlocked from the start</li><li>${tick}<span data-p="methods"></span></li></ul>
            <div class="grow"></div>
            <button class="btn primary big" id="buyGo">Continue to checkout</button>
          </div>
        </div>
        <p class="sheet-foot">Secure checkout by Paddle · <a href="/terms">Terms</a> · <a href="/refunds">14-day refunds</a></p>
      </div>
      <div class="sheet-stage hide" data-stage="paying"><div class="pay-wait"><div class="spin"></div><p id="payMsg" role="status">Opening secure checkout…</p></div></div>
      <div class="sheet-stage hide" data-stage="trial"><div class="done">${done}
        <h3 id="trialTitle">Your free day starts now.</h3>
        <p id="trialText">Your download has started. The 24-hour clock begins the first time you open SpoofMe.</p>
        <div class="code" id="linkBox" hidden><span id="linkText"></span><button id="linkCopy">Copy</button></div>
        <div class="steps3" id="trialSteps"></div>
        <a class="guide-link" id="trialGuide" href="/how-to" target="_blank" rel="noopener">Stuck? See every step with pictures <span aria-hidden="true">→</span></a>
        <div class="done-row"><a class="btn ghostbtn" id="trialAgain" href="#">Download didn't start?</a><a class="btn ghostbtn" id="trialIntel" href="#" hidden>Using an Intel Mac?</a><button class="btn primary" data-close>Got it</button></div>
      </div></div>
      <div class="sheet-stage hide" data-stage="thanks"><div class="done">${done}
        <h3 id="thanksTitle">Welcome to SpoofMe. Thank you!</h3>
        <p id="thanksText">Your membership is active. A receipt is on its way to your email.</p>
        <div class="code"><span id="codeText">txn_…</span><button id="codeCopy">Copy</button></div>
        <div class="steps3" id="thanksSteps"></div>
        <div class="done-row"><a class="btn primary" id="thanksDl" href="#">Download SpoofMe</a><button class="btn ghostbtn" data-close>Close</button></div>
      </div></div>
    </div>
  </div>`;
  document.body.appendChild(wrap);

  const sheet = wrap.querySelector(".ssheet"), params = new URLSearchParams(location.search);
  const fromApp = params.get("buy") === "1";                       // opened by the app: spoofme.net/buy?device=…
  const deviceId = (params.get("device") || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
  let plan = params.get("plan") === "year" ? "year" : "month", os = myOS, href = urlFor(myOS), lastFocus = null, asleep = [];

  function paint() {
    wrap.querySelectorAll("[data-p]").forEach(e => e.textContent = P[e.dataset.p]);
    $("sheetAmt").textContent = P[plan]; $("sheetSub").textContent = plan === "year" ? ym() + " · cancel anytime" : "Cancel anytime.";
    if (!classic) all("[data-price]").forEach(e => { const k = e.dataset.price, v = k === "ym" ? ym() : P[k]; if (v) e.textContent = v; });
  }
  addEventListener("spoof:prices", e => { Object.assign(P, e.detail.sheet); paint(); });
  paint();

  /* which version: all three stay in view, the visitor's own computer is only the starting point */
  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" width="16" height="16" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
  const osb = [...$("osPick").querySelectorAll("button")], later = onPhone ? " We'll send the link to your computer." : "";
  const note = {
    mac: () => `Runs on your Mac and changes your iPhone's location from there.${later || (arch === "Intel" ? " This is the Intel version." : " For Apple silicon, M1 and newer.") + ` <button type="button" data-flip>${arch === "Intel" ? "Newer Mac?" : "Older Intel Mac?"}</button>`}`,
    win: () => `Runs on your Windows 10 or 11 PC and changes your iPhone's location from there.${later}`,
    ios: () => onPhone ? "<b>You can't install this one from your phone.</b> It goes on from a Mac or PC with a cable, so we'll send the link to your computer." : "<b>Download it here on your computer, not on your iPhone.</b> Then plug in your iPhone, and a free tool called iloader puts SpoofMe on it."
  };
  function pick(o) {
    os = o; href = urlFor(o); osb.forEach(b => { const on = b.dataset.os === o; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; });
    $("osNote").innerHTML = note[o](); $("osNote").classList.toggle("ios", o === "ios");
    $("trialGo").innerHTML = onPhone ? "Send it to my computer" : arrow + (o === "ios" ? "Download on this computer" : "Download &amp; start trial");
  }
  osb.forEach((b, i) => { b.addEventListener("click", () => pick(b.dataset.os)); b.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 2 }[e.key]; if (d) { e.preventDefault(); const n = osb[(i + d) % 3]; pick(n.dataset.os); n.focus(); } }); });
  $("osNote").addEventListener("click", e => { if (e.target.closest("[data-flip]")) { setArch(arch === "Intel" ? "AppleSilicon" : "Intel"); pick("mac"); } });
  pick(myOS);

  /* monthly or yearly */
  const bill = wrap.querySelector(".mini-bill"), mp = bill.querySelector(".mpill"), mb = [...bill.querySelectorAll("button")];
  const placeM = () => { const b = mb.find(x => x.dataset.mplan === plan); if (!b.offsetWidth) return; mp.style.width = b.offsetWidth + "px"; mp.style.transform = `translateX(${b.offsetLeft - 3}px)`; };
  function setPlan(p, animate = true) {
    plan = p; mb.forEach(b => b.setAttribute("aria-checked", b.dataset.mplan === p)); placeM();
    const amt = $("sheetAmt"), apply = () => { paint(); $("sheetPer").textContent = p === "year" ? "/ year" : "/ month"; amt.classList.remove("swap"); };
    if (animate) { amt.classList.add("swap"); setTimeout(apply, 160); } else apply();
  }
  mb.forEach(b => b.addEventListener("click", () => setPlan(b.dataset.mplan)));

  /* stages */
  function stage(name) {
    const a = wrap.querySelector(".sheet-stage:not(.hide)"), b = wrap.querySelector(`[data-stage="${name}"]`); if (a === b) return;
    const show = () => { b.classList.remove("hide", "enter"); void b.offsetWidth; b.classList.add("enter"); sheet.scrollTop = 0; };
    if (a) { a.classList.add("leave"); setTimeout(() => { a.classList.add("hide"); a.classList.remove("leave"); show(); }, 260); } else show();
  }

  /* open and close, growing out of the button that was tapped */
  function open(from) {
    lastFocus = document.activeElement; askRelease(); loadPaddle().then(preview).catch(() => {});
    if (from && from.getBoundingClientRect) {
      const r = from.getBoundingClientRect(), w = Math.min(860, innerWidth - 40), h = Math.min(sheet.scrollHeight || 600, innerHeight - 40);
      sheet.style.setProperty("--ox", r.left + r.width / 2 - (innerWidth - w) / 2 + "px"); sheet.style.setProperty("--oy", r.top + r.height / 2 - (innerHeight - h) / 2 + "px");
    }
    wrap.querySelectorAll(".sheet-stage").forEach(s => s.classList.toggle("hide", s.dataset.stage !== "choose")); sheet.scrollTop = 0;
    wrap.classList.add("open"); wrap.setAttribute("aria-hidden", "false"); document.body.classList.add("sheet-lock");
    asleep = [...document.body.children].filter(e => e !== wrap && !e.inert && !/^(SCRIPT|STYLE)$/.test(e.tagName)); asleep.forEach(e => e.inert = true);
    requestAnimationFrame(() => { placeM(); setTimeout(placeM, 350); });
    setTimeout(() => sheet.querySelector(".sheet-x").focus({ preventScroll: true }), 60);
  }
  function close() {
    wrap.classList.remove("open"); wrap.setAttribute("aria-hidden", "true"); document.body.classList.remove("sheet-lock"); asleep.forEach(e => e.inert = false); asleep = [];
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  wrap.addEventListener("click", e => { if (e.target.closest("[data-close]")) close(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && wrap.classList.contains("open")) close(); });

  /* every download button opens the sheet first */
  const osOf = a => a.classList.contains("dl-auto") ? myOS : a.classList.contains("dl-ios") ? "ios" : a.id === "winBtn" || a.classList.contains("dl-win") ? "win" : "mac";
  const start = (which, from, lean = "trial") => { pick(which); wrap.dataset.lean = lean; open(from); };
  all("#macBtn, #winBtn, .dl-mac, .dl-win, .dl-ios, .dl-auto").forEach(a => a.addEventListener("click", e => { e.preventDefault(); start(osOf(a), a); }, true));
  all("[data-buy]").forEach(b => b.addEventListener("click", () => { setPlan(b.dataset.buy, false); start(myOS, b, "buy"); }));
  all('.price-card a[href="#download"]').forEach(a => a.addEventListener("click", e => { e.preventDefault(); const pl = document.querySelector('.billing button[aria-checked="true"]'); if (pl) setPlan(pl.dataset.plan, false); start(myOS, a); }, true));

  /* what to do next, for each device */
  const list = l => l.map((t, i) => `<div><b>${i + 1}</b><span>${t}</span></div>`).join("");
  const guide = () => "/how-to#" + (os === "ios" ? "iphone" : os === "win" ? "windows" : "mac");
  const install = () => os === "ios"
    ? [`On your computer, get <strong><a href="${iloader}">iloader</a></strong> (free), plug in your iPhone and choose <strong>Import IPA › SpoofMe-iPhone.ipa</strong>.`, "On your iPhone, turn on <strong>LocalDevVPN</strong> (or WireGuard) and open SpoofMe.", "Tap <strong>Pair this iPhone</strong>, then in <strong>Settings › Privacy &amp; Security › Developer Mode</strong> tap <strong>Pair with SpoofMe</strong> and type the code. Then pick a place."]
    : os === "win"
    ? ["Open <strong>SpoofMe-Windows-Setup.exe</strong>. If a blue \"Windows protected your PC\" box appears, click <strong>More info › Run anyway</strong>.", "Plug in your iPhone with a cable and tap <strong>Trust</strong>.", "Follow the setup checklist in SpoofMe, then pick a place."]
    : ["Open the downloaded file and drag <strong>SpoofMe</strong> into Applications, then open it.", "If macOS says <strong>\"SpoofMe\" Not Opened</strong>, click Done. Open <strong>System Settings › Privacy &amp; Security</strong>, scroll down, click <strong>Open Anyway</strong> and confirm. You only do this once.", "Plug in your iPhone with a cable, tap <strong>Trust</strong> and follow the checklist in SpoofMe."];
  const fetchFile = u => { const a = document.createElement("a"); a.href = u; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); };
  const copy = (text, btn) => { const ok = () => { btn.textContent = "Copied"; setTimeout(() => btn.textContent = "Copy", 1600); }; if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok).catch(() => {}); };

  /* on a phone, a Mac or Windows file is no use: hand the link over to the computer instead */
  function handOver() {
    const url = "https://spoofme.net" + guide();
    if (navigator.share) navigator.share({ title: "SpoofMe", text: "Set up SpoofMe on my computer", url }).catch(() => {});
    $("trialTitle").textContent = "Next, your computer."; $("trialText").textContent = os === "ios" ? "The iPhone app is installed from a Mac or PC, with a cable. Open this link there:" : `SpoofMe runs on your ${os === "win" ? "PC" : "Mac"}. Open this link there:`;
    $("linkBox").hidden = false; $("linkText").textContent = url.replace("https://", ""); $("trialGuide").style.display = "none";
    $("trialSteps").innerHTML = list([os === "ios" ? "Open the link on your computer and download SpoofMe for iPhone there." : "Open the link on your computer and download SpoofMe.", os === "ios" ? "Plug in your iPhone. A free tool called iloader puts SpoofMe on it, step by step with pictures." : "Plug in your iPhone and follow the steps, with pictures.", "Your 24 free hours begin the first time you open SpoofMe."]);
    $("trialAgain").textContent = "Read the steps here"; $("trialAgain").href = guide();
    stage("trial");
  }
  $("linkCopy").addEventListener("click", () => copy("https://" + $("linkText").textContent, $("linkCopy")));
  $("trialGo").addEventListener("click", e => {
    e.preventDefault(); if (onPhone) return handOver();
    $("trialTitle").textContent = os === "ios" ? "Now put it on your iPhone." : "Your free day starts now.";
    $("trialText").textContent = os === "ios" ? "SpoofMe-iPhone.ipa is downloading to this computer. Don't open it here: iloader puts it on your iPhone. Your 24 hours begin the first time you open SpoofMe." : "Your download has started. The 24-hour clock begins the first time you open SpoofMe.";
    fetchFile(href); $("trialSteps").innerHTML = list(install()); $("trialGuide").href = guide(); $("trialAgain").href = href;
    $("trialIntel").hidden = !(os === "mac" && arch === "AppleSilicon"); $("trialIntel").href = base + files.Intel; stage("trial");
  });

  function confetti() {
    if (calm) return; const box = $("confetti"), col = ["#8BF0C8", "#A08CFF", classic ? "#EDEDEF" : "#FFC7BE", "#2FCF97"]; box.innerHTML = "";
    for (let i = 0; i < 70; i++) { const c = document.createElement("i"), s = c.style; s.left = Math.random() * 100 + "%"; s.background = col[i % 4]; s.setProperty("--dx", Math.random() * 160 - 80 + "px"); s.setProperty("--r", Math.random() * 720 - 360 + "deg"); s.animationDuration = 1.6 + Math.random() * 1.6 + "s"; s.animationDelay = Math.random() * .5 + "s"; s.width = 5 + Math.random() * 5 + "px"; box.appendChild(c); }
    setTimeout(() => box.innerHTML = "", 4200);
  }
  function thanks(txn) {
    $("codeText").textContent = txn || "Check your receipt email"; $("codeCopy").style.display = txn ? "" : "none";
    const dl = $("thanksDl");
    if (fromApp) {
      $("thanksTitle").textContent = "You're in. Thank you!"; $("thanksText").textContent = "Your membership is active. Head back to SpoofMe: it unlocks by itself within a few seconds.";
      $("thanksSteps").innerHTML = list(["Switch back to the SpoofMe app.", "Wait a moment for it to unlock. If it doesn't, choose <strong>I already bought it</strong> and paste the code above."]); dl.style.display = "none";
    } else {
      $("thanksSteps").innerHTML = list(os === "ios" ? [install()[0], "In SpoofMe on your iPhone, open <strong>Settings › Enter code from receipt</strong> and paste the code above.", "Pair your iPhone and pick a place."] : [install()[0], "In SpoofMe, click <strong>I already bought it</strong> and paste the code above.", "Plug in your iPhone and pick a place."]);
      dl.textContent = onPhone ? "Send the link to my computer" : os === "ios" ? "Download on this computer" : "Download SpoofMe"; dl.href = href; dl.style.display = "";
    }
    stage("thanks"); setTimeout(confetti, 350);
  }
  $("codeCopy").addEventListener("click", () => copy($("codeText").textContent, $("codeCopy")));
  $("thanksDl").addEventListener("click", e => { e.preventDefault(); if (onPhone) { const url = "https://spoofme.net" + guide(); if (navigator.share) navigator.share({ title: "SpoofMe", url }).catch(() => {}); else copy(url, $("thanksDl")); } else fetchFile(href); });

  /* ---------- Paddle: loaded only when someone is close to buying ---------- */
  let coming = null, ready = false, asked2 = false;
  function loadPaddle() {
    return coming || (coming = new Promise((ok, no) => { if (window.Paddle) return ok(); const s = document.createElement("script"); s.src = "https://cdn.paddle.com/paddle/v2/paddle.js"; s.onload = ok; s.onerror = () => { coming = null; no(new Error("Paddle did not load")); }; document.head.appendChild(s); }));
  }
  function init() {
    if (ready || !window.Paddle) return ready;
    try {
      Paddle.Initialize({ token: PADDLE_TOKEN, eventCallback: ev => {
        if (!ev || !ev.name) return;
        if (ev.name === "checkout.loaded") $("payMsg").textContent = "Checkout is open.";
        if (ev.name === "checkout.closed" && wrap.classList.contains("open") && !wrap.dataset.paid) stage("choose");
        if (ev.name === "checkout.completed") { wrap.dataset.paid = "1"; const txn = ev.data && (ev.data.transaction_id || ev.data.id); setTimeout(() => { try { Paddle.Checkout.close(); } catch (e) {} if (!wrap.classList.contains("open")) open(); thanks(txn); }, 1400); }
      } });
      ready = true;
    } catch (e) { console.warn("Paddle init failed", e); }
    return ready;
  }
  $("buyGo").addEventListener("click", () => {
    $("payMsg").textContent = "Opening secure checkout…"; stage("paying");
    const custom = { source: fromApp ? "app" : "website" }; if (deviceId) custom.device_id = deviceId;
    loadPaddle().then(() => {
      if (!init()) throw new Error("init");
      Paddle.Checkout.open({ items: [{ priceId: PRICE[plan], quantity: 1 }], customData: custom, settings: { displayMode: "overlay", theme: classic ? "dark" : "light", locale: "en", allowLogout: true, showAddDiscounts: false } });
    }).catch(() => { $("payMsg").textContent = "Checkout couldn't load. Check your connection, or email support@spoofme.net."; });
  });
  /* the visitor's real local price, the same one checkout will show */
  function preview() {
    if (asked2 || !init() || !Paddle.PricePreview) return; asked2 = true;
    Paddle.PricePreview({ items: [{ priceId: PRICE.month, quantity: 1 }, { priceId: PRICE.year, quantity: 1 }] }).then(r => {
      const d = r && r.data; if (!d || !d.details) return;
      const cur = d.currencyCode, li = d.details.lineItems || [], get = id => li.find(x => x.price && x.price.id === id), m = get(PRICE.month), y = get(PRICE.year); if (!m || !y || !cur) return;
      const fd = new Intl.NumberFormat("en", { style: "currency", currency: cur }).resolvedOptions().maximumFractionDigits, num = x => Number(x.totals.total) / Math.pow(10, fd);
      const fmt = v => new Intl.NumberFormat(cur === "INR" ? "en-IN" : "en-US", { style: "currency", currency: cur, minimumFractionDigits: v % 1 ? fd : 0, maximumFractionDigits: fd }).format(v);
      const mv = num(m), yv = num(y), inr = cur === "INR"; if (!(mv > 0 && yv > 0)) return;
      const each = fmt(inr ? Math.round(yv / 12) : Math.round(yv / 12 * 100) / 100), save = "Save " + Math.round((1 - yv / (12 * mv)) * 100) + "%", month = fmt(mv), year = fmt(yv);
      dispatchEvent(new CustomEvent("spoof:prices", { detail: { inr, main: { month, year, save, perYearMonth: `About ${each} a month, billed yearly.`, methods: (inr ? "UPI, credit" : "credit") + " or debit card, PayPal or Apple Pay" }, sheet: { zero: fmt(0), month, year, save, each, methods: (inr ? "UPI, card" : "Card") + ", PayPal or Apple Pay" } } }));
    }).catch(e => console.warn("Price preview failed", e));
  }
  const pre = () => loadPaddle().then(preview).catch(() => {});
  near($("pricing"), pre);

  /* ---------- arriving with a link ---------- */
  setPlan(plan, false);
  const soon = fn => { if (document.readyState === "complete") setTimeout(fn, 500); else addEventListener("load", () => setTimeout(fn, 700)); };
  if (params.get("_ptxn")) loadPaddle().then(init).catch(() => {});  // Paddle opens this checkout by itself
  const get = params.get("get"); if (get === "ios" || get === "mac" || get === "win") soon(() => start(get, null));
  if (fromApp) {
    $("sheetOS").hidden = false; $("osPick").hidden = $("osNote").hidden = true; $("sheetTitle").textContent = "Keep SpoofMe going."; $("sheetLead").textContent = "Your free day is over. Pick a plan and you're back in seconds.";
    wrap.querySelector(".choice.trial").style.display = "none"; const c = wrap.querySelector(".choices"); c.style.gridTemplateColumns = "minmax(0, 460px)"; c.style.justifyContent = "center";
    wrap.dataset.lean = "buy"; soon(() => open(null));
  }
})();
