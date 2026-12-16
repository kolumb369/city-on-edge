(function () {
  var KEY = "dictator_tut_done_v1";
  var STEPS = [
    { sel: "#meters", text: "Це 6 сил міста. Якщо хоча б одна впаде до 0 — почнеться бунт. Одну силу не можна кликати двічі поспіль." },
    { sel: "#activeCard", text: "Тягни картку вправо (ТАК) або вліво (НІ), або натискай кнопки внизу екрана." },
    { sel: "#hudNums", text: "Слідкуй за казною. Через МЕНЮ можна ховати по 10 млн у сейф або підкупити найслабшу фракцію." },
    { sel: "#dock", text: "Коли сила падає до 16 і нижче, спрацьовує ЗМОВА — у тебе є 1 хід на порятунок. Тримайся 24 місяці!" }
  ];
  var idx = 0;

  function clearSpot() {
    document.querySelectorAll(".tut-spot").forEach(function (el) { el.classList.remove("tut-spot"); });
    var tip = document.getElementById("tutTip");
    if (tip) tip.remove();
  }

  function showStep(i) {
    clearSpot();
    var stage = document.getElementById("stage");
    if (!stage || stage.hidden) return;
    if (i >= STEPS.length) {
      try { localStorage.setItem(KEY, "1"); } catch (e) {}
      return;
    }
    idx = i;
    var stp = STEPS[i];
    var target = document.querySelector(stp.sel);
    if (target) target.classList.add("tut-spot");
    var tip = document.createElement("div");
    tip.id = "tutTip";
    tip.className = "tut-tip";
    tip.innerHTML =
      '<div class="tut-step">ПІДКАЗКА ' + (i + 1) + ' / ' + STEPS.length + '</div>' +
      '<p class="tut-text">' + stp.text + '</p>' +
      '<div class="tut-actions">' +
      '<button type="button" class="tut-skip" id="tutSkip">Пропустити</button>' +
      '<button type="button" class="tut-next" id="tutNext">' + (i === STEPS.length - 1 ? "Зрозуміло" : "Далі") + '</button>' +
      '</div>';
    document.body.appendChild(tip);
    document.getElementById("tutSkip").onclick = function () {
      try { localStorage.setItem(KEY, "1"); } catch (e) {}
      clearSpot();
    };
    document.getElementById("tutNext").onclick = function () { showStep(idx + 1); };
  }

  window.startTutorial = function () { showStep(0); };

  document.addEventListener("click", function (e) {
    var id = e.target && e.target.id;
    if (id === "playBtn") {
      var done = false;
      try { done = localStorage.getItem(KEY) === "1"; } catch (err) {}
      if (!done) setTimeout(function () { showStep(0); }, 120);
    }
  });
})();
