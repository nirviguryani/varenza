// VARENZA site scripts. Plain JavaScript, no libraries.
// Instagram handle (without @). Change it here if the page name ever changes.
const IG_HANDLE = "its.varenza";

(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* 1. Instagram links */
  if (IG_HANDLE) {
    $$("[data-ig]").forEach(function (a) { a.href = "https://www.instagram.com/" + IG_HANDLE + "/"; });
    $$("[data-handle]").forEach(function (s) { s.textContent = "@" + IG_HANDLE; });
  }

  /* 2. Click sound, made with the browser's Web Audio (no audio file needed) */
  var muted = false;
  try { muted = localStorage.getItem("vz-sound") === "off"; } catch (e) {}
  var actx;
  function click() {
    if (muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      var t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(900, t);
      o.frequency.exponentialRampToValueAtTime(260, t + 0.07);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      o.connect(g); g.connect(actx.destination);
      o.start(t); o.stop(t + 0.1);
    } catch (e) {}
  }
  var ON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>';
  var OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>';
  var snd = document.createElement("button");
  snd.type = "button"; snd.className = "snd";
  function paintSnd() {
    snd.innerHTML = muted ? OFF : ON;
    snd.setAttribute("aria-label", muted ? "Turn click sound on" : "Turn click sound off");
  }
  snd.addEventListener("click", function () {
    muted = !muted;
    try { localStorage.setItem("vz-sound", muted ? "off" : "on"); } catch (e) {}
    paintSnd(); click();
  });
  paintSnd(); document.body.appendChild(snd);

  /* 3. Pixel dissolve page transition */
  var cv, cx, cells, CELL = 44;
  function setupCanvas() {
    cv = document.createElement("canvas"); cv.className = "px";
    cv.width = window.innerWidth; cv.height = window.innerHeight;
    cx = cv.getContext("2d"); document.body.appendChild(cv);
    var cols = Math.ceil(cv.width / CELL), rows = Math.ceil(cv.height / CELL);
    cells = [];
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) cells.push([c, r]);
    for (var i = cells.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = cells[i]; cells[i] = cells[j]; cells[j] = t; }
  }
  function fillCell(i) { cx.fillStyle = i % 9 === 0 ? "#6B1D2C" : "#10281F"; cx.fillRect(cells[i][0] * CELL, cells[i][1] * CELL, CELL + 1, CELL + 1); }
  function clearCell(i) { cx.clearRect(cells[i][0] * CELL, cells[i][1] * CELL, CELL + 1, CELL + 1); }
  function dissolveOut(done) {
    setupCanvas();
    var start = performance.now(), dur = 520, n = 0;
    (function step(now) {
      var p = Math.min(1, (now - start) / dur), upto = Math.floor(p * cells.length);
      for (; n < upto; n++) fillCell(n);
      if (p < 1) requestAnimationFrame(step); else done();
    })(start);
  }
  function dissolveIn() {
    setupCanvas();
    for (var i = 0; i < cells.length; i++) fillCell(i);
    document.documentElement.classList.remove("px-in");
    var start = performance.now(), dur = 600, n = 0;
    (function step(now) {
      var p = Math.min(1, (now - start) / dur), upto = Math.floor(p * cells.length);
      for (; n < upto; n++) clearCell(n);
      if (p < 1) requestAnimationFrame(step); else if (cv.parentNode) cv.parentNode.removeChild(cv);
    })(start);
  }
  var flagged = false;
  try { flagged = !!sessionStorage.getItem("vz-px"); sessionStorage.removeItem("vz-px"); } catch (e) {}
  if (flagged && !reduce) dissolveIn(); else document.documentElement.classList.remove("px-in");
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) { $$("canvas.px").forEach(function (c) { c.remove(); }); document.documentElement.classList.remove("px-in"); }
  });
  function norm(p) { return p.replace(/index\.html$/, ""); }
  document.addEventListener("click", function (e) {
    var el = e.target.closest("a[href], button");
    if (!el || el === snd) return;
    click();
    if (el.tagName !== "A" || reduce || e.metaKey || e.ctrlKey || e.shiftKey || el.target === "_blank") return;
    var url;
    try { url = new URL(el.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (norm(url.pathname) === norm(location.pathname)) return; // same page: normal scroll
    e.preventDefault();
    try { sessionStorage.setItem("vz-px", "1"); } catch (err) {}
    var go = function () { location.href = url.href; };
    dissolveOut(go);
    setTimeout(go, 1300);
  });

  /* 4. Opening reveal on the home page: the framed logo grows into the hero */
  var intro = $(".intro"), root = document.documentElement;
  if (intro && root.classList.contains("intro-on")) {
    try { sessionStorage.setItem("vz-intro", "1"); } catch (e) {}
    var end = function () { root.classList.remove("intro-on"); if (intro.parentNode) intro.parentNode.removeChild(intro); };
    setTimeout(function () { intro.classList.add("go"); }, 1900);
    setTimeout(function () { intro.classList.add("done"); }, 3000);
    setTimeout(end, 3600);
    intro.addEventListener("click", end);
  } else if (intro) { intro.remove(); }

  /* 5. Reviews: reveal one by one, and arrows for the carousel */
  var rv = $$(".rv");
  if (rv.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en, i) {
        if (en.isIntersecting) { setTimeout(function () { en.target.classList.add("in"); }, i * 140); io.unobserve(en.target); }
      });
    }, { threshold: 0.2 });
    rv.forEach(function (r) { io.observe(r); });
  } else { rv.forEach(function (r) { r.classList.add("in"); }); }
  $$(".rv-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = $(".rv-track");
      t.scrollBy({ left: (b.classList.contains("next") ? 1 : -1) * t.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
    });
  });
  window.addEventListener("load", function () {
    var w = $(".rv-wrap"), em = $(".rv-empty");
    if (w && !$$(".rv").length) { w.hidden = true; if (em) em.hidden = false; }
  });

  /* 6. The little illustrated girl follows the cursor (laptops). On phones she stands at the end of the first screen. */
  if (window.matchMedia("(pointer: fine)").matches && !reduce) {
    var probe = new Image();
    probe.onload = function () {
      var g = document.createElement("img");
      g.src = probe.src; g.alt = ""; g.className = "follow"; document.body.appendChild(g);
      var mx = 0, my = 0, x = 0, y = 0, seen = false, ai = 0, ox = 78, oy = 44;
      var anchors = [[78, 44], [-124, 36], [70, -100], [-112, -84]];
      document.addEventListener("mousemove", function (e) {
        mx = e.clientX; my = e.clientY;
        if (!seen) { seen = true; x = mx; y = my; g.classList.add("on"); }
      });
      document.documentElement.addEventListener("mouseleave", function () { g.classList.remove("on"); });
      document.documentElement.addEventListener("mouseenter", function () { if (seen) g.classList.add("on"); });
      setInterval(function () { ai = Math.floor(Math.random() * anchors.length); }, 5000);
      (function tick(t) {
        var a = anchors[ai];
        ox += (a[0] - ox) * 0.03; oy += (a[1] - oy) * 0.03;
        var tx = mx + ox + Math.sin(t / 700) * 10 - 38, ty = my + oy + Math.cos(t / 900) * 8 - 38;
        tx = Math.max(4, Math.min(window.innerWidth - 80, tx)); ty = Math.max(4, Math.min(window.innerHeight - 80, ty));
        x += (tx - x) * 0.07; y += (ty - y) * 0.07;
        g.style.transform = "translate(" + x + "px," + y + "px)";
        requestAnimationFrame(tick);
      })(0);
    };
    probe.src = "images/avatar.png";
  }

  /* 7. Flower lace at the top that grows as you scroll */
  var lace = document.createElement("div");
  lace.className = "lace"; lace.setAttribute("aria-hidden", "true");
  document.body.appendChild(lace);
  function growLace() {
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var p = Math.min(1, Math.max(0, window.pageYOffset / max));
    lace.style.width = (12 + 88 * p) + "%";
  }
  window.addEventListener("scroll", growLace, { passive: true });
  window.addEventListener("resize", growLace);
  growLace();

  /* 8. Nishi side tab: click to read "Our story" in a slide-in panel */
  var tab = document.createElement("button");
  tab.type = "button"; tab.className = "nishi";
  tab.setAttribute("aria-haspopup", "dialog"); tab.setAttribute("aria-expanded", "false");
  tab.innerHTML = '<img src="images/avatar.png" alt="" onerror="this.remove()"><span>Nishi</span>';
  var back = document.createElement("div"); back.className = "story-back";
  var panel = document.createElement("aside");
  panel.className = "story-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Our story");
  panel.innerHTML = '<button type="button" class="story-close" aria-label="Close">&times;</button>' +
    '<header><img src="images/avatar.png" alt="" onerror="this.remove()"><h2>Our story</h2></header>' +
    '<p>VARENZA began with a love of arts and crafts. After falling for pipe cleaner flowers on Instagram and joining a local workshop, our founder made her first flower card and wall hanging, and knew she wanted to take it further.</p>' +
    '<p>She opened the Instagram page on 17 July 2026, and the first order soon followed. Today every bouquet and gift is handmade, and made around your idea.</p>' +
    '<p><a class="btn" href="about.html">Read the full story</a></p>';
  var bubble = document.createElement("div"); bubble.className = "nishi-bubble";
  bubble.textContent = "Hi, I'm Nishi. Tap to read our story.";
  document.body.appendChild(back); document.body.appendChild(panel); document.body.appendChild(tab); document.body.appendChild(bubble);
  function openStory() {
    panel.classList.add("on"); back.classList.add("on"); tab.classList.add("hide"); bubble.classList.remove("on");
    tab.setAttribute("aria-expanded", "true");
    var c = panel.querySelector(".story-close"); if (c) c.focus();
  }
  function closeStory() {
    panel.classList.remove("on"); back.classList.remove("on"); tab.classList.remove("hide");
    tab.setAttribute("aria-expanded", "false"); tab.focus();
  }
  tab.addEventListener("click", openStory);
  back.addEventListener("click", function () { click(); closeStory(); });
  panel.querySelector(".story-close").addEventListener("click", closeStory);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel.classList.contains("on")) closeStory(); });
  var shown = false;
  try { shown = !!sessionStorage.getItem("vz-bubble"); } catch (e) {}
  if (!shown) {
    var wait = (intro && root.classList.contains("intro-on")) ? 6500 : 3000;
    setTimeout(function () { if (!panel.classList.contains("on")) bubble.classList.add("on"); try { sessionStorage.setItem("vz-bubble", "1"); } catch (e) {} }, wait);
    setTimeout(function () { bubble.classList.remove("on"); }, wait + 5000);
  }
})();
