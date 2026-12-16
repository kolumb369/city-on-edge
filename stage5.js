(function () {
  const THIRD_OPTIONS = {
    6: {
      t: "Скинути аудит на Бандитів (-10 казна, Бандити ▼10, Опозиція ▲12)",
      e: { budget: -10, mafia: -10, opp: 12, police: 6 },
      msg: "Аудитори отримали несподівані документи про чужі склади."
    },
    12: {
      t: "Домовитись із Бізнесом за тихі вибори (+14 казна, Бізнес ▲12, Громада ▼8)",
      e: { budget: 14, biz: 12, civ: -8, opp: 4 },
      msg: "Віче розійшлося раніше, ніж устигли зібрати сцену."
    },
    24: {
      t: "Оголосити надзвичайний стан (Армія ▲14, Поліція ▲12, Громада ▼14)",
      e: { army: 14, police: 12, civ: -14, opp: -12, mafia: -10 },
      msg: "Місто перейшло на ручне керування комендатури."
    }
  };

  function applyThird(opt) {
    if (!window.st || st.over) return;
    for (const [k, d] of Object.entries(opt.e)) {
      if (k === "budget") st.budget = Math.max(0, st.budget + d);
      else if (k in st.fac) st.fac[k] = clamp(st.fac[k] + d);
    }
    st.current = null;
    st.headline = opt.msg;
    st.log = "Прийнято третій (особливий) сценарій віхи";
    const rebel = Object.entries(st.fac).find(([, v]) => v <= 0);
    if (rebel) st.over = `Бунт фракції: ${META[rebel[0]].name}`;
    else if (st.budget <= 0) st.over = "Казна порожня — переворот";
    else st.month += 1;
    renderGame();
  }

  const prevRender = window.renderGame;
  window.renderGame = function () {
    prevRender();
    if (!window.st) return;

    if (st.ally && !st.over && st.fac[st.ally] <= 20 && !st.betrayed) {
      st.betrayed = true;
      st.over = `Особистий переворот: ${META[st.ally].person} (${META[st.ally].name}) зрадив вас після втрати довіри`;
      renderGame();
      return;
    }

    const card = document.getElementById("cardBox");
    if (!card || st.over) return;

    card.querySelectorAll(".third-btn, .crush-btn").forEach((n) => n.remove());

    if (st.current && st.current.isCrisis && THIRD_OPTIONS[st.month]) {
      const opt = THIRD_OPTIONS[st.month];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "third-btn";
      b.textContent = opt.t;
      b.onclick = () => applyThird(opt);
      card.appendChild(b);
    }

    const plotting = Object.entries(st.fac).find(([, v]) => v > 0 && v <= 15);
    const strongest = Object.entries(st.fac).sort((a, b) => b[1] - a[1])[0];
    if (plotting && strongest && plotting[0] !== strongest[0] && strongest[1] >= 35) {
      const cb = document.createElement("button");
      cb.type = "button";
      cb.className = "crush-btn";
      cb.textContent = `Придушити змову (${META[plotting[0]].name} ▲16 коштом ${META[strongest[0]].name} ▼12)`;
      cb.onclick = () => {
        st.fac[plotting[0]] = clamp(st.fac[plotting[0]] + 16);
        st.fac[strongest[0]] = clamp(st.fac[strongest[0]] - 12);
        st.log = `${META[strongest[0]].name} притиснули змову ${META[plotting[0]].name}`;
        renderGame();
      };
      card.appendChild(cb);
    }
  };
})();
