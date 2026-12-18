(function () {
  "use strict";

  /* Mobile navigation */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", function (event) {
      if (event.target.tagName === "A") {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Menu tabs (ARIA tablist with arrow-key support) */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  function activateTab(tab, focus) {
    tabs.forEach(function (t) {
      var selected = t === tab;
      t.classList.toggle("is-active", selected);
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) {
        panel.classList.toggle("is-active", selected);
        panel.hidden = !selected;
      }
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { activateTab(tab, false); });
    tab.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
      if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
      if (event.key === "Home") next = tabs[0];
      if (event.key === "End") next = tabs[tabs.length - 1];
      if (next) { event.preventDefault(); activateTab(next, true); }
    });
  });

  /* Build your cup calculator */
  var drink = document.getElementById("drink");
  var totalEl = document.getElementById("total");
  var summaryEl = document.getElementById("summary");
  var noteEl = document.getElementById("builder-note");
  var addBtn = document.getElementById("add-btn");
  var orderCount = 0;

  function formatPrice(value) {
    return "£" + value.toFixed(2);
  }

  function updateTotal() {
    if (!drink || !totalEl) return 0;
    var selected = drink.options[drink.selectedIndex];
    var total = parseFloat(drink.value) || 0;
    var parts = [selected.getAttribute("data-name")];

    var size = document.querySelector('input[name="size"]:checked');
    if (size) {
      total += parseFloat(size.value) || 0;
      parts.push(size.getAttribute("data-name"));
    }
    document.querySelectorAll('input[name="extra"]:checked').forEach(function (extra) {
      total += parseFloat(extra.value) || 0;
      parts.push(extra.getAttribute("data-name"));
    });

    total = Math.max(total, 0);
    totalEl.textContent = formatPrice(total);
    if (summaryEl) summaryEl.textContent = parts.join(" · ");
    return total;
  }

  var builderForm = document.getElementById("builder-form");
  if (builderForm) {
    builderForm.addEventListener("change", function () {
      updateTotal();
      if (noteEl) noteEl.textContent = "";
    });
    builderForm.addEventListener("submit", function (event) { event.preventDefault(); });
    updateTotal();
  }
  if (addBtn) {
    addBtn.addEventListener("click", function () {
      var total = updateTotal();
      orderCount += 1;
      if (noteEl) {
        noteEl.textContent = "Added to your order (" + orderCount + " item" +
          (orderCount === 1 ? "" : "s") + ") — " +
          (summaryEl ? summaryEl.textContent : "Your drink") +
          " for " + formatPrice(total) + ". See you at the counter!";
      }
    });
  }

  /* Contact form validation */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = document.getElementById("name");
      var email = document.getElementById("email");
      var message = document.getElementById("message");
      var success = document.getElementById("form-success");
      var valid = true;

      function check(field, errorId, isValid, errorText) {
        var error = document.getElementById(errorId);
        if (error) error.textContent = isValid ? "" : errorText;
        field.setAttribute("aria-invalid", String(!isValid));
        if (!isValid) valid = false;
      }

      check(name, "error-name", name.value.trim().length >= 2,
        "Please enter your name (at least 2 characters).");
      check(email, "error-email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()),
        "Please enter a valid email address.");
      check(message, "error-message", message.value.trim().length >= 10,
        "Please write a message of at least 10 characters.");

      if (!valid) {
        if (success) success.hidden = true;
        return;
      }
      if (success) {
        success.textContent = "Thank you, " + name.value.trim().split(" ")[0] +
          "! Your message has been sent — we will reply within one working day.";
        success.hidden = false;
      }
      form.reset();
    });
  }

  /* Footer year */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
