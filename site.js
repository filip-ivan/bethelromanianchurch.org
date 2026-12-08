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

  var flyers = { en: null, ro: null };

  function preloadFlyer(lang) {
    var source = lang === "ro" ? "flyer-ro.jpg" : "flyer-en.jpg";
    var name = lang === "ro" ? "invitatie-betel.jpg" : "bethel-invitation.jpg";
    fetch(source).then(function (res) {
      if (!res.ok) return null;
      return res.blob();
    }).then(function (blob) {
      if (!blob) return;
      flyers[lang] = new File([blob], name, { type: "image/jpeg" });
    }).catch(function () {});
  }

  preloadFlyer("en");
  preloadFlyer("ro");

  function sharePayload() {
    var lang = document.documentElement.dataset.lang === "ro" ? "ro" : "en";
    var shareUrl = "https://bethelromanianchurch.org/" + (lang === "ro" ? "?lang=ro" : "");
    if (lang === "ro") {
      return {
        lang: lang,
        title: "Seară de cântări creștine",
        text: "Sunteți invitați la o seară de cântări creștine — o slujbă specială pentru nașterea lui Hristos — vineri 25 decembrie, ora 17:00, la Biserica Penticostală Română Betel, 3105 Carver Road, Modesto, CA 95350. Veniți pentru un timp de închinare și colinde. După slujbă va fi un timp de părtășie și o gustare. Mai multe detalii: " + shareUrl
      };
    }
    return {
      lang: lang,
      title: "Romanian United Christmas Concert",
      text: "You are invited to the Romanian United Christmas Concert — a special service for Christ’s birth — Friday, December 25, at 5:00 p.m. at Bethel Romanian Church of God, 3105 Carver Road, Modesto, CA 95350. Join us for a time of worship and carols. After service, there will be a time of fellowship and refreshments. See the website for more details: " + shareUrl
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
        window.prompt(document.documentElement.dataset.lang === "ro" ? "Copiază invitația" : "Copy this invitation", url);
      });
      return;
    }
    window.prompt(document.documentElement.dataset.lang === "ro" ? "Copiază invitația" : "Copy this invitation", url);
  }

  function shareText(payload, button) {
    if (!navigator.share) {
      copyLink(payload.text, button);
      return;
    }
    navigator.share({ title: payload.title, text: payload.text }).catch(function (err) {
      if (err && err.name === "AbortError") return;
      copyLink(payload.text, button);
    });
  }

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

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-share]");
    if (!button) return;
    var payload = sharePayload();
    var file = flyers[payload.lang];
    var withFlyer = file && navigator.canShare && navigator.canShare({
      files: [file],
      title: payload.title,
      text: payload.text
    });
    if (!withFlyer) {
      shareText(payload, button);
      return;
    }
    navigator.share({
      files: [file],
      title: payload.title,
      text: payload.text
    }).catch(function (err) {
      if (err && err.name === "AbortError") return;
      shareText(payload, button);
    });
  });
})();
