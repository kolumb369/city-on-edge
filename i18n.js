(function () {
  var LKEY = "ua_pres_lang_v1";
  var UK_DONATE = ["https:/", "send.monobank.ua", "jar", "ТВІЙ_КОД_БАНКИ"].join("/");
  var EN_DONATE = ["https:/", "ko-fi.com", "ТВІЙ_НІК"].join("/");

  var DICT = {
    uk: {
      kicker: "ХРОНІКИ УКРАЇНИ",
      title: "ПРЕЗИДЕНТ",
      play: "ГРАТИ",
      cont: "ПРОДОВЖИТИ",
      opts: "НАЛАШТУВАННЯ",
      donateCover: "ПІДТРИМАТИ РОЗВИТОК ДОНАТОМ",
      donateMenu: "Підтримати розвиток донатом",
      langBtn: "Мова: Українська (UK)",
      menu: "МЕНЮ",
      close: "ЗАКРИТИ",
      done: "ГОТОВО"
    },
    en: {
      kicker: "CHRONICLES OF UKRAINE",
      title: "PRESIDENT",
      play: "PLAY",
      cont: "CONTINUE",
      opts: "SETTINGS",
      donateCover: "SUPPORT WITH A DONATION",
      donateMenu: "Support with a donation",
      langBtn: "Language: English (EN)",
      menu: "MENU",
      close: "CLOSE",
      done: "DONE"
    }
  };

  function getLang() {
    try { return localStorage.getItem(LKEY) === "en" ? "en" : "uk"; }
    catch (e) { return "uk"; }
  }
  function setLang(l) {
    try { localStorage.setItem(LKEY, l); } catch (e) {}
  }
  function openDonate() {
    var url = getLang() === "en" ? EN_DONATE : UK_DONATE;
    var w = window.open(url, "_blank", "noopener");
    if (!w) location.href = url;
  }

  function applyLang() {
    var l = getLang(), t = DICT[l];
    document.documentElement.lang = l;
    document.title = t.title;
    var kick = document.querySelector("#cover .kicker");
    var h1 = document.querySelector("#cover h1");
    var play = document.getElementById("playBtn");
    var cont = document.getElementById("contBtn");
    var opts = document.getElementById("coverOptsBtn");
    var don = document.getElementById("coverSupportBtn");
    var mBtn = document.getElementById("menuBtn");
    if (kick) kick.textContent = t.kicker;
    if (h1) h1.textContent = t.title;
    if (play) play.textContent = t.play;
    if (cont && !cont.hidden) cont.textContent = cont.textContent.replace(/^(ПРОДОВЖИТИ|CONTINUE)/, t.cont);
    if (opts) opts.textContent = t.opts;
    if (don) { don.textContent = t.donateCover; don.onclick = openDonate; }
    if (mBtn) mBtn.textContent = t.menu;

    var inner = document.querySelector(".cover-inner");
    if (inner && !document.getElementById("coverLangBtn")) {
      var lb = document.createElement("button");
      lb.type = "button";
      lb.id = "coverLangBtn";
      lb.className = "ghost-cta";
      lb.onclick = function () { setLang(getLang() === "uk" ? "en" : "uk"); applyLang(); };
      inner.appendChild(lb);
    }
    var clb = document.getElementById("coverLangBtn");
    if (clb) clb.textContent = t.langBtn;
  }

  document.addEventListener("click", function (e) {
    var id = e.target && e.target.id;
    if (id === "menuBtn" || id === "coverOptsBtn") {
      setTimeout(function () {
        var box = document.getElementById("sheetCard");
        var anchor = document.getElementById("sClose") || document.getElementById("cOptClose");
        if (!box || !anchor) return;
        var l = getLang(), t = DICT[l];
        var mDon = document.getElementById("menuSupportBtn");
        if (mDon) { mDon.textContent = t.donateMenu; mDon.onclick = openDonate; }
        if (!document.getElementById("sheetLangBtn")) {
          var b = document.createElement("button");
          b.type = "button";
          b.id = "sheetLangBtn";
          b.className = "s-btn";
          b.onclick = function () {
            var next = getLang() === "uk" ? "en" : "uk";
            setLang(next);
            b.textContent = DICT[next].langBtn;
            applyLang();
          };
          box.insertBefore(b, anchor);
        }
        document.getElementById("sheetLangBtn").textContent = t.langBtn;
        if (anchor.id === "sClose") anchor.textContent = t.close;
        if (anchor.id === "cOptClose") anchor.textContent = t.done;
      }, 30);
    }
    setTimeout(applyLang, 220);
  });

  window.addEventListener("load", applyLang);
})();
