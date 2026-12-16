(function () {
  var MAP = {
    "Поліція": "police",
    "Бізнес": "biz",
    "Громада": "civ",
    "Опозиц.": "opp",
    "Армія": "army",
    "Бандити": "mafia"
  };

  function setCover() {
    var bg = document.querySelector(".cover-bg");
    if (bg) {
      bg.style.backgroundImage =
        "linear-gradient(180deg, rgba(11,11,15,0.12) 0%, rgba(11,11,15,0.48) 54%, rgba(7,7,10,0.97) 84%), url(assets/cover.webp?v=28)";
      bg.style.backgroundPosition = "center 16%";
      bg.style.backgroundSize = "cover";
      bg.style.backgroundRepeat = "no-repeat";
    }
  }

  function swapArt() {
    setCover();
    var card = document.getElementById("activeCard");
    if (!card) return;
    var role = card.querySelector(".role");
    var line = card.querySelector(".line");
    var art = card.querySelector(".art");
    if (!art) {
      art = document.createElement("div");
      art.className = "art";
      card.prepend(art);
    }

    if (role && role.textContent.indexOf("ФІНАЛ") !== -1) {
      var txt = line ? line.textContent : "";
      if (txt.indexOf("Казна") !== -1) {
        art.style.backgroundImage = "url(assets/revolt_bankrupt.webp?v=28), url(assets/cover.webp?v=28)";
        return;
      }
      var fk = null;
      Object.keys(MAP).forEach(function (label) {
        if (txt.indexOf(label) !== -1) fk = MAP[label];
      });
      art.style.backgroundImage = fk
        ? "url(assets/angry_" + fk + ".webp?v=28), url(assets/" + fk + ".webp?v=28)"
        : "url(assets/cover.webp?v=28)";
      return;
    }

    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    if (!st || !st.cur) return;
    var k = st.cur.k;
    var low = st.fac && st.fac[k] <= 25;
    art.style.backgroundImage = low
      ? "url(assets/angry_" + k + ".webp?v=28), url(assets/" + k + ".webp?v=28)"
      : "url(assets/" + k + ".webp?v=28)";
  }

  setCover();
  document.addEventListener("click", function () { setTimeout(swapArt, 230); });
  document.addEventListener("touchend", function () { setTimeout(swapArt, 250); });
  window.addEventListener("load", function () { setTimeout(swapArt, 120); });
})();
