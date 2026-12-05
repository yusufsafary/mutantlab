document.addEventListener("DOMContentLoaded", function () {
  var btn = document.querySelector(".menu-btn");
  var nav = document.querySelector("nav.main");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "CLOSE" : "MENU";
    });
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
});
