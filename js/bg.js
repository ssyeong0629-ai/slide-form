/* Slide Form — backgrounds as layer specs, rendered identically to CSS (editor) and Canvas (PPTX) */
(function () {
  const SF = window.SF, W = SF.W, H = SF.H;

  SF.bgKinds = {
    solid: '단색', grain: '종이 질감', vignette: '비네팅', aurora: '오로라', mesh: '메시 그라데이션', softLinear: '은은한 그라데이션',
    softLinearDark: '딥 그라데이션', glowCorner: '코너 글로우', duo: '듀오톤', grid: '그리드', gridDark: '그리드(다크)', dots: '도트',
    dotsDark: '도트(다크)', stripes: '사선 패턴', blobs: '파스텔 블롭', blockR: '우측 컬러 블록', blockB: '하단 컬러 블록',
    topband: '상단 밴드', sidebar: '사이드 바', splitV: '반반 분할', paperband: '종이 + 띠', bandTop: '상단 컬러 밴드', ruleTop: '상단 굵은 룰'
  };

  // Returns array of layers (bottom → top). Fractions for positions; px for sizes.
  SF.bgLayers = function (kind, c, seed) {
    const r = SF.rng(seed || 1), L = [{ t: 'fill', c: c.bg }];
    const pick = (a) => a[Math.floor(r() * a.length)];
    const pos = () => [0.1 + r() * 0.8, 0.1 + r() * 0.8];
    switch (kind) {
      case 'grain': L.push({ t: 'noise', a: c.darkBg ? 0.09 : 0.07 }); break;
      case 'vignette':
        L.push({ t: 'radial', x: 0.5, y: 0.45, r: 900, c: SF.mix(c.bg, '#FFFFFF', c.darkBg ? 0.08 : 0.3), a: 0.9 });
        L.push({ t: 'linear', a: 180, stops: [[c.bg, 0, 0.55], [SF.mix(c.bg, '#000000', 0.35), 0.6, 1]] });
        L.push({ t: 'noise', a: 0.05 });
        break;
      case 'aurora': {
        const cs = [c.a1, c.a2, c.a3];
        const corners = [[0.05, 0.1], [0.95, 0.05], [0.9, 0.95], [0.1, 0.92], [0.55, 1]];
        for (let i = 0; i < 3; i++) {
          const k = corners[(Math.floor(r() * 5) + i * 2) % 5];
          L.push({ t: 'radial', x: k[0] + (r() - 0.5) * 0.2, y: k[1] + (r() - 0.5) * 0.2, r: 520 + r() * 340, c: cs[i], a: c.darkBg ? 0.55 : 0.38 });
        }
        L.push({ t: 'noise', a: 0.045 });
        break;
      }
      case 'mesh': {
        const cs = [c.a1, c.a2, c.a3, c.a1];
        for (let i = 0; i < 4; i++) { const p = pos(); L.push({ t: 'radial', x: p[0], y: p[1], r: 420 + r() * 320, c: cs[i], a: c.darkBg ? 0.6 : 0.42 }); }
        L.push({ t: 'noise', a: 0.05 });
        break;
      }
      case 'softLinear':
        L.push({ t: 'linear', a: pick([120, 150, 200, 30]), stops: [[c.bg, 1, 0], [SF.mix(c.bg, c.a3 || c.hi, 0.35), 1, 1]] });
        break;
      case 'softLinearDark':
        L.push({ t: 'linear', a: pick([135, 160]), stops: [[c.bg, 1, 0], [SF.mix(c.bg, c.a1, 0.35), 1, 1]] });
        break;
      case 'glowCorner': {
        const k = pick([[1, 0], [0, 1], [1, 1], [0, 0]]);
        L.push({ t: 'radial', x: k[0], y: k[1], r: 760, c: c.hi, a: c.darkBg ? 0.5 : 0.28 });
        L.push({ t: 'radial', x: 1 - k[0], y: 1 - k[1], r: 520, c: c.hi2, a: c.darkBg ? 0.22 : 0.14 });
        break;
      }
      case 'duo':
        L.push({ t: 'linear', a: pick([125, 145, 210]), stops: [[c.bg, 1, 0], [SF.mix(c.bg, c.a2, 0.85), 1, 1]] });
        L.push({ t: 'radial', x: 0.85, y: 0.15, r: 520, c: '#FFFFFF', a: 0.12 });
        L.push({ t: 'noise', a: 0.05 });
        break;
      case 'grid': L.push({ t: 'grid', c: c.ink, a: 0.06, gap: 40, w: 1 }); break;
      case 'gridDark':
        L.push({ t: 'grid', c: c.ink, a: 0.07, gap: 40, w: 1 });
        L.push({ t: 'radial', x: 0.85, y: 0.1, r: 640, c: c.hi, a: 0.3 });
        break;
      case 'dots': L.push({ t: 'dots', c: c.ink, a: 0.1, gap: 28, size: 1.6 }); break;
      case 'dotsDark': L.push({ t: 'dots', c: c.ink, a: 0.14, gap: 28, size: 1.6 }); L.push({ t: 'radial', x: 0.1, y: 0.9, r: 600, c: c.hi, a: 0.22 }); break;
      case 'stripes': L.push({ t: 'stripes', c: c.ink, a: 0.07, gap: 22, w: 8, angle: 45 }); break;
      case 'blobs': {
        const cs = [c.a3, c.a2, c.a1];
        for (let i = 0; i < 3; i++) { const p = pos(); L.push({ t: 'radial', x: p[0], y: p[1], r: 330 + r() * 230, c: cs[i], a: c.darkBg ? 0.35 : 0.3 }); }
        break;
      }
      case 'blockR': L.push({ t: 'rect', x: 0.72 + r() * 0.06, y: 0, w: 1, h: 1, c: c.tone === 'light' ? c.a3 || c.surface : c.surface, a: 1 }); break;
      case 'blockB': L.push({ t: 'rect', x: 0, y: 0.84, w: 1, h: 1, c: c.hi, a: 1 }); break;
      case 'topband': L.push({ t: 'rect', x: 0, y: 0, w: 1, h: 0.014, c: c.hi, a: 1 }); break;
      case 'sidebar': L.push({ t: 'rect', x: 0, y: 0, w: 0.012, h: 1, c: c.hi, a: 1 }); break;
      case 'splitV': L.push({ t: 'rect', x: 0.5, y: 0, w: 1, h: 1, c: c.surface, a: 1 }); break;
      case 'bandTop': L.push({ t: 'rect', x: 0, y: 0, w: 1, h: 0.022, c: c.hi, a: 1 }); break;
      case 'ruleTop': L.push({ t: 'rect', x: 0.05625, y: 0.06, w: 0.94375, h: 0.066, c: c.ink, a: 1 }); break;
      case 'paperband': L.push({ t: 'noise', a: 0.07 }); L.push({ t: 'rect', x: 0, y: 0, w: 1, h: 0.03, c: c.hi, a: 1 }); break;
      default: break;
    }
    return L;
  };

  // ---------- shared noise tile ----------
  let noiseURL = null, noiseCanvas = null;
  function noiseTile() {
    if (noiseCanvas) return noiseCanvas;
    const cv = document.createElement('canvas'); cv.width = cv.height = 160;
    const x = cv.getContext('2d'), d = x.createImageData(160, 160), r = SF.rng(7);
    for (let i = 0; i < d.data.length; i += 4) { const v = r() > 0.5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.floor(r() * 255); }
    x.putImageData(d, 0, 0); noiseCanvas = cv; noiseURL = cv.toDataURL('image/png');
    return cv;
  }

  // ---------- CSS renderer ----------
  SF.bgCSS = function (layers) {
    noiseTile();
    const imgs = [], sizes = [], posn = [], reps = [];
    let color = '#fff';
    let noiseA = 0;
    for (const l of layers) {
      if (l.t === 'fill') { color = l.c; continue; }
      if (l.t === 'noise') { noiseA = l.a; continue; }
      let im = '', sz = 'auto', ps = '0 0', rp = 'no-repeat';
      if (l.t === 'linear') im = `linear-gradient(${l.a}deg, ${l.stops.map(s => SF.rgba(s[0], s[1]) + ' ' + (s[2] * 100) + '%').join(', ')})`;
      if (l.t === 'radial') im = `radial-gradient(${l.r}px circle at ${l.x * 100}% ${l.y * 100}%, ${SF.rgba(l.c, l.a)} 0%, ${SF.rgba(l.c, l.a * 0.5)} 35%, ${SF.rgba(l.c, 0)} 100%)`;
      if (l.t === 'dots') { im = `radial-gradient(circle, ${SF.rgba(l.c, l.a)} ${l.size}px, transparent ${l.size + 0.6}px)`; sz = `${l.gap}px ${l.gap}px`; rp = 'repeat'; ps = `${l.gap / 2}px ${l.gap / 2}px`; }
      if (l.t === 'grid') {
        imgs.unshift(`linear-gradient(90deg, ${SF.rgba(l.c, l.a)} ${l.w}px, transparent ${l.w}px)`); sizes.unshift(`${l.gap}px ${l.gap}px`); posn.unshift('0 0'); reps.unshift('repeat');
        im = `linear-gradient(0deg, ${SF.rgba(l.c, l.a)} ${l.w}px, transparent ${l.w}px)`; sz = `${l.gap}px ${l.gap}px`; rp = 'repeat';
      }
      if (l.t === 'stripes') { im = `repeating-linear-gradient(${l.angle}deg, ${SF.rgba(l.c, l.a)} 0 ${l.w}px, transparent ${l.w}px ${l.gap}px)`; rp = 'repeat'; }
      if (l.t === 'rect') { im = `linear-gradient(${SF.rgba(l.c, l.a)}, ${SF.rgba(l.c, l.a)})`; sz = `${(l.w - l.x) * W}px ${(l.h - l.y) * H}px`; ps = `${l.x * W}px ${l.y * H}px`; }
      imgs.unshift(im); sizes.unshift(sz); posn.unshift(ps); reps.unshift(rp);
    }
    return { color, image: imgs.join(', ') || 'none', size: sizes.join(', '), position: posn.join(', '), repeat: reps.join(', '), noise: noiseA ? { url: noiseURL, a: noiseA } : null };
  };

  // ---------- Canvas renderer (for PPTX background image) ----------
  SF.bgCanvas = function (layers, scale, bw, bh, cvIn) {
    scale = scale || 1.5;
    const W = bw || SF.W, H = bh || SF.H;
    const cv = cvIn || document.createElement('canvas'); if (!cvIn) { cv.width = Math.round(W * scale); cv.height = Math.round(H * scale); }
    const x = cv.getContext('2d'); x.scale(scale, scale);
    for (const l of layers) {
      if (l.t === 'fill') { x.fillStyle = l.c; x.fillRect(0, 0, W, H); }
      if (l.t === 'linear') {
        // CSS angle semantics: 0deg = to top, 90deg = to right
        const a = (l.a - 90) * Math.PI / 180, cx = W / 2, cy = H / 2;
        const len = Math.abs(W * Math.cos(a)) / 2 + Math.abs(H * Math.sin(a)) / 2;
        const g = x.createLinearGradient(cx - Math.cos(a) * len, cy - Math.sin(a) * len, cx + Math.cos(a) * len, cy + Math.sin(a) * len);
        for (const s of l.stops) g.addColorStop(s[2], SF.rgba(s[0], s[1]));
        x.fillStyle = g; x.fillRect(0, 0, W, H);
      }
      if (l.t === 'radial') {
        const px = l.x * W, py = l.y * H, g = x.createRadialGradient(px, py, 0, px, py, l.r);
        g.addColorStop(0, SF.rgba(l.c, l.a)); g.addColorStop(0.35, SF.rgba(l.c, l.a * 0.5)); g.addColorStop(1, SF.rgba(l.c, 0));
        x.fillStyle = g; x.fillRect(0, 0, W, H);
      }
      if (l.t === 'dots') { x.fillStyle = SF.rgba(l.c, l.a); for (let i = l.gap / 2; i < W; i += l.gap) for (let j = l.gap / 2; j < H; j += l.gap) { x.beginPath(); x.arc(i, j, l.size, 0, 7); x.fill(); } }
      if (l.t === 'grid') { x.fillStyle = SF.rgba(l.c, l.a); for (let i = 0; i < W; i += l.gap) x.fillRect(i, 0, l.w, H); for (let j = l.gap - l.w; j < H; j += l.gap) x.fillRect(0, j, W, l.w); }
      if (l.t === 'stripes') {
        x.save(); x.fillStyle = SF.rgba(l.c, l.a); x.translate(W / 2, H / 2); x.rotate((l.angle) * Math.PI / 180);
        for (let i = -W * 1.2; i < W * 1.2; i += l.gap) x.fillRect(i, -W, l.w, W * 2);
        x.restore();
      }
      if (l.t === 'rect') { x.fillStyle = SF.rgba(l.c, l.a); x.fillRect(l.x * W, l.y * H, (l.w - l.x) * W, (l.h - l.y) * H); }
      if (l.t === 'noise') { x.save(); x.globalAlpha = l.a; x.fillStyle = x.createPattern(noiseTile(), 'repeat'); x.setTransform(1, 0, 0, 1, 0, 0); x.fillRect(0, 0, cv.width, cv.height); x.restore(); }
    }
    return cv;
  };

  /* ---------- Decorations: return nodes; placed in margins / corners only ---------- */
  SF.decorKinds = { none: '없음', rule: '헤어라인', corner: '코너 마크', numeral: '대형 숫자', frame: '프레임', blocks: '컬러 블록', circleBig: '큰 원', bar: '포인트 바', rings: '링', orbs: '구체', plus: '플러스 마크', brackets: '브래킷', blobsShape: '블롭', dotsCluster: '도트 클러스터', circles: '원형', sparkle: '반짝이', arch: '아치' };

  SF.decorNodes = function (kind, ctx) {
    const c = ctx.c, r = SF.rng(ctx.seed * 7 + 3), out = [];
    const S = (o) => out.push(Object.assign({ t: 'shape', deco: true }, o));
    const intensity = ctx.theme.decor;
    if (!intensity || kind === 'none') return out;
    const corner = Math.floor(r() * 2); // 0: top-right, 1: bottom-right
    switch (kind) {
      case 'rule': S({ k: 'rect', x: 64, y: 40, w: W - 128, h: 1, fill: c.line }); break;
      case 'corner': {
        const s = 22, x0 = W - 64 - s, y0 = 40;
        S({ k: 'rect', x: x0, y: y0, w: s, h: 2, fill: c.hi }); S({ k: 'rect', x: x0 + s - 2, y: y0, w: 2, h: s, fill: c.hi });
        break;
      }
      case 'numeral':
        if (ctx.num) out.push({ t: 'text', deco: true, x: W - 360, y: corner ? H - 300 : -60, w: 330, h: 330, text: SF.pad2(ctx.num), f: 'head', s: 300, wt: 800, c: SF.mix(c.bg, c.ink, c.darkBg ? 0.09 : 0.06), al: 'right', lh: 1 });
        break;
      case 'frame': S({ k: 'rect', x: 24, y: 24, w: W - 48, h: H - 48, fill: null, stroke: SF.mix(c.bg, c.hi, 0.55), sw: 1 }); break;
      case 'blocks': S({ k: 'rect', x: W - 120 - r() * 60, y: corner ? H - 40 : 0, w: 120, h: 40, fill: c.hi2 }); break;
      case 'circleBig': S({ k: 'ellipse', x: W - 220, y: corner ? H - 160 : -260, w: 420, h: 420, fill: c.hi, a: 0.12 }); break;
      case 'bar': S({ k: 'rect', x: 0, y: 0, w: 10, h: 110 + r() * 90, fill: c.hi }); break;
      case 'rings':
        S({ k: 'ellipse', x: W - 260, y: corner ? H - 150 : -230, w: 380, h: 380, fill: null, stroke: c.ink, sw: 1, a: 0.85, sa: 0.16 });
        S({ k: 'ellipse', x: W - 200, y: corner ? H - 90 : -170, w: 260, h: 260, fill: null, stroke: c.ink, sw: 1, sa: 0.1 });
        break;
      case 'orbs':
        out.push({ t: 'glow', deco: true, x: W - 260, y: corner ? H - 230 : -140, w: 360, h: 360, c: c.hi2, a: 0.45 });
        break;
      case 'plus':
        for (const [px, py] of [[64, 36], [W - 80, 36], [W - 80, H - 52]]) { S({ k: 'rect', x: px + 5, y: py, w: 1.5, h: 12, fill: c.muted }); S({ k: 'rect', x: px, y: py + 5, w: 12, h: 1.5, fill: c.muted }); }
        break;
      case 'brackets': {
        const col = c.hi;
        S({ k: 'rect', x: 40, y: 40, w: 18, h: 2, fill: col }); S({ k: 'rect', x: 40, y: 40, w: 2, h: 18, fill: col });
        S({ k: 'rect', x: W - 58, y: H - 42, w: 18, h: 2, fill: col }); S({ k: 'rect', x: W - 42, y: H - 58, w: 2, h: 18, fill: col });
        break;
      }
      case 'blobsShape':
        S({ k: 'ellipse', x: W - 190 + r() * 40, y: corner ? H - 130 : -90, w: 260, h: 230, fill: c.a3, a: 0.55 });
        S({ k: 'ellipse', x: W - 110, y: corner ? H - 210 : 20, w: 90, h: 90, fill: c.hi, a: 0.5 });
        break;
      case 'dotsCluster': {
        const x0 = W - 170, y0 = corner ? H - 120 : 36;
        for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) S({ k: 'ellipse', x: x0 + i * 20, y: y0 + j * 20, w: 6, h: 6, fill: c.hi, a: 0.6 });
        break;
      }
      case 'circles':
        S({ k: 'ellipse', x: W - 150, y: corner ? H - 150 : 30, w: 110, h: 110, fill: c.hi2 });
        S({ k: 'ellipse', x: W - 90, y: corner ? H - 80 : 100, w: 50, h: 50, fill: c.hi });
        break;
      case 'sparkle': {
        const x0 = W - 120, y0 = corner ? H - 130 : 40;
        S({ k: 'star4', x: x0, y: y0, w: 56, h: 56, fill: c.hi }); S({ k: 'star4', x: x0 + 52, y: y0 + 50, w: 24, h: 24, fill: c.hi2 });
        break;
      }
      case 'arch': S({ k: 'arch', x: W - 210, y: corner ? H - 300 : -40, w: 170, h: 260, fill: null, stroke: c.hi, sw: 1.2 }); break;
    }
    return out;
  };
})();
