(function () {
  var SKEY = "dictator_save_v2";
  var ART = [
    "assets/cover.webp", "assets/icon.webp", "assets/revolt_bankrupt.webp",
    "assets/police.webp", "assets/biz.webp", "assets/civ.webp",
    "assets/opp.webp", "assets/army.webp", "assets/mafia.webp",
    "assets/angry_police.webp", "assets/angry_biz.webp", "assets/angry_civ.webp",
    "assets/angry_opp.webp", "assets/angry_army.webp", "assets/angry_mafia.webp"
  ];
  ART.forEach(function (src) {
    var im = new Image();
    im.decoding = "async";
    im.src = src + "?v=62";
  });

  function fmt(units) {
    var mln = Math.round((units || 0) * 10);
    var abs = Math.abs(mln);
    var sign = mln < 0 ? "-" : "";
    if (abs >= 1000) {
      return sign + (abs / 1000).toFixed(2).replace(".", ",") + " млрд";
    }
    return sign + abs + " млн";
  }

  function setIfChanged(el, val) {
    if (el && el.textContent !== val) el.textContent = val;
  }

  function syncHud() {
    var g = null;
    try { g = JSON.parse(localStorage.getItem(SKEY) || "null"); } catch (e) {}
    if (!g) return;
    var sp = document.querySelectorAll("#hudNums > span");
    if (sp.length >= 3) {
      setIfChanged(sp[0], "ДЕНЬ " + g.m);
      setIfChanged(sp[1], "КАЗНА " + fmt(g.b));
      setIfChanged(sp[2], "СЕЙФ " + fmt(g.s));
    }
    var h2 = document.querySelector("#sheetCard h2");
    if (h2 && h2.textContent.indexOf("ОСОБИСТИЙ СЕЙФ") === 0) {
      setIfChanged(h2, "ОСОБИСТИЙ СЕЙФ · " + fmt(g.s).toUpperCase());
    }
  }

  document.addEventListener("click", function () {
    setTimeout(syncHud, 75);
    setTimeout(syncHud, 265);
  });
  window.addEventListener("load", function () {
    setTimeout(syncHud, 100);
    setTimeout(syncHud, 290);
  });
})();
