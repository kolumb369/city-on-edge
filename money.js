(function () {
  var SCALE = 10;

  function fmt(units, signed) {
    var mln = Math.round(units * SCALE);
    var abs = Math.abs(mln);
    var sign = signed ? (mln > 0 ? "+" : (mln < 0 ? "-" : "")) : (mln < 0 ? "-" : "");
    if (abs >= 1000) return sign + (abs / 1000).toFixed(2).replace(".", ",") + " млрд";
    return sign + abs + " млн";
  }

  function stripSuffix(txt) {
    return (txt || "").replace(/\s*\x28[^\x29]*\x29\s*$/g, "").trim();
  }

  function syncHud() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    var spans = document.querySelectorAll("#hudNums > span");
    if (st && spans.length >= 3) {
      spans[0].textContent = "ДЕНЬ " + st.m;
      spans[1].textContent = "КАЗНА " + fmt(st.b, false);
      spans[2].textContent = "СЕЙФ " + fmt(st.s, false);
    }
    if (!st || st.over || !st.cur || !st.cur.item) return;

    var nBtn = document.getElementById("nBtn");
    var yBtn = document.getElementById("yBtn");
    if (nBtn && st.cur.item.no && st.cur.item.no.e) {
      var nb = st.cur.item.no.e.budget || 0;
      nBtn.textContent = stripSuffix(nBtn.textContent) + " (" + (nb ? fmt(nb, true) : "0") + ")";
    }
    if (yBtn && st.cur.item.yes && st.cur.item.yes.e) {
      var yb = st.cur.item.yes.e.budget || 0;
      yBtn.textContent = stripSuffix(yBtn.textContent) + " (" + (yb ? fmt(yb, true) : "0") + ")";
    }
  }

  document.addEventListener("click", function () { setTimeout(syncHud, 220); });
  document.addEventListener("touchend", function () { setTimeout(syncHud, 240); });
  window.addEventListener("load", function () { setTimeout(syncHud, 120); });
})();
