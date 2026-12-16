(function () {
  let busy = false;
  function showToast(text) {
    const el = document.createElement("div");
    el.className = "float-num";
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 920);
  }
  function paintDots(side) {
    document.querySelectorAll(".impact-dot").forEach((n) => n.remove());
    if (!window.st || !st.current || !side) return;
    const eff = st.current.item[side].e || {};
    document.querySelectorAll(".fac[data-k]").forEach((btn) => {
      const val = Math.abs(eff[btn.dataset.k] || 0);
      if (!val) return;
      const dot = document.createElement("span");
      dot.className = `impact-dot ${val >= 12 ? "lg" : "sm"}`;
      btn.appendChild(dot);
    });
  }
  function triggerChoice(side) {
    if (busy || !window.st || !st.current) return;
    busy = true;
    const card = document.getElementById("cardBox");
    let stamp = card.querySelector(".stamp");
    if (!stamp) {
      stamp = document.createElement("div");
      card.appendChild(stamp);
    }
    stamp.className = `stamp ${side === "no" ? "no" : ""} show`;
    stamp.textContent = side === "yes" ? "СХВАЛЕНО" : "ВІДХИЛЕНО";
    if (navigator.vibrate) navigator.vibrate(side === "yes" ? 28 : 45);
    setTimeout(() => {
      paintDots(null);
      answer(side);
      if (st && st.log) showToast(st.log);
      busy = false;
    }, 260);
  }
  const origRender = window.renderGame;
  window.renderGame = function () {
    origRender();
    const yBtn = document.getElementById("yBtn");
    const nBtn = document.getElementById("nBtn");
    if (yBtn) yBtn.onclick = () => triggerChoice("yes");
    if (nBtn) nBtn.onclick = () => triggerChoice("no");
    const card = document.getElementById("cardBox");
    if (!card || !st || !st.current) return;
    let startX = 0;
    let dx = 0;
    let stamp = card.querySelector(".stamp");
    if (!stamp) {
      stamp = document.createElement("div");
      stamp.className = "stamp";
      card.appendChild(stamp);
    }
    card.ontouchstart = (e) => {
      if (busy) return;
      startX = e.touches[0].clientX;
      dx = 0;
      card.style.transition = "none";
    };
    card.ontouchmove = (e) => {
      if (busy) return;
      dx = e.touches[0].clientX - startX;
      card.style.transform = `translateX(${dx * 0.45}px) rotate(${dx * 0.03}deg)`;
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
    card.ontouchend = () => {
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
