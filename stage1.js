(function () {
  var busy = false;
  function showToast(text) {
    var el = document.createElement("div");
    el.className = "float-num";
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 920);
  }
  function paintDots(side) {
    document.querySelectorAll(".impact-dot").forEach(function (n) { n.remove(); });
    if (!window.st || !window.st.current || !side) return;
    var eff = (window.st.current.item[side] && window.st.current.item[side].e) || {};
    document.querySelectorAll(".fac[data-k]").forEach(function (btn) {
      var val = Math.abs(eff[btn.dataset.k] || 0);
      if (!val) return;
      var dot = document.createElement("span");
      dot.className = "impact-dot " + (val >= 12 ? "lg" : "sm");
      btn.appendChild(dot);
    });
  }
  function triggerChoice(side) {
    if (busy || !window.st || !window.st.current) return;
    busy = true;
    var card = document.getElementById("cardBox");
    var stamp = card && card.querySelector(".stamp");
    if (card && !stamp) {
      stamp = document.createElement("div");
      card.appendChild(stamp);
    }
    if (stamp) {
      stamp.className = "stamp " + (side === "no" ? "no " : "") + "show";
      stamp.textContent = side === "yes" ? "СХВАЛЕНО" : "ВІДХИЛЕНО";
    }
    if (navigator.vibrate) navigator.vibrate(side === "yes" ? 28 : 45);
    setTimeout(function () {
      try {
        paintDots(null);
        window.answer(side);
        if (window.st && window.st.log) showToast(window.st.log);
      } catch (err) {
        if (window.st) window.st.log = "Помилка: " + err.message;
      } finally {
        busy = false;
      }
    }, 220);
  }
  var origRender = window.renderGame;
  window.renderGame = function () {
    origRender();
    var yBtn = document.getElementById("yBtn");
    var nBtn = document.getElementById("nBtn");
    if (yBtn) yBtn.onclick = function (e) { e.stopPropagation(); triggerChoice("yes"); };
    if (nBtn) nBtn.onclick = function (e) { e.stopPropagation(); triggerChoice("no"); };
    var card = document.getElementById("cardBox");
    if (!card || !window.st || !window.st.current) return;
    var startX = 0;
    var dx = 0;
    var tracking = false;
    var stamp = card.querySelector(".stamp");
    if (!stamp) {
      stamp = document.createElement("div");
      stamp.className = "stamp";
      card.appendChild(stamp);
    }
    card.ontouchstart = function (e) {
      if (busy || e.target.closest("button")) { tracking = false; return; }
      tracking = true;
      startX = e.touches[0].clientX;
      dx = 0;
      card.style.transition = "none";
    };
    card.ontouchmove = function (e) {
      if (!tracking || busy) return;
      dx = e.touches[0].clientX - startX;
      card.style.transform = "translateX(" + (dx * 0.45) + "px) rotate(" + (dx * 0.03) + "deg)";
      if (dx > 28) {
        stamp.className = "stamp show";
        stamp.textContent = "СХВАЛЕНО";
        paintDots("yes");
      } else if (dx < -28) {
        stamp.className = "stamp no show";
        stamp.textContent = "ВІДХИЛЕНО";
        paintDots("no");
      } else {
        stamp.className = "stamp";
        paintDots(null);
      }
    };
    card.ontouchend = function () {
      if (!tracking) return;
      tracking = false;
      card.style.transition = "transform 0.16s ease";
      card.style.transform = "";
      if (dx > 68) triggerChoice("yes");
      else if (dx < -68) triggerChoice("no");
      else {
        stamp.className = "stamp";
        paintDots(null);
      }
    };
  };
})();
