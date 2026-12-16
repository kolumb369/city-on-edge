(function () {
  var ARM_SVG = {
    fpv: '<svg viewBox="0 0 24 24"><circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M7 7l10 10M17 7L7 17"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/></svg>',
    ppo: '<svg viewBox="0 0 24 24"><path d="M4 19h16M7 19l3-7h4l3 7M12 12L18 5M14 5h4v4"/></svg>',
    armor: '<svg viewBox="0 0 24 24"><path d="M3 14h18l-2-4H7l-4 4zM14 10V7h5M19 8.5h3"/><circle cx="6.5" cy="16.5" r="1.8"/><circle cx="12" cy="16.5" r="1.8"/><circle cx="17.5" cy="16.5" r="1.8"/></svg>',
    missile: '<svg viewBox="0 0 24 24"><path d="M5 19l11-11c2-2 3.5-3 3.5-3s-1 1.5-3 3.5L5.5 19.5M8 12l-3 1 2 2M12 16l-1 3-2-2"/></svg>'
  };

  try {
    var t = JSON.parse(localStorage.getItem("ua_triad_v1") || "null");
    if (t && t.bonusRate > 25) {
      t.bonusRate = 0;
      localStorage.setItem("ua_triad_v1", JSON.stringify(t));
    }
  } catch (e) {}

  function addMapTabAndFixRate() {
    var bar = document.getElementById("triadBar");
    if (!bar) return;
    var g = null;
    try { g = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    var rBtn = bar.querySelector('[data-tt="rating"]');
    if (rBtn && g && g.fac) {
      var fAvg = (g.fac.police + g.fac.biz + g.fac.civ + g.fac.opp + g.fac.army + g.fac.mafia) / 6;
      var t = null;
      try { t = JSON.parse(localStorage.getItem("ua_triad_v1") || "null"); } catch (e) {}
      var b = t ? Math.min(25, t.bonusRate || 0) : 0;
      var realRate = Math.max(0, Math.min(100, Math.round(fAvg * 0.55 + 54 * 0.25 + 58 * 0.2 + b)));
      rBtn.textContent = "РЕЙТ. " + realRate + "%";
    }
    var mTab = bar.querySelector('[data-tt="map"]');
    if (!mTab) {
      mTab = document.createElement("button");
      mTab.type = "button";
      mTab.className = "t-tab";
      mTab.setAttribute("data-tt", "map");
      bar.appendChild(mTab);
    }
    var day = g ? g.m : 1;
    mTab.textContent = day >= 10 ? "МАПА" : "МАПА " + day + "/10";
    mTab.onclick = function () {
      var realMapBtn = document.getElementById("mapLvBtn");
      if (realMapBtn && day >= 10) realMapBtn.click();
    };
  }

  function enhanceTriadView() {
    var v = document.getElementById("triadView");
    if (!v || v.hidden) return;
    v.querySelectorAll("[data-buy]").forEach(function (btn) {
      var row = btn.closest(".t-row");
      if (!row || row.querySelector(".arm-ico")) return;
      var id = btn.getAttribute("data-buy");
      var left = row.firstElementChild;
      if (left && ARM_SVG[id]) {
        var wrap = document.createElement("div");
        wrap.className = "arm-left";
        wrap.innerHTML = '<div class="arm-ico">' + ARM_SVG[id] + "</div>";
        row.insertBefore(wrap, left);
        wrap.appendChild(left);
      }
    });
    var costs = { def: "Оборона (20 FPV)", wear: "Удар (25 FPV, 3 рак.)", push: "Штурм (30 FPV, 8 бр.)" };
    v.querySelectorAll("[data-op]").forEach(function (btn) {
      var op = btn.getAttribute("data-op").split(":")[0];
      if (costs[op]) btn.textContent = costs[op];
    });
  }

  function attachPhysics() {
    var card = document.getElementById("activeCard");
    if (!card || card._physBound) return;
    card._physBound = true;
    var startX = 0, startY = 0, dx = 0, dy = 0, active = false;

    function onStart(x, y) {
      active = true;
      startX = x;
      startY = y;
      dx = 0;
      dy = 0;
      card.classList.add("dragging");
    }
    function onMove(x, y) {
      if (!active) return;
      dx = x - startX;
      dy = (y - startY) * 0.22;
      var rot = Math.max(-14, Math.min(14, dx * 0.055));
      card.style.transform = "translate3d(" + (dx * 0.85).toFixed(1) + "px," + dy.toFixed(1) + "px,0) rotate(" + rot.toFixed(2) + "deg)";
      var art = card.querySelector(".art");
      if (art) art.style.transform = "translate3d(" + (-dx * 0.08).toFixed(1) + "px,0,0) scale(1.04)";
      card.classList.toggle("pull-yes", dx > 26);
      card.classList.toggle("pull-no", dx < -26);
    }
    function onEnd() {
      if (!active) return;
      active = false;
      card.classList.remove("dragging", "pull-yes", "pull-no");
      var art = card.querySelector(".art");
      if (dx > 88) {
        card.style.transform = "translate3d(420px,24px,0) rotate(18deg)";
        setTimeout(function () {
          card.style.transform = "";
          if (art) art.style.transform = "";
          var yb = document.getElementById("yBtn");
          if (yb) yb.click();
        }, 120);
      } else if (dx < -88) {
        card.style.transform = "translate3d(-420px,24px,0) rotate(-18deg)";
        setTimeout(function () {
          card.style.transform = "";
          if (art) art.style.transform = "";
          var nb = document.getElementById("nBtn");
          if (nb) nb.click();
        }, 120);
      } else {
        card.style.transform = "";
        if (art) art.style.transform = "";
      }
    }

    card.addEventListener("touchstart", function (e) { onStart(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    card.addEventListener("touchmove", function (e) { onMove(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    card.addEventListener("touchend", onEnd);
    card.addEventListener("mousedown", function (e) { onStart(e.clientX, e.clientY); });
    window.addEventListener("mousemove", function (e) { onMove(e.clientX, e.clientY); });
    window.addEventListener("mouseup", onEnd);
  }

  function refreshAll() {
    addMapTabAndFixRate();
    enhanceTriadView();
    attachPhysics();
  }
  document.addEventListener("click", function () { setTimeout(refreshAll, 140); });
  window.addEventListener("load", function () { setTimeout(refreshAll, 240); });
})();
