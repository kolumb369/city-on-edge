(function () {
  const MILESTONES = {
    6: {
      key: "opp",
      item: {
        q: "ПІВРОКУ У ВЛАДІ: приїхала ревізія бюджету. Показати реальні книги чи терміново перекрити дірки з казни?",
        yes: { t: "Показати книги", e: { opp: 14, civ: 10, mafia: -12, budget: -8 } },
        no: { t: "Закрити дірки", e: { budget: -16, mafia: 10, biz: 8, opp: -12 } }
      }
    },
    12: {
      key: "civ",
      item: {
        q: "РІК ПРАВЛІННЯ: на площі збирається віче про продовження мандата. Роздати пільги чи вивести посилені патрулі?",
        yes: { t: "Дати пільги", e: { civ: 16, opp: 8, budget: -20 } },
        no: { t: "Посилити патруль", e: { police: 12, army: 10, civ: -14, opp: -10 } }
      }
    },
    24: {
      key: "mafia",
      item: {
        q: "ДВА РОКИ ПРИ КЕРМІ: великі гравці пропонують поділити міські активи назавжди.",
        yes: { t: "Увійти в частку", e: { mafia: 16, biz: 14, budget: 24, civ: -16, opp: -14 } },
        no: { t: "Ламати схему", e: { civ: 16, opp: 14, army: 10, mafia: -18, biz: -12 } }
      }
    }
  };

  const HEADLINES = {
    police: ["Патрулі отримали нові проблискові — у дворах стало тихіше.", "Управління звітує про порядок, водії перевіряють аптечки."],
    biz: ["Бізнес домовився про пільги швидше, ніж зібрався виконком.", "Склади на околиці працюють у дві зміни без вихідних."],
    civ: ["У міському чаті вперше за тиждень хвалять рішення мерії.", "Черги біля приймальні зменшились, але суперечки тривають."],
    opp: ["Депутатка Віра вийшла в ефір із новою папкою документів.", "Міськрада шумить, але регламент поки тримається."],
    army: ["Колони забезпечення пройшли містом точно за графіком.", "Гарнізон отримав резервні генератори до вечора."],
    mafia: ["Нічні фури знову проїхали об’їзною без жодної зупинки.", "На оптовому ринку змінилась охорона, цінники мовчать."]
  };

  function getRulerTitle() {
    const top = Object.entries(st.fac).sort((a, b) => b[1] - a[1])[0][0];
    const map = {
      mafia: "Тіньовий господар міста",
      army: "Залізний комендант",
      police: "Шериф нічних кварталів",
      biz: "Директор міської корпорації",
      opp: "Майстер коаліцій",
      civ: "Народний обранець"
    };
    return st.safe >= 30 ? `${map[top]} із золотим сейфом` : map[top];
  }

  const prevAnswer = window.answer;
  window.answer = function (side) {
    const k = window.st && st.current ? st.current.key : "civ";
    prevAnswer(side);
    if (!window.st) return;
    const pool = HEADLINES[k] || HEADLINES.civ;
    st.headline = pool[Math.floor(Math.random() * pool.length)];
    st.seenMilestones = st.seenMilestones || {};
    if (!st.over && !st.current && MILESTONES[st.month] && !st.seenMilestones[st.month]) {
      st.seenMilestones[st.month] = true;
      const m = MILESTONES[st.month];
      st.current = { key: m.key, item: m.item, isCrisis: true };
    }
    renderGame();
  };

  const prevRender = window.renderGame;
  window.renderGame = function () {
    prevRender();
    if (!window.st) return;
    document.body.classList.toggle("era-mid", st.month >= 6 && st.month < 12);
    document.body.classList.toggle("era-late", st.month >= 12);

    const logBox = document.getElementById("logBox");
    let strip = document.getElementById("newsStrip");
    if (logBox && !strip) {
      strip = document.createElement("div");
      strip.id = "newsStrip";
      strip.className = "news-strip";
      logBox.insertAdjacentElement("afterend", strip);
    }
    if (strip) {
      strip.hidden = !st.headline;
      strip.innerHTML = st.headline ? `<b>Міський паблік:</b> ${st.headline}` : "";
    }

    if (st.over) {
      const box = document.getElementById("cardBox");
      if (box && !box.querySelector(".title-badge")) {
        const badge = document.createElement("div");
        badge.className = "title-badge";
        badge.textContent = `Титул: ${getRulerTitle()}`;
        box.prepend(badge);
      }
    }
  };
})();
