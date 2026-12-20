// SSC Result 2027 BD Guide — tools run only in your browser.
// Roll/registration numbers are never collected, sent or stored by this site.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Theme (stored locally only)
  try {
    var saved = localStorage.getItem("ssc-theme");
    if (saved) document.documentElement.setAttribute("data-theme", saved);
  } catch (e) {}
  var themeBtn = $("#theme-toggle");
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("ssc-theme", next); } catch (e) {}
  });

  // Mobile nav
  var menuBtn = $("#menu-toggle"), nav = $("#main-nav");
  if (menuBtn && nav) menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });

  function copyText(text, btn) {
    function done() { if (btn) { var old = btn.textContent; btn.textContent = "Copied ✓"; setTimeout(function () { btn.textContent = old; }, 1600); } }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, done); }
    else { var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(ta); done(); }
  }
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var el = document.getElementById(btn.getAttribute("data-copy"));
      if (el) copyText(el.textContent.trim(), btn);
    });
  });
  var shareBtn = $("#share-copy");
  if (shareBtn) shareBtn.addEventListener("click", function () { copyText(window.location.href, shareBtn); });

  function smsText(boardValue, roll, year) {
    var parts = boardValue.split("|"); // CODE|PREFIX
    return parts[1] + " " + parts[0] + " " + (roll || "123456") + " " + year;
  }

  // Standalone SMS builders
  $$("[data-sms-builder]").forEach(function (box) {
    var board = $("[data-sms-board]", box), roll = $("[data-sms-roll]", box),
        year = $("[data-sms-year]", box), out = $("[data-sms-out]", box), link = $("[data-sms-link]", box);
    function update() {
      var msg = smsText(board.value, roll.value.replace(/\D/g, ""), year.value);
      out.textContent = msg;
      if (link) link.href = "sms:16222?&body=" + encodeURIComponent(msg);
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
      exam.value = want === "dakhil" ? "SSC/Dakhil/Equivalent" : (want === "vocational" ? "SSC (Vocational)" : "SSC/Dakhil/Equivalent");
    }
    function update() {
      var bName = board.selectedOptions[0] ? board.selectedOptions[0].textContent : "";
      var dest = ($("input[name='rf-dest']:checked") || {}).value || "marksheet";
      summary.textContent = "Exam: " + exam.value + " · Year: " + year.value + " · Board: " + bName +
        " · Roll: " + (roll.value || "—") + " · Registration: " + (reg.value || "not entered") +
        " · Destination: " + (dest === "marksheet" ? "eboardresults.com (full marksheet)" : "educationboardresults.gov.bd (quick GPA)");
      var msg = smsText(board.value, roll.value.replace(/\D/g, ""), year.value);
      smsOut.textContent = msg;
      smsLink.href = "sms:16222?&body=" + encodeURIComponent(msg);
    }
    course.addEventListener("change", function () { filterBoards(); update(); });
    [exam, year, board, roll, reg].forEach(function (el) { el.addEventListener("input", update); el.addEventListener("change", update); });
    $$("input[name='rf-dest']").forEach(function (r) { r.addEventListener("change", update); });
    openBtn.addEventListener("click", function () {
      var r = roll.value.replace(/\D/g, ""), g = reg.value.replace(/\D/g, "");
      var dest = ($("input[name='rf-dest']:checked") || {}).value || "marksheet";
      if (!/^\d{4,10}$/.test(r)) { err.textContent = "Please type your roll number (digits only) before opening the official site."; roll.focus(); return; }
      if (dest === "marksheet" && !/^\d{6,15}$/.test(g)) { err.textContent = "The full marksheet needs your registration number too — add it, or choose the quick GPA option."; reg.focus(); return; }
      err.textContent = "";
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
      var msg = "RSC " + rb.value + " " + (rr.value.replace(/\D/g, "") || "123456") + " " + (rs.value.replace(/[^\d,]/g, "") || "101");
      rout.textContent = msg;
      if (rlink) rlink.href = "sms:16222?&body=" + encodeURIComponent(msg);
    }
    [rb, rr, rs].forEach(function (el) { el.addEventListener("input", rupdate); el.addEventListener("change", rupdate); });
    rupdate();
  }

  // Board search/filter
  var boardSearch = $("#board-search");
  if (boardSearch) boardSearch.addEventListener("input", function () {
    var q = boardSearch.value.trim().toLowerCase();
    $$("[data-board-card]").forEach(function (card) {
      card.style.display = card.getAttribute("data-search").indexOf(q) > -1 ? "" : "none";
    });
  });

  // FAQ search/filter
  var faqSearch = $("#faq-search");
  if (faqSearch) faqSearch.addEventListener("input", function () {
    var q = faqSearch.value.trim().toLowerCase();
    $$("[data-faq]").forEach(function (item) {
      item.style.display = item.textContent.toLowerCase().indexOf(q) > -1 ? "" : "none";
    });
  });

  // Result-day checklist (stored locally only)
  $$("[data-checklist] input[type='checkbox']").forEach(function (box) {
    var key = "ssc-check-" + box.id;
    try { box.checked = localStorage.getItem(key) === "1"; } catch (e) {}
    box.addEventListener("change", function () { try { localStorage.setItem(key, box.checked ? "1" : "0"); } catch (e) {} });
  });

  // GPA calculator
  var calc = $("#gpa-calc");
  if (calc) {
    var countSel = $("#gpa-count"), rows = $("#gpa-rows"), optSel = $("#gpa-optional"), result = $("#gpa-result");
    var grades = [["A+", 5], ["A", 4], ["A-", 3.5], ["B", 3], ["C", 2], ["D", 1], ["F", 0]];
    function gradeOptions() {
      return grades.map(function (g) { return '<option value="' + g[1] + '">' + g[0] + " (" + g[1].toFixed(2) + ")</option>"; }).join("");
    }
    function buildRows() {
      var n = parseInt(countSel.value, 10), html = "";
      for (var i = 1; i <= n; i++) {
        html += '<div><label for="gpa-sub-' + i + '">Main subject ' + i + '</label><select id="gpa-sub-' + i + '" data-gpa-sub>' + gradeOptions() + "</select></div>";
      }
      rows.innerHTML = html;
      $$("[data-gpa-sub]", rows).forEach(function (s) { s.addEventListener("change", calculate); });
      calculate();
    }
    function calculate() {
      var subs = $$("[data-gpa-sub]", rows), total = 0, failed = false;
      subs.forEach(function (s) { var v = parseFloat(s.value); total += v; if (v === 0) failed = true; });
      var bonus = Math.max(0, parseFloat(optSel.value) - 2);
      if (failed) { result.innerHTML = "<strong>Overall result: F.</strong> An F in a main subject means the whole result is failed, whatever the other grades are. The 4th-subject bonus cannot change that."; return; }
      var gpa = Math.min(5, (total + bonus) / subs.length);
      result.innerHTML = "<strong>Estimated GPA: " + gpa.toFixed(2) + "</strong> — main subjects total " + total.toFixed(2) +
        " + 4th-subject bonus " + bonus.toFixed(2) + ", divided by " + subs.length + " main subjects" +
        (gpa >= 5 ? " (capped at 5.00)" : "") + ". This is an estimate only; your board's published GPA is the official one.";
    }
    optSel.innerHTML = '<option value="0">No 4th subject / F (0.00)</option>' + gradeOptions();
    countSel.addEventListener("change", buildRows);
    optSel.addEventListener("change", calculate);
    buildRows();
  }
})();
