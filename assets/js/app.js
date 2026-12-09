(function () {
  "use strict";

  const DICT = window.AMALDF_I18N || {};
  const META = window.AMALDF_PAGE_META || {};
  const SUPPORTED = ["en", "zh", "ko", "ja", "th", "vi"];
  const STORE_KEY = "amaldf_lang";
  const HTML_LANG = { en: "en", zh: "zh-CN", ko: "ko", ja: "ja", th: "th", vi: "vi" };

  function detect() {
    try {
      const q = new URLSearchParams(location.search).get("lang");
      if (q && SUPPORTED.indexOf(q) !== -1) return q;
    } catch (e) {}
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved && SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (e) {}
    const nav = (navigator.language || "en").toLowerCase();
    if (nav.indexOf("zh") === 0) return "zh";
    for (const code of ["ko", "ja", "th", "vi"]) {
      if (nav.indexOf(code) === 0) return code;
    }
    return "en";
  }

  function t(lang, key) {
    const pack = DICT[lang] || {};
    if (pack[key] !== undefined) return pack[key];
    const en = DICT.en || {};
    return en[key] !== undefined ? en[key] : key;
  }

  function apply(lang) {
    const page = document.body.dataset.page || "index";
    document.documentElement.lang = HTML_LANG[lang] || "en";
    document.documentElement.dataset.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      const value = t(lang, key);
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
        el.value = value;
      } else {
        el.textContent = value;
      }
    });

    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      el.innerHTML = t(lang, el.getAttribute("data-i18n-html"));
    });

    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      el.setAttribute("alt", t(lang, el.getAttribute("data-i18n-alt")));
    });

    const meta = META[page];
    if (meta) {
      document.title = t(lang, meta.title);
      const desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute("content", t(lang, meta.desc));
    }

    const select = document.getElementById("langSelect");
    if (select) select.value = lang;

    document.querySelectorAll("[data-email]").forEach(function (el) {
      const key = el.dataset.emailKey || "apply.email";
      const address = t(lang, key);
      let href = "mailto:" + address;
      if (el.dataset.emailSubject) href += "?subject=" + encodeURIComponent(el.dataset.emailSubject);
      el.setAttribute("href", href);
      if (el.dataset.email === "text") el.textContent = address;
    });

    document.querySelectorAll(".nav-links a[data-nav]").forEach(function (a) {
      if (a.dataset.nav === page) {
        a.setAttribute("aria-current", "page");
      } else {
        a.removeAttribute("aria-current");
      }
    });

    try { localStorage.setItem(STORE_KEY, lang); } catch (e) {}
  }

  document.addEventListener("DOMContentLoaded", function () {
    let current = detect();
    apply(current);

    const select = document.getElementById("langSelect");
    if (select) {
      select.addEventListener("change", function () {
        if (SUPPORTED.indexOf(select.value) !== -1) {
          current = select.value;
          apply(current);
          try {
            const url = new URL(location.href);
            url.searchParams.set("lang", current);
            history.replaceState(null, "", url);
          } catch (e) {}
        }
      });
    }

    const toggle = document.getElementById("navToggle");
    const links = document.getElementById("navLinks");
    if (toggle && links) {
      toggle.addEventListener("click", function () {
        const open = links.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.textContent = open ? "×" : "☰";
      });
      links.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          links.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.textContent = "☰";
        });
      });
    }
  });
})();
