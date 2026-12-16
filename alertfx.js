(function () {
  var REC_KEY = "ua_pres_records_v1";
  var POOL = {
    raid: [
      "Повітряна тривога по областях: мобільні групи вийшли на рубежі.",
      "Сили ППО працюють у небі над центром і півднем України.",
      "Енергетики перевели магістральні підстанції на резервні лінії.",
      "У Києві, Дніпрі та Хмельницькому відкрито всі пункти незламності."
    ],
    drone: [
      "Нова партія FPV-дронів на оптоволокні вирушила на схід.",
      "Оборонні цехи в Дніпрі та Запоріжжі нарощують випуск БПЛА.",
      "Бригади отримали додаткові станції РЕБ і нічні тепловізори.",
      "Сили безпілотних систем звітують про ураження складів РФ."
    ],
    missile: [
      "Українські інженери провели черговий пуск нової ракети.",
      "Випробування вітчизняної балістики підтвердили задану дальність.",
      "Кабмін погодив додаткове фінансування серійних пускових установок.",
      "У ВПК готують другу лінію складання далекобійних ракет."
    ],
    front: [
      "ЗСУ відбили укріплену позицію на Донецькому напрямку.",
      "На Луганському рубежі тривають жорсткі артилерійські дуелі.",
      "Морські дрони тримають кораблі РФ подалі від узбережжя Криму.",
      "Генштаб перекинув резерви для посилення прикордоння."
    ],
    graft: [
      "ДБР, НАБУ та САП відкрили нове провадження щодо держзакупівель.",
      "У Верховній Раді вимагають оприлюднити акти ремонтів мереж.",
      "Слідчі вилучили сервери підпільних кол-центрів у Києві та Дніпрі.",
      "Аудитори перевіряють ціни на комплектуючі та генератори."
    ],
    world: [
      "США та ЄС погодили новий раунд консультацій щодо допомоги.",
      "У Брюсселі обговорюють передачу доходів від активів РФ Україні.",
      "Посли G7 нагадали про виконання антикорупційних маяків.",
      "Партнери готують партію броньованої техніки та радарів ППО."
    ],
    gen: [
      "Офіс Президента оновив координацію з усіма 24 областями.",
      "На засіданні Ставки звірили запаси пального та трансформаторів.",
      "Уряд переглянув графік міжобласних перевезень і логістики.",
      "МВС посилило перевірки на трасах між заходом і центром країни.",
      "У Львівській та Одеській областях прискорили митне оформлення вантажів.",
      "Енергосистема тримає частоту після вечірнього піку споживання."
    ]
  };
  var hideTimer = null, lastSig = "", lastMsg = "", lastBadgeM = 0;

  function pickMsg(q) {
    var bucket = POOL.gen;
    if (/тривог/i.test(q)) bucket = POOL.raid;
    else if (/fpv|дрон|бомбер|реб|бпла/i.test(q)) bucket = POOL.drone;
    else if (/ракет|баліст/i.test(q)) bucket = POOL.missile;
    else if (/відбил|донец|луган|крим|захоп|фронт/i.test(q)) bucket = POOL.front;
    else if (/хабар|дбр|набу|сап|кол-центр|нарко|офшор|підроб/i.test(q)) bucket = POOL.graft;
    else if (/сша|єс|євро|сенат|g7|транш|допомог/i.test(q)) bucket = POOL.world;
    var list = bucket.filter(function (x) { return x !== lastMsg; });
    var chosen = list[Math.floor(Math.random() * list.length)] || bucket[0];
    lastMsg = chosen;
    return chosen;
  }

  function saveRecord(m, safe, budget) {
    if (!m || m < 2) return;
    var arr = [];
    try { arr = JSON.parse(localStorage.getItem(REC_KEY) || "[]"); } catch (e) {}
    arr.push({ m: m, s: safe || 0, b: budget || 0 });
    arr.sort(function (a, b) { return b.m - a.m || b.s - a.s; });
    var seen = {}, top = [];
    arr.forEach(function (x) {
      var k = x.m + ":" + x.s;
      if (!seen[k] && top.length < 5) { seen[k] = 1; top.push(x); }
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
    el.onclick = function () { el.remove(); };
    setTimeout(function () { el.remove(); }, 1300);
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
    var line = card && card.querySelector(".line");
    if (!card || !body || !line) return;
    var q = (line.textContent || "").trim();
    var sig = mNum + "|" + q.slice(0, 40);
    card.classList.toggle("raid-active", /тривог/i.test(q));

    var newsEl = body.querySelector(".news");
    var wfEl = body.querySelector(".war-feed");
    if (!wfEl) {
      wfEl = document.createElement("div");
      wfEl.className = "war-feed";
      body.appendChild(wfEl);
    }
    if (sig !== lastSig) {
      lastSig = sig;
      var fresh = pickMsg(q);
      try { localStorage.setItem("ua_war_log", fresh); } catch (e) {}
      if (newsEl) {
        var tail = (newsEl.textContent || "").match(/\[[^\]]+\]/);
        newsEl.textContent = fresh + (tail ? " " + tail[0] : "");
        newsEl.classList.remove("fade-out");
      }
      wfEl.textContent = "ОПЕРАТИВНО: " + fresh;
      wfEl.classList.remove("fade-out");
      clearTimeout(hideTimer);
      hideTimer = setTimeout(function () {
        var n2 = document.querySelector("#activeCard .news");
        var w2 = document.querySelector("#activeCard .war-feed");
        if (n2) n2.classList.add("fade-out");
        if (w2) w2.classList.add("fade-out");
      }, 30000);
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
    setTimeout(sync, 240);
  });
  document.addEventListener("touchend", function () { setTimeout(sync, 260); });
  window.addEventListener("load", function () { setTimeout(sync, 220); });
})();
