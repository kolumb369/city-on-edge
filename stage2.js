(function () {
  function smartHint(eff) {
    return Object.entries(eff).map(([k, d]) => {
      const arrow = d > 0 ? "▲" : "▼";
      if (k === "budget") return `Казна ${arrow}${Math.abs(d)}`;
      const trust = (window.st && st.fac && st.fac[k]) || 0;
      const val = trust >= 45 ? Math.abs(d) : "?";
      return `${META[k].name} ${arrow}${val}`;
    }).join(", ");
  }

  const prevAnswer = window.answer;
  window.answer = function (side) {
    if (window.st && st.current && st.current.item && st.current.item[side]) {
      const eff = st.current.item[side].e || {};
      const saving = Object.entries(eff).find(([k, d]) => k in st.fac && st.fac[k] <= 15 && st.fac[k] + d <= 0);
      if (saving && !st.plotShield) {
        st.plotShield = saving[0];
        const cloned = JSON.parse(JSON.stringify(st.current.item[side]));
        cloned.e[saving[0]] = 1 - st.fac[saving[0]];
        const origItem = st.current.item;
        st.current.item = { ...origItem, [side]: cloned };
        prevAnswer(side);
        st.log = `ЗМОВА: ${META[saving[0]].name} на межі (1 хід на порятунок!)`;
        renderGame();
        return;
      }
      st.plotShield = null;
    }
    prevAnswer(side);
  };

  const prevRender = window.renderGame;
  window.renderGame = function () {
    prevRender();
    if (!window.st) return;

    const toolbar = document.querySelector(".toolbar");
    let pullBtn = document.getElementById("pullSafeBtn");
    if (toolbar && !pullBtn) {
      pullBtn = document.createElement("button");
      pullBtn.type = "button";
      pullBtn.id = "pullSafeBtn";
      pullBtn.className = "safe-pull";
      toolbar.insertAdjacentElement("afterend", pullBtn);
    }
    if (pullBtn) {
      pullBtn.hidden = st.safe < 10 || Boolean(st.over);
      pullBtn.textContent = `Повернути із сейфа в казну (+10 млн • у сейфі ${st.safe})`;
      pullBtn.onclick = () => {
        if (st.safe < 10 || st.over) return;
        st.safe -= 10;
        st.budget += 10;
        st.log = "Із сейфа повернуто 10 млн у казну";
        renderGame();
      };
    }

    const plottingKeys = [];
    document.querySelectorAll(".fac[data-k]").forEach((btn) => {
      const k = btn.dataset.k;
      const v = st.fac[k];
      btn.querySelectorAll(".plot-tag").forEach((n) => n.remove());
      if (v > 0 && v <= 15) {
        plottingKeys.push(META[k].name);
        btn.classList.add("plotting");
        const tag = document.createElement("span");
        tag.className = "plot-tag";
        tag.textContent = "ЗМОВА";
        btn.appendChild(tag);
      } else {
        btn.classList.remove("plotting");
      }
    });

    const card = document.getElementById("cardBox");
    if (!card || st.over) return;
    card.querySelectorAll(".plot-banner").forEach((n) => n.remove());
    if (plottingKeys.length) {
      const banner = document.createElement("div");
      banner.className = "plot-banner";
      banner.textContent = `Увага: ${plottingKeys.join(", ")} готує змову. Є 1 хід на «Підкуп (-12)» або вигідне рішення.`;
      card.prepend(banner);
    }

    if (st.current && st.advisor) {
      const preview = card.querySelector(".preview");
      if (preview) {
        preview.innerHTML = `<b>←</b> ${smartHint(st.current.item.yes.e)}<br><b>→</b> ${smartHint(st.current.item.no.e)}<br><small>Точні цифри видно при довірі 45+</small>`;
      }
    }
  };
})();
