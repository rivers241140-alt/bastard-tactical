(function () {
  var toggle = document.getElementById("nav-toggle");
  var burger = document.querySelector(".nav-burger");
  var nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  function sync() {
    var open = toggle.checked;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (burger) burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  toggle.addEventListener("change", sync);
  sync();

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      toggle.checked = false;
      sync();
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.checked) {
      toggle.checked = false;
      sync();
      if (burger) burger.focus();
    }
  });
})();

/* Merch interest poll — builds a pre-filled email; nothing is stored or sent from the page. */
(function () {
  var form = document.getElementById("merch-poll");
  if (!form) return;

  var status = document.getElementById("poll-status");
  var copyBtn = document.getElementById("poll-copy");
  var noteInput = document.getElementById("poll-note");
  var inputs = Array.prototype.slice.call(form.querySelectorAll('input[name="pick"]'));
  var NONE = "Just here for shop work (no merch)";
  var TO = "bastardtactical@gmail.com";
  var SUBJECT = "Bastard Tactical Merch Poll";

  function setStatus(msg, kind) {
    status.textContent = msg;
    status.className = "poll__status" + (kind ? " is-" + kind : "");
  }

  function picks() {
    return inputs.filter(function (i) { return i.checked; }).map(function (i) { return i.value; });
  }

  // "No merch" is exclusive: picking it clears the rest, and picking anything else clears it.
  inputs.forEach(function (input) {
    input.addEventListener("change", function () {
      if (input.checked) {
        inputs.forEach(function (other) {
          if (other !== input && (input.value === NONE || other.value === NONE)) other.checked = false;
        });
      }
      form.classList.remove("is-invalid");
      if (picks().length) setStatus("");
    });
  });

  function voteText() {
    var lines = ["Merch poll vote:"];
    picks().forEach(function (p) { lines.push("- " + p); });
    var note = noteInput.value.trim();
    if (note) lines.push("", "Size / idea: " + note);
    return lines.join("\n");
  }

  function valid() {
    if (picks().length) return true;
    form.classList.add("is-invalid");
    setStatus("Pick at least one option first.", "error");
    return false;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!valid()) return;
    window.location.href =
      "mailto:" + TO + "?subject=" + encodeURIComponent(SUBJECT) + "&body=" + encodeURIComponent(voteText());
    setStatus("Vote ready in your email app — hit send to count it. No email app? Use Copy my vote and text or DM it.", "ok");
  });

  copyBtn.addEventListener("click", function () {
    if (!valid()) return;
    var text = SUBJECT + "\n" + voteText();
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      setStatus(ok ? "Vote copied. Text it to (678) 634-5047 or DM @bastard_tactical." : "Couldn't copy. Send this by text or DM:\n" + text, ok ? "ok" : "error");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        setStatus("Vote copied. Text it to (678) 634-5047 or DM @bastard_tactical.", "ok");
      }, fallback);
    } else {
      fallback();
    }
  });
})();

/* 18+ gate. Head script adds .age-ok before paint when bt_age_verified_v1 is set. */
(function () {
  var KEY = "bt_age_verified_v1";
  var root = document.documentElement;
  var gate = document.getElementById("age-gate");
  if (!gate) return;

  var ask = document.getElementById("age-gate-ask");
  var denied = document.getElementById("age-gate-denied");
  var yes = document.getElementById("age-yes");
  var no = document.getElementById("age-no");
  var blocked = [
    document.querySelector(".skip"),
    document.querySelector(".site-header"),
    document.querySelector("main"),
    document.querySelector(".site-footer")
  ];

  function setInert(on) {
    blocked.forEach(function (el) {
      if (el) el.inert = on;
    });
  }

  function focusable() {
    return Array.prototype.filter.call(gate.querySelectorAll("button, a[href]"), function (el) {
      return !el.disabled && !el.closest("[hidden]");
    });
  }

  function blockEscape(e) {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
  }

  function unlock() {
    try { localStorage.setItem(KEY, "1"); } catch (e) {}
    root.classList.add("age-ok");
    document.removeEventListener("keydown", blockEscape, true);
    setInert(false);
    if (gate.parentNode) gate.parentNode.removeChild(gate);
  }

  if (root.classList.contains("age-ok")) {
    if (gate.parentNode) gate.parentNode.removeChild(gate);
    return;
  }

  setInert(true);
  document.addEventListener("keydown", blockEscape, true);

  gate.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return;
    var items = focusable();
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  gate.addEventListener("mousedown", function (e) {
    if (e.target === gate) e.preventDefault();
  });

  gate.addEventListener("click", function (e) {
    if (e.target === gate) {
      e.preventDefault();
      e.stopPropagation();
    }
  });

  if (yes) yes.addEventListener("click", unlock);

  if (no) {
    no.addEventListener("click", function () {
      if (ask) ask.hidden = true;
      if (denied) denied.hidden = false;
      gate.setAttribute("aria-labelledby", "age-gate-denied-title");
      gate.removeAttribute("aria-describedby");
      var leave = denied && denied.querySelector("a");
      if (leave) leave.focus();
    });
  }

  var initial = focusable();
  if (initial.length) initial[0].focus();
})();
