(function () {
  var SKEY = "dictator_save_v2";
  var OKEY = "ua_office_v57";
  var BKEY = "ua_rate_boost_v1";
  var FNAME = { police: "Пол.", biz: "Бізн.", civ: "Гром.", opp: "Опоз.", army: "Арм.", mafia: "Банд.", budget: "Казна" };

  function isAdvOn() {
    try {
      var p2 = JSON.parse(localStorage.getItem("dictator_prefs_v2") || "{}");
      if (typeof p2.advisor === "boolean") return p2.advisor;
      var p1 = JSON.parse(localStorage.getItem("dictator_prefs_v1") || "{}");
      return Boolean(p1.advisor);
    } catch (e) {
      return false;
    }
  }

  function setAdvOn(val) {
    ["dictator_prefs_v2", "dictator_prefs_v1"].forEach(function (k) {
      try {
        var obj = JSON.parse(localStorage.getItem(k) || "{}");
        obj.advisor = val;
        localStorage.setItem(k, JSON.stringify(obj));
      } catch (e) {}
    });
  }

  function fmtEff(eff) {
    return Object.keys(eff || {}).filter(function (k) { return eff[k]; }).map(function (k) {
      var v = eff[k];
      var lbl = FNAME[k] || k;
      if (k === "budget") return lbl + " " + (v > 0 ? "+" : "") + (v * 10) + " млн";
      return lbl + " " + (v > 0 ? "▲" : "▼") + Math.abs(v);
    }).join(", ");
  }

  function renderHint() {
    var body = document.querySelector("#activeCard .card-body");
    var old = document.getElementById("advHintBox");
    if (!body || !isAdvOn()) {
      if (old) old.remove();
      return;
    }
    var g = null;
    try { g = JSON.parse(localStorage.getItem(SKEY) || "null"); } catch (e) {}
    if (!g || g.over || !g.cur || !g.cur.item) {
      if (old) old.remove();
      return;
    }
    var hint = old || document.createElement("div");
    hint.id = "advHintBox";
    hint.style.cssText = "margin-top:6px;padding:6px 8px;border-radius:8px;background:rgba(216,180,90,0.12);border:1px solid rgba(216,180,90,0.38);font-size:10.5px;line-height:1.35;color:#f3e5b8;";
    var nTxt = fmtEff(g.cur.item.no && g.cur.item.no.e) || "без змін";
    var yTxt = fmtEff(g.cur.item.yes && g.cur.item.yes.e) || "без змін";
    hint.textContent = "Радник — НІ: " + nTxt + " | ТАК: " + yTxt;
    if (!old) body.appendChild(hint);
  }

  function cleanMenu() {
    var box = document.getElementById("sheetCard");
    var h2 = box && box.querySelector("h2");
    if (!h2 || h2.textContent.indexOf("НАЛАШТУВАННЯ") === -1) return;
    box.querySelectorAll("button").forEach(function (b) {
      var tx = (b.textContent || "").trim();
      if (/^(Радник|У сейф|Із сейфа|Підкуп)/.test(tx)) b.style.display = "none";
    });
  }

  function injectAdvisorInSafe() {
    var box = document.getElementById("sheetCard");
    var h2 = box && box.querySelector("h2");
    if (!h2 || h2.textContent.indexOf("ОСОБИСТИЙ СЕЙФ") === -1) return;
    var closeBtn = document.getElementById("oClose");
    if (!closeBtn || document.getElementById("safeAdvBtn")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "safeAdvBtn";
    btn.className = "s-btn";
    function paint() {
      btn.textContent = "Радник (прогноз наслідків): " + (isAdvOn() ? "УВІМК" : "ВИМК");
    }
    paint();
    btn.onclick = function (e) {
      e.stopPropagation();
      setAdvOn(!isAdvOn());
      paint();
      renderHint();
    };
    box.insertBefore(btn, closeBtn);
  }

  function applyLuxuryAudit() {
    var g = null, o = null;
    try {
      g = JSON.parse(localStorage.getItem(SKEY) || "null");
      o = JSON.parse(localStorage.getItem(OKEY) || "null");
    } catch (e) {}
    if (!g || g.over || !o || !o.owned || !o.owned.length || o.lastAuditDay === g.m) return;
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
      try { localStorage.setItem(SKEY, JSON.stringify(g)); } catch (e) {}
    }
    try { localStorage.setItem(OKEY, JSON.stringify(o)); } catch (e) {}
  }

  var box = document.getElementById("sheetCard");
  if (box && window.MutationObserver) {
    new MutationObserver(function () {
      cleanMenu();
      injectAdvisorInSafe();
    }).observe(box, { childList: true });
  }
  document.addEventListener("click", function () {
    setTimeout(cleanMenu, 25);
    setTimeout(injectAdvisorInSafe, 25);
    setTimeout(renderHint, 240);
    setTimeout(applyLuxuryAudit, 250);
  });
  window.addEventListener("load", function () {
    setTimeout(renderHint, 220);
    setTimeout(applyLuxuryAudit, 240);
  });
})();
