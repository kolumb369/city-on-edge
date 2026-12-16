(function () {
  var ROLE_KEY = "dictator_role_v1";
  var ACT_KEY = "dictator_season_v1";
  var SUB_KEY = "dictator_test_sub_v1";
  var ROLES = [
    { id: "good", t: "Народний (+12 Громада/Опоз.)", d: { civ: 12, opp: 12, mafia: -10 }, b: -8 },
    { id: "bal",  t: "Прагматик (рівний баланс)", d: {}, b: 0 },
    { id: "evil", t: "Хижак (+14 Банд./Бізн., +12 казна)", d: { mafia: 14, biz: 14, civ: -12 }, b: 12 }
  ];
  var SEASONS = [
    { id: "base", t: "Базова (війна)" },
    { id: "chem", t: "Хімпром і екологія" },
    { id: "audit", t: "ДБР, НАБУ та САП" },
    { id: "aid", t: "Транші США / ЄС" }
  ];
  function getRole() { try { return localStorage.getItem(ROLE_KEY) || "bal"; } catch (e) { return "bal"; } }
  function getSeason() { try { return localStorage.getItem(ACT_KEY) || "base"; } catch (e) { return "base"; } }

  function openCoverOpts() {
    var sh = document.getElementById("sheet"), box = document.getElementById("sheetCard");
    if (!sh || !box) return;
    var r = getRole(), s = getSeason();
    sh.hidden = false;
    box.innerHTML =
      "<h2>СТИЛЬ ПРЕЗИДЕНТА</h2>" +
      ROLES.map(function (it) {
        return '<button type="button" class="s-btn" data-cr="' + it.id + '">' + it.t + (r === it.id ? " ✓" : "") + "</button>";
      }).join("") +
      "<h2>СЕЗОН КАМПАНІЇ</h2>" +
      SEASONS.map(function (it) {
        return '<button type="button" class="s-btn" data-cs="' + it.id + '">' + it.t + (s === it.id ? " ✓" : "") + "</button>";
      }).join("") +
      '<button type="button" class="s-btn close" id="cOptClose">ГОТОВО</button>';
    box.querySelectorAll("[data-cr]").forEach(function (b) {
      b.onclick = function () { localStorage.setItem(ROLE_KEY, b.dataset.cr); openCoverOpts(); };
    });
    box.querySelectorAll("[data-cs]").forEach(function (b) {
      b.onclick = function () { localStorage.setItem(SUB_KEY, "1"); localStorage.setItem(ACT_KEY, b.dataset.cs); location.reload(); };
    });
    document.getElementById("cOptClose").onclick = function () { sh.hidden = true; };
  }

  var optsBtn = document.getElementById("coverOptsBtn");
  if (optsBtn) optsBtn.onclick = openCoverOpts;
  var playBtn = document.getElementById("playBtn");
  if (playBtn) {
    playBtn.addEventListener("click", function () {
      var chosen = ROLES.find(function (x) { return x.id === getRole(); }) || ROLES[1];
      setTimeout(function () {
        try {
          var st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null");
          if (st && st.m === 1) {
            st.b = Math.max(10, st.b + chosen.b);
            Object.keys(chosen.d).forEach(function (k) {
              st.fac[k] = Math.max(10, Math.min(100, st.fac[k] + chosen.d[k]));
            });
            st.note = "Курс президента: " + chosen.t.split(" (")[0] + " • ціль: 24 міс.";
            localStorage.setItem("dictator_save_v2", JSON.stringify(st));
          }
        } catch (e) {}
      }, 60);
    });
  }
})();
