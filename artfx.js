(function () {
  var DEFS =
    '<defs>' +
    '<linearGradient id="sk1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5cba0"/><stop offset="62%" stop-color="#d89b6a"/><stop offset="100%" stop-color="#a86a42"/></linearGradient>' +
    '<linearGradient id="sk2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fae0c8"/><stop offset="65%" stop-color="#dfb08a"/><stop offset="100%" stop-color="#b37c56"/></linearGradient>' +
    '<radialGradient id="rim" cx="78%" cy="18%" r="72%"><stop offset="0%" stop-color="#f6df98" stop-opacity="0.34"/><stop offset="100%" stop-color="#050609" stop-opacity="0.88"/></radialGradient>' +
    '</defs>';

  function richPortrait(k) {
    var bgMap = {
      police: '#0e243d',
      biz: '#35220a',
      civ: '#113324',
      opp: '#2c1442',
      army: '#1f2e12',
      mafia: '#380f16'
    };
    var base = '<rect width="100" height="100" fill="' + (bgMap[k] || '#171822') + '"/>' +
      '<rect width="100" height="100" fill="url(#rim)"/>' +
      '<circle cx="50" cy="50" r="46" fill="none" stroke="#d4af37" stroke-opacity="0.35" stroke-width="1.5"/>';

    if (k === 'police') {
      return '<svg viewBox="0 0 100 100">' + DEFS + base +
        '<path d="M10 100 C16 74 30 66 50 66 C70 66 84 74 90 100 Z" fill="#13294b" stroke="#090c12" stroke-width="2.5"/>' +
        '<path d="M50 66 L84 74 L90 100 L50 100 Z" fill="#0b182e" opacity="0.55"/>' +
        '<polygon points="43,68 57,68 53,94 47,94" fill="#38bdf8" stroke="#090c12" stroke-width="1.5"/>' +
        '<rect x="18" y="75" width="13" height="5" rx="1" fill="#d4af37"/><rect x="69" y="75" width="13" height="5" rx="1" fill="#d4af37"/>' +
        '<rect x="42" y="55" width="16" height="14" rx="4" fill="#b4784d"/>' +
        '<path d="M32 39 C32 25 68 25 68 39 L65 56 C61 63 39 63 35 56 Z" fill="url(#sk1)" stroke="#090c12" stroke-width="2.2"/>' +
        '<path d="M51 28 L68 39 L65 56 L51 62 Z" fill="#8c522f" opacity="0.26"/>' +
        '<path d="M22 29 L78 29 L71 14 L29 14 Z" fill="#0f172a" stroke="#090c12" stroke-width="2.2"/>' +
        '<path d="M25 29 Q50 35 75 29 L75 33 Q50 38 25 33 Z" fill="#05070b"/>' +
        '<circle cx="50" cy="21" r="4.2" fill="#f0cf6b" stroke="#090c12" stroke-width="1.2"/>' +
        '<path d="M37 41 L46 43 M63 41 L54 43" stroke="#1e140c" stroke-width="2.8" stroke-linecap="round"/>' +
        '<ellipse cx="42" cy="46" rx="2.7" ry="1.9" fill="#111"/><ellipse cx="58" cy="46" rx="2.7" ry="1.9" fill="#111"/>' +
        '<path d="M50 45 L48 52 L52 52" fill="none" stroke="#8a5230" stroke-width="1.6"/>' +
        '<path d="M42 56 L58 55" stroke="#5c2d16" stroke-width="2.3" stroke-linecap="round"/></svg>';
    }
    if (k === 'biz') {
      return '<svg viewBox="0 0 100 100">' + DEFS + base +
        '<path d="M10 100 C15 73 31 66 50 66 C69 66 85 73 90 100 Z" fill="#1f232c" stroke="#090c12" stroke-width="2.5"/>' +
        '<polygon points="39,66 50,86 61,66" fill="#f3efe6"/><polygon points="47,68 53,68 55,95 45,95" fill="#d4af37" stroke="#090c12" stroke-width="1.3"/>' +
        '<rect x="42" y="55" width="16" height="13" rx="4" fill="#b4784d"/>' +
        '<path d="M31 38 C31 24 69 24 69 38 L66 56 C61 64 39 64 34 56 Z" fill="url(#sk1)" stroke="#090c12" stroke-width="2.2"/>' +
        '<path d="M30 34 C32 18 68 18 70 34 C63 26 37 26 30 34 Z" fill="#4b5563" stroke="#090c12" stroke-width="2"/>' +
        '<rect x="35" y="42" width="12" height="7" rx="2" fill="rgba(15,23,42,0.35)" stroke="#eab308" stroke-width="2"/>' +
        '<rect x="53" y="42" width="12" height="7" rx="2" fill="rgba(15,23,42,0.35)" stroke="#eab308" stroke-width="2"/>' +
        '<path d="M47 45 L53 45" stroke="#eab308" stroke-width="2"/>' +
        '<path d="M41 56 Q50 60 60 54" fill="none" stroke="#5c2d16" stroke-width="2.3" stroke-linecap="round"/></svg>';
    }
    if (k === 'civ') {
      return '<svg viewBox="0 0 100 100">' + DEFS + base +
        '<path d="M11 100 C16 74 30 66 50 66 C70 66 84 74 89 100 Z" fill="#ece6da" stroke="#090c12" stroke-width="2.4"/>' +
        '<rect x="44" y="67" width="12" height="33" fill="#991b1b" opacity="0.88"/>' +
        '<path d="M46 72 L54 72 M46 79 L54 79 M46 86 L54 86" stroke="#fde68a" stroke-width="1.6"/>' +
        '<rect x="42" y="55" width="16" height="13" rx="4" fill="#b4784d"/>' +
        '<path d="M32 39 C32 25 68 25 68 39 L65 56 C60 63 40 63 35 56 Z" fill="url(#sk1)" stroke="#090c12" stroke-width="2.2"/>' +
        '<path d="M30 35 C33 19 67 19 70 35 C62 28 38 28 30 35 Z" fill="#5c3a21" stroke="#090c12" stroke-width="2"/>' +
        '<circle cx="42" cy="45" r="2.3" fill="#111"/><circle cx="58" cy="45" r="2.3" fill="#111"/>' +
        '<path d="M36 53 Q50 48 64 53 Q58 58 50 55 Q42 58 36 53 Z" fill="#4a2c16" stroke="#090c12" stroke-width="1.4"/></svg>';
    }
    if (k === 'opp') {
      return '<svg viewBox="0 0 100 100">' + DEFS + base +
        '<path d="M25 40 C25 14 75 14 75 40 L78 72 L22 72 Z" fill="#181326" stroke="#090c12" stroke-width="2.2"/>' +
        '<path d="M13 100 C18 74 32 66 50 66 C68 66 82 74 87 100 Z" fill="#4c1d6e" stroke="#090c12" stroke-width="2.4"/>' +
        '<polygon points="42,67 50,82 58,67" fill="#f3efe6"/>' +
        '<path d="M34 39 C34 26 66 26 66 39 L63 56 C59 63 41 63 37 56 Z" fill="url(#sk2)" stroke="#090c12" stroke-width="2.1"/>' +
        '<path d="M31 36 C41 25 61 24 69 36 C59 30 42 30 31 36 Z" fill="#a855f7" stroke="#090c12" stroke-width="1.4"/>' +
        '<path d="M37 42 L46 43 M63 42 L54 43" stroke="#1e140c" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="42" cy="46" r="2.2" fill="#111"/><circle cx="58" cy="46" r="2.2" fill="#111"/>' +
        '<path d="M43 56 Q50 58 57 55" stroke="#9d174d" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';
    }
    if (k === 'army') {
      return '<svg viewBox="0 0 100 100">' + DEFS + base +
        '<path d="M9 100 C15 73 30 66 50 66 C70 66 85 73 91 100 Z" fill="#3a4d1e" stroke="#090c12" stroke-width="2.5"/>' +
        '<rect x="17" y="75" width="14" height="5" rx="1" fill="#a3e635"/><rect x="69" y="75" width="14" height="5" rx="1" fill="#a3e635"/>' +
        '<rect x="42" y="55" width="16" height="14" rx="4" fill="#a97046"/>' +
        '<path d="M32 40 C32 26 68 26 68 40 L65 56 C60 63 40 63 35 56 Z" fill="url(#sk1)" stroke="#090c12" stroke-width="2.2"/>' +
        '<path d="M26 35 C26 14 74 14 74 35 Z" fill="#233311" stroke="#090c12" stroke-width="2.3"/>' +
        '<rect x="26" y="33" width="48" height="4" rx="1.5" fill="#84cc16"/>' +
        '<path d="M37 42 L46 44 M63 42 L54 44" stroke="#1c140c" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="42" cy="47" r="2.2" fill="#111"/><circle cx="58" cy="47" r="2.2" fill="#111"/>' +
        '<path d="M43 56 L57 56" stroke="#5c2d16" stroke-width="2.4" stroke-linecap="round"/></svg>';
    }
    return '<svg viewBox="0 0 100 100">' + DEFS + base +
      '<path d="M10 100 C16 73 30 66 50 66 C70 66 84 73 90 100 Z" fill="#141418" stroke="#090c12" stroke-width="2.5"/>' +
      '<polygon points="38,67 50,84 62,67" fill="#7f1d1d"/>' +
      '<rect x="42" y="55" width="16" height="13" rx="4" fill="#b4784d"/>' +
      '<path d="M32 39 C32 25 68 25 68 39 L65 56 C60 64 40 64 35 56 Z" fill="url(#sk1)" stroke="#090c12" stroke-width="2.2"/>' +
      '<ellipse cx="50" cy="27" rx="29" ry="5.5" fill="#09090d" stroke="#000" stroke-width="1.6"/>' +
      '<path d="M31 27 L35 12 L65 12 L69 27 Z" fill="#18181f" stroke="#000" stroke-width="1.8"/>' +
      '<rect x="32" y="23" width="36" height="3.8" fill="#b91c1c"/>' +
      '<rect x="33" y="42" width="15" height="7.5" rx="2" fill="#07070a" stroke="#d4af37" stroke-width="1.2"/>' +
      '<rect x="52" y="42" width="15" height="7.5" rx="2" fill="#07070a" stroke="#d4af37" stroke-width="1.2"/>' +
      '<path d="M48 45 L52 45" stroke="#d4af37" stroke-width="1.4"/>' +
      '<path d="M58 52 L64 57" stroke="#7f1d1d" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M41 56 Q50 53 59 57" stroke="#4a2016" stroke-width="2.3" fill="none"/></svg>';
  }

  function burst(side) {
    var flash = document.createElement('div');
    flash.className = 'fx-flash ' + side;
    document.body.appendChild(flash);
    setTimeout(function () { flash.remove(); }, 440);
    var color = side === 'yes' ? '#4ade80' : '#f87171';
    for (var i = 0; i < 14; i++) {
      var sp = document.createElement('span');
      sp.className = 'fx-spark';
      sp.style.background = i % 3 === 0 ? '#f4df9b' : color;
      var ang = (Math.PI * 2 * i) / 14;
      var dist = 48 + Math.random() * 68;
      sp.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
      sp.style.setProperty('--dy', Math.round(Math.sin(ang) * dist) + 'px');
      document.body.appendChild(sp);
      setTimeout((function (node) { return function () { node.remove(); }; })(sp), 640);
    }
  }

  window.portraitSvg = richPortrait;
  var prevAnswer = window.answer;
  window.answer = function (side) {
    burst(side);
    prevAnswer(side);
  };
  if (window.st) window.renderGame();
})();
