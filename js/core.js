/* Slide Form Master Kit — core utilities, color math, measurement */
(function () {
  const SF = (window.SF = window.SF || {});
  SF.W = 1280; SF.H = 720; // base coordinate system (1px = 1/96 in → 13.333 × 7.5 in)

  // ---------- seeded random ----------
  SF.rng = function (seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s |= 0; s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  SF.hash = function (str) {
    let h = 2166136261;
    str = String(str);
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  SF.uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

  // ---------- color ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  SF.clamp = clamp;
  SF.hex2rgb = function (h) {
    h = String(h || '#000').replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  SF.rgb2hex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase();
  SF.mix = function (a, b, t) {
    const A = SF.hex2rgb(a), B = SF.hex2rgb(b);
    return SF.rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  };
  SF.rgba = function (h, a) { const [r, g, b] = SF.hex2rgb(h); return `rgba(${r},${g},${b},${a})`; };
  SF.lum = function (h) {
    const c = SF.hex2rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  SF.contrast = function (a, b) { const x = SF.lum(a), y = SF.lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  SF.isDark = h => SF.lum(h) < 0.22;
  // push fg away from bg until contrast target met
  SF.ensure = function (fg, bg, target) {
    if (SF.contrast(fg, bg) >= target) return fg;
    const toward = SF.isDark(bg) ? '#FFFFFF' : '#000000';
    for (let t = 0.08; t <= 1; t += 0.08) { const c = SF.mix(fg, toward, t); if (SF.contrast(c, bg) >= target) return c; }
    return toward;
  };
  SF.hexNoHash = h => String(h).replace('#', '').toUpperCase();

  // ---------- text measurement (shared by layout auto-fit + overflow) ----------
  const mc = document.createElement('canvas').getContext('2d');
  SF.measure = function (text, family, size, weight) {
    mc.font = `${weight || 400} ${size}px ${family}`;
    return mc.measureText(text).width;
  };
  // 글자의 실제 잉크 경계(100px 기준). 시각 보정 정렬에 씀: 큰 글자는 왼쪽 여백(사이드 베어링)이 커서 작은 글자와 같은 x에 두면 안쪽으로 들어가 보임
  const inkCache = {};
  SF.inkBox = function (ch, family, weight) {
    const key = family + '|' + weight + '|' + ch;
    if (inkCache[key]) return inkCache[key];
    mc.font = `${weight || 400} 100px ${family}`;
    const m = mc.measureText(ch), r = { l: m.actualBoundingBoxLeft || 0, r: m.actualBoundingBoxRight || 0, w: m.width };
    if (document.fonts && document.fonts.status === 'loaded') inkCache[key] = r;
    return r;
  };
  // returns wrapped line count (approximates CSS word-break:keep-all + overflow-wrap:anywhere)
  SF.lines = function (text, family, size, weight, width, ls) {
    if (!text) return 0;
    const extra = (ls || 0) * size;
    let count = 0;
    for (const para of String(text).split('\n')) {
      const words = para.split(/(\s+)/).filter(x => x.length);
      if (!words.length) { count++; continue; }
      let line = 0; count++;
      for (const w of words) {
        const ww = SF.measure(w, family, size, weight) + extra * w.length;
        if (/^\s+$/.test(w)) { line += ww; continue; }
        if (line + ww <= width + 0.5 || line === 0) {
          if (line === 0 && ww > width) { // hard-break long word
            count += Math.floor(ww / width); line = ww % width;
          } else line += ww;
        } else { count++; line = ww; }
      }
    }
    return count;
  };
  // explicit wrapped lines (word-level, like CSS keep-all) — used so PowerPoint never splits Korean words
  SF.wrapLines = function (text, family, size, weight, width, ls) {
    const extra = (ls || 0) * size, out = [];
    for (const para of String(text).split('\n')) {
      const words = para.split(/(\s+)/).filter(x => x.length);
      let line = '', lw = 0;
      for (const w of words) {
        const ww = SF.measure(w, family, size, weight) + extra * w.length;
        if (/^\s+$/.test(w)) { if (line) { line += w; lw += ww; } continue; }
        if (lw + ww <= width + 0.5 || !line.trim()) { line += w; lw += ww; }
        else { out.push(line.replace(/\s+$/, '')); line = w; lw = ww; }
      }
      out.push(line.replace(/\s+$/, ''));
    }
    return out;
  };
  // largest size in [min,max] that fits box
  SF.fit = function (text, family, weight, w, h, max, min, lh, ls) {
    if (!text) return max;
    for (let s = max; s >= min; s -= Math.max(1, Math.round(s * 0.04))) {
      const n = SF.lines(text, family, s, weight, w * 0.97, ls); // small margin: canvas vs DOM width
      if (n * s * lh <= h + 0.5) return s;
    }
    return min;
  };

  SF.esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, a => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[a]));
  SF.pad2 = n => String(n).padStart(2, '0');
  SF.clone = o => JSON.parse(JSON.stringify(o));
  SF.getPath = function (o, p) { return p.split('.').reduce((a, k) => (a == null ? a : a[k]), o); };
  SF.setPath = function (o, p, v) {
    const ks = p.split('.'); let a = o;
    for (let i = 0; i < ks.length - 1; i++) { if (a[ks[i]] == null) a[ks[i]] = /^\d+$/.test(ks[i + 1]) ? [] : {}; a = a[ks[i]]; }
    a[ks[ks.length - 1]] = v;
  };
})();
