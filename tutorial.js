(function () {
  var KEY = "ua_pres_tut_v2";
  var STEPS = [
    { sel: "#hudNums", text: "Верхня панель: поточний день, державна казна та особистий сейф. У МЕНЮ можна перекладати гроші й вмикати радника." },
    { sel: "#meters", text: "Це 6 сил держави. Тримай усі вище 0: якщо хоча б одна обнулиться, почнеться бунт." },
    { sel: "#activeCard", text: "Це справа дня. Тягни картку вправо (ТАК) або вліво (НІ) — або натискай кнопки знизу." },
    { sel: "#dock", text: "На кнопках одразу видно суму, яку отримає або витратить казна. Перші 10 ходів — старт каденції, далі відкривається МАПА." }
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
      setTimeout(function () { show(0); }, 200);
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
