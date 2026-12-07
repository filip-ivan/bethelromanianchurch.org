(function () {
  var buttons = document.querySelectorAll("[data-set-lang]");

  function apply(lang) {
    lang = lang === "ro" ? "ro" : "en";
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    try {
      localStorage.setItem("bethel-lang", lang);
    } catch (e) {}

    var title = document.querySelector("title");
    if (title) {
      var next = title.getAttribute(lang === "ro" ? "data-ro" : "data-en");
      if (next) title.textContent = next;
    }

    document.querySelectorAll("[data-title-en]").forEach(function (el) {
      el.title = el.getAttribute(lang === "ro" ? "data-title-ro" : "data-title-en");
    });

    buttons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-lang") === lang ? "true" : "false");
    });
  }

  document.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-set-lang]");
    if (!btn) return;
    apply(btn.getAttribute("data-set-lang"));
  });

  apply(document.documentElement.dataset.lang === "ro" ? "ro" : "en");
})();
