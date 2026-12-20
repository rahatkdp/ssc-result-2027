// SSC Result 2027 guide — small helpers. No data is collected, sent or stored.
(function () {
  "use strict";

  // Mobile navigation toggle
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // SMS builder: board + roll + year -> message text, built locally only.
  document.querySelectorAll(".sms-builder").forEach(function (form) {
    var board = form.querySelector('select[name="board"]');
    var roll = form.querySelector('input[name="roll"]');
    var year = form.querySelector('input[name="year"]');
    var output = form.querySelector(".sms-output");
    var msg = form.querySelector(".form-msg");

    function build() {
      var option = board.options[board.selectedIndex];
      var prefix = option.getAttribute("data-prefix") || "SSC";
      var code = board.value;
      var rollValue = roll.value.trim();
      var yearValue = year.value.trim() || "2027";
      if (!rollValue) {
        output.value = "";
        if (msg) msg.textContent = "Please type your roll number first.";
        return false;
      }
      if (!/^\d+$/.test(rollValue)) {
        output.value = "";
        if (msg) msg.textContent = "Roll number should contain digits only. Please check it.";
        return false;
      }
      output.value = prefix + " " + code + " " + rollValue + " " + yearValue;
      if (msg) msg.textContent = "Ready. Copy this text and send it by SMS to 16222.";
      return true;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      build();
    });
    [board, roll, year].forEach(function (el) {
      el.addEventListener("input", function () {
        if (roll.value.trim()) build();
      });
      el.addEventListener("change", function () {
        if (roll.value.trim()) build();
      });
    });
  });

  // Copy buttons
  document.querySelectorAll(".copy-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      var target = document.getElementById(button.getAttribute("data-copy-target"));
      if (!target || !target.value) {
        button.textContent = "Build the SMS first";
        setTimeout(function () { button.textContent = "Copy"; }, 2000);
        return;
      }
      function done() {
        button.textContent = "Copied!";
        setTimeout(function () { button.textContent = "Copy"; }, 2000);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(target.value).then(done, function () {
          target.select();
          document.execCommand("copy");
          done();
        });
      } else {
        target.select();
        document.execCommand("copy");
        done();
      }
    });
  });

  // Result form: only opens the official website in a new tab.
  // Typed details are a personal checklist and are never sent or stored.
  document.querySelectorAll(".result-form").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var submitter = event.submitter;
      var url = submitter && submitter.getAttribute("data-official");
      if (!url) url = "https://eboardresults.com/";
      var msg = form.querySelector(".form-msg");
      if (msg) {
        msg.textContent =
          "Opening the official website in a new tab. Please enter your board, year, roll and registration number again on that site — nothing was sent from here.";
      }
      window.open(url, "_blank", "noopener");
    });
  });
})();
