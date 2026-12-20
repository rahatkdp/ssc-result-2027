// SSC Result 2027 BD Guide v3 — tools run only in your browser.
// Roll/registration numbers are never collected, sent or stored by this site.
// Theme default is LIGHT for every first visit; dark only if the user chooses it.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Theme: inline head script already set light (or saved choice) before CSS painted.
  var themeBtn = $("#theme-toggle");
  function syncThemeUI() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    if (themeBtn) {
      themeBtn.textContent = dark ? "☀️ Light" : "🌙 Dark";
      themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
      themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    }
    var meta = $("#theme-color");
    if (meta) meta.setAttribute("content", dark ? "#052e22" : "#006a4e");
  }
  syncThemeUI();
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("ssc-theme", next); } catch (e) {}
    syncThemeUI();
  });

  // Mobile nav + More menu behaviour
  var menuBtn = $("#menu-toggle"), nav = $("#main-nav"), more = $(".more-menu");
  function closeNav() {
    if (nav) nav.classList.remove("open");
    if (menuBtn) { menuBtn.setAttribute("aria-expanded", "false"); menuBtn.setAttribute("aria-label", "Open menu"); }
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", closeNav); });
  }
  document.addEventListener("click", function (e) {
    if (more && more.open && !more.contains(e.target)) more.open = false;
    if (nav && nav.classList.contains("open") && !nav.contains(e.target) && e.target !== menuBtn) closeNav();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeNav(); if (more) more.open = false; }
  });

  // Copy with honest fallback + live announcement
  var live = document.createElement("p");
  live.className = "visually-hidden"; live.setAttribute("aria-live", "polite");
  document.body.appendChild(live);
  function copyText(text, btn) {
    function done(ok) {
      live.textContent = ok ? "Copied." : "Copy failed. Please select the text and copy it manually.";
      if (btn) { var old = btn.textContent; btn.textContent = ok ? "Copied ✓" : "Copy failed — select text"; setTimeout(function () { btn.textContent = old; }, 1800); }
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.focus(); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else fallback();
  }
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var el = document.getElementById(btn.getAttribute("data-copy"));
      if (el) copyText(el.textContent.trim(), btn);
    });
  });
  var shareBtn = $("#share-copy");
  if (shareBtn) shareBtn.addEventListener("click", function () { copyText(window.location.href, shareBtn); });

  function digits(v) { return (v || "").replace(/\D/g, ""); }
  function smsText(boardValue, roll, year) {
    var parts = boardValue.split("|");
    return parts[1] + " " + parts[0] + " " + (roll || "<your-roll>") + " " + year;
  }

  // Standalone SMS builders
  $$("[data-sms-builder]").forEach(function (box) {
    var board = $("[data-sms-board]", box), roll = $("[data-sms-roll]", box),
        year = $("[data-sms-year]", box), out = $("[data-sms-out]", box), link = $("[data-sms-link]", box);
    if (!board || !roll || !year || !out) return;
    function update() {
      roll.value = digits(roll.value).slice(0, 10);
      var msg = smsText(board.value, roll.value, year.value);
      out.textContent = msg;
      if (link) {
        link.href = "sms:16222?&body=" + encodeURIComponent(msg);
        link.setAttribute("aria-label", roll.value ? "Open SMS app with message ready" : "Open SMS app — type your roll first for a ready message");
      }
    }
    [board, roll, year].forEach(function (el) { el.addEventListener("input", update); el.addEventListener("change", update); });
    update();
  });

  // Result finder form
  var form = $("#result-finder");
  if (form) {
    var course = $("#rf-course"), exam = $("#rf-exam"), year = $("#rf-year"), board = $("#rf-board"),
        roll = $("#rf-roll"), reg = $("#rf-reg"), summary = $("#rf-summary"), smsOut = $("#rf-sms"),
        smsLink = $("#rf-sms-link"), err = $("#rf-error"), openBtn = $("#rf-open");
    function filterBoards() {
      var want = course.value;
      $$("option", board).forEach(function (o) {
        var show = o.getAttribute("data-course") === want;
        o.hidden = !show; o.disabled = !show;
      });
      var first = $$("option", board).filter(function (o) { return !o.disabled; })[0];
      if (board.selectedOptions[0] && board.selectedOptions[0].disabled && first) board.value = first.value;
      exam.value = want === "vocational" ? "SSC (Vocational)" : "SSC/Dakhil/Equivalent";
    }
    function update() {
      roll.value = digits(roll.value).slice(0, 10);
      reg.value = digits(reg.value).slice(0, 15);
      var bName = board.selectedOptions[0] ? board.selectedOptions[0].textContent : "";
      var dest = ($("input[name='rf-dest']:checked") || {}).value || "marksheet";
      summary.textContent = "Exam: " + exam.value + " · Year: " + year.value + " · Board: " + bName +
        " · Roll: " + (roll.value || "not entered") + " · Registration: " + (reg.value || "not entered") +
        " · Destination: " + (dest === "marksheet" ? "eboardresults.com (full marksheet)" : "educationboardresults.gov.bd (quick GPA)");
      var msg = smsText(board.value, roll.value, year.value);
      smsOut.textContent = msg;
      smsLink.href = "sms:16222?&body=" + encodeURIComponent(msg);
    }
    function clearError() { err.textContent = ""; roll.removeAttribute("aria-invalid"); reg.removeAttribute("aria-invalid"); }
    course.addEventListener("change", function () { filterBoards(); clearError(); update(); });
    exam.addEventListener("change", function () {
      // Keep course/exam/board consistent if the user changes exam type directly.
      if (exam.value === "SSC (Vocational)" && course.value !== "vocational") { course.value = "vocational"; filterBoards(); }
      if (exam.value !== "SSC (Vocational)" && course.value === "vocational") { course.value = "ssc"; filterBoards(); }
      clearError(); update();
    });
    [year, board].forEach(function (el) { el.addEventListener("change", function () { clearError(); update(); }); });
    [roll, reg].forEach(function (el) { el.addEventListener("input", function () { clearError(); update(); }); });
    $$("input[name='rf-dest']").forEach(function (r) { r.addEventListener("change", function () { clearError(); update(); }); });
    openBtn.addEventListener("click", function () {
      var dest = ($("input[name='rf-dest']:checked") || {}).value || "marksheet";
      if (!/^\d{4,10}$/.test(roll.value)) {
        err.textContent = "Please type your roll number (digits only, as on your admit card) before opening the official site.";
        roll.setAttribute("aria-invalid", "true"); roll.focus(); return;
      }
      if (dest === "marksheet" && !/^\d{6,15}$/.test(reg.value)) {
        err.textContent = "The full marksheet needs your registration number too — add it, or choose the quick GPA option above.";
        reg.setAttribute("aria-invalid", "true"); reg.focus(); return;
      }
      clearError();
      window.open(dest === "marksheet" ? "https://eboardresults.com/" : "https://educationboardresults.gov.bd/", "_blank", "noopener");
    });
    filterBoards(); update();
  }

  // RSC (board challenge) message builder
  var rsc = $("[data-rsc-builder]");
  if (rsc) {
    var rb = $("[data-rsc-board]", rsc), rr = $("[data-rsc-roll]", rsc), rs = $("[data-rsc-subject]", rsc),
        rout = $("[data-rsc-out]", rsc), rlink = $("[data-rsc-link]", rsc);
    function rupdate() {
      rr.value = digits(rr.value).slice(0, 10);
      rs.value = rs.value.replace(/[^\d,]/g, "").slice(0, 12);
      var msg = "RSC " + rb.value + " " + (rr.value || "<your-roll>") + " " + (rs.value || "<subject-code>");
      rout.textContent = msg;
      if (rlink) rlink.href = "sms:16222?&body=" + encodeURIComponent(msg);
    }
    [rb, rr, rs].forEach(function (el) { el.addEventListener("input", rupdate); el.addEventListener("change", rupdate); });
    rupdate();
  }

  // Search with empty state + result count (board cards and FAQ)
  function wireSearch(inputId, itemSelector, noun) {
    var input = document.getElementById(inputId);
    if (!input) return;
    var status = document.createElement("p");
    status.className = "search-status"; status.setAttribute("aria-live", "polite");
    var empty = document.createElement("p");
    empty.className = "empty-state"; empty.hidden = true;
    empty.textContent = "No " + noun + " matches that search. Try a shorter word, a board code like DHA, or clear the search box to see everything again.";
    input.parentNode.appendChild(status);
    input.parentNode.appendChild(empty);
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase(), shown = 0, total = 0;
      $$(itemSelector).forEach(function (item) {
        total++;
        var hay = (item.getAttribute("data-search") || item.textContent).toLowerCase();
        var show = !q || hay.indexOf(q) > -1;
        item.style.display = show ? "" : "none";
        if (show) shown++;
      });
      empty.hidden = shown !== 0;
      status.textContent = q ? ("Showing " + shown + " of " + total + " " + noun + ".") : "";
    });
  }
  wireSearch("board-search", "[data-board-card]", "boards");
  wireSearch("faq-search", "[data-faq]", "questions");

  // Result-day checklist (stored locally only) + progress + reset
  var checklist = $("[data-checklist]");
  if (checklist) {
    var boxes = $$("input[type='checkbox']", checklist);
    var progress = document.createElement("p");
    progress.className = "search-status"; progress.setAttribute("aria-live", "polite");
    var reset = document.createElement("button");
    reset.type = "button"; reset.className = "btn ghost"; reset.textContent = "Reset checklist";
    checklist.appendChild(progress); checklist.appendChild(reset);
    function syncChecklist() {
      var done = boxes.filter(function (b) { return b.checked; }).length;
      progress.textContent = done + " of " + boxes.length + " ready" + (done === boxes.length ? " — you are set for result day ✓" : ".");
    }
    boxes.forEach(function (box) {
      var key = "ssc-check-" + box.id;
      try { box.checked = localStorage.getItem(key) === "1"; } catch (e) {}
      box.addEventListener("change", function () {
        try { localStorage.setItem(key, box.checked ? "1" : "0"); } catch (e) {}
        syncChecklist();
      });
    });
    reset.addEventListener("click", function () {
      boxes.forEach(function (box) {
        box.checked = false;
        try { localStorage.removeItem("ssc-check-" + box.id); } catch (e) {}
      });
      syncChecklist();
    });
    syncChecklist();
  }

  // GPA calculator — no pre-filled grades, selections survive count changes
  var calc = $("#gpa-calc");
  if (calc) {
    var countSel = $("#gpa-count"), rows = $("#gpa-rows"), optSel = $("#gpa-optional"), result = $("#gpa-result");
    var grades = [["A+", 5], ["A", 4], ["A-", 3.5], ["B", 3], ["C", 2], ["D", 1], ["F", 0]];
    function gradeOptions() {
      return '<option value="">Select grade</option>' + grades.map(function (g) {
        return '<option value="' + g[1] + '">' + g[0] + " (" + g[1].toFixed(2) + ")</option>";
      }).join("");
    }
    function buildRows() {
      var previous = $$("[data-gpa-sub]", rows).map(function (s) { return s.value; });
      var n = parseInt(countSel.value, 10), html = "";
      for (var i = 1; i <= n; i++) {
        html += '<div><label for="gpa-sub-' + i + '">Main subject ' + i + '</label><select id="gpa-sub-' + i + '" data-gpa-sub>' + gradeOptions() + "</select></div>";
      }
      rows.innerHTML = html;
      $$("[data-gpa-sub]", rows).forEach(function (s, idx) {
        if (previous[idx]) s.value = previous[idx];
        s.addEventListener("change", calculate);
      });
      calculate();
    }
    function calculate() {
      var subs = $$("[data-gpa-sub]", rows);
      var chosen = subs.filter(function (s) { return s.value !== ""; });
      if (chosen.length < subs.length) {
        result.innerHTML = "<strong>Select a grade for every main subject</strong> (" + chosen.length + " of " + subs.length + " chosen) and your estimated GPA will appear here.";
        return;
      }
      var total = 0, failed = false;
      subs.forEach(function (s) { var v = parseFloat(s.value); total += v; if (v === 0) failed = true; });
      var bonus = optSel.value === "" ? 0 : Math.max(0, parseFloat(optSel.value) - 2);
      if (failed) {
        result.innerHTML = "<strong>Overall result: F.</strong> An F in a main subject means the whole result is failed, whatever the other grades are. The 4th-subject bonus cannot change that.";
        return;
      }
      var gpa = Math.min(5, (total + bonus) / subs.length);
      result.innerHTML = "<strong>Estimated GPA: " + gpa.toFixed(2) + "</strong> — main subjects total " + total.toFixed(2) +
        " + 4th-subject bonus " + bonus.toFixed(2) + ", divided by " + subs.length + " main subjects" +
        (gpa >= 5 ? " (capped at 5.00)" : "") + ". This is an estimate only; your board's published GPA is the official one.";
    }
    optSel.innerHTML = '<option value="">No 4th subject / not selected</option>' + grades.map(function (g) {
      return '<option value="' + g[1] + '">' + g[0] + " (" + g[1].toFixed(2) + ")</option>";
    }).join("");
    var clearBtn = document.createElement("button");
    clearBtn.type = "button"; clearBtn.className = "btn ghost"; clearBtn.textContent = "Clear all grades";
    clearBtn.addEventListener("click", function () {
      $$("[data-gpa-sub]", rows).forEach(function (s) { s.value = ""; });
      optSel.value = ""; calculate();
    });
    result.parentNode.insertBefore(clearBtn, result);
    countSel.addEventListener("change", buildRows);
    optSel.addEventListener("change", calculate);
    buildRows();
  }

  // Back to top
  var topBtn = document.createElement("button");
  topBtn.type = "button"; topBtn.className = "back-top"; topBtn.textContent = "↑ Top";
  topBtn.setAttribute("aria-label", "Back to top");
  topBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  document.body.appendChild(topBtn);
  window.addEventListener("scroll", function () {
    topBtn.classList.toggle("show", window.scrollY > 700);
  }, { passive: true });
})();
