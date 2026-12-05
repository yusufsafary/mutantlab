document.addEventListener("DOMContentLoaded", function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* live UTC clock chips (header + menu overlay) */
  var clocks = document.querySelectorAll("[data-clock]");
  function tickClock() {
    var d = new Date();
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    var s = "UTC " + pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()) + ":" + pad(d.getUTCSeconds());
    clocks.forEach(function (c) { c.textContent = s; });
  }
  if (clocks.length) {
    tickClock();
    setInterval(tickClock, 1000);
  }

  /* specimen index overlay */
  var openBtn = document.getElementById("menu-open");
  var overlay = document.getElementById("menu-overlay");
  var closeBtn = document.getElementById("menu-close");
  var menuOpen = false;
  function setMenu(open) {
    if (!overlay || !openBtn) return;
    menuOpen = open;
    overlay.classList.toggle("open", open);
    overlay.setAttribute("aria-hidden", open ? "false" : "true");
    openBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("menu-locked", open);
    if (open) {
      if (closeBtn) closeBtn.focus();
    } else {
      openBtn.focus();
    }
  }
  if (openBtn && overlay) {
    openBtn.addEventListener("click", function () { setMenu(!menuOpen); });
    if (closeBtn) closeBtn.addEventListener("click", function () { setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuOpen) setMenu(false);
    });
    /* current page highlight */
    var page = window.location.pathname.split("/").pop().replace(/\.html$/, "");
    if (!page || page === "index") page = "home";
    overlay.querySelectorAll(".m-row").forEach(function (row) {
      if (row.getAttribute("data-page") === page) {
        row.classList.add("current");
        row.setAttribute("aria-current", "page");
      }
    });
  }

  /* reveal on scroll + breach meter trigger (transform/opacity only) */
  var revealTargets = document.querySelectorAll(
    ".sec-head,.card,.class-row,.step,.faq-item,.drop-panel,.breach,.facts,.timeline,.checkin,.emblem-strip,.hero-copy"
  );
  if (!reduced && "IntersectionObserver" in window && revealTargets.length) {
    var counts = new Map();
    revealTargets.forEach(function (el) {
      el.classList.add("rv");
      var parent = el.parentElement;
      var n = counts.get(parent) || 0;
      counts.set(parent, n + 1);
      el.style.transitionDelay = Math.min(n, 5) * 60 + "ms";
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("in"); });
  }

  var items = document.querySelectorAll(".faq-item");
  items.forEach(function (item) {
    var q = item.querySelector(".faq-q");
    if (!q) return;
    q.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      var plus = item.querySelector(".plus");
      if (plus) plus.textContent = open ? "−" : "+";
      q.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  var flipCards = document.querySelectorAll(".card.flip");
  flipCards.forEach(function (card) {
    function toggle() {
      card.classList.toggle("flipped");
    }
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });

  var grid = document.getElementById("specimen-grid");
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".card"));
    var fbtns = document.querySelectorAll(".fbtn[data-filter]");
    fbtns.forEach(function (b) {
      b.addEventListener("click", function () {
        fbtns.forEach(function (x) {
          x.classList.remove("active");
        });
        b.classList.add("active");
        var f = b.getAttribute("data-filter");
        cards.forEach(function (c) {
          var show = f === "all" || c.getAttribute("data-class") === f;
          c.classList.toggle("hide", !show);
        });
      });
    });
    var sbtn = document.getElementById("sort-toggle");
    var mode = "id";
    if (sbtn) {
      sbtn.addEventListener("click", function () {
        mode = mode === "id" ? "mi" : "id";
        var sorted = cards.slice().sort(function (a, b) {
          if (mode === "mi") {
            return +b.getAttribute("data-mi") - +a.getAttribute("data-mi");
          }
          return +a.getAttribute("data-id") - +b.getAttribute("data-id");
        });
        sorted.forEach(function (c) {
          grid.appendChild(c);
        });
        sbtn.textContent = mode === "mi" ? "SORT: MI HIGH TO LOW" : "SORT: LAB ID";
      });
    }
  }

  var form = document.getElementById("checkin-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = document.getElementById("checkin-status");
      if (status) {
        status.textContent =
          "Check-in opens soon. Codes are not yet issued, so no code can be verified yet. Watch X for a first code wave.";
        status.classList.add("show");
      }
    });
  }

  /* guests keypad terminal: ML-XXXX-XXXX formatting, shared by typing and keys */
  var codeInput = document.getElementById("code");
  function formatCode(raw) {
    var clean = (raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
    var out = clean.slice(0, 2);
    if (clean.length > 2) out += "-" + clean.slice(2, 6);
    if (clean.length > 6) out += "-" + clean.slice(6, 10);
    return out;
  }
  if (codeInput) {
    codeInput.addEventListener("input", function () {
      codeInput.value = formatCode(codeInput.value);
    });
  }
  var keypad = document.getElementById("keypad");
  if (keypad && codeInput) {
    var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split("");
    chars.forEach(function (ch) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "key";
      b.textContent = ch;
      b.setAttribute("aria-label", "Type " + ch);
      b.addEventListener("click", function () {
        codeInput.value = formatCode(codeInput.value + ch);
        codeInput.focus();
      });
      keypad.appendChild(b);
    });
    var del = document.createElement("button");
    del.type = "button";
    del.className = "key wide";
    del.textContent = "DELETE";
    del.addEventListener("click", function () {
      var clean = codeInput.value.replace(/[^A-Z0-9]/g, "").slice(0, -1);
      codeInput.value = formatCode(clean);
      codeInput.focus();
    });
    keypad.appendChild(del);
    var clr = document.createElement("button");
    clr.type = "button";
    clr.className = "key wide";
    clr.textContent = "CLEAR";
    clr.addEventListener("click", function () {
      codeInput.value = "";
      codeInput.focus();
    });
    keypad.appendChild(clr);
  }

  /* reduced motion: hold hero film on poster frame */
  if (reduced) {
    var hv = document.querySelector(".hero-video");
    if (hv) {
      hv.removeAttribute("autoplay");
      hv.pause();
    }
  }
});
