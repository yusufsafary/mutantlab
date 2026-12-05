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
