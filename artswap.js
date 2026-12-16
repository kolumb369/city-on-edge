(function () {
  function swapArt() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    var art = document.querySelector("#activeCard .art");
    if (!st || !art) return;
    if (st.over) {
      if (st.over.indexOf("Казна") !== -1) {
        art.style.backgroundImage = "url(assets/revolt_bankrupt.webp?v=27),url(assets/cover.webp?v=27)";
        return;
      }
      var map = { "Поліція": "police", "Бізнес": "biz", "Громада": "civ", "Опозиц.": "opp", "Армія": "army", "Бандити": "mafia" };
      var fk = null;
      Object.keys(map).forEach(function (label) {
        if (st.over.indexOf(label) !== -1) fk = map[label];
      });
      art.style.backgroundImage = fk
        ? "url(assets/revolt_" + fk + ".webp?v=27),url(assets/angry_" + fk + ".webp?v=27),url(assets/cover.webp?v=27)"
        : "url(assets/cover.webp?v=27)";
      return;
    }
    if (!st.cur) return;
    var k = st.cur.k;
    var low = st.fac && st.fac[k] <= 25;
    art.style.backgroundImage = low
      ? "url(assets/angry_" + k + ".webp?v=27),url(assets/" + k + ".webp)"
      : "url(assets/" + k + ".webp)";
  }
  document.addEventListener("click", function () { setTimeout(swapArt, 230); });
  document.addEventListener("touchend", function () { setTimeout(swapArt, 250); });
  window.addEventListener("load", function () { setTimeout(swapArt, 210); });
})();
