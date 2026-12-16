(function () {
  var META = {
    police: { n: "Поліція", c: "#38bdf8", img: "assets/police.webp" },
    biz:    { n: "Бізнес",  c: "#fbbf24", img: "assets/biz.webp" },
    civ:    { n: "Громада", c: "#4ade80", img: "assets/civ.webp" },
    opp:    { n: "Опозиц.", c: "#c084fc", img: "assets/opp.webp" },
    army:   { n: "Армія",   c: "#a3e635", img: "assets/army.webp" },
    mafia:  { n: "Бандити", c: "#f87171", img: "assets/mafia.webp" }
  };
  var MODES = [
    { id: "soft", t: "М’який", v: 65, b: 75 },
    { id: "std",  t: "Класика", v: 55, b: 60 },
    { id: "hard", t: "Жорсткий", v: 45, b: 50 }
  ];
  var FALLBACK = {
    police: [{ q: "Поліція просить бюджет на нічні патрулі.", yes: { t: "Виділити", e: { police: 14, budget: -12, civ: -6 } }, no: { t: "Відмовити", e: { police: -12, mafia: 8 } } }],
    biz:    [{ q: "Бізнес пропонує аванс за пільги для складів.", yes: { t: "Погодитись", e: { biz: 14, budget: 20, civ: -8 } }, no: { t: "Відмовити", e: { biz: -12, civ: 8 } } }],
    civ:    [{ q: "Громада вимагає заморозити тарифи.", yes: { t: "Заморозити", e: { civ: 15, budget: -14 } }, no: { t: "Підняти", e: { civ: -14, budget: 12 } } }],
    opp:    [{ q: "Опозиція вимагає прямий ефір щотижня.", yes: { t: "Дозволити", e: { opp: 14, civ: 6, mafia: -8 } }, no: { t: "Заборонити", e: { opp: -14, police: 6 } } }],
    army:   [{ q: "Армія просить рації та генератори.", yes: { t: "Оплатити", e: { army: 15, budget: -14 } }, no: { t: "Урізати", e: { army: -15, budget: 5 } } }],
    mafia:  [{ q: "Бандити платять за пропуск нічних фур.", yes: { t: "Взяти частку", e: { mafia: 16, budget: 20, police: -12 } }, no: { t: "Відмовити", e: { mafia: -15, police: 10 } } }]
  };
  var deck = FALLBACK, mode = MODES[1], st = null, busy = false;
  var clamp = function (x) { return Math.max(0, Math.min(100, x)); };

  function renderCover() {
    document.getElementById("cover").hidden = false;
    document.getElementById("stage").hidden = true;
    var row = document.getElementById("modeRow");
    row.innerHTML = MODES.map(function (m) {
      return '<button type="button" class="mode-btn ' + (m.id === mode.id ? "on" : "") + '" data-m="' + m.id + '">' + m.t + '</button>';
    }).join("");
    row.querySelectorAll("[data-m]").forEach(function (b) {
      b.onclick = function () { mode = MODES.find(function (x) { return x.id === b.dataset.m; }); renderCover(); };
    });
    document.getElementById("playBtn").onclick = start;
  }

  function nextCard(forcedKey) {
    var keys = Object.keys(META).filter(function (k) { return k !== st.last; });
    var k = forcedKey && forcedKey !== st.last ? forcedKey : keys[Math.floor(Math.random() * keys.length)];
    var list = (deck[k] && deck[k].length) ? deck[k] : FALLBACK[k];
    if (!st.used[k]) st.used[k] = [];
    var pool = list.map(function (_, i) { return i; }).filter(function (i) { return st.used[k].indexOf(i) === -1; });
    if (!pool.length) { st.used[k] = []; pool = list.map(function (_, i) { return i; }); }
    var idx = pool[Math.floor(Math.random() * pool.length)];
    st.used[k].push(idx);
    st.last = k;
    st.cur = { k: k, item: list[idx] };
  }

  function start() {
    var v = mode.v;
    st = { m: 1, b: mode.b, s: 0, fac: { police: v, biz: v, civ: v, opp: v, army: v, mafia: v }, used: {}, last: null, cur: null, over: null, note: "Свайпніть картку або оберіть дію" };
    nextCard();
    document.getElementById("cover").hidden = true;
    document.getElementById("stage").hidden = false;
    render();
  }

  function preview(side) {
    var eff = side && st.cur ? st.cur.item[side].e : {};
    document.querySelectorAll(".meter").forEach(function (el) {
      el.classList.toggle("hit", Boolean(eff[el.dataset.k]));
    });
  }

  function commit(side) {
    if (busy || st.over || !st.cur) return;
    busy = true;
    var stamp = document.getElementById("stampEl");
    if (stamp) { stamp.className = "stamp " + side; stamp.textContent = side === "yes" ? "ТАК" : "НІ"; }
    if (navigator.vibrate) navigator.vibrate(25);
    setTimeout(function () {
      var eff = st.cur.item[side].e;
      Object.keys(eff).forEach(function (k) {
        if (k === "budget") st.b = Math.max(0, st.b + eff[k]);
        else if (k in st.fac) st.fac[k] = clamp(st.fac[k] + eff[k]);
      });
      var dead = Object.keys(st.fac).find(function (k) { return st.fac[k] <= 0; });
      if (dead) st.over = "Бунт: " + META[dead].n;
      else if (st.b <= 0) st.over = "Казна порожня";
      else { st.m += 1; st.note = "Місяць " + st.m; nextCard(); }
      busy = false;
      render();
    }, 190);
  }

  function bindSwipe(card) {
    var sx = 0, dx = 0, drag = false;
    card.ontouchstart = function (e) { if (busy || st.over) return; sx = e.touches[0].clientX; dx = 0; drag = true; card.style.transition = "none"; };
    card.ontouchmove = function (e) {
      if (!drag) return;
      dx = e.touches[0].clientX - sx;
      card.style.transform = "translateX(" + (dx * 0.65) + "px) rotate(" + (dx * 0.04) + "deg)";
      var s = document.getElementById("stampEl");
      if (dx > 28) { s.className = "stamp yes"; s.textContent = "ТАК"; preview("yes"); }
      else if (dx < -28) { s.className = "stamp no"; s.textContent = "НІ"; preview("no"); }
      else { s.className = "stamp"; preview(null); }
    };
    card.ontouchend = function () {
      if (!drag) return;
      drag = false;
      card.style.transition = "transform 0.16s ease";
      card.style.transform = "";
      preview(null);
      if (dx > 64) commit("yes");
      else if (dx < -64) commit("no");
      else { var s = document.getElementById("stampEl"); if (s) s.className = "stamp"; }
    };
  }

  function render() {
    document.getElementById("hudNums").innerHTML = '<span>МІС. ' + st.m + '</span><span>КАЗНА ' + st.b + ' МЛН</span><span>СЕЙФ ' + st.s + '</span>';
    document.getElementById("meters").innerHTML = Object.keys(META).map(function (k) {
      var v = st.fac[k], m = META[k];
      return '<button type="button" class="meter ' + (k === st.last && !st.over ? "cool" : "") + '" data-k="' + k + '" style="--c:' + m.c + '"><small>' + m.n + '</small><div class="track ' + (v <= 20 ? "low" : "") + '"><i style="width:' + v + '%"></i></div></button>';
    }).join("");
    document.querySelectorAll(".meter").forEach(function (b) {
      b.onclick = function () { if (!st.over && b.dataset.k !== st.last) { nextCard(b.dataset.k); render(); } };
    });
    var card = document.getElementById("activeCard");
    var dock = document.getElementById("dock");
    if (st.over) {
      dock.className = "dock single";
      card.innerHTML = '<div class="art-shade"></div><div class="card-body"><div class="role">ФІНАЛ</div><p class="line">' + st.over + '. Протримано місяців: ' + st.m + '.</p></div>';
      dock.innerHTML = '<button type="button" class="cta" id="reBtn">ЗАНОВО</button>';
      document.getElementById("reBtn").onclick = renderCover;
      return;
    }
    var k = st.cur.k, m = META[k], it = st.cur.item;
    dock.className = "dock";
    card.style.setProperty("--c", m.c);
    card.innerHTML = '<div class="art" style="background-image:url(' + m.img + '),radial-gradient(circle at 50% 30%,' + m.c + '44,#14121d 70%)"></div><div class="art-shade"></div><div class="stamp" id="stampEl"></div><div class="card-body"><div class="role">' + m.n + '</div><p class="line">' + it.q + '</p><p class="news">' + st.note + '</p></div>';
    dock.innerHTML = '<button type="button" class="act no" id="nBtn">' + it.no.t + '</button><button type="button" class="act yes" id="yBtn">' + it.yes.t + '</button>';
    document.getElementById("nBtn").onclick = function () { commit("no"); };
    document.getElementById("yBtn").onclick = function () { commit("yes"); };
    bindSwipe(card);
  }

  fetch("./events.json?v=" + Date.now(), { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (d) { if (d && d.mafia) deck = d; })
    .catch(function () {})
    .finally(renderCover);
  renderCover();
})();
