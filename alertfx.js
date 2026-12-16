(function () {
  var REC_KEY = "ua_pres_records_v1";
  var RULES = [
    { re: /тривог/i, t: "ТРИВОГА", l: ["Повітряна тривога по областях: працює ППО.", "Мобільні групи вийшли на рубежі перехоплення.", "Енергетики перевели вузли на резервні схеми."] },
    { re: /fpv|дрон|бомбер|реб/i, t: "ДРОНИ", l: ["Нова партія FPV-дронів і РЕБ пішла на схід.", "Виробники нарощують випуск оптоволоконних дронів.", "Бригади отримали наземні станції керування."] },
    { re: /ракет|баліст/i, t: "ВПК", l: ["Українські інженери провели пуск нової ракети.", "Випробування вітчизняної ракети пройшли успішно.", "Оборонні цехи готують серійний випуск ракет."] },
    { re: /відбил|донец|луган|крим/i, t: "ФРОНТ", l: ["ЗСУ відбили укріплений рубіж на сході.", "Генштаб оновив зведення щодо Донецького напрямку.", "Морські дрони тримають флот РФ біля Криму."] },
    { re: /захоп|евакуац|просув/i, t: "ФРОНТ", l: ["Ворог тисне на прикордонній ділянці сходу.", "Розгорнуто додаткові рейси евакуації з області.", "Резерви перекинуто для стабілізації лінії."] },
    { re: /кол-центр|києв|дніпр/i, t: "СХЕМИ", l: ["У Києві та Дніпрі накрили сірі кол-центри.", "Слідчі вилучили сервери підпільних офісів.", "Фінмоніторинг перевіряє рахунки кол-центрів."] },
    { re: /нарко|заклад/i, t: "МВС", l: ["В Одеській і Миколаївській областях перекрито канал.", "Нацполіція звітує про вилучення партії синтетики.", "Синдикат втратив транзитний склад на півдні."] },
    { re: /хабар|дбр|набу|сап|офшор/i, t: "СПРАВА", l: ["ДБР, НАБУ та САП відкрили провадження щодо закупівель.", "Антикорупційні органи перевіряють тендерні акти.", "У Раді вимагають відставки фігурантів розслідування."] },
    { re: /сша|єс|євро|сенат|g7|транш/i, t: "СВІТ", l: ["США та ЄС погодили новий раунд переговорів.", "Партнери перевіряють виконання маяків допомоги.", "У Брюсселі обговорюють заморожені активи РФ."] },
    { re: /відбудов|акти|підроб|дешев/i, t: "ТИЛ", l: ["Ревізори звіряють акти відбудови деокупованих сіл.", "Інспекція перевіряє сертифікати нових деталей.", "Громади вимагають відкритих кошторисів ремонту."] }
  ];
  var hideTimer = null, lastQ = "", lastBadgeM = 0;

  function saveRecord(m, safe, budget) {
    if (!m || m < 2) return;
    var arr = [];
    try { arr = JSON.parse(localStorage.getItem(REC_KEY) || "[]"); } catch (e) {}
    arr.push({ m: m, s: safe || 0, b: budget || 0 });
    arr.sort(function (a, b) { return b.m - a.m || b.s - a.s; });
    var seen = {}, top = [];
    arr.forEach(function (x) {
      var key = x.m + ":" + x.s;
      if (!seen[key] && top.length < 5) { seen[key] = 1; top.push(x); }
    });
    try { localStorage.setItem(REC_KEY, JSON.stringify(top)); } catch (e) {}
  }

  function showBadge(m) {
    var old = document.getElementById("msPop");
    if (old) old.remove();
    var el = document.createElement("div");
    el.id = "msPop";
    el.className = "milestone-pop";
    el.innerHTML = "<div><b>" + m + " МІС.</b><span>Відзнака стійкості</span></div>";
    document.body.appendChild(el);
    var kill = function () { el.remove(); };
    el.onclick = kill;
    setTimeout(kill, 1300);
  }

  function sync() {
    var first = document.querySelector("#hudNums span");
    var mNum = 0;
    if (first) {
      first.textContent = first.textContent.replace("/24", "");
      var mm = first.textContent.match(/\d+/);
      if (mm) mNum = Number(mm[0]);
    }
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    if (st) saveRecord(st.m, st.s, st.b);
    if (mNum >= 5 && mNum % 5 === 0 && mNum !== lastBadgeM) {
      lastBadgeM = mNum;
      showBadge(mNum);
    }
    var card = document.getElementById("activeCard");
    var body = card && card.querySelector(".card-body");
    var line = body && body.querySelector(".line");
    if (!card || !body || !line) return;
    var q = line.textContent || "";
    card.classList.toggle("raid-active", /тривог/i.test(q));
    if (q !== lastQ) {
      lastQ = q;
      var rule = RULES.find(function (r) { return r.re.test(q); });
      var msg = rule ? rule.t + ": " + rule.l[Math.floor(Math.random() * rule.l.length)] : "ЗВЕДЕННЯ: Кабмін та ОП оновили план дій по областях.";
      try { localStorage.setItem("ua_war_log", msg); } catch (e) {}
      var newsEl = body.querySelector(".news");
      var wfEl = body.querySelector(".war-feed");
      if (newsEl) newsEl.classList.remove("fade-out");
      if (wfEl) wfEl.classList.remove("fade-out");
      clearTimeout(hideTimer);
      hideTimer = setTimeout(function () {
        var n2 = document.querySelector("#activeCard .news");
        var w2 = document.querySelector("#activeCard .war-feed");
        if (n2) n2.classList.add("fade-out");
        if (w2) w2.classList.add("fade-out");
      }, 30000);
    }
    var saved = "";
    try { saved = localStorage.getItem("ua_war_log") || ""; } catch (e) {}
    var box = body.querySelector(".war-feed");
    if (saved) {
      if (!box) {
        box = document.createElement("div");
        box.className = "war-feed";
        body.appendChild(box);
      }
      box.textContent = saved;
    }
  }

  document.addEventListener("click", function (e) {
    if (e.target && e.target.id === "menuBtn") {
      setTimeout(function () {
        var card = document.getElementById("sheetCard");
        var closeBtn = document.getElementById("sClose");
        if (!card || !closeBtn || document.getElementById("recBox")) return;
        var list = [];
        try { list = JSON.parse(localStorage.getItem(REC_KEY) || "[]"); } catch (err) {}
        var div = document.createElement("div");
        div.id = "recBox";
        div.style.cssText = "font-size:11.5px;color:#d6cfc2;padding:4px 2px;";
        div.innerHTML = "<b style='color:#d8b45a'>РЕКОРДИ:</b> " + (list.length ? list.map(function (r, i) { return (i + 1) + ") " + r.m + " міс. (сейф " + r.s + " МЛН)"; }).join(" · ") : "поки немає");
        card.insertBefore(div, closeBtn);
      }, 25);
    }
    setTimeout(sync, 220);
  });
  document.addEventListener("touchend", function () { setTimeout(sync, 240); });
  window.addEventListener("load", function () { setTimeout(sync, 200); });
})();
