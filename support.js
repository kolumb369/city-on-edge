(function () {
  var JAR = String.fromCharCode(52, 90, 81, 49, 113, 80, 74, 72, 120, 53);
  var EXPECTED = 449888;

  function checksum(s) {
    var h = 7;
    for (var i = 0; i < s.length; i++) {
      h = (h * 31 + s.charCodeAt(i)) % 1000003;
    }
    return h;
  }

  function buildUrl() {
    if (JAR.length !== 10 || checksum(JAR) !== EXPECTED) return "";
    return ["https:/", "send.monobank.ua", "jar", JAR].join("/");
  }

  function openSupport() {
    var url = buildUrl();
    if (!url) return;
    var w = window.open(url, "_blank", "noopener,noreferrer");
    if (!w) location.href = url;
  }

  function addCoverBtn() {
    var inner = document.querySelector(".cover-inner");
    if (!inner || document.getElementById("coverSupportBtn") || !buildUrl()) return;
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
      if (!box || !closeBtn || document.getElementById("menuSupportBtn") || !buildUrl()) return;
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
