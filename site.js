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

  function pageUrl() {
    return location.href.split("#")[0].split("?")[0].replace(/index\.html$/, "");
  }

  function sharePayload() {
    var lang = document.documentElement.dataset.lang === "ro" ? "ro" : "en";
    if (lang === "ro") {
      return {
        title: "O slujbă specială pentru nașterea lui Hristos",
        text: "O slujbă specială pentru nașterea lui Hristos, vineri 25 decembrie, ora 17:00, la Modesto. Veniți să sărbătorim împreună."
      };
    }
    return {
      title: "A special service for the birth of Christ",
      text: "A special service for the birth of Christ, Friday, December 25, at 5:00 p.m. in Modesto. Come and celebrate with us."
    };
  }

  function showCopied(button) {
    var note = button.parentElement && button.parentElement.querySelector(".share-note");
    if (note) note.hidden = false;
  }

  function copyLink(url, button) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        showCopied(button);
      }).catch(function () {
        window.prompt(document.documentElement.dataset.lang === "ro" ? "Copiază acest link" : "Copy this link", url);
      });
      return;
    }
    window.prompt(document.documentElement.dataset.lang === "ro" ? "Copiază acest link" : "Copy this link", url);
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-share]");
    if (!button) return;
    var payload = sharePayload();
    var url = pageUrl();
    if (navigator.share) {
      navigator.share({ title: payload.title, text: payload.text, url: url }).catch(function (err) {
        if (err && err.name === "AbortError") return;
        copyLink(url, button);
      });
      return;
    }
    copyLink(url, button);
  });
})();
