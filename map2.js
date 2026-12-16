(function () {
  var KEY = "ua_regions_v1";
  var GOAL = 50;
  var BASE = [
    ["Київ", "Столична ОВА", "Мер Києва", 62, "Тил / центр"],
    ["Київська", "Голова ОВА", "Мер Білої Церкви", 58, "Відновлення мереж"],
    ["Хмельницька", "Голова ОВА", "Мер Хмельницького", 66, "Енерговузол / тил"],
    ["Вінницька", "Голова ОВА", "Мер Вінниці", 63, "Логістика центру"],
    ["Львівська", "Голова ОВА", "Мер Львова", 67, "Західний хаб"],
    ["Ів.-Франківська", "Голова ОВА", "Мер Ів.-Франківська", 64, "Тил / енергетика"],
    ["Тернопільська", "Голова ОВА", "Мер Тернополя", 62, "Тил / резерв"],
    ["Волинська", "Голова ОВА", "Мер Луцька", 60, "Кордон / митниця"],
    ["Рівненська", "Голова ОВА", "Мер Рівного", 59, "Північний рубіж"],
    ["Закарпатська", "Голова ОВА", "Мер Ужгорода", 61, "Транзит із ЄС"],
    ["Чернівецька", "Голова ОВА", "Мер Чернівців", 60, "Південно-західний тил"],
    ["Житомирська", "Голова ОВА", "Мер Житомира", 57, "Північний напрямок"],
    ["Чернігівська", "Голова ОВА", "Мер Чернігова", 52, "Прикордоння"],
    ["Сумська", "Голова ОВА", "Мер Сум", 46, "Прикордоння під тиском"],
    ["Харківська", "Голова ОВА", "Мер Харкова", 48, "Прифронтова область"],
    ["Полтавська", "Голова ОВА", "Мер Полтави", 58, "Газ і енергетика"],
    ["Черкаська", "Голова ОВА", "Мер Черкас", 60, "Агроцентр"],
    ["Кіровоградська", "Голова ОВА", "Мер Кропивницького", 59, "Агрорезерв"],
    ["Дніпропетровська", "Голова ОВА", "Мер Дніпра", 56, "ВПК і дрони"],
    ["Запорізька", "Голова ОВА", "Мер Запоріжжя", 45, "Лінія фронту"],
    ["Одеська", "Голова ОВА", "Мер Одеси", 55, "Порти / Чорне море"],
    ["Миколаївська", "Голова ОВА", "Мер Миколаєва", 53, "Південний рубіж"],
    ["Херсонська", "Голова ОВА", "Мер Херсона", 42, "Прифронтова / обстріли"],
    ["Донецька", "Військ. адмін.", "Голови громад", 34, "Частково окупована"],
    ["Луганська", "Військ. адмін.", "Штаб відновлення", 26, "Переважно окупована"],
    ["АР Крим", "Представництво", "Штаб деокупації", 24, "Окупована територія"]
  ];
  var sel = 0;

  function loadRegs() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved && saved.length === BASE.length) return saved;
    } catch (e) {}
    return BASE.map(function (r) {
      return { n: r[0], ova: r[1], mayor: r[2], rate: r[3], status: r[4], occ: r[3] <= 34 };
    });
  }
  function saveRegs(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }

  function openMap() {
    var regs = loadRegs();
    var old = document.getElementById("uaMapOverlay");
    if (old) old.remove();
    var wrap = document.createElement("div");
    wrap.id = "uaMapOverlay";
    wrap.className = "map-overlay";
    var cur = regs[sel];
    wrap.innerHTML =
      '<div class="map-head"><b>РІВЕНЬ 2 · МАПА УКРАЇНИ ТА ВЕРТИКАЛЬ</b><button type="button" class="gear-btn" id="closeMapBtn">НАЗАД</button></div>' +
      '<div class="map-grid">' + regs.map(function (r, i) {
        return '<button type="button" class="reg-tile' + (i === sel ? " sel" : "") + (r.occ ? " occ" : "") + '" data-ri="' + i + '">' +
          r.n + '<small>' + r.rate + '%</small></button>';
      }).join("") + '</div>' +
      '<div class="reg-box">' +
        '<b>' + cur.n + '</b> · ' + cur.status + '<br>' +
        'Вертикаль: ' + cur.ova + ' · ' + cur.mayor + '<br>' +
        'Рейтинг довіри в регіоні: <b>' + cur.rate + '%</b>' +
        '<div class="reg-acts">' +
          '<button type="button" class="s-btn" id="regFund">Субвенція (-80 млн грн, +9%)</button>' +
          '<button type="button" class="s-btn" id="regSwap">Змінити голову ОВА (+6%)</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    document.getElementById("closeMapBtn").onclick = function () { wrap.remove(); };
    wrap.querySelectorAll("[data-ri]").forEach(function (b) {
      b.onclick = function () { sel = Number(b.dataset.ri); openMap(); };
    });
    document.getElementById("regFund").onclick = function () {
      var st = null;
      try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
      if (st && st.b >= 8) {
        st.b -= 8;
        regs[sel].rate = Math.min(100, regs[sel].rate + 9);
        localStorage.setItem("dictator_save_v2", JSON.stringify(st));
        saveRegs(regs);
      }
      openMap();
    };
    document.getElementById("regSwap").onclick = function () {
      regs[sel].rate = Math.min(100, regs[sel].rate + 6);
      regs[sel].ova = "Новий голова ОВА";
      saveRegs(regs);
      openMap();
    };
  }

  function syncBtn() {
    var hud = document.getElementById("hudNums");
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    if (!hud || !st) return;
    var btn = document.getElementById("mapLvBtn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "mapLvBtn";
      btn.className = "gear-btn";
      hud.appendChild(btn);
    }
    var unlocked = st.m >= GOAL;
    btn.textContent = unlocked ? "МАПА" : st.m + "/" + GOAL;
    btn.onclick = function () {
      if (st.m >= GOAL) openMap();
    };
    if (unlocked && !st.lvl2Shown) {
      st.lvl2Shown = true;
      try { localStorage.setItem("dictator_save_v2", JSON.stringify(st)); } catch (e) {}
      openMap();
    }
  }

  document.addEventListener("click", function () { setTimeout(syncBtn, 250); });
  window.addEventListener("load", function () { setTimeout(syncBtn, 250); });
})();
