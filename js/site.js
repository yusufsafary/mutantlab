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

  /* current page name, shared by menu + action bar highlight */
  var page = window.location.pathname.split("/").pop().replace(/\.html$/, "");
  if (!page || page === "index") page = "home";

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
    overlay.querySelectorAll(".m-row").forEach(function (row) {
      if (row.getAttribute("data-page") === page) {
        row.classList.add("current");
        row.setAttribute("aria-current", "page");
      }
    });
  }

  /* sticky action bar: current page highlight */
  document.querySelectorAll(".actionbar a").forEach(function (a) {
    if (a.getAttribute("data-page") === page) {
      a.classList.add("current");
      a.setAttribute("aria-current", "page");
    }
  });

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

  /* faq accordion */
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

  /* hero film: full-sharpness video; tap toggles pause/play + status chip, scroll parallax.
     Autoplay is forced by script and NEVER frozen by reduced-motion (owner decision). */
  var hv = document.querySelector(".hero-video");
  var hMedia = document.querySelector(".hero-media");
  var hStamp = document.querySelector(".hero-stamp");
  if (hv && hMedia) {
    var stampLive = hStamp ? hStamp.textContent : "";
    var stampPaused = stampLive.replace("Live feed", "Paused");
    var syncStamp = function () {
      if (hStamp) hStamp.textContent = hv.paused ? stampPaused : stampLive;
    };
    hv.addEventListener("play", syncStamp);
    hv.addEventListener("pause", syncStamp);
    hMedia.addEventListener("click", function () {
      if (hv.paused) {
        var p = hv.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        hv.pause();
      }
    });
    hv.muted = true;
    var tryPlay = function () {
      if (!hv.paused) return;
      var p = hv.play();
      if (p && p.catch) p.catch(function () {
        var kick = function () {
          var q = hv.play();
          if (q && q.catch) q.catch(function () {});
          document.removeEventListener("pointerdown", kick);
          document.removeEventListener("touchstart", kick);
        };
        document.addEventListener("pointerdown", kick);
        document.addEventListener("touchstart", kick);
      });
    };
    tryPlay();
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) tryPlay();
    });
    if (!reduced) {
      var ticking = false;
      var updParallax = function () {
        var r = hMedia.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          var off = Math.max(-14, Math.min(14, -r.top * 0.05));
          hv.style.transform = "scale(1.09) translateY(" + off.toFixed(1) + "px)";
        }
        ticking = false;
      };
      window.addEventListener("scroll", function () {
        if (!ticking) { ticking = true; window.requestAnimationFrame(updParallax); }
      }, { passive: true });
      updParallax();
    }
  }

  /* hero film always runs: owner decision, no reduced-motion freeze on this media */

  /* index class explorer: buttons spotlight breach meter + swap featured grid */
  var xGrid = document.getElementById("featured-grid");
  var xBtns = document.querySelectorAll(".xbtn[data-explore]");
  var breach = document.querySelector(".breach");
  if (xGrid && xBtns.length) {
    var SPECIMENS = [
      { id: 1,  cls: "caged",     tag: "bone",   label: "Caged",     name: "Patient Zero", mi: 12, img: "img/m01.jpg", alt: "Patient Zero, purple mutant in an orange armchair holding a coffee mug", desc: "Specimen zero. Calm in a burning room, coffee in hand, zero plans to leave." },
      { id: 2,  cls: "caged",     tag: "bone",   label: "Caged",     name: "Slime Scholar", mi: 18, img: "img/m02.jpg", alt: "Slime Scholar, green three-eyed mutant with cracked goggles and a test tube", desc: "Three eyes, cracked goggles, slime across every notebook page in Lab 09." },
      { id: 3,  cls: "caged",     tag: "bone",   label: "Caged",     name: "Tag Runner", mi: 23, img: "img/m03.jpg", alt: "Tag Runner, blue horned mutant holding a spray can", desc: "Paints city walls faster than security cameras can blink." },
      { id: 4,  cls: "caged",     tag: "bone",   label: "Caged",     name: "Bass Muncher", mi: 31, img: "img/m04.jpg", alt: "Bass Muncher, pink mutant with a mohawk holding a boombox", desc: "Boombox volume cracked two containment doors. Twice." },
      { id: 5,  cls: "caged",     tag: "bone",   label: "Caged",     name: "Rooftop Riot", mi: 27, img: "img/m05.jpg", alt: "Rooftop Riot, orange one-eyed mutant jumping on a skateboard above a rooftop", desc: "Skates across rooftops at sunset. Never uses stairs, ever." },
      { id: 6,  cls: "fractured", tag: "",       label: "Fractured", name: "Major Comet", mi: 47, img: "img/m06.jpg", alt: "Major Comet, yellow mutant astronaut floating in space with a cracked helmet", desc: "Cracked helmet, thumbs up, drifting past a ringed planet without a care." },
      { id: 7,  cls: "fractured", tag: "",       label: "Fractured", name: "Twin Decks", mi: 52, img: "img/m07.jpg", alt: "Twin Decks, teal two-headed mutant DJ at turntables in a neon club", desc: "Two heads, one mixer. Club sets run until alarms or sunrise." },
      { id: 8,  cls: "breached",  tag: "orange", label: "Breached",  name: "Doctor Mayhem", mi: 74, img: "img/m08.jpg", alt: "Doctor Mayhem, a purple mutant scientist holding two bubbling flasks", desc: "Senior researcher turned specimen. Still runs experiments, now on staff." },
      { id: 9,  cls: "fractured", tag: "",       label: "Fractured", name: "Chef Chaos", mi: 58, img: "img/m09.jpg", alt: "Chef Chaos, green mutant chef flipping a flaming pan in a chaotic kitchen", desc: "Flips pans, starts fires, plates chaos. Kitchen crew refuse extra shifts." },
      { id: 10, cls: "breached",  tag: "orange", label: "Breached",  name: "Abyssal Jelly", mi: 79, img: "img/m10.jpg", alt: "Abyssal Jelly, translucent glowing jelly mutant in a deep sea scene", desc: "Translucent drifter from a flooded sub-level. Glows brighter near gold." },
      { id: 11, cls: "breached",  tag: "orange", label: "Breached",  name: "Amp Eater", mi: 83, img: "img/m11.jpg", alt: "Amp Eater, purple mutant rockstar smashing a guitar on a concert stage", desc: "Smashes one guitar per show. Crowds bring spares, just in case." },
      { id: 12, cls: "atlarge",   tag: "red",    label: "At Large",  name: "Breakout", mi: 95, img: "img/m12.jpg", alt: "Breakout, a red mutant smashing out of a glass containment tube", desc: "First specimen through a shattered tube on escape night. Claws out, zero hesitation." },
      { id: 13, cls: "fractured", tag: "",       label: "Fractured", name: "Panic Caller", mi: 61, img: "img/m13.jpg", alt: "Panic Caller, green mutant in a suit shouting into two telephones at a trading desk", desc: "Runs two phones and nine charts at once. Never sleeps on a trading day." },
      { id: 14, cls: "fractured", tag: "",       label: "Fractured", name: "Bull Rider", mi: 66, img: "img/m14.jpg", alt: "Bull Rider, blue mutant in a suit riding a bronze bull with an open briefcase", desc: "Rides a bronze bull through night markets, briefcase open, bills flying." },
      { id: 15, cls: "breached",  tag: "orange", label: "Breached",  name: "Vault Keeper", mi: 88, img: "img/m15.jpg", alt: "Vault Keeper, an orange mutant stacking gold bars inside a bank vault", desc: "Counts gold bars inside a laser grid. Sunglasses stay on, always." },
      { id: 16, cls: "atlarge",   tag: "red",    label: "At Large",  name: "Broker King", mi: 99, img: "img/m16.jpg", alt: "Broker King, a purple mutant in a suit and crown on a throne of cash", desc: "Sits on a throne of cash stacks under green candles. Crown never comes off." }
    ];
    var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };
    var cardHTML = function (sp) {
      var tagCls = sp.tag ? "tag " + sp.tag : "tag";
      return '<article class="card">' +
        '<figure><img src="' + sp.img + '" width="900" height="882" alt="' + sp.alt + '" loading="lazy"></figure>' +
        '<div class="card-body">' +
        '<div class="card-tags"><span class="' + tagCls + '">' + sp.label + '</span></div>' +
        '<h3>' + sp.name + '</h3>' +
        '<span class="labid">LAB ID · ML-00' + pad2(sp.id) + '</span>' +
        '<span class="mi">MI · ' + sp.mi + '</span>' +
        '<p>' + sp.desc + '</p>' +
        '</div></article>';
    };
    var allHTML = xGrid.innerHTML;
    xBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        xBtns.forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
        var f = b.getAttribute("data-explore");
        if (breach) {
          if (f === "all") {
            breach.removeAttribute("data-spot");
            breach.querySelectorAll(".breach-row").forEach(function (r) { r.classList.remove("spot"); });
          } else {
            breach.setAttribute("data-spot", f);
            breach.querySelectorAll(".breach-row").forEach(function (r) {
              r.classList.toggle("spot", r.getAttribute("data-cls") === f);
            });
          }
        }
        if (f === "all") {
          xGrid.innerHTML = allHTML;
        } else {
          xGrid.innerHTML = SPECIMENS.filter(function (sp) { return sp.cls === f; }).map(cardHTML).join("");
        }
        xGrid.querySelectorAll(".card").forEach(function (c) {
          c.classList.remove("rv");
          c.classList.add("in");
          c.style.transitionDelay = "";
        });
      });
    });
  }

  /* collection: flip dossiers, with optional scan mode sweep first */
  var scanToggle = document.getElementById("scan-toggle");
  var scanOn = false;
  if (scanToggle) {
    scanToggle.addEventListener("click", function () {
      scanOn = !scanOn;
      scanToggle.setAttribute("aria-pressed", scanOn ? "true" : "false");
      scanToggle.classList.toggle("active", scanOn);
      scanToggle.textContent = scanOn ? "SCAN MODE: ON" : "SCAN MODE: OFF";
    });
  }
  var flipCards = document.querySelectorAll(".card.flip");
  flipCards.forEach(function (card) {
    var front = card.querySelector(".flip-front");
    if (front && !front.querySelector(".scan-fx")) {
      var fx = document.createElement("div");
      fx.className = "scan-fx";
      fx.setAttribute("aria-hidden", "true");
      var read = document.createElement("span");
      read.className = "scan-read";
      read.textContent = "SCAN · MI " + card.getAttribute("data-mi");
      fx.appendChild(read);
      front.appendChild(fx);
    }
    var busy = false;
    function flip() {
      if (busy) return;
      if (card.classList.contains("flipped")) {
        card.classList.remove("flipped");
        return;
      }
      if (scanOn && !reduced) {
        busy = true;
        card.classList.add("scanning");
        window.setTimeout(function () {
          card.classList.remove("scanning");
          card.classList.add("flipped");
          busy = false;
        }, 900);
      } else {
        card.classList.add("flipped");
      }
    }
    card.addEventListener("click", flip);
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        flip();
      }
    });
  });

  /* collection: filter + sort */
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

  /* guests check-in form: live registry via mutantlab-checkin worker */
  var CHECKIN_API = "https://mutantlab-checkin.pages.dev";
  var form = document.getElementById("checkin-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = document.getElementById("checkin-status");
      var chip = form.querySelector(".console-status");
      var btn = form.querySelector("button[type='submit']");
      var codeEl = document.getElementById("code");
      var walletEl = document.getElementById("wallet");
      var code = codeEl ? codeEl.value.trim().toUpperCase() : "";
      var wallet = walletEl ? walletEl.value.trim() : "";
      function show(msg) {
        if (status) {
          status.textContent = msg;
          status.classList.add("show");
        }
      }
      function setChip(txt) {
        if (chip) chip.textContent = txt;
      }
      function standing(gtd) {
        return gtd ? "GTD candidate" : "WL standing";
      }
      if (!code && wallet) {
        setChip("CHECKING");
        fetch(CHECKIN_API + "/status?wallet=" + encodeURIComponent(wallet))
          .then(function (r) {
            return r.json();
          })
          .then(function (d) {
            if (d && d.seat) {
              setChip("SEAT FOUND");
              show(
                "Wallet holds seat " + d.seat + " · " + standing(d.gtdCandidate) + "."
              );
            } else if (d && d.error === "BAD_WALLET") {
              setChip("OPEN");
              show("Wallet address is not valid. Paste a full address starting with 0x.");
            } else {
              setChip("OPEN");
              show("No seat found for wallet. Check in with a code to lock a seat.");
            }
          })
          .catch(function () {
            setChip("OPEN");
            show("Registry is unreachable. Try again in a moment.");
          });
        return;
      }
      setChip("CHECKING");
      if (btn) btn.disabled = true;
      fetch(CHECKIN_API + "/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code, wallet: wallet }),
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (d) {
          if (btn) btn.disabled = false;
          if (d.ok) {
            setChip("SEAT LOCKED");
            show(
              "Seat locked · Seat " +
                d.seat +
                " · " +
                standing(d.gtdCandidate) +
                (d.gtdCandidate
                  ? ". A snapshot confirms final GTD standing before mint day."
                  : ". A snapshot confirms GTD standing first; WL mint opens right after GTD on drop day.")
            );
          } else {
            setChip("REJECTED");
            if (d.error === "WALLET_HAS_SEAT")
              show(
                "Wallet already holds seat " +
                  d.seat +
                  " · " +
                  standing(d.gtdCandidate) +
                  ". One wallet holds one seat."
              );
            else if (d.error === "CODE_USED")
              show("Code already used. One code admits one guest, and every code works once.");
            else if (d.error === "UNKNOWN_CODE")
              show("Code is not in registry. Check every sign and try again.");
            else if (d.error === "BAD_FORMAT")
              show("Wrong code shape. Codes read MUTANT-XXXX-XXXX.");
            else if (d.error === "BAD_WALLET")
              show("Wallet address is not valid. Paste a full address starting with 0x.");
            else if (d.error === "RATE_LIMIT")
              show("Too many attempts. Wait a minute and try again.");
            else show(d.message || "Check-in failed. Try again.");
          }
        })
        .catch(function () {
          if (btn) btn.disabled = false;
          setChip("OPEN");
          show("Registry is unreachable. Try again in a moment.");
        });
    });
  }

  /* guests keypad terminal: MUTANT-XXXX-XXXX formatting, shared by typing and keys */
  var codeInput = document.getElementById("code");
  function formatCode(raw) {
    var clean = (raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!clean) return "";
    if ("MUTANT".indexOf(clean) === 0) return clean;
    var rest =
      clean.indexOf("MUTANT") === 0 ? clean.slice(6, 14) : clean.slice(0, 8);
    var out = "MUTANT";
    if (rest.length) out += "-" + rest.slice(0, 4);
    if (rest.length > 4) out += "-" + rest.slice(4, 8);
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

  /* ===== MI DECODER (collection page) ===== */
  var decRoot = document.querySelector(".decoder");
  if (decRoot) {
    var DEC_BANDS = [
      { label: "CAGED", min: 1, max: 39, count: "1,833 FILES", share: "55% OF ARCHIVE", band: "BAND MI 01-39 · STANDARD CONTAINMENT", verdict: "Standard file. Clean sticker scenes, common traits, calm under glass.", img: "img/m01.jpg", name: "Patient Zero", labid: "ML-0001 · MI 12" },
      { label: "FRACTURED", min: 40, max: 69, count: "1,000 FILES", share: "30% OF ARCHIVE", band: "BAND MI 40-69 · CRACKED CONTAINMENT", verdict: "Cracked file. Full scenes plus one rare trait in every file.", img: "img/m07.jpg", name: "Twin Decks", labid: "ML-0007 · MI 52" },
      { label: "BREACHED", min: 70, max: 89, count: "389 FILES", share: "11.7% OF ARCHIVE", band: "BAND MI 70-89 · BROKEN CONTAINMENT", verdict: "Hot file. Cinematic scenes, glowing effects, two or more rare traits.", img: "img/m11.jpg", name: "Amp Eater", labid: "ML-0011 · MI 83" },
      { label: "AT LARGE", min: 90, max: 99, count: "111 FILES", share: "3.3% OF ARCHIVE", band: "BAND MI 90-99 · GEN-0 FIRST OUT", verdict: "GEN-0 First Out file. Hand-finished, densest scenes in archive. Approach with a full dossier.", img: "img/m12.jpg", name: "Breakout", labid: "ML-0012 · MI 95" }
    ];
    var range = document.getElementById("mi-range");
    var num = document.getElementById("dec-num");
    var cls = document.getElementById("dec-class");
    var bandEl = document.getElementById("dec-band");
    var countEl = document.getElementById("dec-count");
    var shareEl = document.getElementById("dec-share");
    var verdictEl = document.getElementById("dec-verdict");
    var imgEl = document.getElementById("dec-img");
    var nameEl = document.getElementById("dec-name");
    var labidEl = document.getElementById("dec-labid");
    var statusEl = document.getElementById("dec-status");
    var strip = document.getElementById("mi-strip");
    var ticks = [];
    function bandFor(mi) {
      for (var i = 0; i < DEC_BANDS.length; i++) if (mi >= DEC_BANDS[i].min && mi <= DEC_BANDS[i].max) return DEC_BANDS[i];
      return DEC_BANDS[0];
    }
    if (strip) {
      for (var t = 1; t <= 99; t++) {
        var tick = document.createElement("i");
        var b = bandFor(t);
        tick.className = b === DEC_BANDS[0] ? "b1" : b === DEC_BANDS[1] ? "b2" : b === DEC_BANDS[2] ? "b3" : "b4";
        tick.setAttribute("data-mi", t);
        tick.setAttribute("aria-hidden", "true");
        strip.appendChild(tick);
        ticks.push(tick);
      }
    }
    function render(mi) {
      var b = bandFor(mi);
      num.textContent = (mi < 10 ? "0" : "") + mi;
      cls.textContent = b.label;
      bandEl.textContent = b.band;
      countEl.textContent = b.count;
      shareEl.textContent = b.share;
      verdictEl.textContent = b.verdict;
      imgEl.src = b.img;
      nameEl.textContent = b.name;
      labidEl.textContent = b.labid;
      ticks.forEach(function (tk, i) { tk.classList.toggle("on", i === mi - 1); });
    }
    range.addEventListener("input", function () { render(parseInt(range.value, 10)); });
    if (strip) strip.addEventListener("click", function (e) {
      var mi = e.target.getAttribute && e.target.getAttribute("data-mi");
      if (mi) { range.value = mi; render(parseInt(mi, 10)); }
    });
    var decBtn = document.getElementById("dec-btn");
    decBtn.addEventListener("click", function () {
      decRoot.classList.remove("decoding");
      void decRoot.offsetWidth;
      decRoot.classList.add("decoding");
      statusEl.textContent = "DECODING";
      setTimeout(function () {
        render(parseInt(range.value, 10));
        statusEl.textContent = "DECODED · " + bandFor(parseInt(range.value, 10)).label;
      }, 760);
      setTimeout(function () { decRoot.classList.remove("decoding"); }, 820);
    });
    render(parseInt(range.value, 10));
  }
});

/* eligibility checker: GTD seat/allowlist, Partner, WL seat, WL FCFS, Public */
(function () {
  var form = document.getElementById('checker-form');
  if (!form) return;
  var input = document.getElementById('chk-wallet');
  var box = document.getElementById('chk-result');
  var BOUNDS = ['0x00000000002b00d647a4c78670134888afbc6b5c', '0x3f866b9ff652a494d9ddd35cae9d1cfa587bfa64', '0x7f9d9715fc2e460c5895f99824a4aece18012953', '0xbfecd3044978b842da158341de28ccd59fa8857e'];
  var cache = {};
  function getJSON(name) {
    if (!cache[name]) cache[name] = fetch('data/' + name).then(function (r) { return r.json(); });
    return cache[name];
  }
  function getShard(i) {
    var key = 'shard' + i;
    if (!cache[key]) cache[key] = fetch('data/wl-fcfs-' + i + '.txt').then(function (r) { return r.text(); })
      .then(function (t) { return t.split('\n'); });
    return cache[key];
  }
  function show(tier, when, detail) {
    box.innerHTML = '';
    var t = document.createElement('div'); t.className = 'tier'; t.textContent = tier;
    var w = document.createElement('div'); w.className = 'when'; w.textContent = when;
    var d = document.createElement('div'); d.className = 'detail'; d.textContent = detail;
    box.appendChild(t); box.appendChild(w); box.appendChild(d);
    box.classList.add('on');
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var wallet = (input.value || '').trim().toLowerCase();
    if (!/^0x[0-9a-f]{40}$/.test(wallet)) { show('INVALID WALLET', '', 'Enter a full 0x address, 42 characters.'); return; }
    show('CHECKING…', '', 'Reading registry lists.');
    fetch('https://mutantlab-checkin.pages.dev/status?wallet=' + encodeURIComponent(wallet))
      .then(function (r) { return r.json(); })
      .then(function (st) {
        if (st && st.seat) {
          if (st.tier === 'GTD') { show('GTD · SEAT Nº ' + st.seat, 'Mint opens Mon 7 Dec, 12:00 UTC on OpenSea.', 'Your check-in seat is guaranteed. One mint, free plus gas.'); return null; }
          show('WL · SEAT Nº ' + st.seat, 'Mint opens Mon 7 Dec, 13:00 UTC on OpenSea.', 'Your check-in seat holds a WL place. One mint, free plus gas.');
          return null;
        }
        return getJSON('gtd.json').then(function (gtd) {
          if (gtd.indexOf(wallet) !== -1) { show('GTD · ALLOWLIST', 'Mint opens Mon 7 Dec, 12:00 UTC on OpenSea.', 'Your wallet sits on a GTD allowlist. One mint, free plus gas.'); return null; }
          return getJSON('partner.json').then(function (partner) {
            if (partner.indexOf(wallet) !== -1) { show('COMMUNITY PARTNER', 'Mint opens Mon 7 Dec, 12:00 UTC on OpenSea.', 'Your wallet holds a Community Partner seat. One mint, free plus gas.'); return null; }
            var shard = 0;
            for (var i = 0; i < BOUNDS.length; i++) { if (wallet >= BOUNDS[i]) shard = i; }
            return getShard(shard).then(function (lines) {
              var lo = 0, hi = lines.length - 1, found = false;
              while (lo <= hi) { var mid = (lo + hi) >> 1; if (lines[mid] === wallet) { found = true; break; } if (lines[mid] < wallet) lo = mid + 1; else hi = mid - 1; }
              if (found) show('WL FCFS · LISTED', 'Mint opens Mon 7 Dec, 13:00 UTC on OpenSea.', 'Your wallet is on a WL FCFS list: 49,994 wallets race for 1,300 mints, first come first served. One mint, free plus gas.');
              else show('PUBLIC ONLY', 'Mint opens Mon 7 Dec, 15:00 UTC on OpenSea.', 'No GTD, Partner, or WL listing under this wallet. Public phase is open to every wallet.');
            });
          });
        });
      })
      .catch(function () { show('LOOKUP FAILED', '', 'Registry did not answer. Try again in a moment.'); });
  });
})();
