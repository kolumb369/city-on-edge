(function () {
  var SUB_KEY = "dictator_test_sub_v1";
  var ACT_KEY = "dictator_season_v1";
  var baseDeck = null;
  var seasons = null;

  function isSub() {
    try { return localStorage.getItem(SUB_KEY) === "1"; } catch (e) { return false; }
  }
  function getActive() {
    try { return localStorage.getItem(ACT_KEY) || "base"; } catch (e) { return "base"; }
  }

  var origFetch = window.fetch;
  window.fetch = function (url, opts) {
    if (String(url).indexOf("events.json") !== -1) {
      return Promise.all([
        origFetch.call(this, url, opts).then(function (r) { return r.json(); }),
        origFetch.call(this, "./seasons.json?v=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).catch(function () { return null; })
      ]).then(function (pair) {
        baseDeck = JSON.parse(JSON.stringify(pair[0]));
        seasons = pair[1];
        var merged = JSON.parse(JSON.stringify(baseDeck));
        var act = getActive();
        if (isSub() && seasons && seasons[act]) {
          var cards = seasons[act].cards;
          Object.keys(cards).forEach(function (k) {
            merged[k] = (merged[k] || []).concat(cards[k]);
          });
        }
        return new Response(JSON.stringify(merged), {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      });
    }
    return origFetch.call(this, url, opts);
  };

  function openSeasonsSheet() {
    var sh = document.getElementById("sheet");
    var box = document.getElementById("sheetCard");
    if (!sh || !box) return;
    var sub = isSub();
    var act = getActive();
    sh.hidden = false;
    var list = [
      { id: "base", title: "Базова колода (85 карток)" },
      { id: "chem", title: "Сезон: Хімпром і екологія (+6)" },
      { id: "audit", title: "Сезон: Антикорупційне бюро і рада (+6)" },
      { id: "aid", title: "Сезон: Західні транші США та ЄС (+6)" }
    ];
    box.innerHTML =
      '<h2>СЕЗОНИ ТА ТЕСТ-ПІДПИСКА ($1/МІС)</h2>' +
      '<button type="button" class="s-btn" id="subToggle">Тест-підписка $1/міс: ' + (sub ? "АКТИВНА" : "ВИМКНЕНА") + '</button>' +
      list.map(function (it) {
        var locked = it.id !== "base" && !sub;
        var mark = act === it.id ? " ✓" : (locked ? " (потрібна підписка)" : "");
        return '<button type="button" class="s-btn" data-season="' + it.id + '"' + (locked ? " disabled" : "") + '>' + it.title + mark + '</button>';
      }).join("") +
      '<button type="button" class="s-btn close" id="sClose">ЗАСТОСУВАТИ Й ОНОВИТИ</button>';

    document.getElementById("subToggle").onclick = function () {
      try { localStorage.setItem(SUB_KEY, sub ? "0" : "1"); } catch (e) {}
      if (sub) {
        try { localStorage.setItem(ACT_KEY, "base"); } catch (e) {}
      }
      openSeasonsSheet();
    };
    box.querySelectorAll("[data-season]").forEach(function (btn) {
      btn.onclick = function () {
        try { localStorage.setItem(ACT_KEY, btn.dataset.season); } catch (e) {}
        openSeasonsSheet();
      };
    });
    document.getElementById("sClose").onclick = function () {
      sh.hidden = true;
      location.reload();
    };
  }

  document.addEventListener("click", function (e) {
    if (e.target && e.target.id === "seasonsBtn") openSeasonsSheet();
  });

  window.addEventListener("load", function () {
    var hud = document.getElementById("hudNums");
    if (hud && !document.getElementById("seasonsBtn")) {
      var b = document.createElement("button");
      b.type = "button";
      b.id = "seasonsBtn";
      b.className = "gear-btn";
      b.textContent = "СЕЗОНИ";
      hud.appendChild(b);
    }
  });
})();
