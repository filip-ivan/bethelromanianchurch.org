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

  var shareUrl = "https://bethelromanianchurch.org/";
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
    if (lang === "ro") {
      return {
        lang: lang,
        title: "O slujbă specială pentru nașterea lui Hristos",
        text: "Sunteți invitați la Biserica Penticostală Română Betel din Modesto, la o slujbă specială pentru nașterea lui Hristos, vineri 25 decembrie, ora 17:00. Veniți să ne închinăm Domnului împreună. Mai multe detalii pe site: " + shareUrl
      };
    }
    return {
      lang: lang,
      title: "A special service for the birth of Christ",
      text: "You are invited to Bethel Romanian Church of God in Modesto for a special service for Christ’s birth, Friday, December 25, at 5:00 p.m. Come and worship the Lord with us. See the website for more details: " + shareUrl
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
