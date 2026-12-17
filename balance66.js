(function () {
  var SKEY = "dictator_save_v2";
  var SVG = {
    watch: '<circle cx="12" cy="12" r="6"/><path d="M12 9v3l2 1.5M9.5 3h5M9.5 21h5"/>',
    cars: '<path d="M3 14l2-5h14l2 5v4h-2v-2H5v2H3v-4z"/><circle cx="7.5" cy="14.5" r="1.2"/><circle cx="16.5" cy="14.5" r="1.2"/>',
    guard: '<path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/>',
    media: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 21h8M10 10l5 2-5 2v-4z"/>',
    yacht: '<path d="M3 16l2 3h14l2-3H3zm9-11v11m0-11l6 8h-6"/>',
    mezhy: '<path d="M3 11l9-7 9 7v9H3v-9zm6 9v-6h6v6"/>',
    jet: '<path d="M3 15l18-6-5 11-3-5-10 0z"/>',
    villa: '<path d="M4 12l8-6 8 6v8H4v-8zm10 8v-5h4v5"/>',
    law: '<path d="M6 4h11a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 4h6m-6 4h6m-6 4h4"/>'
  };
  var TAG_MAP = {
    "ГОД": "watch", "АВТО": "cars", "ОХОР": "guard", "ЗМІ": "media",
    "ЯХТА": "yacht", "ДІМ": "mezhy", "ЛІТАК": "jet", "ВІЛА": "villa",
    "ЗАКОН": "law"
  };

  function multOf(g) {
    if (!g) return 1;
    var m = String(g.mode || g.diff || "").toLowerCase();
    if (m.indexOf("soft") !== -1 || m.indexOf("easy") !== -1 || m.indexOf("м’як") !== -1 || m === "0") return 0.8;
    if (m.indexOf("hard") !== -1 || m.indexOf("жорст") !== -1 || m === "2") return 1.35;
    return 1;
  }

  function iconHtml(key) {
    return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f7df99" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (SVG[key] || SVG.law) + "</svg>";
  }

  function upgradeSafe() {
    var box = document.getElementById("sheetCard");
    if (!box) return;
    var h2 = box.querySelector("h2");
    if (!h2 || h2.textContent.indexOf("ОСОБИСТИЙ СЕЙФ") === -1) return;

    box.querySelectorAll(".sf-pic").forEach(function (el) {
      if (el.querySelector("svg")) return;
      var raw = (el.textContent || "").trim();
      var key = TAG_MAP[raw] || "law";
      el.textContent = "";
      el.innerHTML = iconHtml(key);
    });

    var g = null;
    try { g = JSON.parse(localStorage.getItem(SKEY) || "null"); } catch (e) {}
    var k = multOf(g);
    if (k !== 1 && !box.dataset.scaled) {
      box.dataset.scaled = "1";
      box.querySelectorAll(".sf-item small").forEach(function (sm) {
        sm.textContent = sm.textContent.replace(/(\d+)\s*млн/, function (_, n) {
          return Math.round(Number(n) * k) + " млн";
        });
      });
    }
  }

  document.addEventListener("click", function () { setTimeout(upgradeSafe, 45); });
  window.addEventListener("load", function () { setTimeout(upgradeSafe, 180); });
})();
