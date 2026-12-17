(function () {
  var OKEY = "ua_office_v57";
  var BKEY = "ua_rate_boost_v1";

  function cleanMenu() {
    var box = document.getElementById("sheetCard");
    if (!box) return;
    var h2 = box.querySelector("h2");
    if (!h2 || h2.textContent.indexOf("НАЛАШТУВАННЯ") === -1) return;
    box.querySelectorAll("button").forEach(function (b) {
      var tx = (b.textContent || "").trim();
      if (/^(Радник|У сейф|Із сейфа|Підкуп)/.test(tx)) {
        b.style.display = "none";
      }
    });
  }

  function injectAdvisorInSafe() {
    var box = document.getElementById("sheetCard");
    if (!box) return;
    var h2 = box.querySelector("h2");
    if (!h2 || h2.textContent.indexOf("ОСОБИСТИЙ СЕЙФ") === -1) return;
    if (document.getElementById("safeAdvBtn")) return;
    var closeBtn = document.getElementById("oClose");
    if (!closeBtn) return;
    var advBtn = document.createElement("button");
    advBtn.type = "button";
    advBtn.id = "safeAdvBtn";
    advBtn.className = "s-btn";
    function paint() {
      var p = {};
      try { p = JSON.parse(localStorage.getItem("dictator_prefs_v2") || "{}"); } catch (e) {}
      advBtn.textContent = "Радник (точність при 45+): " + (p.advisor ? "УВІМК" : "ВИМК");
    }
    paint();
    advBtn.onclick = function () {
      var p = {};
      try { p = JSON.parse(localStorage.getItem("dictator_prefs_v2") || "{}"); } catch (e) {}
      p.advisor = !p.advisor;
      try { localStorage.setItem("dictator_prefs_v2", JSON.stringify(p)); } catch (e) {}
      paint();
    };
    box.insertBefore(advBtn, closeBtn);
  }

  function applyLuxuryAudit() {
    var g = null, o = null;
    try {
      g = JSON.parse(localStorage.getItem("dictator_save_v2") || "null");
      o = JSON.parse(localStorage.getItem(OKEY) || "null");
    } catch (e) {}
    if (!g || g.over || !o || !o.owned || !o.owned.length) return;
    if (o.lastAuditDay === g.m) return;
    o.lastAuditDay = g.m;
    var luxCount = o.owned.filter(function (id) {
      return id === "mezhy" || id === "villa" || id === "yacht" || id === "jet";
    }).length;
    if (luxCount > 0 && g.m % 4 === 0) {
      var boost = { b: 0, cd: 0 };
      try { boost = JSON.parse(localStorage.getItem(BKEY) || '{"b":0,"cd":0}'); } catch (e) {}
      boost.b = Math.max(-25, (boost.b || 0) - luxCount);
      try { localStorage.setItem(BKEY, JSON.stringify(boost)); } catch (e) {}
      g.fac.opp = Math.max(1, g.fac.opp - luxCount * 2);
      g.note = "НАБУ і ДБР перевірили майно із сейфа: рейтинг -" + luxCount + "%, Опозиція -" + (luxCount * 2) + ".";
      try { localStorage.setItem("dictator_save_v2", JSON.stringify(g)); } catch (e) {}
    }
    try { localStorage.setItem(OKEY, JSON.stringify(o)); } catch (e) {}
  }

  document.addEventListener("click", function () {
    setTimeout(cleanMenu, 35);
    setTimeout(injectAdvisorInSafe, 45);
    setTimeout(applyLuxuryAudit, 250);
  });
  window.addEventListener("load", function () {
    setTimeout(applyLuxuryAudit, 220);
  });
})();
