(function () {
  var SCALE = 10;

  function fmtUah(units, signed) {
    var mln = Math.round(units * SCALE);
    var abs = Math.abs(mln);
    var sign = signed ? (mln > 0 ? "+" : (mln < 0 ? "-" : "")) : (mln < 0 ? "-" : "");
    if (abs >= 1000) {
      var bln = (abs / 1000).toFixed(2).replace(".", ",");
      return sign + bln + " млрд грн";
    }
    return sign + abs + " млн грн";
  }

  function cleanLabel(txt) {
    return (txt || "").replace(/\s*\([^)]*грн\)\s*$/i, "").trim();
  }

  function syncMoney() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    var spans = document.querySelectorAll("#hudNums span");
    if (st && spans.length >= 3) {
      spans[1].textContent = "КАЗНА " + fmtUah(st.b, false);
      spans[2].textContent = "СЕЙФ " + fmtUah(st.s, false);
    }
    if (!st || st.over || !st.cur || !st.cur.item) return;

    var nBtn = document.getElementById("nBtn");
    var yBtn = document.getElementById("yBtn");
    if (nBtn && st.cur.item.no && st.cur.item.no.e) {
      var nb = st.cur.item.no.e.budget || 0;
      nBtn.textContent = cleanLabel(nBtn.textContent) + " (" + (nb ? fmtUah(nb, true) : "0 грн") + ")";
    }
    if (yBtn && st.cur.item.yes && st.cur.item.yes.e) {
      var yb = st.cur.item.yes.e.budget || 0;
      yBtn.textContent = cleanLabel(yBtn.textContent) + " (" + (yb ? fmtUah(yb, true) : "0 грн") + ")";
    }
  }

  document.addEventListener("click", function () { setTimeout(syncMoney, 235); });
  document.addEventListener("touchend", function () { setTimeout(syncMoney, 255); });
  window.addEventListener("load", function () { setTimeout(syncMoney, 180); });
})();
