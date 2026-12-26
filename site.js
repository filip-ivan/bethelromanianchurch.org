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

  function phoneKind() {
    var ua = navigator.userAgent || "";
    if (/Android/i.test(ua)) return "android";
    if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios";
    return "";
  }

  function mapsDestination(web) {
    try {
      return new URL(web).searchParams.get("destination") || "";
    } catch (e) {
      return "";
    }
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest("[data-directions]");
    if (!link) return;
    var kind = phoneKind();
    if (!kind) return;

    event.preventDefault();
    var web = link.href;
    var destination = mapsDestination(web);

    if (kind === "android") {
      if (!window.open(androidIntent(destination, web), "_blank")) window.open(web, "_blank", "noopener");
      return;
    }

    var popup = window.open(iosApp(destination), "_blank");
    if (!popup) {
      window.open(web, "_blank", "noopener");
      return;
    }
    var openedApp = false;
    function markHidden() {
      if (document.hidden) openedApp = true;
    }
    document.addEventListener("visibilitychange", markHidden);
    window.addEventListener("pagehide", markHidden);
    setTimeout(function () {
      document.removeEventListener("visibilitychange", markHidden);
      window.removeEventListener("pagehide", markHidden);
      if (openedApp || document.hidden) {
        try { popup.close(); } catch (e) {}
        return;
      }
      try {
        popup.location.replace(web);
      } catch (e) {
        try { popup.close(); } catch (err) {}
        window.open(web, "_blank", "noopener");
      }
    }, 900);
  });

  function androidIntent(destination, web) {
    return "intent://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(destination) +
      "#Intent;scheme=https;package=com.google.android.apps.maps;S.browser_fallback_url=" +
      encodeURIComponent(web) + ";end";
  }

  function iosApp(destination) {
    return "comgooglemaps://?daddr=" + encodeURIComponent(destination) + "&directionsmode=driving";
  }

})();
