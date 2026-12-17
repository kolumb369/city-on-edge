(function () {
  var KEY = "ua_pres_tut_v3";
  var STEPS = [
    { sel: "#hudNums", text: "Верхня панель: поточний день, державна казна, особистий сейф і МЕНЮ (звук, графіка, вихід, донат)." },
    { sel: "#officeBtn", text: "ОСОБИСТИЙ СЕЙФ: переказ по 100 млн, радник, а також МАЙНО, ПІДКУП (раз на 10 дн. на 1 хід) і 10 ЗАКОНІВ — усе оплачується тільки із сейфа." },
    { sel: "#ratePill", text: "ЛІГА І РЕЙТИНГ: рахується із 6 сил, звернення до країни та покупок із сейфа. Тут лежать 14 значків-відзнак (до 365 днів) і таблиця гравців." },
    { sel: "#meters", text: "Шість сил держави. Тримай кожну вище 0 — якщо хоча б одна обнулиться, почнеться бунт із власним фіналом." },
    { sel: "#activeCard", text: "Дні 1–5 — вступ на посаду, далі основна колода (зокрема справи НАБУ, ДБР і САП). Дорогі маєтки із сейфа кожні 4 дні привертають аудит." },
    { sel: "#dock", text: "Тягни картку або тисни кнопки знизу: у дужках одразу видно точну зміну казни в млн або млрд." }
  ];
  var cur = 0;

  function clear() {
    document.querySelectorAll(".tut-spot").forEach(function (el) { el.classList.remove("tut-spot"); });
    var box = document.getElementById("tutTip");
    if (box) box.remove();
  }

  function show(i) {
    clear();
    var stg = document.getElementById("stage");
    if (!stg || stg.hidden) return;
    if (i >= STEPS.length) {
      try { localStorage.setItem(KEY, "1"); } catch (e) {}
      return;
    }
    cur = i;
    var step = STEPS[i];
    var target = document.querySelector(step.sel);
    if (target) target.classList.add("tut-spot");
    var tip = document.createElement("div");
    tip.id = "tutTip";
    tip.className = "tut-tip";
    tip.innerHTML =
      '<div class="tut-step">НАВЧАННЯ ' + (i + 1) + " / " + STEPS.length + "</div>" +
      '<p class="tut-text">' + step.text + "</p>" +
      '<div class="tut-actions">' +
      '<button type="button" class="tut-skip" id="tutSkip">Пропустити</button>' +
      '<button type="button" class="tut-next" id="tutNext">' + (i === STEPS.length - 1 ? "Почати" : "Далі") + "</button>" +
      "</div>";
    document.body.appendChild(tip);
    document.getElementById("tutSkip").onclick = function (e) {
      e.stopPropagation();
      try { localStorage.setItem(KEY, "1"); } catch (err) {}
      clear();
    };
    document.getElementById("tutNext").onclick = function (e) {
      e.stopPropagation();
      show(cur + 1);
    };
  }

  document.addEventListener("click", function (e) {
    var id = e.target && e.target.id;
    if (id === "playBtn") {
      try { localStorage.removeItem(KEY); } catch (err) {}
      setTimeout(function () { show(0); }, 260);
    }
    if (id === "menuBtn") {
      setTimeout(function () {
        var box = document.getElementById("sheetCard");
        var closeBtn = document.getElementById("sClose");
        if (!box || !closeBtn || document.getElementById("reTutBtn")) return;
        var b = document.createElement("button");
        b.type = "button";
        b.id = "reTutBtn";
        b.className = "s-btn";
        b.textContent = "Пройти навчання";
        b.onclick = function () {
          document.getElementById("sheet").hidden = true;
          show(0);
        };
        box.insertBefore(b, closeBtn);
      }, 25);
    }
  });
})();
