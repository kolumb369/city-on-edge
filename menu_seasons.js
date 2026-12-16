(function () {
  var ACT_KEY = "dictator_season_v1";
  var SUB_KEY = "dictator_test_sub_v1";
  var LIST = [
    { id: "base", t: "Базова (війна)" },
    { id: "chem", t: "Хімпром і екологія" },
    { id: "audit", t: "Бюро і рада" },
    { id: "aid", t: "Транші США / ЄС" }
  ];

  function curSeason() {
    try { return localStorage.getItem(ACT_KEY) || "base"; } catch (e) { return "base"; }
  }

  document.addEventListener("click", function (e) {
    if (!e.target || e.target.id !== "menuBtn") return;
    setTimeout(function () {
      var card = document.getElementById("sheetCard");
      var closeBtn = document.getElementById("sClose");
      if (!card || !closeBtn || document.getElementById("mSeasonWrap")) return;
      var wrap = document.createElement("div");
      wrap.id = "mSeasonWrap";
      wrap.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:2px;";
      var act = curSeason();
      wrap.innerHTML = LIST.map(function (it) {
        var on = act === it.id;
        return '<button type="button" class="s-btn" data-ms="' + it.id + '" style="text-align:center;font-size:11.5px;' + (on ? "outline:1px solid #d8b45a;color:#f7df99;" : "") + '">' + it.t + (on ? " ✓" : "") + "</button>";
      }).join("");
      card.insertBefore(wrap, closeBtn);
      wrap.querySelectorAll("[data-ms]").forEach(function (b) {
        b.onclick = function () {
          try {
            localStorage.setItem(SUB_KEY, "1");
            localStorage.setItem(ACT_KEY, b.dataset.ms);
          } catch (err) {}
          location.reload();
        };
      });
    }, 20);
  });
})();
