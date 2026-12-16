(function () {
  const FLAG_EVENTS = {
    mafia_deal: {
      key: "opp",
      item: {
        q: "ПАМ’ЯТЬ РІШЕНЬ: журналісти підняли архів про вашу стару угоду з бандитами й вимагають пояснень.",
        yes: { t: "Визнати і дати звіт", e: { opp: 12, civ: 8, mafia: -14 } },
        no: { t: "Відкупитись тихо", e: { budget: -14, mafia: 10, opp: -10 } }
      }
    },
    police_raid: {
      key: "mafia",
      item: {
        q: "ПАМ’ЯТЬ РІШЕНЬ: після старого рейду по складах люди Бугра Сивого перекрили під’їзд до ринку.",
        yes: { t: "Зняти блокаду силою", e: { police: 10, army: 8, mafia: -12, civ: -6 } },
        no: { t: "Поступитись точкою", e: { mafia: 12, biz: -10, police: -8 } }
      }
    },
    open_books: {
      key: "biz",
      item: {
        q: "ПАМ’ЯТЬ РІШЕНЬ: через відкриті реєстри бізнес просить офіційно закріпити рівні тендери.",
        yes: { t: "Закріпити правила", e: { biz: 12, civ: 8, budget: 10, mafia: -10 } },
        no: { t: "Лишити ручний режим", e: { biz: -10, mafia: 10, budget: 6 } }
      }
    }
  };

  function recordFlags(key, side) {
    st.flags = st.flags || {};
    if (key === "mafia" && side === "yes" && !st.flags.mafia_deal) {
      st.flags.mafia_deal = { label: "Угода з бандитами", due: st.month + 4, fired: false };
    }
    if (key === "police" && side === "yes" && !st.flags.police_raid) {
      st.flags.police_raid = { label: "Рейд на склади", due: st.month + 3, fired: false };
    }
    if (key === "civ" && side === "yes" && !st.flags.open_books) {
      st.flags.open_books = { label: "Відкриті чеки", due: st.month + 3, fired: false };
    }
  }

  function updateAlly() {
    st.loyaltyStreak = st.loyaltyStreak || {};
    Object.entries(st.fac).forEach(([k, v]) => {
      st.loyaltyStreak[k] = v >= 80 ? (st.loyaltyStreak[k] || 0) + 1 : 0;
      if (st.loyaltyStreak[k] >= 3 && !st.ally) {
        st.ally = k;
        st.log = `${META[k].person} тепер ваша права рука (рятує від 1 бунту)!`;
      }
    });
  }

  const prevAnswer = window.answer;
  window.answer = function (side) {
    const key = window.st && st.current ? st.current.key : null;
    if (key) recordFlags(key, side);
    prevAnswer(side);
    if (!window.st) return;

    if (st.over && st.over.startsWith("Бунт") && st.ally && !st.allyUsed) {
      const rebel = Object.entries(st.fac).find(([, v]) => v <= 0);
      if (rebel) {
        st.allyUsed = true;
        st.fac[rebel[0]] = 20;
        st.over = null;
        st.month += 1;
        st.log = `Права рука (${META[st.ally].name}) зірвала бунт ${META[rebel[0]].name}!`;
      }
    }

    if (!st.over) {
      updateAlly();
      if (!st.current && st.flags) {
        const ready = Object.entries(st.flags).find(([, f]) => !f.fired && st.month >= f.due);
        if (ready && FLAG_EVENTS[ready[0]]) {
          ready[1].fired = true;
          const ev = FLAG_EVENTS[ready[0]];
          st.current = { key: ev.key, item: ev.item, isCrisis: true };
        }
      }
    }
    renderGame();
  };

  const prevRender = window.renderGame;
  window.renderGame = function () {
    prevRender();
    if (!window.st) return;

    document.querySelectorAll(".fac[data-k]").forEach((btn) => {
      btn.querySelectorAll(".ally-chip").forEach((n) => n.remove());
      if (st.ally === btn.dataset.k && !st.allyUsed) {
        const chip = document.createElement("span");
        chip.className = "ally-chip";
        chip.textContent = "СОЮЗ";
        btn.appendChild(chip);
      }
    });

    const card = document.getElementById("cardBox");
    if (card && st.current) {
      const v = st.fac[st.current.key];
      const av = card.querySelector(".avatar");
      card.classList.toggle("tense", v <= 25);
      if (av) {
        av.classList.toggle("mood-high", v >= 70);
        av.classList.toggle("mood-low", v <= 25);
        av.querySelectorAll(".brow-overlay").forEach((n) => n.remove());
        if (v <= 25) {
          av.insertAdjacentHTML(
            "beforeend",
            `<svg class="brow-overlay" viewBox="0 0 80 80"><path d="M29 30l9 4M51 30l-9 4" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/></svg>`
          );
        }
      }
    }

    const anchor = document.getElementById("newsStrip") || document.getElementById("logBox");
    let flagsEl = document.getElementById("flagsRow");
    if (anchor && !flagsEl) {
      flagsEl = document.createElement("div");
      flagsEl.id = "flagsRow";
      flagsEl.className = "flags-row";
      anchor.insertAdjacentElement("afterend", flagsEl);
    }
    if (flagsEl) {
      const active = Object.values(st.flags || {}).map((f) => f.label);
      const allyText = st.ally && !st.allyUsed ? `Права рука: ${META[st.ally].name}` : "";
      flagsEl.textContent = [allyText, active.length ? `Мітки: ${active.join(" • ")}` : ""].filter(Boolean).join(" | ");
    }
  };
})();
