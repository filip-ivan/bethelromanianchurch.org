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

    var downloadLink = document.querySelector(".download");
    if (downloadLink) {
      downloadLink.href = lang === "ro" ? "flyer-ro.jpg" : "flyer-en.jpg";
      downloadLink.download = lang === "ro" ? "serviciu-betel-anul-nou.jpg" : "bethel-new-year-service.jpg";
    }

    hideCopied();
  }

  function hideCopied() {
    document.querySelectorAll(".share-note").forEach(function (note) {
      note.hidden = true;
    });
  }

  document.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-set-lang]");
    if (!btn) return;
    apply(btn.getAttribute("data-set-lang"));
  });

  apply(document.documentElement.dataset.lang === "ro" ? "ro" : "en");

  function sharePayload() {
    var lang = document.documentElement.dataset.lang === "ro" ? "ro" : "en";
    var shareUrl = "https://bethelromanianchurch.org/" + (lang === "ro" ? "?lang=ro" : "");
    if (lang === "ro") {
      return {
        title: "Serviciul divin de Anul Nou",
        text: "În ultima zi a anului 2026, Biserica Penticostală Română Betel dorește să se adune la serviciul divin de Anul Nou, joi, 31 decembrie, între orele 19:00 și 21:00, la 3105 Carver Road, Modesto, CA 95350. Dorim să ne adunăm, fie într-un număr mic, fie într-un număr mare, să-I mulțumim lui Dumnezeu pentru anul acesta și să ne pregătim pentru noul an prin rugăciune. Veniți și fiți împreună cu noi. Mai multe detalii: " + shareUrl
      };
    }
    return {
      title: "New Year’s Eve Service",
      text: "On the last day of 2026, Bethel Romanian Church of God wants to get together for the New Year’s Eve Service, whether in a small number or a large number, on Thursday, December 31, from 7:00 to 9:00 p.m., at 3105 Carver Road, Modesto, CA 95350. We want to thank God for this year and prepare for the new year through prayer. Come and be together with us. More details: " + shareUrl
    };
  }

  function showCopied(button) {
    var section = button.closest(".invitation");
    var note = section && section.querySelector(".share-note");
    if (note) note.hidden = false;
  }

  function copyText(text, button) {
    var label = document.documentElement.dataset.lang === "ro" ? "Copiați detaliile" : "Copy these details";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showCopied(button);
      }).catch(function () {
        window.prompt(label, text);
      });
      return;
    }
    window.prompt(label, text);
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-share]");
    if (!button) return;
    var payload = sharePayload();
    if (!navigator.share) {
      copyText(payload.text, button);
      return;
    }
    navigator.share({ title: payload.title, text: payload.text }).then(function () {
      hideCopied();
    }).catch(function (err) {
      if (err && err.name === "AbortError") return;
      copyText(payload.text, button);
    });
  });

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
