(function () {
  var EVENTS = [
    { re: /тривог/i, tag: "ТРИВОГА", msg: "Повітряна тривога по областях: працює ППО." },
    { re: /відбил/i, tag: "ФРОНТ", msg: "ЗСУ відбили ділянку на східному напрямку." },
    { re: /захоп/i, tag: "ФРОНТ", msg: "Ворог тисне: тимчасово втрачено прикордонне село." },
    { re: /ракет/i, tag: "ВПК", msg: "Українські інженери провели пуск нової ракети." },
    { re: /хабар/i, tag: "СПРАВА", msg: "У зведенні з’явилась нова справа про хабар." },
    { re: /євросоюз|єс|сша|допомог/i, tag: "СВІТ", msg: "Оновлено переговори щодо допомоги США та ЄС." }
  ];
  var lastText = "";

  function syncCard() {
    var card = document.getElementById("activeCard");
    var body = card && card.querySelector(".card-body");
    var line = body && body.querySelector(".line");
    if (!card || !body || !line) return;
    var q = line.textContent || "";
    var isRaid = /тривог/i.test(q);
    card.classList.toggle("raid-active", isRaid);
    var oldBadge = body.querySelector(".raid-badge");
    if (isRaid && !oldBadge) {
      var b = document.createElement("div");
      b.className = "raid-badge";
      b.textContent = "ПОВІТРЯНА ТРИВОГА • ВСІ ОБЛАСТІ";
      body.prepend(b);
    } else if (!isRaid && oldBadge) {
      oldBadge.remove();
    }
    if (q !== lastText) {
      lastText = q;
      var hit = EVENTS.find(function (x) { return x.re.test(q); });
      if (hit) {
        try { localStorage.setItem("ua_war_log", hit.tag + ": " + hit.msg); } catch (e) {}
      }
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
      box.innerHTML = "<b>ЖУРНАЛ:</b> " + saved;
    }
  }

  document.addEventListener("click", function () { setTimeout(syncCard, 230); });
  document.addEventListener("touchend", function () { setTimeout(syncCard, 250); });
  window.addEventListener("load", function () { setTimeout(syncCard, 200); });
})();
