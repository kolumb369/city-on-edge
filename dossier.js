(function () {
  function decorate() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem("dictator_save_v2") || "null"); } catch (e) {}
    if (!st || st.over) return;

    document.querySelectorAll("#meters .meter[data-k]").forEach(function (btn) {
      var k = btn.dataset.k;
      var val = Math.max(0, Math.min(100, (st.fac && st.fac[k]) || 0));
      var ring = btn.querySelector(".ring");
      if (!ring) {
        ring = document.createElement("div");
        ring.className = "ring";
        ring.innerHTML = "<b></b>";
        btn.prepend(ring);
      }
      var color = val <= 20 ? "#ef4444" : getComputedStyle(btn).getPropertyValue("--c").trim();
      ring.style.setProperty("--pct", String(val));
      ring.style.setProperty("--rc", color || "#d8b45a");
      ring.classList.toggle("low", val <= 20);
      ring.firstChild.textContent = String(val);
    });

    var body = document.querySelector("#activeCard .card-body");
    var line = body && body.querySelector("p.line");
    if (body && line && !body.querySelector(".dossier-shell")) {
      var shell = document.createElement("div");
      shell.className = "dossier-shell";
      var num = String(st.m).padStart(2, "0");
      shell.innerHTML = '<div class="case-no"><span>СПРАВА №' + num + '</span><span>ТАЄМНО</span></div>';
      line.parentNode.insertBefore(shell, line);
      shell.appendChild(line);
    }

    if (body && st.m % 5 === 0 && st.lastEnvM !== st.m && !document.getElementById("envBtn")) {
      var eb = document.createElement("button");
      eb.type = "button";
      eb.id = "envBtn";
      eb.className = "env-btn";
      eb.textContent = "СЕКРЕТНИЙ КОНВЕРТ (РИЗИК / БОНУС)";
      eb.onclick = function (e) {
        e.stopPropagation();
        st.lastEnvM = st.m;
        var roll = Math.random();
        if (roll < 0.45) {
          st.b += 9;
          st.note = "Конверт: знайдено резервний контракт (+9 МЛН у казну).";
        } else if (roll < 0.78) {
          var low = Object.keys(st.fac).sort(function (a, b) { return st.fac[a] - st.fac[b]; })[0];
          st.fac[low] = Math.min(100, st.fac[low] + 8);
          st.note = "Конверт: компромат спрацював на користь (" + low.toUpperCase() + " +8).";
        } else {
          var keys = Object.keys(st.fac);
          var pick = keys[Math.floor(Math.random() * keys.length)];
          st.fac[pick] = Math.max(1, st.fac[pick] - 7);
          st.note = "Конверт виявився підставою (" + pick.toUpperCase() + " -7).";
        }
        try { localStorage.setItem("dictator_save_v2", JSON.stringify(st)); } catch (err) {}
        eb.remove();
        var news = document.querySelector("#activeCard .news");
        if (news) news.textContent = st.note;
        var hud = document.querySelectorAll("#hudNums span")[1];
        if (hud) hud.textContent = "КАЗНА " + st.b + " МЛН";
      };
      var anchor = body.querySelector(".dossier-shell");
      if (anchor) anchor.insertAdjacentElement("afterend", eb);
    }
  }

  document.addEventListener("click", function () {
    setTimeout(decorate, 230);
  });
  document.addEventListener("touchend", function () {
    setTimeout(decorate, 250);
  });
  window.addEventListener("load", function () {
    setTimeout(decorate, 180);
  });
})();
