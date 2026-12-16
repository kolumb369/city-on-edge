(function () {
  var ROLE_KEY = "dictator_role_v1";
  var ACT_KEY = "dictator_season_v1";
  var SUB_KEY = "dictator_test_sub_v1";
  var ROLES = [
    { id: "good", t: "Народний", note: "+12 Громада/Опоз.", d: { civ: 12, opp: 12, mafia: -10 }, b: -8 },
    { id: "bal",  t: "Прагматик", note: "Рівний баланс", d: {}, b: 0 },
    { id: "evil", t: "Хижак", note: "+14 Банд./Бізн., +12 казна", d: { mafia: 14, biz: 14, civ: -12 }, b: 12 }
  ];
  var SEASONS = [
    { id: "base", t: "Базова (війна)" },
    { id: "chem", t: "Хімпром" },
    { id: "audit", t: "Бюро і рада" },
    { id: "aid", t: "Транші США/ЄС" }
  ];

  function getRole() {
    try { return localStorage.getItem(ROLE_KEY) || "bal"; } catch (e) { return "bal"; }
  }
  function getSeason() {
    try { return localStorage.getItem(ACT_KEY) || "base"; } catch (e) { return "base"; }
  }

  function mountSetup() {
    var inner = document.querySelector(".cover-inner");
    var playBtn = document.getElementById("playBtn");
    if (!inner || !playBtn || document.getElementById("roleBox")) return;

    var brief = document.createElement("p");
    brief.className = "goal-brief";
    brief.textContent = "Ціль: протримайся 24 місяці війни й криз. Не дай жодній із 6 сил або казні впасти до 0 — відкриєш фінал за своїм стилем.";
    playBtn.parentNode.insertBefore(brief, document.getElementById("modeRow"));

    var box = document.createElement("div");
    box.id = "roleBox";
    playBtn.parentNode.insertBefore(box, playBtn);

    function draw() {
      var r = getRole();
      var s = getSeason();
      box.innerHTML =
        '<div class="setup-label">Який ти мер</div>' +
        '<div class="modes">' + ROLES.map(function (it) {
          return '<button type="button" class="mode-btn ' + (r === it.id ? "on" : "") + '" data-role="' + it.id + '">' + it.t + '<br><small style="font-weight:500;opacity:.8">' + it.note + '</small></button>';
        }).join("") + '</div>' +
        '<div class="setup-label">Сезон (тест-доступ відкрито)</div>' +
        '<div class="season-grid">' + SEASONS.map(function (it) {
          return '<button type="button" class="s-pick ' + (s === it.id ? "on" : "") + '" data-sn="' + it.id + '">' + it.t + '</button>';
        }).join("") + '</div>';

      box.querySelectorAll("[data-role]").forEach(function (b) {
        b.onclick = function () {
          try { localStorage.setItem(ROLE_KEY, b.dataset.role); } catch (e) {}
          draw();
        };
      });
      box.querySelectorAll("[data-sn]").forEach(function (b) {
        b.onclick = function () {
          try {
            localStorage.setItem(SUB_KEY, "1");
            localStorage.setItem(ACT_KEY, b.dataset.sn);
          } catch (e) {}
          location.reload();
        };
      });
    }
    draw();

    playBtn.addEventListener("click", function () {
      var chosen = ROLES.find(function (x) { return x.id === getRole(); }) || ROLES[1];
      setTimeout(function () {
        try {
          var st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null");
          if (st && st.m === 1) {
            st.b = Math.max(10, st.b + chosen.b);
            Object.keys(chosen.d).forEach(function (k) {
              st.fac[k] = Math.max(10, Math.min(100, st.fac[k] + chosen.d[k]));
            });
            st.note = "Образ мера: " + chosen.t + " • ціль: 24 місяці.";
            localStorage.setItem("dictator_save_v2", JSON.stringify(st));
          }
        } catch (e) {}
      }, 60);
    });
  }

  mountSetup();
})();
