(function () {
  var BKEY = "ua_rate_boost_v1";
  function getBoost() {
    try { return JSON.parse(localStorage.getItem(BKEY) || '{"b":0,"cd":0}'); }
    catch (e) { return { b: 0, cd: 0 }; }
  }
  function calcRate(st, boost) {
    if (!st || !st.fac) return 52;
    var f = st.fac;
    var avg = (f.police + f.biz + f.civ + f.opp + f.army + f.mafia) / 6;
    return Math.max(0, Math.min(100, Math.round(avg + (boost.b || 0))));
  }
  function openRateSheet() {
    var sh = document.getElementById("sheet"), box = document.getElementById("sheetCard");
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    if (!sh || !box || !st) return;
    var boost = getBoost(), r = calcRate(st, boost);
    var left = Math.max(0, (boost.cd || 0) - st.m);
    var can = st.b >= 6 && left === 0;
    sh.hidden = false;
    box.innerHTML =
      "<h2>РЕЙТИНГ ПРЕЗИДЕНТА · " + r + "%</h2>" +
      '<button type="button" class="s-btn" id="rEvent"' + (can ? "" : " disabled") + ">" +
      (left > 0 ? "Звернення до країни (ще " + left + " дн.)" : "Звернення до країни (-60 млн, +5%)") + "</button>" +
      '<button type="button" class="s-btn close" id="rClose">ЗАКРИТИ</button>';
    document.getElementById("rEvent").onclick = function () {
      st.b -= 6;
      boost.b = Math.min(20, (boost.b || 0) + 5);
      boost.cd = st.m + 6;
      localStorage.setItem("dictator_save_v2", JSON.stringify(st));
      localStorage.setItem(BKEY, JSON.stringify(boost));
      sync();
      openRateSheet();
    };
    document.getElementById("rClose").onclick = function () { sh.hidden = true; };
  }
  function sync() {
    var hud = document.querySelector("#stage .hud"), meters = document.getElementById("meters");
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    if (!hud || !meters || !st) return;
    var btn = document.getElementById("ratePill");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "ratePill";
      btn.className = "gear-btn";
      btn.style.cssText = "width:100%;margin:0 0 6px;padding:5px 8px;color:#f7df99;";
      hud.insertBefore(btn, meters);
      btn.onclick = openRateSheet;
    }
    btn.textContent = "РЕЙТИНГ ПРЕЗИДЕНТА · " + calcRate(st, getBoost()) + "%";
  }
  document.addEventListener("click", function () { setTimeout(sync, 230); });
  window.addEventListener("load", function () { setTimeout(sync, 210); });
})();
