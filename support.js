(function () {
  var DONATE_URL = ["https:/", "send.monobank.ua", "jar", "ТВІЙ_КОД_БАНКИ"].join("/");

  function openSupport() {
    var w = window.open(DONATE_URL, "_blank", "noopener");
    if (!w) location.href = DONATE_URL;
  }

  function addCoverBtn() {
    var inner = document.querySelector(".cover-inner");
    if (!inner || document.getElementById("coverSupportBtn")) return;
    var b = document.createElement("button");
    b.type = "button";
    b.id = "coverSupportBtn";
    b.className = "ghost-cta";
    b.style.color = "#f7df99";
    b.textContent = "ПІДТРИМАТИ РОЗВИТОК ДОНАТОМ";
    b.onclick = openSupport;
    inner.appendChild(b);
  }

  document.addEventListener("click", function (e) {
    if (!e.target || e.target.id !== "menuBtn") return;
    setTimeout(function () {
      var box = document.getElementById("sheetCard");
      var closeBtn = document.getElementById("sClose");
      if (!box || !closeBtn || document.getElementById("menuSupportBtn")) return;
      var b = document.createElement("button");
      b.type = "button";
      b.id = "menuSupportBtn";
      b.className = "s-btn";
      b.style.color = "#f7df99";
      b.textContent = "Підтримати розвиток донатом";
      b.onclick = openSupport;
      box.insertBefore(b, closeBtn);
    }, 25);
  });

  addCoverBtn();
  window.addEventListener("load", addCoverBtn);
})();
