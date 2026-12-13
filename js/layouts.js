/* Slide Form — layout library. Each layout returns absolute nodes in a 1280×720 space.
   The same nodes drive the HTML editor and the editable PPTX export. */
(function () {
  const SF = window.SF, W = SF.W, H = SF.H;
  const X0 = 72, X1 = W - 72, CW = X1 - X0;
  const L = (SF.layouts = {});

  // ---------------- primitives ----------------
  const T = o => Object.assign({ t: 'text', f: 'body', s: 18, wt: 400, lh: 1.45, al: 'left', va: 'top' }, o);
  const S = o => Object.assign({ t: 'shape', k: 'rect' }, o);
  const items = (ctx, min, max) => {
    const a = (ctx.d.items || []).slice(0, max);
    return { list: a, n: Math.max(min, Math.min(max, a.length)) };
  };
  const pathOf = (ctx, field) => SF.getPath(ctx.d, field);

  function title(ctx, x, y, w, h, o = {}) {
    const fp = ctx.fp, field = o.field || 'title';
    const text = o.text != null ? o.text : pathOf(ctx, field);
    if (!text) return [];
    const k = /^items\./.test(field) ? (ctx.kt || 1) : 1;
    const ts = ctx.ts || 1, up = !!fp.upper, max = Math.round((o.max || 46) * k * ts), min = o.min ? Math.round(o.min * Math.min(1, ts)) : Math.round(max * 0.55);
    const lh = o.lh || (max >= 80 ? 1.02 : max >= 56 ? 1.08 : 1.16);
    const s = SF.fit(up ? text.toUpperCase() : text, fp.head, fp.hw, w, h, max, min, lh, fp.track);
    return [T({ x, y, w, h, text, f: 'head', s, wt: fp.hw, lh, ls: fp.track, c: o.c || ctx.c.ink, al: o.al || 'left', va: o.va || 'top', up, field, fit: 1 })];
  }
  function para(ctx, x, y, w, h, field, o = {}) {
    const text = o.text != null ? o.text : pathOf(ctx, field);
    if (!text) return [];
    const fam = o.f === 'head' ? ctx.fp.head : ctx.fp.body;
    const size = Math.round((o.s || 18) * (ctx.k || 1) * 2) / 2, lh = o.lh || 1.5, wt = o.wt || ctx.fp.bw;
    const s = o.fit === false ? size : SF.fit(o.up ? text.toUpperCase() : text, fam, wt, w, h, size, Math.max(11, Math.round(size * 0.7 / Math.max(1, ctx.ts || 1))), lh, o.ls || 0);
    return [T({ x, y, w, h, text, f: o.f || 'body', s, wt, lh, c: o.c || ctx.c.muted, al: o.al || 'left', va: o.va || 'top', field, ls: o.ls || 0, up: o.up, bullets: o.bullets, fit: 1 })];
  }
  function kicker(ctx, x, y, o = {}) {
    const field = o.field || 'kicker', k = pathOf(ctx, field);
    if (!k) return [];
    const st = o.style || ctx.mood.kicker, c = ctx.c, al = o.al || 'left', w = o.w || 640, fam = ctx.fp.body;
    const col = o.c || c.hi;
    if (st === 'pill') {
      const s = 12.5, tw = Math.min(w, SF.measure(k.toUpperCase(), fam, s, 700) + k.length * s * 0.1 + 34);
      const px = al === 'center' ? x + (w - tw) / 2 : al === 'right' ? x + w - tw : x;
      const fill = o.onBrand ? c.ink : col;
      return [S({ k: 'round', x: px, y, w: tw, h: 30, fill, r: 15 }), T({ x: px, y, w: tw, h: 30, text: k, s, wt: 700, c: SF.contrast('#FFFFFF', fill) > 3 ? '#FFFFFF' : '#111111', al: 'center', va: 'middle', up: true, ls: 0.1, lh: 1, field })];
    }
    const lines = !!ctx.theme.accentLines;
    if (st === 'line' && al !== 'center' && lines) {
      return [S({ x, y: y + 9, w: 28, h: 2, fill: col }), T({ x: x + 42, y, w: w - 42, h: 22, text: k, s: 13, wt: 700, c: col, up: true, ls: 0.14, lh: 1.4, field })];
    }
    if (st === 'index' && al !== 'center' && ctx.num && !lines) {
      const nw = SF.measure(SF.pad2(ctx.num), fam, 13, 800) + 12;
      return [T({ x, y, w: nw, h: 22, text: SF.pad2(ctx.num), s: 13, wt: 800, c: col, lh: 1.4 }), T({ x: x + nw, y, w: w - nw, h: 22, text: k, s: 13, wt: 600, c: c.muted, up: true, ls: 0.14, lh: 1.4, field })];
    }
    if (st === 'index' && al !== 'center' && ctx.num) {
      return [T({ x, y, w: 46, h: 22, text: SF.pad2(ctx.num), s: 13, wt: 800, c: col, lh: 1.4 }), S({ x: x + 40, y: y + 10, w: 18, h: 1, fill: c.muted }), T({ x: x + 68, y, w: w - 68, h: 22, text: k, s: 13, wt: 600, c: c.muted, up: true, ls: 0.14, lh: 1.4, field })];
    }
    if (st === 'plain') {
      return [T({ x, y, w, h: 24, text: k, s: 16, wt: 600, c: o.c || c.muted, lh: 1.4, al, field })];
    }
    if (st === 'mono') {
      return [T({ x, y, w, h: 22, text: k, f: 'mono', s: 13, wt: 500, c: col, up: true, ls: 0.06, lh: 1.4, al, field })];
    }
    return [T({ x, y, w, h: 22, text: k, s: 13, wt: 700, c: col, up: true, ls: 0.16, lh: 1.4, al, field })];
  }
  // standard header: kicker + title (+ subtitle). returns {nodes, y}
  function header(ctx, x, y, w, o = {}) {
    const out = [], hasK = !!ctx.d.kicker;
    if (hasK) out.push(...kicker(ctx, x, y, { al: o.al, w }));
    const ty = hasK ? y + 46 : y, th = o.th || 112;
    out.push(...title(ctx, x, ty, w, th, { max: o.max || 46, min: o.min || 28, al: o.al, va: o.va }));
    let ny = ty + th + 8;
    if (o.sub !== false && ctx.d.subtitle) { out.push(...para(ctx, x, ny, w, o.subH || 56, 'subtitle', { s: 19, al: o.al })); ny += (o.subH || 56) + 8; }
    return { nodes: out, y: ny };
  }
  // footer: page number + footer text + source, each placeable (덱 구성 요소)
  function footer(ctx) {
    const th = ctx.theme, c = ctx.c, out = [], src = (ctx.d.source || '').trim();
    const showFoot = th.footer && !ctx.noFooter;
    const numPos = th.numbering === false ? 'none' : (th.numPos || 'br');
    const used = {};
    const slot = { bl: [X0, 'left'], br: [X1 - 300, 'right'], bc: [W / 2 - 150, 'center'] };
    const put = (pos, text, o) => {
      if (pos === 'tr') { const y = used.tr ? 50 : 30; used.tr = 1; out.push(T(Object.assign({ x: X1 - 600, y, w: 600, h: 18, text, s: 10.5, wt: 600, c: c.muted, al: 'right', lh: 1.3 }, o))); return; }
      const [x, al] = slot[pos], y = used[pos] ? 648 : 670; used[pos] = 1;
      out.push(T(Object.assign({ x, y, w: 300, h: 18, text, s: 10.5, wt: 600, c: c.muted, al, lh: 1.3 }, o)));
    };
    if (showFoot && numPos !== 'none') put(numPos, th.numFmt === 'total' ? `${ctx.num} / ${ctx.total}` : SF.pad2(ctx.num), { wt: 700, ls: 0.12 });
    if (showFoot && th.footerText) put(numPos === 'bl' ? 'br' : 'bl', th.footerText, { ls: 0.14, up: true });
    if (src) {
      const pos = th.srcPos || 'bl', text = /^출처/.test(src) ? src : '출처: ' + src;
      if (pos === 'tr') put('tr', text, { wt: 500, s: 11 });
      else { const [x, al] = slot[pos], y = used[pos] ? 648 : 670; used[pos] = 1; out.push(T({ x: pos === 'br' ? X1 - 600 : x, y, w: 600, h: 18, text, s: 11, wt: 500, c: c.muted, al, lh: 1.3, field: 'source' })); }
    }
    return out;
  }
  function card(ctx, x, y, w, h, o = {}) {
    const c = ctx.c, st = o.style || ctx.mood.card, r = ctx.mood.radius;
    const k = r ? 'round' : 'rect';
    if (o.hl) return { nodes: [S({ k, x, y, w, h, fill: c.hi, r })], pad: 28, ink: c.onHi, muted: SF.mix(c.onHi, c.hi, 0.25), acc: c.onHi };
    const base = { pad: 28, ink: c.ink, muted: c.muted, acc: c.hi };
    if (st === 'fill') return Object.assign(base, { nodes: [S({ k, x, y, w, h, fill: c.surface, r })] });
    if (st === 'line') return Object.assign(base, { pad: 0, top: 22, nodes: [S({ x, y, w, h: 1, fill: c.line })] });
    if (st === 'rule') return Object.assign(base, { pad: 0, top: 22, nodes: [S({ x, y, w, h: 3, fill: c.ink })] });
    if (st === 'panel') return Object.assign(base, { nodes: [S({ k, x, y, w, h, fill: c.darkBg ? c.surface : '#FFFFFF', r })] });
    if (st === 'outline') return Object.assign(base, { nodes: [S({ k, x, y, w, h, fill: null, stroke: SF.mix(c.line, c.ink, 0.15), sw: 1, r })] });
    return Object.assign(base, { nodes: [S({ k: 'round', x, y, w, h, fill: '#FFFFFF', a: c.darkBg ? 0.07 : 0.55, stroke: '#FFFFFF', sw: 1, sa: c.darkBg ? 0.16 : 0.9, r: r || 16 })] });
  }
  function img(ctx, x, y, w, h, field, o = {}) {
    return [{ t: 'image', x, y, w, h, src: pathOf(ctx, field) || '', field, mask: o.mask || (ctx.mood.radius && !o.bleed ? 'round' : 'rect'), r: o.r != null ? o.r : (o.bleed ? 0 : ctx.mood.radius), seed: ctx.seed + (o.k || 0), pal: [ctx.c.a1, ctx.c.a2, ctx.c.a3, ctx.c.bg] }];
  }
  function icon(ctx, name, x, y, s, o = {}) {
    if (!name || ctx.noIcons) return [];
    const c = ctx.c, out = [];
    if (o.chip) {
      const pad = Math.round(s * 0.55), cs = s + pad * 2, fill = o.chipFill || (o.hl ? c.onHi : SF.mix(c.bg, c.hi, c.darkBg ? 0.25 : 0.12));
      out.push(S({ k: ctx.mood.radius ? 'ellipse' : 'rect', x, y, w: cs, h: cs, fill }));
      out.push({ t: 'icon', name, x: x + pad, y: y + pad, w: s, h: s, c: o.c || (o.hl ? c.hi : c.hi), sw: 1.8 });
      return out;
    }
    return [{ t: 'icon', name, x, y, w: s, h: s, c: o.c || c.hi, sw: 1.8 }];
  }
  const num = (i) => SF.pad2(i + 1);
  const split = (s) => { s = s || ''; const p = s.indexOf('|'); return p < 0 ? [s.trim(), ''] : [s.slice(0, p).trim(), s.slice(p + 1).trim()]; };
  SF.splitPipe = split;

  function def(id, o) { o.id = id; L[id] = o; }

  // ======================= COVER =======================
  def('cover', {
    name: '표지', group: '오프닝', role: 'cover', noFooter: true,
    variants: ['좌측 대형', '중앙 정렬', '이미지 분할', '풀 이미지', '타이포 포스터'],
    fields: ['kicker', 'title', 'subtitle', 'meta', 'image'],
    sample: { kicker: 'Project Proposal 2026', title: '브랜드 경험을 다시 설계하는 새로운 방법', subtitle: '고객 여정 전반을 연결하는 통합 디자인 전략 제안', meta: '2026. 12  ·  전략기획팀' },
    render(ctx) {
      const d = ctx.d, c = ctx.c, out = [];
      const v = ctx.v;
      if (v === 0) {
        out.push(S({ x: X0, y: 92, w: 64, h: 5, fill: c.hi }));
        out.push(...kicker(ctx, X0, 118, { w: 900, style: ctx.mood.kicker === 'pill' ? 'pill' : 'text' }));
        out.push(...title(ctx, X0, 176, 960, 290, { max: 84, min: 46, va: 'bottom' }));
        out.push(...para(ctx, X0, 486, 760, 72, 'subtitle', { s: 21 }));
        out.push(S({ x: X0, y: 616, w: CW, h: 1, fill: c.line }));
        out.push(...para(ctx, X0, 634, CW, 26, 'meta', { s: 14, wt: 600, c: c.muted, ls: 0.04 }));
      } else if (v === 1) {
        out.push(...kicker(ctx, 140, 150, { al: 'center', w: 1000 }));
        out.push(...title(ctx, 140, 206, 1000, 230, { max: 80, min: 44, al: 'center', va: 'middle' }));
        out.push(...para(ctx, 240, 452, 800, 70, 'subtitle', { s: 21, al: 'center' }));
        out.push(S({ x: W / 2 - 20, y: 568, w: 40, h: 3, fill: c.hi }));
        out.push(...para(ctx, 140, 610, 1000, 26, 'meta', { s: 14, wt: 600, al: 'center' }));
      } else if (v === 2) {
        out.push(...img(ctx, 640, 0, 640, H, 'image', { bleed: true }));
        out.push(...kicker(ctx, X0, 110, { w: 500 }));
        out.push(...title(ctx, X0, 166, 512, 300, { max: 64, min: 36, va: 'middle' }));
        out.push(...para(ctx, X0, 484, 500, 90, 'subtitle', { s: 19 }));
        out.push(...para(ctx, X0, 624, 500, 26, 'meta', { s: 14, wt: 600 }));
      } else if (v === 3) {
        out.push(...img(ctx, 0, 0, W, H, 'image', { bleed: true }));
        out.push({ t: 'grad', x: 0, y: 0, w: W, h: H, angle: 180, stops: [['#000000', 0.05, 0], ['#000000', 0.25, 0.4], ['#000000', 0.78, 1]] });
        const wc = '#FFFFFF';
        out.push(...kicker(ctx, X0, 300, { w: 800, c: wc, style: 'text' }));
        out.push(...title(ctx, X0, 340, 980, 210, { max: 76, min: 42, va: 'bottom', c: wc }));
        out.push(...para(ctx, X0, 566, 760, 60, 'subtitle', { s: 19, c: SF.rgba ? '#E9E9E9' : wc }));
        out.push(...para(ctx, X0, 646, 760, 26, 'meta', { s: 13, wt: 600, c: '#D0D0D0' }));
      } else {
        out.push(...kicker(ctx, X0, 64, { w: 700 }));
        out.push(...para(ctx, X1 - 420, 64, 420, 26, 'meta', { s: 14, wt: 600, al: 'right' }));
        out.push(...title(ctx, X0, 120, CW, 420, { max: 136, min: 64, va: 'bottom', lh: 0.98 }));
        out.push(S({ x: X0, y: 566, w: CW, h: 3, fill: c.ink }));
        out.push(...para(ctx, X0, 590, 820, 80, 'subtitle', { s: 21, c: c.ink }));
        out.push(S({ k: 'ellipse', x: X1 - 54, y: 594, w: 54, h: 54, fill: c.hi }));
        out.push({ t: 'icon', name: 'arrow-up-right', x: X1 - 41, y: 607, w: 28, h: 28, c: c.onHi, sw: 2 });
      }
      return out;
    }
  });

  // ======================= AGENDA =======================
  def('agenda', {
    name: '목차', group: '오프닝', role: 'content', flip: false,
    variants: ['좌측 제목 + 리스트', '2열 목차', '가로 카드'],
    fields: ['kicker', 'title', 'items'], itemFields: ['title', 'body'], min: 2, max: 8,
    sample: { kicker: 'Contents', title: '목차', items: [{ title: '프로젝트 개요', body: '배경과 목표' }, { title: '현황 분석', body: '시장과 고객 데이터' }, { title: '전략 제안', body: '핵심 방향과 실행안' }, { title: '실행 계획', body: '일정과 예산' }, { title: '기대 효과', body: '성과 지표와 다음 단계' }] },
    render(ctx) {
      const c = ctx.c, out = [], { list, n } = items(ctx, 2, 8), v = ctx.v;
      if (v === 0) {
        out.push(...kicker(ctx, X0, 96, { w: 380 }));
        out.push(...title(ctx, X0, 140, 380, 200, { max: 68, min: 40 }));
        const top = 96, rowH = Math.min(84, 540 / n), x = 520, w = X1 - x;
        list.forEach((it, i) => {
          const y = top + i * rowH;
          out.push(S({ x, y, w, h: 1, fill: c.line }));
          out.push(T({ x, y: y + 18, w: 70, h: 40, text: num(i), f: 'head', s: 26, wt: 700, c: c.hi, lh: 1.2 }));
          out.push(...title(ctx, x + 80, y + 16, 380, rowH - 24, { field: `items.${i}.title`, max: 26, min: 18 }));
          out.push(...para(ctx, x + 470, y + 20, w - 470, rowH - 26, `items.${i}.body`, { s: 15 }));
        });
      } else if (v === 1) {
        const h = header(ctx, X0, 72, CW, { th: 70, max: 44 });
        out.push(...h.nodes);
        const rows = Math.ceil(n / 2), colW = (CW - 48) / 2, top = h.y + 30, rowH = Math.min(110, (620 - top) / rows);
        list.forEach((it, i) => {
          const col = i % 2, row = Math.floor(i / 2), x = X0 + col * (colW + 48), y = top + row * rowH;
          out.push(S({ x, y, w: colW, h: 1, fill: c.line }));
          out.push(T({ x, y: y + 18, w: 80, h: 60, text: num(i), f: 'head', s: 40, wt: 300, c: c.hi, lh: 1, ls: -0.04 }));
          out.push(...title(ctx, x + 96, y + 20, colW - 96, 34, { field: `items.${i}.title`, max: 22, min: 16 }));
          out.push(...para(ctx, x + 96, y + 54, colW - 96, rowH - 64, `items.${i}.body`, { s: 15 }));
        });
      } else {
        const h = header(ctx, X0, 72, CW, { th: 70 });
        out.push(...h.nodes);
        const gap = 16, w = (CW - gap * (n - 1)) / n, y = 300, hh = 300;
        list.forEach((it, i) => {
          const x = X0 + i * (w + gap), cd = card(ctx, x, y, w, hh, { hl: i === 0 && ctx.mood.card !== 'line' && ctx.mood.card !== 'rule' });
          out.push(...cd.nodes);
          const p = cd.pad ? 22 : 0;
          out.push(T({ x: x + p, y: y + (cd.top || 22), w: w - p * 2, h: 70, text: num(i), f: 'head', s: 52, wt: 700, c: cd.acc, lh: 1, ls: -0.04 }));
          out.push(...title(ctx, x + p, y + hh - 120, w - p * 2, 56, { field: `items.${i}.title`, max: 21, min: 15, c: cd.ink, va: 'bottom' }));
          out.push(...para(ctx, x + p, y + hh - 58, w - p * 2, 44, `items.${i}.body`, { s: 14, c: cd.muted }));
        });
      }
      return out;
    }
  });

  // ======================= SECTION =======================
  def('section', {
    name: '섹션 표지', group: '오프닝', role: 'section', noFooter: true,
    variants: ['대형 번호', '중앙', '워터마크 번호', '컬러 분할'],
    fields: ['number', 'kicker', 'title', 'body'],
    sample: { number: '02', kicker: 'Part 02', title: '시장과 고객을 읽는 법', body: '데이터로 확인한 변화와 기회 영역' },
    render(ctx) {
      const c = ctx.c, d = ctx.d, out = [], v = ctx.v, n = d.number || SF.pad2(ctx.num);
      if (v === 0) {
        out.push(T({ x: X0, y: 120, w: 520, h: 300, text: n, f: 'head', s: 280, wt: 800, c: c.hi, lh: 1, ls: -0.06, field: 'number' }));
        out.push(...kicker(ctx, 620, 250, { w: 560 }));
        out.push(...title(ctx, 620, 290, 588, 170, { max: 58, min: 34 }));
        out.push(...para(ctx, 620, 474, 560, 80, 'body', { s: 19 }));
      } else if (v === 1) {
        out.push(S({ k: 'ellipse', x: W / 2 - 38, y: 160, w: 76, h: 76, fill: null, stroke: c.hi, sw: 1.5 }));
        out.push(T({ x: W / 2 - 38, y: 160, w: 76, h: 76, text: n, f: 'head', s: 26, wt: 700, c: c.hi, al: 'center', va: 'middle', lh: 1, field: 'number' }));
        out.push(...title(ctx, 160, 270, 960, 180, { max: 64, min: 38, al: 'center', va: 'middle' }));
        out.push(...para(ctx, 260, 470, 760, 70, 'body', { s: 19, al: 'center' }));
      } else if (v === 2) {
        out.push(T({ x: 380, y: 150, w: 940, h: 620, text: n, f: 'head', s: 560, wt: 800, c: SF.mix(c.bg, c.ink, c.darkBg ? 0.1 : 0.07), al: 'right', lh: 1, ls: -0.06 }));
        out.push(...kicker(ctx, X0, 360, { w: 600 }));
        out.push(...title(ctx, X0, 400, 760, 170, { max: 64, min: 38, va: 'top' }));
        out.push(...para(ctx, X0, 580, 640, 60, 'body', { s: 18 }));
      } else {
        out.push(S({ x: 0, y: 0, w: 480, h: H, fill: c.hi }));
        out.push(T({ x: 56, y: 470, w: 400, h: 200, text: n, f: 'head', s: 190, wt: 800, c: c.onHi, lh: 1, ls: -0.06, field: 'number' }));
        out.push(...kicker(ctx, 560, 250, { w: 640, c: c.hi, style: 'text' }));
        out.push(...title(ctx, 560, 292, 648, 170, { max: 58, min: 34 }));
        out.push(...para(ctx, 560, 476, 600, 80, 'body', { s: 19 }));
      }
      return out;
    }
  });

  // ======================= STATEMENT =======================
  def('statement', {
    name: '핵심 메시지', group: '메시지', role: 'statement',
    variants: ['좌측 대형 문장', '중앙 문장', '세로 바 강조'],
    fields: ['kicker', 'title', 'body'],
    sample: { kicker: 'Key Message', title: '고객은 기능보다 경험의 일관성을 기억합니다.', body: '모든 접점에서 같은 약속을 지키는 것이 이번 제안의 출발점입니다.' },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v;
      if (v === 0) {
        out.push(...kicker(ctx, X0, 110, { w: 800 }));
        out.push(...title(ctx, X0, 160, 1000, 300, { max: 68, min: 38, va: 'middle' }));
        out.push(S({ x: X0, y: 490, w: 80, h: 4, fill: c.hi }));
        out.push(...para(ctx, X0, 520, 820, 90, 'body', { s: 20 }));
      } else if (v === 1) {
        out.push(...kicker(ctx, 140, 140, { al: 'center', w: 1000 }));
        out.push(...title(ctx, 140, 196, 1000, 270, { max: 64, min: 36, al: 'center', va: 'middle' }));
        out.push(...para(ctx, 240, 490, 800, 90, 'body', { s: 19, al: 'center' }));
      } else {
        out.push(S({ x: X0, y: 120, w: 6, h: 440, fill: c.hi }));
        out.push(...kicker(ctx, 116, 130, { w: 800 }));
        out.push(...title(ctx, 116, 180, 980, 260, { max: 60, min: 34 }));
        out.push(...para(ctx, 116, 460, 820, 100, 'body', { s: 20 }));
      }
      return out;
    }
  });

  // ======================= QUOTE =======================
  def('quote', {
    name: '인용', group: '메시지', role: 'statement',
    variants: ['대형 따옴표', '인물 사진 + 인용'],
    fields: ['quote', 'author', 'role', 'image'],
    ok: (d, v) => v !== 1 || !!d.image,
    sample: { quote: '좋은 디자인은 설명하지 않아도 다음 행동을 알려 줍니다.', author: '김미리', role: '프로덕트 디자이너' },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, fp = ctx.fp;
      if (v === 0) {
        out.push(T({ x: X0, y: 40, w: 200, h: 250, text: '“', f: 'head', s: 240, wt: 700, c: c.hi, lh: 1 }));
        out.push(...title(ctx, X0, 220, 1040, 250, { field: 'quote', max: 52, min: 30 }));
        out.push(S({ x: X0, y: 520, w: 40, h: 2, fill: c.hi }));
        out.push(...para(ctx, X0, 540, 600, 30, 'author', { s: 18, wt: 700, c: c.ink }));
        out.push(...para(ctx, X0, 572, 600, 26, 'role', { s: 15 }));
      } else {
        out.push(...img(ctx, X0, 140, 380, 440, 'image', { mask: 'arch' }));
        out.push({ t: 'icon', name: 'quote', x: 540, y: 140, w: 54, h: 54, c: c.hi, sw: 1.6 });
        out.push(...title(ctx, 540, 220, 668, 250, { field: 'quote', max: 44, min: 26 }));
        out.push(...para(ctx, 540, 500, 600, 30, 'author', { s: 18, wt: 700, c: c.ink }));
        out.push(...para(ctx, 540, 532, 600, 26, 'role', { s: 15 }));
      }
      return out;
    }
  });

  // ======================= BULLETS =======================
  def('bullets', {
    name: '요점 정리', group: '텍스트', role: 'content', flip: true,
    variants: ['좌측 제목 + 번호 목록', '2열 체크리스트', '큰 번호 목록'],
    fields: ['kicker', 'title', 'subtitle', 'items'], itemFields: ['title', 'body'], min: 2, max: 6,
    sample: { kicker: 'Summary', title: '이번 분기의 세 가지 결론', subtitle: '', items: [{ title: '신규 고객 유입 증가', body: '검색 광고 개편 이후 유입이 꾸준히 늘었습니다.' }, { title: '재구매율 정체', body: '첫 구매 후 30일 이내 이탈이 가장 많습니다.' }, { title: '모바일 전환 개선 필요', body: '결제 단계에서 이탈이 집중됩니다.' }] },
    render(ctx) {
      const c = ctx.c, out = [], { list, n } = items(ctx, 2, 6), v = ctx.v;
      if (v === 0) {
        out.push(...kicker(ctx, X0, 96, { w: 400 }));
        out.push(...title(ctx, X0, 140, 420, 260, { max: 48, min: 30 }));
        out.push(...para(ctx, X0, 420, 400, 120, 'subtitle', { s: 17 }));
        const x = 560, w = X1 - x, top = 96, rowH = Math.min(150, 560 / n);
        list.forEach((it, i) => {
          const y = top + i * rowH;
          out.push(S({ x, y, w, h: 1, fill: c.line }));
          out.push(T({ x, y: y + 22, w: 50, h: 30, text: num(i), s: 15, wt: 800, c: c.hi, lh: 1.3 }));
          out.push(...title(ctx, x + 60, y + 18, w - 60, 34, { field: `items.${i}.title`, max: 23, min: 17 }));
          out.push(...para(ctx, x + 60, y + 56, w - 60, rowH - 66, `items.${i}.body`, { s: 16 }));
        });
      } else if (v === 1) {
        const h = header(ctx, X0, 72, CW, { th: 64 });
        out.push(...h.nodes);
        const rows = Math.ceil(n / 2), colW = (CW - 40) / 2, top = Math.max(h.y + 30, 230), rowH = Math.min(150, (630 - top) / rows);
        list.forEach((it, i) => {
          const x = X0 + (i % 2) * (colW + 40), y = top + Math.floor(i / 2) * rowH;
          out.push(...icon(ctx, 'check', x, y + 2, 18, { chip: true }));
          out.push(...title(ctx, x + 56, y + 4, colW - 56, 32, { field: `items.${i}.title`, max: 22, min: 16 }));
          out.push(...para(ctx, x + 56, y + 40, colW - 56, rowH - 52, `items.${i}.body`, { s: 16 }));
        });
      } else {
        const h = header(ctx, X0, 72, CW, { th: 64 });
        out.push(...h.nodes);
        const top = Math.max(h.y + 24, 220), rowH = Math.min(120, (640 - top) / n);
        list.forEach((it, i) => {
          const y = top + i * rowH;
          out.push(T({ x: X0, y: y - 6, w: 120, h: rowH, text: num(i), f: 'head', s: Math.min(64, rowH * 0.7), wt: 800, c: c.hi, lh: 1, ls: -0.05 }));
          out.push(...title(ctx, X0 + 140, y + 2, 420, rowH - 16, { field: `items.${i}.title`, max: 24, min: 17 }));
          out.push(...para(ctx, X0 + 600, y + 4, CW - 600, rowH - 16, `items.${i}.body`, { s: 16 }));
          if (i < n - 1) out.push(S({ x: X0 + 140, y: y + rowH - 8, w: CW - 140, h: 1, fill: c.line }));
        });
      }
      return out;
    }
  });

  // ======================= TEXT + IMAGE =======================
  def('textImage', {
    name: '텍스트 + 이미지', group: '이미지', role: 'content', flip: true,
    variants: ['우측 이미지', '좌측 풀블리드', '상단 이미지 띠', '이미지 + 포인트'],
    fields: ['kicker', 'title', 'body', 'image', 'items'], itemFields: ['title'], min: 0, max: 4,
    sample: { kicker: 'Concept', title: '공간이 먼저 말하는 브랜드', body: '재료와 빛, 동선을 하나의 언어로 정리해 방문자가 브랜드의 태도를 자연스럽게 느끼도록 설계했습니다.', items: [{ title: '자연광 중심 조도 설계' }, { title: '재활용 소재 마감' }, { title: '머무는 동선' }] },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list } = items(ctx, 0, 4);
      const points = (x, y, w) => list.forEach((it, i) => {
        out.push(S({ k: 'ellipse', x, y: y + i * 40 + 9, w: 8, h: 8, fill: c.hi }));
        out.push(...para(ctx, x + 22, y + i * 40, w - 22, 30, `items.${i}.title`, { s: 17, wt: 600, c: c.ink }));
      });
      if (v === 0) {
        out.push(...img(ctx, 680, 64, 528, 592, 'image'));
        out.push(...kicker(ctx, X0, 110, { w: 540 }));
        out.push(...title(ctx, X0, 154, 548, 180, { max: 46, min: 30 }));
        out.push(...para(ctx, X0, 350, 540, list.length ? 130 : 240, 'body', { s: 18 }));
        if (list.length) points(X0, 500, 540);
      } else if (v === 1) {
        out.push(...img(ctx, 0, 0, 580, H, 'image', { bleed: true }));
        out.push(...kicker(ctx, 660, 120, { w: 548 }));
        out.push(...title(ctx, 660, 164, 548, 180, { max: 46, min: 30 }));
        out.push(...para(ctx, 660, 360, 548, list.length ? 130 : 240, 'body', { s: 18 }));
        if (list.length) points(660, 510, 548);
      } else if (v === 2) {
        out.push(...img(ctx, 0, 0, W, 320, 'image', { bleed: true }));
        out.push(...kicker(ctx, X0, 368, { w: 500 }));
        out.push(...title(ctx, X0, 408, 520, 200, { max: 42, min: 28 }));
        out.push(...para(ctx, 660, 372, 548, list.length ? 140 : 250, 'body', { s: 18 }));
        if (list.length) points(660, 530, 548);
      } else {
        out.push(...img(ctx, X0, 72, 600, 520, 'image'));
        if (ctx.d.kicker) out.push(S({ k: 'round', x: X0 + 24, y: 96, w: 10, h: 10, fill: c.hi, r: 5 }));
        out.push(...kicker(ctx, 736, 92, { w: 470 }));
        out.push(...title(ctx, 736, 136, 472, 170, { max: 42, min: 28 }));
        out.push(...para(ctx, 736, 320, 472, list.length ? 140 : 260, 'body', { s: 17 }));
        if (list.length) points(736, 480, 472);
      }
      return out;
    }
  });

  // ======================= FULL IMAGE =======================
  def('imageFull', {
    name: '풀 이미지', group: '이미지', role: 'content', noDecor: true,
    variants: ['풀블리드 + 하단 문구', '프레임 + 캡션 바'],
    fields: ['kicker', 'title', 'body', 'image'],
    sample: { kicker: 'Scene 01', title: '빛이 머무는 오후의 라운지', body: '자연광이 가장 길게 들어오는 시간에 맞춰 좌석을 배치했습니다.' },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v;
      if (v === 0) {
        out.push(...img(ctx, 0, 0, W, H, 'image', { bleed: true }));
        out.push({ t: 'grad', x: 0, y: 260, w: W, h: 460, angle: 180, stops: [['#000000', 0, 0], ['#000000', 0.72, 1]] });
        out.push(...kicker(ctx, X0, 470, { w: 700, c: '#FFFFFF', style: 'text' }));
        out.push(...title(ctx, X0, 506, 760, 120, { max: 48, min: 30, va: 'bottom', c: '#FFFFFF' }));
        out.push(...para(ctx, 880, 560, 328, 80, 'body', { s: 15, c: '#E6E6E6' }));
      } else {
        out.push(...img(ctx, 40, 40, W - 80, 520, 'image'));
        out.push(...kicker(ctx, X0, 588, { w: 400 }));
        out.push(...title(ctx, X0, 616, 560, 60, { max: 30, min: 20 }));
        out.push(...para(ctx, 720, 592, 488, 80, 'body', { s: 15 }));
      }
      return out;
    }
  });

  // ======================= GALLERY =======================
  def('gallery', {
    name: '이미지 갤러리', group: '이미지', role: 'content',
    variants: ['3열 캡션', '1 + 2 모자이크', '2×2 + 설명'],
    fields: ['kicker', 'title', 'body', 'items'], itemFields: ['title', 'body', 'image'], min: 3, max: 4,
    sample: { kicker: 'Works', title: '대표 프로젝트', body: '최근 2년간 진행한 공간 브랜딩 사례', items: [{ title: '서울 라운지', body: '리테일 · 2026' }, { title: '부산 쇼룸', body: '전시 · 2025' }, { title: '제주 스테이', body: '호스피탈리티 · 2025' }, { title: '성수 팝업', body: '팝업 · 2024' }] },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, it = ctx.d.items || [];
      if (v === 0) {
        const h = header(ctx, X0, 64, CW, { th: 60, max: 38 }); out.push(...h.nodes);
        const gap = 24, w = (CW - gap * 2) / 3, y = 220;
        for (let i = 0; i < 3; i++) {
          const x = X0 + i * (w + gap);
          out.push(...img(ctx, x, y, w, 300, `items.${i}.image`, { k: i }));
          out.push(...para(ctx, x, y + 318, w, 28, `items.${i}.title`, { s: 18, wt: 700, c: c.ink }));
          out.push(...para(ctx, x, y + 350, w, 26, `items.${i}.body`, { s: 14 }));
        }
      } else if (v === 1) {
        out.push(...img(ctx, X0, 64, 700, 592, `items.0.image`, { k: 0 }));
        out.push(...img(ctx, 796, 64, 412, 250, `items.1.image`, { k: 1 }));
        out.push(...img(ctx, 796, 330, 412, 160, `items.2.image`, { k: 2 }));
        out.push(...kicker(ctx, 796, 520, { w: 412 }));
        out.push(...title(ctx, 796, 552, 412, 104, { max: 32, min: 22, va: 'top' }));
      } else {
        out.push(...kicker(ctx, X0, 96, { w: 360 }));
        out.push(...title(ctx, X0, 140, 380, 180, { max: 44, min: 28 }));
        out.push(...para(ctx, X0, 340, 360, 160, 'body', { s: 17 }));
        const gx = 500, gw = (X1 - gx - 16) / 2, gh = 284;
        for (let i = 0; i < 4; i++) {
          const x = gx + (i % 2) * (gw + 16), y = 64 + Math.floor(i / 2) * (gh + 16);
          out.push(...img(ctx, x, y, gw, gh, `items.${i}.image`, { k: i }));
          if (it[i] && it[i].title) {
            out.push(S({ k: 'round', x: x + 14, y: y + gh - 44, w: Math.min(gw - 28, SF.measure(it[i].title, ctx.fp.body, 13, 700) + 26), h: 30, fill: c.bg, r: 15, a: 0.92 }));
            out.push(T({ x: x + 27, y: y + gh - 44, w: gw - 54, h: 30, text: it[i].title, s: 13, wt: 700, c: c.ink, va: 'middle', lh: 1, field: `items.${i}.title` }));
          }
        }
      }
      return out;
    }
  });

  // ======================= CARDS =======================
  def('cards', {
    name: '카드 그리드', group: '구조', role: 'content',
    variants: ['번호 카드', '아이콘 카드', '대형 숫자', '가로 리스트'],
    fields: ['kicker', 'title', 'subtitle', 'items'], itemFields: ['title', 'body', 'icon'], min: 2, max: 6,
    sample: { kicker: 'Approach', title: '제안의 세 가지 축', subtitle: '', items: [{ title: '고객 중심', body: '누구를 위한 변화인지 먼저 정의합니다.', icon: 'users' }, { title: '데이터 기반', body: '가설을 지표로 검증하며 진행합니다.', icon: 'chart-line' }, { title: '빠른 실행', body: '2주 단위로 결과를 확인하고 개선합니다.', icon: 'zap' }] },
    render(ctx) {
      const c = ctx.c, out = [], { list, n } = items(ctx, 2, 6), v = ctx.v;
      const h = header(ctx, X0, 64, CW, { th: 64, max: 40 }); out.push(...h.nodes);
      if (v === 3) {
        const top = Math.max(h.y + 16, 200), rowH = Math.min(130, (640 - top) / n);
        list.forEach((it, i) => {
          const y = top + i * rowH;
          out.push(S({ x: X0, y, w: CW, h: 1, fill: c.line }));
          out.push(...icon(ctx, it.icon || 'check', X0, y + 22, 22, { chip: true }));
          out.push(...title(ctx, X0 + 80, y + 26, 380, rowH - 36, { field: `items.${i}.title`, max: 22, min: 16 }));
          out.push(...para(ctx, X0 + 480, y + 28, CW - 480, rowH - 36, `items.${i}.body`, { s: 16 }));
        });
        return out;
      }
      const rows = n > 4 ? 2 : 1, cols = rows === 2 ? Math.ceil(n / 2) : n, gap = 20;
      const avail = Math.max(h.y + 24, 230), w = (CW - gap * (cols - 1)) / cols;
      const ch = Math.min(rows === 1 ? 330 : 200, (650 - avail - gap * (rows - 1)) / rows);
      const top = avail + Math.max(0, (650 - avail - (ch * rows + gap * (rows - 1))) * 0.35);
      list.forEach((it, i) => {
        const x = X0 + (i % cols) * (w + gap), y = top + Math.floor(i / cols) * (ch + gap);
        const cd = card(ctx, x, y, w, ch, { hl: v === 2 && i === 0 && ctx.mood.card === 'fill' });
        out.push(...cd.nodes);
        const p = cd.pad, ty = y + (cd.top || p);
        let by;
        if (v === 0) {
          out.push(T({ x: x + p, y: ty, w: 80, h: 22, text: num(i), s: 14, wt: 800, c: cd.acc, lh: 1.3, ls: 0.06 }));
          by = ty + (rows === 2 ? 36 : 70);
        } else if (v === 1) {
          out.push(...icon(ctx, it.icon || 'sparkles', x + p, ty, 24, { chip: true, hl: false }));
          by = ty + (rows === 2 ? 64 : 84);
        } else {
          out.push(T({ x: x + p, y: ty - 6, w: w - p * 2, h: 80, text: num(i), f: 'head', s: rows === 2 ? 48 : 72, wt: 800, c: cd.acc, lh: 1, ls: -0.05 }));
          by = ty + (rows === 2 ? 60 : 100);
        }
        out.push(...title(ctx, x + p, by, w - p * 2, 60, { field: `items.${i}.title`, max: 23, min: 16, c: cd.ink }));
        out.push(...para(ctx, x + p, by + 64, w - p * 2, y + ch - by - 64 - (cd.pad ? p : 4), `items.${i}.body`, { s: 15.5, c: cd.muted }));
      });
      return out;
    }
  });

  // ======================= FEATURES =======================
  def('features', {
    name: '아이콘 기능 목록', group: '구조', role: 'content', flip: true,
    variants: ['좌측 제목 + 2×3', '상단 제목 + 3×2'],
    fields: ['kicker', 'title', 'body', 'items'], itemFields: ['title', 'body', 'icon'], min: 2, max: 6,
    sample: { kicker: 'Features', title: '핵심 기능', body: '처음 쓰는 사람도 5분 안에 첫 결과를 만들 수 있도록 설계했습니다.', items: [{ title: '실시간 협업', body: '여러 명이 동시에 편집', icon: 'users' }, { title: '자동 레이아웃', body: '내용에 맞춰 배치 조정', icon: 'layers' }, { title: '브랜드 키트', body: '색과 서체를 한 번에 적용', icon: 'palette' }, { title: '보안 공유', body: '권한별 링크 관리', icon: 'shield-check' }, { title: '분석 리포트', body: '조회와 반응 확인', icon: 'chart-pie' }, { title: '어디서나 발표', body: '웹·모바일 발표 모드', icon: 'globe' }] },
    render(ctx) {
      const c = ctx.c, out = [], { list, n } = items(ctx, 2, 6), v = ctx.v;
      if (v === 0) {
        out.push(...kicker(ctx, X0, 96, { w: 340 }));
        out.push(...title(ctx, X0, 140, 340, 170, { max: 46, min: 28 }));
        out.push(...para(ctx, X0, 330, 330, 200, 'body', { s: 17 }));
        const gx = 480, cols = 2, rows = Math.ceil(n / cols), cw = (X1 - gx - 40) / cols, rh = Math.min(190, 560 / rows);
        list.forEach((it, i) => {
          const x = gx + (i % cols) * (cw + 40), y = 84 + Math.floor(i / cols) * rh;
          out.push(...icon(ctx, it.icon || 'sparkles', x, y, 22, { chip: true }));
          out.push(...title(ctx, x + 70, y + 2, cw - 70, 34, { field: `items.${i}.title`, max: 21, min: 16 }));
          out.push(...para(ctx, x + 70, y + 36, cw - 70, rh - 56, `items.${i}.body`, { s: 15.5 }));
        });
      } else {
        const h = header(ctx, X0, 64, CW, { th: 64, max: 40 }); out.push(...h.nodes);
        const cols = n <= 4 ? n : 3, rows = Math.ceil(n / cols), cw = (CW - 40 * (cols - 1)) / cols, top = Math.max(h.y + 30, 240), rh = (640 - top) / rows;
        list.forEach((it, i) => {
          const x = X0 + (i % cols) * (cw + 40), y = top + Math.floor(i / cols) * rh;
          out.push(S({ x, y, w: cw, h: 1, fill: c.line }));
          out.push(...icon(ctx, it.icon || 'sparkles', x, y + 24, 26));
          out.push(...title(ctx, x + 40, y + 24, cw - 40, 32, { field: `items.${i}.title`, max: 21, min: 16 }));
          out.push(...para(ctx, x + 40, y + 60, cw - 40, rh - 72, `items.${i}.body`, { s: 15 }));
        });
      }
      return out;
    }
  });

  // ======================= PROCESS =======================
  def('process', {
    name: '프로세스', group: '흐름', role: 'content',
    variants: ['쉐브론 화살표', '연결된 원', '세로 단계'],
    fields: ['kicker', 'title', 'subtitle', 'items'], itemFields: ['title', 'body'], min: 3, max: 6,
    sample: { kicker: 'Process', title: '프로젝트 진행 방식', items: [{ title: '탐색', body: '현황 조사와 가설 설정' }, { title: '정의', body: '핵심 문제와 목표 합의' }, { title: '제작', body: '시안과 프로토타입' }, { title: '검증', body: '사용성 테스트와 개선' }] },
    render(ctx) {
      const c = ctx.c, out = [], { list, n } = items(ctx, 3, 6), v = ctx.v;
      if (v === 2) {
        out.push(...kicker(ctx, X0, 96, { w: 380 }));
        out.push(...title(ctx, X0, 140, 400, 220, { max: 46, min: 28 }));
        out.push(...para(ctx, X0, 380, 380, 160, 'subtitle', { s: 17 }));
        const x = 560, top = 80, rh = Math.min(140, 570 / n);
        out.push(S({ x: x + 23, y: top + 24, w: 2, h: rh * (n - 1), fill: c.line }));
        list.forEach((it, i) => {
          const y = top + i * rh;
          out.push(S({ k: 'ellipse', x, y, w: 48, h: 48, fill: i === 0 ? c.hi : c.bg, stroke: c.hi, sw: 1.5 }));
          out.push(T({ x, y, w: 48, h: 48, text: String(i + 1), s: 17, wt: 800, c: i === 0 ? c.onHi : c.hi, al: 'center', va: 'middle', lh: 1 }));
          out.push(...title(ctx, x + 76, y + 8, X1 - x - 76, 32, { field: `items.${i}.title`, max: 22, min: 16 }));
          out.push(...para(ctx, x + 76, y + 42, X1 - x - 76, rh - 52, `items.${i}.body`, { s: 15.5 }));
        });
        return out;
      }
      const h = header(ctx, X0, 64, CW, { th: 64, max: 40 }); out.push(...h.nodes);
      const gap = v === 0 ? 6 : 24, w = (CW - gap * (n - 1)) / n;
      list.forEach((it, i) => {
        const x = X0 + i * (w + gap);
        if (v === 0) {
          const y = 300, fill = SF.mix(c.hi, c.bg, i * (0.5 / (n - 1 || 1)));
          out.push(S({ k: i === 0 ? 'homePlate' : 'chevron', x, y, w: w + (i < n - 1 ? 18 : 0), h: 76, fill }));
          const tc = SF.contrast('#FFFFFF', fill) > 2.8 ? '#FFFFFF' : c.ink;
          out.push(T({ x: x + (i ? 40 : 24), y, w: w - 56, h: 76, text: 'STEP ' + (i + 1), s: 14, wt: 800, c: tc, va: 'middle', ls: 0.1, lh: 1 }));
          out.push(...title(ctx, x + 4, y + 104, w - 20, 34, { field: `items.${i}.title`, max: 23, min: 16 }));
          out.push(...para(ctx, x + 4, y + 144, w - 20, 160, `items.${i}.body`, { s: 15.5 }));
        } else {
          const y = 290, cs = 64;
          if (i < n - 1) out.push(S({ x: x + cs, y: y + cs / 2, w: w + gap - cs, h: 2, fill: c.line }));
          out.push(S({ k: 'ellipse', x, y, w: cs, h: cs, fill: i === n - 1 ? c.hi : c.surface }));
          out.push(T({ x, y, w: cs, h: cs, text: num(i), s: 18, wt: 800, c: i === n - 1 ? c.onHi : c.hi, al: 'center', va: 'middle', lh: 1 }));
          out.push(...title(ctx, x, y + 92, w - 10, 34, { field: `items.${i}.title`, max: 23, min: 16 }));
          out.push(...para(ctx, x, y + 132, w - 10, 180, `items.${i}.body`, { s: 15.5 }));
        }
      });
      return out;
    }
  });

  // ======================= TIMELINE =======================
  def('timeline', {
    name: '타임라인', group: '흐름', role: 'content',
    variants: ['지그재그', '상단 라인 + 열', '세로 연혁'],
    fields: ['kicker', 'title', 'items'], itemFields: ['value', 'title', 'body'], min: 3, max: 6,
    sample: { kicker: 'History', title: '주요 연혁', items: [{ value: '2019', title: '회사 설립', body: '디자인 스튜디오로 시작' }, { value: '2021', title: '첫 해외 프로젝트', body: '싱가포르 리테일 브랜딩' }, { value: '2023', title: '플랫폼 출시', body: '디자인 협업 SaaS 공개' }, { value: '2025', title: '시리즈 A', body: '누적 고객 1,200곳' }, { value: '2026', title: '글로벌 확장', body: '일본·미국 지사 설립' }] },
    render(ctx) {
      const c = ctx.c, out = [], { list, n } = items(ctx, 3, 6), v = ctx.v;
      if (v === 2) {
        out.push(...kicker(ctx, X0, 96, { w: 380 }));
        out.push(...title(ctx, X0, 140, 380, 200, { max: 48, min: 30 }));
        const x = 520, top = 72, rh = Math.min(116, 580 / n);
        list.forEach((it, i) => {
          const y = top + i * rh;
          out.push(T({ x, y, w: 150, h: 44, text: it.value || '', f: 'head', s: 30, wt: 700, c: c.hi, lh: 1.1, field: `items.${i}.value` }));
          out.push(S({ x: x + 170, y: y + 14, w: 10, h: 10, k: 'ellipse', fill: c.hi }));
          if (i < n - 1) out.push(S({ x: x + 174, y: y + 30, w: 2, h: rh - 22, fill: c.line }));
          out.push(...title(ctx, x + 208, y + 2, X1 - x - 208, 30, { field: `items.${i}.title`, max: 21, min: 16 }));
          out.push(...para(ctx, x + 208, y + 34, X1 - x - 208, rh - 44, `items.${i}.body`, { s: 15 }));
        });
        return out;
      }
      const h = header(ctx, X0, 64, CW, { th: 64, max: 40 }); out.push(...h.nodes);
      const w = CW / n;
      if (v === 0) {
        const ly = 420;
        out.push(S({ x: X0, y: ly, w: CW, h: 2, fill: c.line }));
        list.forEach((it, i) => {
          const cx = X0 + w * i + w / 2, up = i % 2 === 0;
          out.push(S({ k: 'ellipse', x: cx - 9, y: ly - 8, w: 18, h: 18, fill: c.hi, stroke: c.bg, sw: 3 }));
          out.push(S({ x: cx, y: up ? ly - 46 : ly + 18, w: 1, h: 30, fill: c.line }));
          const ty = up ? 230 : 478;
          out.push(T({ x: cx - w / 2 + 8, y: ty, w: w - 16, h: 40, text: it.value || '', f: 'head', s: 28, wt: 800, c: c.hi, al: 'center', lh: 1.1, field: `items.${i}.value` }));
          out.push(...title(ctx, cx - w / 2 + 8, ty + 42, w - 16, 28, { field: `items.${i}.title`, max: 19, min: 14, al: 'center' }));
          out.push(...para(ctx, cx - w / 2 + 8, ty + 72, w - 16, 60, `items.${i}.body`, { s: 14, al: 'center' }));
        });
      } else {
        const ly = 262;
        out.push(S({ x: X0, y: ly, w: CW, h: 2, fill: c.ink }));
        list.forEach((it, i) => {
          const x = X0 + w * i;
          out.push(S({ x, y: ly - 7, w: 16, h: 16, k: 'ellipse', fill: i === n - 1 ? c.hi : c.ink }));
          out.push(T({ x, y: ly + 34, w: w - 24, h: 60, text: it.value || '', f: 'head', s: 44, wt: 800, c: i === n - 1 ? c.hi : c.ink, lh: 1, ls: -0.04, field: `items.${i}.value` }));
          out.push(...title(ctx, x, ly + 116, w - 24, 56, { field: `items.${i}.title`, max: 20, min: 15 }));
          out.push(...para(ctx, x, ly + 176, w - 24, 180, `items.${i}.body`, { s: 15 }));
        });
      }
      return out;
    }
  });

  // ======================= COMPARE =======================
  def('compare', {
    name: '비교', group: '구조', role: 'content',
    variants: ['2열 카드', 'VS 대결', '전 → 후'],
    fields: ['kicker', 'title', 'items'], itemFields: ['title', 'body'], min: 2, max: 2,
    sample: { kicker: 'Comparison', title: '두 가지 실행안 비교', items: [{ title: 'A안 · 단계적 개편', body: '리스크가 낮고 운영 부담이 적음\n효과가 나타나기까지 6개월 이상 소요\n예산 1.2억 원' }, { title: 'B안 · 전면 리뉴얼', body: '3개월 안에 체감할 수 있는 변화\n초기 운영 리소스 집중 필요\n예산 2.0억 원' }] },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, it = ctx.d.items || [];
      const h = header(ctx, X0, 64, CW, { th: 64, max: 40, al: v === 1 ? 'center' : 'left' }); out.push(...h.nodes);
      const top = Math.max(h.y + 24, 220), bh = 640 - top;
      if (v === 0) {
        const w = (CW - 32) / 2;
        for (let i = 0; i < 2; i++) {
          const x = X0 + i * (w + 32), cd = card(ctx, x, top, w, bh, { hl: i === 1 && ctx.mood.card !== 'line' && ctx.mood.card !== 'rule' });
          out.push(...cd.nodes);
          const p = cd.pad || 0, ty = top + (cd.top || p);
          out.push(...title(ctx, x + p, ty, w - p * 2, 40, { field: `items.${i}.title`, max: 26, min: 18, c: cd.ink }));
          out.push(...para(ctx, x + p, ty + 60, w - p * 2, bh - 60 - p * 2, `items.${i}.body`, { s: 17, c: cd.muted, bullets: true, lh: 1.7 }));
        }
      } else if (v === 1) {
        const w = (CW - 140) / 2;
        out.push(S({ x: W / 2, y: top, w: 1, h: bh, fill: c.line }));
        out.push(S({ k: 'ellipse', x: W / 2 - 38, y: top + bh / 2 - 38, w: 76, h: 76, fill: c.hi }));
        out.push(T({ x: W / 2 - 38, y: top + bh / 2 - 38, w: 76, h: 76, text: 'VS', f: 'head', s: 24, wt: 800, c: c.onHi, al: 'center', va: 'middle', lh: 1 }));
        for (let i = 0; i < 2; i++) {
          const x = i === 0 ? X0 : X1 - w, al = i === 0 ? 'right' : 'left';
          out.push(...title(ctx, x, top + 20, w, 44, { field: `items.${i}.title`, max: 28, min: 18, al, c: i ? c.hi : c.ink }));
          out.push(...para(ctx, x, top + 84, w, bh - 100, `items.${i}.body`, { s: 17, al, lh: 1.7 }));
        }
      } else {
        const w = (CW - 120) / 2;
        const a = card(ctx, X0, top, w, bh, { style: 'fill' }), b = card(ctx, X1 - w, top, w, bh, { hl: true });
        out.push(...a.nodes, ...b.nodes);
        out.push(S({ k: 'ellipse', x: W / 2 - 30, y: top + bh / 2 - 30, w: 60, h: 60, fill: c.ink }));
        out.push({ t: 'icon', name: 'arrow-right', x: W / 2 - 14, y: top + bh / 2 - 14, w: 28, h: 28, c: c.bg, sw: 2.2 });
        [[a, X0], [b, X1 - w]].forEach(([cd, x], i) => {
          out.push(T({ x: x + 28, y: top + 28, w: 200, h: 22, text: i ? 'AFTER' : 'BEFORE', s: 13, wt: 800, c: cd.acc, ls: 0.16, lh: 1.3 }));
          out.push(...title(ctx, x + 28, top + 60, w - 56, 44, { field: `items.${i}.title`, max: 26, min: 18, c: cd.ink }));
          out.push(...para(ctx, x + 28, top + 120, w - 56, bh - 150, `items.${i}.body`, { s: 17, c: cd.muted, lh: 1.7, bullets: true }));
        });
      }
      return out;
    }
  });

  // ======================= STATS =======================
  const pct = s => { const m = String(s || '').match(/(-?\d+(?:\.\d+)?)\s*%/); return m ? SF.clamp(parseFloat(m[1]) / 100, 0, 1) : null; };
  def('stats', {
    name: '핵심 지표', group: '데이터', role: 'content',
    variants: ['숫자 행', '숫자 카드', '진행 막대', '대표 수치 + 보조'],
    fields: ['kicker', 'title', 'subtitle', 'items'], itemFields: ['value', 'title', 'body'], min: 2, max: 4,
    sample: { kicker: 'Key Metrics', title: '숫자로 보는 성과', items: [{ value: '72%', title: '재방문율', body: '전년 대비 18%p 상승' }, { value: '4.8', title: '고객 만족도', body: '5점 만점 기준' }, { value: '1.2만', title: '월간 활성 사용자', body: '출시 6개월 만의 기록' }] },
    render(ctx) {
      const c = ctx.c, out = [], { list, n } = items(ctx, 2, 4), v = ctx.v;
      if (v === 2) {
        out.push(...kicker(ctx, X0, 96, { w: 380 }));
        out.push(...title(ctx, X0, 140, 400, 200, { max: 46, min: 28 }));
        out.push(...para(ctx, X0, 360, 380, 160, 'subtitle', { s: 17 }));
        const x = 560, w = X1 - x, rh = Math.min(140, 540 / n), top = 100;
        list.forEach((it, i) => {
          const y = top + i * rh, p = pct(it.value);
          out.push(...title(ctx, x, y, w - 160, 30, { field: `items.${i}.title`, max: 20, min: 15 }));
          out.push(T({ x: X1 - 160, y: y - 8, w: 160, h: 44, text: it.value || '', f: 'head', s: 34, wt: 800, c: c.hi, al: 'right', lh: 1.1, field: `items.${i}.value` }));
          if (p != null) {
            out.push(S({ k: 'round', x, y: y + 46, w, h: 10, fill: c.surface2, r: 5 }));
            out.push(S({ k: 'round', x, y: y + 46, w: Math.max(10, w * p), h: 10, fill: c.hi, r: 5 }));
          } else out.push(S({ x, y: y + 50, w, h: 1, fill: c.line }));
          out.push(...para(ctx, x, y + 66, w, 30, `items.${i}.body`, { s: 14 }));
        });
        return out;
      }
      if (v === 3) {
        const a = list[0] || {};
        out.push(...kicker(ctx, X0, 80, { w: 600 }));
        out.push(...title(ctx, X0, 120, 620, 110, { max: 40, min: 26 }));
        out.push(T({ x: X0, y: 250, w: 640, h: 220, text: a.value || '', f: 'head', s: 190, wt: 800, c: c.hi, lh: 1, ls: -0.06, field: 'items.0.value' }));
        out.push(...para(ctx, X0, 480, 560, 36, 'items.0.title', { s: 22, wt: 700, c: c.ink }));
        out.push(...para(ctx, X0, 520, 560, 80, 'items.0.body', { s: 16 }));
        const rest = list.slice(1), rh = 520 / Math.max(1, rest.length);
        rest.forEach((it, j) => {
          const i = j + 1, y = 100 + j * rh, x = 800;
          out.push(S({ x, y, w: X1 - x, h: 1, fill: c.line }));
          out.push(T({ x, y: y + 24, w: X1 - x, h: 70, text: it.value || '', f: 'head', s: 58, wt: 800, c: c.ink, lh: 1.05, ls: -0.04, field: `items.${i}.value` }));
          out.push(...para(ctx, x, y + 104, X1 - x, 28, `items.${i}.title`, { s: 17, wt: 700, c: c.ink }));
          out.push(...para(ctx, x, y + 134, X1 - x, rh - 150, `items.${i}.body`, { s: 14 }));
        });
        return out;
      }
      const h = header(ctx, X0, 64, CW, { th: 64, max: 40 }); out.push(...h.nodes);
      const gap = 24, w = (CW - gap * (n - 1)) / n, top = Math.max(h.y + 40, 250), bh = 640 - top;
      list.forEach((it, i) => {
        const x = X0 + i * (w + gap);
        if (v === 0) {
          out.push(S({ x, y: top, w, h: 3, fill: i === 0 ? c.hi : c.ink }));
          const vs = SF.fit(it.value || '', ctx.fp.head, 800, w, 120, n > 3 ? 84 : 104, 40, 1, -0.05);
          out.push(T({ x, y: top + 36, w, h: 130, text: it.value || '', f: 'head', s: vs, wt: 800, c: i === 0 ? c.hi : c.ink, lh: 1, ls: -0.05, field: `items.${i}.value` }));
          out.push(...para(ctx, x, top + 186, w, 30, `items.${i}.title`, { s: 19, wt: 700, c: c.ink }));
          out.push(...para(ctx, x, top + 222, w, bh - 230, `items.${i}.body`, { s: 15 }));
        } else {
          const cd = card(ctx, x, top, w, bh, { hl: i === 0 && ctx.mood.card === 'fill' }), p = cd.pad || 0, ty = top + (cd.top || p);
          out.push(...cd.nodes);
          out.push(...para(ctx, x + p, ty, w - p * 2, 30, `items.${i}.title`, { s: 17, wt: 700, c: cd.ink }));
          const vs = SF.fit(it.value || '', ctx.fp.head, 800, w - p * 2, 110, 84, 36, 1, -0.05);
          out.push(T({ x: x + p, y: ty + 64, w: w - p * 2, h: 120, text: it.value || '', f: 'head', s: vs, wt: 800, c: cd.acc, lh: 1, ls: -0.05, field: `items.${i}.value` }));
          out.push(...para(ctx, x + p, top + bh - 80 - (p ? 0 : -20), w - p * 2, 60, `items.${i}.body`, { s: 14.5, c: cd.muted, va: 'bottom' }));
        }
      });
      return out;
    }
  });

  // ======================= BIG NUMBER =======================
  def('bigNumber', {
    name: '대표 숫자', group: '데이터', role: 'statement',
    variants: ['좌측 숫자 + 설명', '중앙 숫자'],
    fields: ['kicker', 'stat', 'title', 'body'],
    sample: { kicker: 'Finding', stat: '13 / 18', title: '응답자 대부분이 같은 불편을 겪었습니다.', body: '사용자 인터뷰 18명 중 13명이 결제 단계에서 다시 처음부터 입력해야 하는 문제를 언급했습니다.' },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, s = ctx.d.stat || '';
      const family = ctx.fp.head + ",'Pretendard','Apple SD Gothic Neo',sans-serif";
      const statSize = (w, max) => {
        const width = SF.measure(s, family, max, 800);
        return Math.min(max, Math.floor(w * 0.94 * max / Math.max(width, 1)));
      };
      if (v === 0) {
        const fs = statSize(640, 260);
        out.push(...kicker(ctx, X0, 110, { w: 600 }));
        out.push(T({ x: X0, y: 160, w: 640, h: 340, text: s, f: 'head', s: fs, wt: 800, c: c.hi, lh: 1, ls: -0.06, va: 'middle', field: 'stat' }));
        out.push(...title(ctx, 760, 210, 448, 160, { max: 34, min: 22 }));
        out.push(...para(ctx, 760, 390, 448, 180, 'body', { s: 17 }));
      } else {
        out.push(...kicker(ctx, 140, 110, { w: 1000, al: 'center' }));
        const fs = statSize(1000, 220);
        out.push(T({ x: 140, y: 150, w: 1000, h: 270, text: s, f: 'head', s: fs, wt: 800, c: c.hi, lh: 1, ls: -0.06, al: 'center', va: 'middle', field: 'stat' }));
        out.push(...title(ctx, 190, 440, 900, 90, { max: 32, min: 22, al: 'center' }));
        out.push(...para(ctx, 240, 540, 800, 80, 'body', { s: 17, al: 'center' }));
      }
      return out;
    }
  });

  // ======================= CHART =======================
  def('chart', {
    name: '차트 + 인사이트', group: '데이터', role: 'content', flip: true,
    variants: ['차트 + 인사이트', '와이드 차트', '도넛 + 설명'],
    fields: ['kicker', 'title', 'chart', 'items', 'source'], itemFields: ['title', 'body'], min: 0, max: 3,
    ok: (d, v) => { const t = (d.chart || {}).type; const round = t === 'donut' || t === 'pie'; return v === 2 ? round : true; },
    sample: { kicker: 'Growth', title: '분기별 매출 추이', chart: { type: 'column', labels: ['1분기', '2분기', '3분기', '4분기'], series: [{ name: '2025', values: [28, 34, 41, 47] }, { name: '2026', values: [32, 45, 58, 72] }], unit: '억 원' }, items: [{ title: '4분기 72억 원', body: '전년 동기 대비 53% 성장' }, { title: '성장 견인', body: '신규 구독 상품 비중 확대' }] },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list } = items(ctx, 0, 3), ch = ctx.d.chart || { type: 'column', labels: [], series: [] };
      if (v === 1) {
        const h = header(ctx, X0, 64, CW, { th: 64, max: 40 }); out.push(...h.nodes);
        out.push({ t: 'chart', x: X0, y: Math.max(h.y + 20, 210), w: CW, h: 640 - Math.max(h.y + 20, 210), chart: ch, c, fp: ctx.fp, field: 'chart' });
        return out;
      }
      if (v === 2) {
        const donut = Object.assign({}, ch, { type: 'donut' });
        out.push({ t: 'chart', x: X0, y: 110, w: 520, h: 500, chart: donut, c, fp: ctx.fp, field: 'chart' });
        out.push(...kicker(ctx, 680, 110, { w: 520 }));
        out.push(...title(ctx, 680, 154, 528, 130, { max: 40, min: 26 }));
        list.forEach((it, i) => {
          const y = 320 + i * 100;
          out.push(S({ x: 680, y, w: 528, h: 1, fill: c.line }));
          out.push(...para(ctx, 680, y + 18, 528, 30, `items.${i}.title`, { s: 19, wt: 700, c: c.ink }));
          out.push(...para(ctx, 680, y + 50, 528, 44, `items.${i}.body`, { s: 15 }));
        });
        return out;
      }
      const h = header(ctx, X0, 64, CW, { th: 64, max: 40 }); out.push(...h.nodes);
      const top = Math.max(h.y + 20, 210);
      out.push({ t: 'chart', x: X0, y: top, w: 740, h: 640 - top, chart: ch, c, fp: ctx.fp, field: 'chart' });
      const x = 860, w = X1 - x, rh = (640 - top) / Math.max(1, list.length);
      list.forEach((it, i) => {
        const y = top + i * rh, cd = card(ctx, x, y, w, rh - 16, { hl: i === 0 && ctx.mood.card === 'fill' }), p = cd.pad ? 24 : 0;
        out.push(...cd.nodes);
        out.push(...para(ctx, x + p, y + (cd.top || p), w - p * 2, 32, `items.${i}.title`, { s: 20, wt: 800, c: cd.ink, f: 'head' }));
        out.push(...para(ctx, x + p, y + (cd.top || p) + 38, w - p * 2, rh - 16 - (cd.top || p) - 44 - p, `items.${i}.body`, { s: 15, c: cd.muted }));
      });
      return out;
    }
  });

  // ======================= TABLE =======================
  def('table', {
    name: '표', group: '데이터', role: 'content',
    variants: ['와이드 표', '좌측 제목 + 표'],
    fields: ['kicker', 'title', 'body', 'table'],
    sample: { kicker: 'Plan', title: '예산 및 일정 요약', body: '모든 금액은 부가세 별도 기준입니다.', table: [['구분', '기간', '예산', '담당'], ['리서치', '1~2월', '1,800만 원', '전략팀'], ['디자인', '3~5월', '4,500만 원', '디자인팀'], ['개발', '4~7월', '7,200만 원', '개발팀'], ['운영', '8월~', '월 600만 원', '운영팀']] },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, rows = ctx.d.table || [];
      if (v === 0) {
        const h = header(ctx, X0, 64, CW, { th: 64, max: 40 }); out.push(...h.nodes);
        const top = Math.max(h.y + 20, 210);
        out.push({ t: 'table', x: X0, y: top, w: CW, h: 590 - top, rows, c, fp: ctx.fp, radius: ctx.mood.radius, field: 'table' });
        out.push(...para(ctx, X0, 604, CW, 40, 'body', { s: 13 }));
      } else {
        out.push(...kicker(ctx, X0, 96, { w: 330 }));
        out.push(...title(ctx, X0, 140, 340, 200, { max: 42, min: 26 }));
        out.push(...para(ctx, X0, 360, 330, 200, 'body', { s: 15 }));
        out.push({ t: 'table', x: 460, y: 96, w: X1 - 460, h: 530, rows, c, fp: ctx.fp, radius: ctx.mood.radius, field: 'table' });
      }
      return out;
    }
  });

  // ======================= TEAM =======================
  def('team', {
    name: '팀 소개', group: '사람', role: 'content',
    variants: ['원형 프로필', '사진 카드'],
    fields: ['kicker', 'title', 'items'], itemFields: ['title', 'value', 'body', 'image'], min: 2, max: 4,
    sample: { kicker: 'Team', title: '함께하는 사람들', items: [{ title: '김미리', value: '대표 · 전략', body: '브랜드 전략 12년' }, { title: '박하늘', value: '디자인 리드', body: '공간·그래픽 디자인' }, { title: '이도윤', value: '테크 리드', body: '플랫폼 개발 총괄' }, { title: '최서연', value: '리서치', body: '정성·정량 조사' }] },
    render(ctx) {
      const c = ctx.c, out = [], { list, n } = items(ctx, 2, 4), v = ctx.v;
      const h = header(ctx, X0, 64, CW, { th: 64, max: 40, al: v === 0 ? 'center' : 'left' }); out.push(...h.nodes);
      const gap = 28, w = (CW - gap * (n - 1)) / n;
      list.forEach((it, i) => {
        const x = X0 + i * (w + gap);
        if (v === 0) {
          const s = Math.min(190, w - 40), y = 250;
          out.push(...img(ctx, x + (w - s) / 2, y, s, s, `items.${i}.image`, { mask: 'circle', k: i }));
          out.push(...para(ctx, x, y + s + 24, w, 32, `items.${i}.title`, { s: 22, wt: 800, c: c.ink, al: 'center', f: 'head' }));
          out.push(...para(ctx, x, y + s + 58, w, 24, `items.${i}.value`, { s: 14, wt: 700, c: c.hi, al: 'center' }));
          out.push(...para(ctx, x, y + s + 86, w, 44, `items.${i}.body`, { s: 14, al: 'center' }));
        } else {
          const y = 220, ih = 270;
          out.push(...img(ctx, x, y, w, ih, `items.${i}.image`, { k: i }));
          out.push(...para(ctx, x, y + ih + 20, w, 32, `items.${i}.title`, { s: 22, wt: 800, c: c.ink, f: 'head' }));
          out.push(...para(ctx, x, y + ih + 54, w, 24, `items.${i}.value`, { s: 14, wt: 700, c: c.hi }));
          out.push(...para(ctx, x, y + ih + 82, w, 60, `items.${i}.body`, { s: 14 }));
        }
      });
      return out;
    }
  });

  // ======================= MATRIX / SWOT =======================
  def('matrix', {
    name: '매트릭스 · SWOT', group: '구조', role: 'content',
    variants: ['SWOT 타일', '2×2 포지셔닝'],
    fields: ['kicker', 'title', 'items'], itemFields: ['value', 'title', 'body'], min: 4, max: 4,
    sample: { kicker: 'Analysis', title: 'SWOT 분석', items: [{ value: 'S', title: '강점', body: '충성도 높은 초기 고객층\n빠른 제품 개발 주기' }, { value: 'W', title: '약점', body: '낮은 브랜드 인지도\n제한된 영업 인력' }, { value: 'O', title: '기회', body: '중소기업 디지털 전환 수요\n정부 지원 사업 확대' }, { value: 'T', title: '위협', body: '대형 플랫폼의 시장 진입\n인건비 상승' }] },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, it = ctx.d.items || [];
      if (v === 0) {
        out.push(...kicker(ctx, X0, 96, { w: 300 }));
        out.push(...title(ctx, X0, 140, 300, 200, { max: 46, min: 28 }));
        const gx = 420, gw = (X1 - gx - 16) / 2, gh = 284;
        for (let i = 0; i < 4; i++) {
          const x = gx + (i % 2) * (gw + 16), y = 64 + Math.floor(i / 2) * (gh + 16);
          const cd = card(ctx, x, y, gw, gh, { style: 'fill', hl: i === 0 });
          out.push(...cd.nodes);
          const mv = (it[i] && it[i].value) || ''; out.push(T({ x: x + gw - 160, y: y + 12, w: 140, h: 110, text: mv, f: 'head', s: SF.fit(mv, ctx.fp.head, 800, 140, 110, 96, 40, 1, 0), fit: 1, wt: 800, c: i === 0 ? SF.mix(c.onHi, c.hi, 0.6) : SF.mix(c.surface, c.hi, 0.35), al: 'right', lh: 1, field: `items.${i}.value` }));
          out.push(...para(ctx, x + 28, y + 28, gw - 160, 34, `items.${i}.title`, { s: 22, wt: 800, c: cd.ink, f: 'head' }));
          out.push(...para(ctx, x + 28, y + 110, gw - 56, gh - 136, `items.${i}.body`, { s: 15.5, c: cd.muted, lh: 1.65, bullets: true }));
        }
      } else {
        const h = header(ctx, X0, 64, 360, { th: 160, max: 40 }); out.push(...h.nodes);
        const gx = 480, gy = 70, gw = X1 - gx, gh = 580;
        out.push(S({ x: gx, y: gy + gh / 2, w: gw, h: 2, fill: c.ink }));
        out.push(S({ x: gx + gw / 2, y: gy, w: 2, h: gh, fill: c.ink }));
        for (let i = 0; i < 4; i++) {
          const x = gx + (i % 2) * (gw / 2) + 28, y = gy + Math.floor(i / 2) * (gh / 2) + 28, hl = i === 1;
          if (hl) out.push(S({ k: ctx.mood.radius ? 'round' : 'rect', x: x - 14, y: y - 14, w: gw / 2 - 28, h: gh / 2 - 28, fill: SF.mix(c.bg, c.hi, 0.14), r: ctx.mood.radius }));
          out.push(...para(ctx, x, y, gw / 2 - 56, 26, `items.${i}.value`, { s: 13, wt: 800, c: c.hi, up: true, ls: 0.12 }));
          out.push(...para(ctx, x, y + 30, gw / 2 - 56, 34, `items.${i}.title`, { s: 21, wt: 800, c: c.ink, f: 'head' }));
          out.push(...para(ctx, x, y + 72, gw / 2 - 56, gh / 2 - 120, `items.${i}.body`, { s: 15 }));
        }
      }
      return out;
    }
  });

  // ======================= FUNNEL / PYRAMID =======================
  def('funnel', {
    name: '퍼널 · 피라미드', group: '흐름', role: 'content', flip: true,
    variants: ['퍼널', '피라미드'],
    fields: ['kicker', 'title', 'items'], itemFields: ['value', 'title', 'body'], min: 3, max: 5,
    sample: { kicker: 'Funnel', title: '구매 전환 퍼널', items: [{ value: '100%', title: '방문', body: '월 12만 명' }, { value: '38%', title: '상품 조회', body: '평균 3.2개 상품 탐색' }, { value: '12%', title: '장바구니', body: '모바일 비중 74%' }, { value: '4.1%', title: '구매 완료', body: '업계 평균 대비 1.3배' }] },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 3, 5);
      const h = header(ctx, X0, 64, CW, { th: 64, max: 40 }); out.push(...h.nodes);
      const top = Math.max(h.y + 20, 200), rh = (640 - top) / n, maxW = 620, minW = 220;
      list.forEach((it, i) => {
        const t = n > 1 ? i / (n - 1) : 0, w = v === 0 ? maxW - (maxW - minW) * t : minW + (maxW - minW) * t;
        const x = X0 + (maxW - w) / 2, y = top + i * rh, fill = SF.mix(c.hi, c.bg, v === 0 ? t * 0.55 : (1 - t) * 0.55);
        out.push(S({ k: ctx.mood.radius ? 'round' : 'rect', x, y, w, h: rh - 10, fill, r: Math.min(ctx.mood.radius, (rh - 10) / 2) }));
        const tc = SF.contrast('#FFFFFF', fill) > 2.8 ? '#FFFFFF' : c.ink;
        out.push(T({ x, y, w, h: rh - 10, text: it.value || '', f: 'head', s: Math.min(30, rh * 0.42), wt: 800, c: tc, al: 'center', va: 'middle', lh: 1, field: `items.${i}.value` }));
        out.push(S({ x: X0 + maxW + 24, y: y + (rh - 10) / 2, w: 40, h: 1, fill: c.line }));
        out.push(...para(ctx, X0 + maxW + 84, y + (rh - 10) / 2 - 30, X1 - X0 - maxW - 84, 30, `items.${i}.title`, { s: 20, wt: 800, c: c.ink, f: 'head' }));
        out.push(...para(ctx, X0 + maxW + 84, y + (rh - 10) / 2 + 2, X1 - X0 - maxW - 84, 30, `items.${i}.body`, { s: 15 }));
      });
      return out;
    }
  });

  // ======================= PRICING =======================
  def('pricing', {
    name: '요금 · 패키지', group: '비즈니스', role: 'content',
    variants: ['3단 요금표', '가로 패키지'],
    fields: ['kicker', 'title', 'items'], itemFields: ['title', 'value', 'body'], min: 2, max: 4,
    sample: { kicker: 'Pricing', title: '도입 패키지', items: [{ title: 'Basic', value: '월 29만 원', body: '사용자 10명\n기본 템플릿\n이메일 지원' }, { title: 'Pro', value: '월 79만 원', body: '사용자 50명\n브랜드 키트\n우선 지원' }, { title: 'Enterprise', value: '별도 문의', body: '사용자 무제한\n전담 매니저\n보안 감사 대응' }] },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 2, 4);
      const h = header(ctx, X0, 64, CW, { th: 64, max: 40, al: v === 0 ? 'center' : 'left' }); out.push(...h.nodes);
      const top = Math.max(h.y + 24, 220);
      if (v === 0) {
        const gap = 20, w = (CW - gap * (n - 1)) / n, mid = Math.floor(n / 2) - (n % 2 ? 0 : 1) + (n % 2 ? 0 : 1);
        list.forEach((it, i) => {
          const hl = i === (n === 2 ? 1 : Math.floor(n / 2)), x = X0 + i * (w + gap), y = hl ? top - 16 : top, hh = 640 - y;
          const cd = card(ctx, x, y, w, hh, { hl, style: ctx.mood.card === 'line' || ctx.mood.card === 'rule' ? 'outline' : undefined });
          out.push(...cd.nodes);
          out.push(...para(ctx, x + 28, y + 30, w - 56, 26, `items.${i}.title`, { s: 15, wt: 800, c: cd.acc, up: true, ls: 0.12 }));
          out.push(...para(ctx, x + 28, y + 66, w - 56, 54, `items.${i}.value`, { s: 34, wt: 800, c: cd.ink, f: 'head', lh: 1.2 }));
          out.push(S({ x: x + 28, y: y + 140, w: w - 56, h: 1, fill: hl ? SF.mix(c.hi, c.onHi, 0.35) : c.line }));
          out.push(...para(ctx, x + 28, y + 160, w - 56, hh - 190, `items.${i}.body`, { s: 15.5, c: cd.muted, lh: 1.8, bullets: true }));
        });
      } else {
        const rh = (640 - top) / n;
        list.forEach((it, i) => {
          const y = top + i * rh, hl = i === 1;
          out.push(...card(ctx, X0, y, CW, rh - 14, { style: 'fill', hl }).nodes);
          const ink = hl ? c.onHi : c.ink, mu = hl ? SF.mix(c.onHi, c.hi, 0.25) : c.muted;
          out.push(...para(ctx, X0 + 32, y, 260, rh - 14, `items.${i}.title`, { s: 24, wt: 800, c: ink, f: 'head', va: 'middle' }));
          out.push(...para(ctx, X0 + 320, y, 560, rh - 14, `items.${i}.body`, { s: 15, c: mu, va: 'middle', text: (it.body || '').split('\n').join('  ·  ') }));
          out.push(...para(ctx, X1 - 300, y, 268, rh - 14, `items.${i}.value`, { s: 26, wt: 800, c: ink, f: 'head', al: 'right', va: 'middle' }));
        });
      }
      return out;
    }
  });

  // ======================= ROADMAP =======================
  def('roadmap', {
    name: '로드맵', group: '흐름', role: 'content',
    variants: ['분기 열', '간트 바'],
    fields: ['kicker', 'title', 'items'], itemFields: ['value', 'title', 'body'], min: 3, max: 5,
    sample: { kicker: 'Roadmap', title: '2027 실행 로드맵', items: [{ value: 'Q1', title: '기반 구축', body: '조직 구성\n데이터 파이프라인' }, { value: 'Q2', title: '베타 출시', body: '파일럿 고객 20곳\n피드백 반영' }, { value: 'Q3', title: '정식 출시', body: '유료 전환 시작\n파트너 연동' }, { value: 'Q4', title: '확장', body: '해외 시장 진출\n엔터프라이즈 플랜' }] },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 3, 5);
      const h = header(ctx, X0, 64, CW, { th: 64, max: 40 }); out.push(...h.nodes);
      const top = Math.max(h.y + 24, 220);
      if (v === 0) {
        const gap = 12, w = (CW - gap * (n - 1)) / n;
        list.forEach((it, i) => {
          const x = X0 + i * (w + gap), hl = i === 0;
          out.push(S({ k: ctx.mood.radius ? 'round' : 'rect', x, y: top, w, h: 56, fill: hl ? c.hi : c.surface, r: Math.min(ctx.mood.radius, 28) }));
          out.push(T({ x: x + 20, y: top, w: w - 40, h: 56, text: it.value || '', f: 'head', s: 22, wt: 800, c: hl ? c.onHi : c.ink, va: 'middle', lh: 1, field: `items.${i}.value` }));
          out.push(...title(ctx, x + 4, top + 84, w - 8, 34, { field: `items.${i}.title`, max: 22, min: 16 }));
          out.push(...para(ctx, x + 4, top + 126, w - 8, 640 - top - 126, `items.${i}.body`, { s: 15, bullets: true, lh: 1.7 }));
        });
      } else {
        const lw = 300, gx = X0 + lw, gw = CW - lw, rh = Math.min(84, (640 - top - 40) / n);
        const cols = n;
        for (let k = 0; k <= cols; k++) out.push(S({ x: gx + (gw / cols) * k, y: top, w: 1, h: rh * n + 40, fill: c.line }));
        list.forEach((it, i) => {
          out.push(T({ x: gx + (gw / cols) * i + 12, y: top, w: gw / cols - 24, h: 30, text: it.value || '', s: 13, wt: 800, c: c.muted, ls: 0.1, up: true, lh: 1.3, field: `items.${i}.value` }));
          const y = top + 40 + i * rh;
          out.push(...para(ctx, X0, y + 8, lw - 24, 28, `items.${i}.title`, { s: 18, wt: 800, c: c.ink }));
          out.push(...para(ctx, X0, y + 36, lw - 24, rh - 40, `items.${i}.body`, { s: 13, text: (it.body || '').split('\n')[0] }));
          const span = Math.min(2, cols - i);
          out.push(S({ k: 'round', x: gx + (gw / cols) * i + 8, y: y + 14, w: (gw / cols) * span - 16, h: rh - 34, fill: SF.mix(c.hi, c.bg, i * 0.12), r: (rh - 34) / 2 }));
        });
      }
      return out;
    }
  });

  // ======================= DASHBOARD =======================
  def('dashboard', {
    name: '대시보드', group: '데이터', role: 'content',
    variants: ['KPI + 차트', '차트 + KPI 세로'],
    fields: ['kicker', 'title', 'items', 'chart'], itemFields: ['value', 'title', 'body'], min: 2, max: 4,
    sample: { kicker: 'Monthly Report', title: '11월 운영 대시보드', items: [{ value: '₩8.4억', title: '월 매출', body: '+12% MoM' }, { value: '3.2만', title: '활성 사용자', body: '+8% MoM' }, { value: '2.1%', title: '이탈률', body: '-0.4%p MoM' }], chart: { type: 'line', labels: ['6월', '7월', '8월', '9월', '10월', '11월'], series: [{ name: '매출', values: [5.1, 5.6, 6.2, 6.8, 7.5, 8.4] }, { name: '목표', values: [5.5, 6, 6.5, 7, 7.5, 8] }], unit: '억 원' } },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 2, 4), ch = ctx.d.chart || { type: 'line', labels: [], series: [] };
      const h = header(ctx, X0, 56, CW, { th: 56, max: 36, sub: false }); out.push(...h.nodes);
      const top = Math.max(h.y + 12, 180);
      const kpi = (x, y, w, hh, i) => {
        const it = list[i], cd = card(ctx, x, y, w, hh, { style: ctx.mood.card === 'line' || ctx.mood.card === 'rule' ? 'outline' : undefined });
        out.push(...cd.nodes);
        out.push(...para(ctx, x + 22, y + 18, w - 44, 22, `items.${i}.title`, { s: 13, wt: 700, c: c.muted }));
        out.push(T({ x: x + 22, y: y + 42, w: w - 44, h: 48, text: it.value || '', f: 'head', s: 34, wt: 800, c: c.ink, lh: 1.2, field: `items.${i}.value` }));
        out.push(...para(ctx, x + 22, y + hh - 34, w - 44, 22, `items.${i}.body`, { s: 13, wt: 700, c: c.hi }));
      };
      if (v === 0) {
        const gap = 16, w = (CW - gap * (n - 1)) / n;
        list.forEach((it, i) => kpi(X0 + i * (w + gap), top, w, 130, i));
        const cy = top + 150;
        out.push(...card(ctx, X0, cy, CW, 640 - cy, { style: ctx.mood.card === 'line' || ctx.mood.card === 'rule' ? 'outline' : undefined }).nodes);
        out.push({ t: 'chart', x: X0 + 24, y: cy + 20, w: CW - 48, h: 640 - cy - 40, chart: ch, c, fp: ctx.fp, field: 'chart' });
      } else {
        const lw = 320, hh = (640 - top - 16 * (n - 1)) / n;
        list.forEach((it, i) => kpi(X0, top + i * (hh + 16), lw, hh, i));
        out.push(...card(ctx, X0 + lw + 20, top, CW - lw - 20, 640 - top, { style: ctx.mood.card === 'line' || ctx.mood.card === 'rule' ? 'outline' : undefined }).nodes);
        out.push({ t: 'chart', x: X0 + lw + 44, y: top + 24, w: CW - lw - 68, h: 640 - top - 48, chart: ch, c, fp: ctx.fp, field: 'chart' });
      }
      return out;
    }
  });

  // ======================= PROFILE =======================
  def('profile', {
    name: '프로필 · 소개', group: '사람', role: 'content', flip: true,
    variants: ['아치 사진 + 소개', '큰 이름 + 정보'],
    fields: ['kicker', 'title', 'subtitle', 'body', 'image', 'items'], itemFields: ['title', 'body'], min: 0, max: 4,
    sample: { kicker: 'About Me', title: '김미리', subtitle: '브랜드 경험 디자이너', body: '사람이 브랜드를 처음 만나는 순간부터 다시 찾는 순간까지의 경험을 설계합니다.', items: [{ title: '경력', body: '8년 · 에이전시와 인하우스' }, { title: '전문 분야', body: 'BX, 공간 브랜딩, 서비스 디자인' }, { title: '연락처', body: 'miri@example.com' }] },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list } = items(ctx, 0, 4);
      if (v === 0) {
        out.push(...img(ctx, X0, 64, 420, 592, 'image', { mask: 'arch' }));
        out.push(...kicker(ctx, 580, 96, { w: 620 }));
        out.push(...title(ctx, 580, 136, 628, 90, { max: 64, min: 36 }));
        out.push(...para(ctx, 580, 232, 628, 34, 'subtitle', { s: 21, wt: 600, c: c.hi }));
        out.push(...para(ctx, 580, 286, 628, 120, 'body', { s: 17 }));
        list.forEach((it, i) => {
          const y = 430 + i * 56;
          out.push(S({ x: 580, y, w: 628, h: 1, fill: c.line }));
          out.push(...para(ctx, 580, y + 16, 150, 26, `items.${i}.title`, { s: 14, wt: 800, c: c.ink }));
          out.push(...para(ctx, 740, y + 16, 468, 26, `items.${i}.body`, { s: 15 }));
        });
      } else {
        out.push(...kicker(ctx, X0, 80, { w: 700 }));
        out.push(...title(ctx, X0, 120, 760, 200, { max: 110, min: 56, lh: 1 }));
        out.push(...para(ctx, X0, 330, 700, 34, 'subtitle', { s: 22, wt: 700, c: c.hi }));
        out.push(...para(ctx, X0, 384, 640, 140, 'body', { s: 17 }));
        out.push(...img(ctx, 900, 64, 308, 380, 'image', { mask: 'round', r: 24 }));
        list.forEach((it, i) => {
          const y = 470 + Math.floor(i / 2) * 78, x = i % 2 ? 900 : 900;
          if (i < 2) {
            out.push(...para(ctx, 900, 470 + i * 84, 308, 24, `items.${i}.title`, { s: 13, wt: 800, c: c.muted, up: true, ls: 0.1 }));
            out.push(...para(ctx, 900, 496 + i * 84, 308, 50, `items.${i}.body`, { s: 15.5, c: c.ink }));
          }
        });
      }
      return out;
    }
  });

  // ======================= LOGOS / CLIENTS =======================
  def('logos', {
    name: '고객사 · 파트너', group: '비즈니스', role: 'content',
    variants: ['로고 그리드'],
    fields: ['kicker', 'title', 'body', 'items'], itemFields: ['title'], min: 4, max: 12,
    sample: { kicker: 'Clients', title: '함께한 고객사', body: '금융, 리테일, 공공 분야의 파트너와 협업했습니다.', items: 'NORTHWIND,ACME CORP,BLUE HARBOR,LUMEN,ORBIT,PINEFIELD,KITE LABS,MAPLE & CO'.split(',').map(t => ({ title: t })) },
    render(ctx) {
      const c = ctx.c, out = [], { list, n } = items(ctx, 4, 12);
      const h = header(ctx, X0, 64, CW, { th: 64, max: 40 }); out.push(...h.nodes);
      out.push(...para(ctx, X0, h.y, 760, 50, 'body', { s: 17 }));
      const cols = n > 8 ? 4 : 4, rows = Math.ceil(n / cols), top = Math.max(h.y + 60, 260), gap = 14, w = (CW - gap * (cols - 1)) / cols, rh = Math.min(120, (640 - top - gap * (rows - 1)) / rows);
      list.forEach((it, i) => {
        const x = X0 + (i % cols) * (w + gap), y = top + Math.floor(i / cols) * (rh + gap);
        out.push(S({ k: ctx.mood.radius ? 'round' : 'rect', x, y, w, h: rh, fill: c.surface, r: Math.min(ctx.mood.radius, 16) }));
        out.push(T({ x: x + 16, y, w: w - 32, h: rh, text: it.title || '', f: 'head', s: 20, wt: 800, c: c.muted, al: 'center', va: 'middle', ls: 0.04, lh: 1.1, field: `items.${i}.title` }));
      });
      return out;
    }
  });

  // ======================= FAQ =======================
  def('faq', {
    name: 'Q&A', group: '텍스트', role: 'content',
    variants: ['2열 Q&A'],
    fields: ['kicker', 'title', 'items'], itemFields: ['title', 'body'], min: 2, max: 6,
    sample: { kicker: 'Q&A', title: '자주 묻는 질문', items: [{ title: '도입까지 얼마나 걸리나요?', body: '표준 패키지는 계약 후 2주 안에 사용할 수 있습니다.' }, { title: '기존 자료를 옮길 수 있나요?', body: 'PPTX와 PDF 자료를 가져와 편집할 수 있습니다.' }, { title: '보안 인증이 있나요?', body: 'ISMS 인증 기준에 맞춰 운영합니다.' }, { title: '교육을 지원하나요?', body: '도입 첫 달에 온라인 교육 2회를 제공합니다.' }] },
    render(ctx) {
      const c = ctx.c, out = [], { list, n } = items(ctx, 2, 6);
      const h = header(ctx, X0, 64, CW, { th: 64, max: 40 }); out.push(...h.nodes);
      const top = Math.max(h.y + 24, 220), rows = Math.ceil(n / 2), colW = (CW - 48) / 2, rh = (640 - top) / rows;
      list.forEach((it, i) => {
        const x = X0 + (i % 2) * (colW + 48), y = top + Math.floor(i / 2) * rh;
        out.push(T({ x, y, w: 40, h: 34, text: 'Q', f: 'head', s: 26, wt: 800, c: c.hi, lh: 1.1 }));
        out.push(...title(ctx, x + 44, y + 2, colW - 44, 34, { field: `items.${i}.title`, max: 21, min: 16 }));
        out.push(...para(ctx, x + 44, y + 42, colW - 44, rh - 56, `items.${i}.body`, { s: 15.5 }));
      });
      return out;
    }
  });

  // ======================= TEXT (long-form) =======================
  def('text', {
    name: '본문 텍스트', group: '텍스트', role: 'content', flip: true,
    variants: ['2단 본문', '좌측 제목 + 본문'],
    fields: ['kicker', 'title', 'subtitle', 'body'],
    sample: { kicker: 'Background', title: '프로젝트 배경', subtitle: '왜 지금 이 변화가 필요한가', body: '지난 3년간 고객 접점은 오프라인 매장에서 앱과 웹으로 빠르게 옮겨 갔습니다. 하지만 각 채널은 서로 다른 팀이 따로 운영하면서 같은 브랜드라도 경험이 일관되지 않았습니다.\n\n이번 프로젝트는 채널별로 흩어진 경험을 하나의 기준으로 정리하고, 고객이 어디서 시작하든 같은 품질의 경험을 받도록 만드는 것을 목표로 합니다. 이를 위해 디자인 시스템, 콘텐츠 가이드, 운영 프로세스를 함께 개편합니다.' },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, body = ctx.d.body || '';
      if (v === 0) {
        const h = header(ctx, X0, 64, CW, { th: 64, max: 40 }); out.push(...h.nodes);
        const top = Math.max(h.y + 20, 220), paras = body.split(/\n\s*\n/), half = Math.ceil(paras.length / 2);
        const colW = (CW - 56) / 2;
        out.push(...para(ctx, X0, top, colW, 640 - top, 'body', { s: 17, lh: 1.7, text: paras.slice(0, half).join('\n\n') }));
        if (paras.length > 1) out.push(...para(ctx, X0 + colW + 56, top, colW, 640 - top, 'body', { s: 17, lh: 1.7, text: paras.slice(half).join('\n\n') }));
      } else {
        out.push(...kicker(ctx, X0, 96, { w: 400 }));
        out.push(...title(ctx, X0, 140, 420, 200, { max: 48, min: 30 }));
        out.push(...para(ctx, X0, 360, 400, 100, 'subtitle', { s: 18, c: c.hi, wt: 600 }));
        out.push(...para(ctx, 560, 96, X1 - 560, 544, 'body', { s: 18, lh: 1.75, c: c.ink }));
      }
      return out;
    }
  });

  // ======================= CLOSING =======================
  def('closing', {
    name: '마무리', group: '클로징', role: 'cover', noFooter: true,
    variants: ['감사 + 연락처', '중앙 정렬', 'CTA 버튼'],
    fields: ['kicker', 'title', 'body', 'items', 'cta'], itemFields: ['title', 'body'], min: 0, max: 4,
    sample: { kicker: 'Thank You', title: '감사합니다.', body: '다음 단계로 2주 내 파일럿 범위를 함께 정하고자 합니다.', cta: '미팅 일정 잡기', items: [{ title: 'Email', body: 'hello@slideform.kr' }, { title: 'Tel', body: '02-1234-5678' }, { title: 'Web', body: 'slideform.kr' }] },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list } = items(ctx, 0, 4);
      if (v === 0) {
        out.push(...kicker(ctx, X0, 110, { w: 700 }));
        out.push(...title(ctx, X0, 150, 900, 220, { max: 110, min: 54, va: 'top', lh: 1 }));
        out.push(...para(ctx, X0, 380, 700, 80, 'body', { s: 20 }));
        const w = CW / Math.max(1, list.length);
        out.push(S({ x: X0, y: 540, w: CW, h: 1, fill: c.line }));
        list.forEach((it, i) => {
          out.push(...para(ctx, X0 + i * w, 562, w - 20, 22, `items.${i}.title`, { s: 12, wt: 800, c: c.hi, up: true, ls: 0.14 }));
          out.push(...para(ctx, X0 + i * w, 590, w - 20, 50, `items.${i}.body`, { s: 17, c: c.ink }));
        });
      } else if (v === 1) {
        out.push(...kicker(ctx, 140, 170, { w: 1000, al: 'center' }));
        out.push(...title(ctx, 140, 220, 1000, 200, { max: 100, min: 50, al: 'center', va: 'middle', lh: 1 }));
        out.push(...para(ctx, 240, 440, 800, 70, 'body', { s: 19, al: 'center' }));
        out.push(...para(ctx, 140, 560, 1000, 30, 'items.0.body', { s: 16, al: 'center', c: c.ink, wt: 600, text: list.map(i => i.body).filter(Boolean).join('   ·   ') }));
      } else {
        out.push(...kicker(ctx, X0, 150, { w: 700 }));
        out.push(...title(ctx, X0, 196, 860, 200, { max: 76, min: 40 }));
        out.push(...para(ctx, X0, 410, 720, 80, 'body', { s: 20 }));
        const cta = ctx.d.cta || '';
        if (cta) {
          const bw = Math.min(520, SF.measure(cta, ctx.fp.body, 18, 700) + 100);
          out.push(S({ k: 'round', x: X0, y: 520, w: bw, h: 64, fill: c.hi, r: 32 }));
          out.push(T({ x: X0 + 30, y: 520, w: bw - 80, h: 64, text: cta, s: 18, wt: 700, c: c.onHi, va: 'middle', lh: 1, field: 'cta' }));
          out.push({ t: 'icon', name: 'arrow-right', x: X0 + bw - 48, y: 540, w: 24, h: 24, c: c.onHi, sw: 2.2 });
        }
      }
      return out;
    }
  });

  // ======================= EXTRA VARIANTS =======================
  // Adds compositions to existing layouts without touching the originals.
  function extend(id, names, fn) {
    const lay = L[id], base = lay.variants.length, old = lay.render;
    lay.variants = lay.variants.concat(names);
    lay.render = ctx => (ctx.v >= base ? fn(ctx, ctx.v - base) : old.call(lay, ctx));
    const ok0 = lay.ok;
    if (ok0) lay.ok = (d, v) => (v >= base ? true : ok0(d, v));
  }

  extend('statement', ['하단 대형 문장', '분할 색면'], (ctx, v) => {
    const c = ctx.c, out = [];
    if (v === 0) {
      out.push(...kicker(ctx, X0, 80, { w: 800 }));
      out.push(...title(ctx, X0, 200, 1080, 360, { max: 76, min: 40, va: 'bottom' }));
      out.push(S({ x: X0, y: 584, w: CW, h: 1, fill: c.line }));
      out.push(...para(ctx, X0, 600, 900, 56, 'body', { s: 17 }));
    } else {
      const bx = 440;
      out.push(S({ x: 0, y: 0, w: bx, h: H, fill: c.hi }));
      out.push(...kicker(ctx, X0, 96, { w: bx - X0 - 40, c: c.onHi, style: 'text' }));
      out.push(T({ x: X0, y: H - 200, w: bx - X0 - 40, h: 170, text: '“', f: 'head', s: 160, wt: 700, c: c.onHi, lh: 1, op: 0.35 }));
      out.push(...title(ctx, bx + 72, 150, X1 - bx - 72, 300, { max: 56, min: 32, va: 'middle' }));
      out.push(...para(ctx, bx + 72, 480, X1 - bx - 72, 110, 'body', { s: 19 }));
    }
    return out;
  });

  extend('quote', ['중앙 인용'], (ctx) => {
    const c = ctx.c, out = [];
    out.push({ t: 'icon', name: 'quote', x: W / 2 - 26, y: 110, w: 52, h: 52, c: c.hi, sw: 1.6 });
    out.push(...title(ctx, 160, 190, 960, 260, { field: 'quote', max: 48, min: 28, al: 'center', va: 'middle' }));
    out.push(S({ x: W / 2 - 20, y: 486, w: 40, h: 2, fill: c.hi }));
    out.push(...para(ctx, 240, 506, 800, 30, 'author', { s: 18, wt: 700, c: c.ink, al: 'center' }));
    out.push(...para(ctx, 240, 538, 800, 26, 'role', { s: 15, al: 'center' }));
    return out;
  });

  extend('bullets', ['카드 목록'], (ctx) => {
    const out = [], { list, n } = items(ctx, 2, 6);
    const h = header(ctx, X0, 72, CW, { th: 64 }); out.push(...h.nodes);
    const cols = n <= 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), gap = 18;
    const top = Math.max(h.y + 28, 230), cw = (CW - gap * (cols - 1)) / cols, ch = Math.min(rows === 1 ? 330 : 240, (640 - top - gap * (rows - 1)) / rows);
    list.forEach((it, i) => {
      const x = X0 + (i % cols) * (cw + gap), y = top + Math.floor(i / cols) * (ch + gap);
      const cd = card(ctx, x, y, cw, ch); out.push(...cd.nodes);
      const p = cd.pad || 0, t = cd.top || p;
      out.push(T({ x: x + p, y: y + t, w: 60, h: 26, text: num(i), s: 15, wt: 800, c: cd.acc, lh: 1.3 }));
      out.push(...title(ctx, x + p, y + t + 34, cw - p * 2, 60, { field: `items.${i}.title`, max: 22, min: 16, c: cd.ink }));
      out.push(...para(ctx, x + p, y + t + 98, cw - p * 2, ch - t - 98 - (p ? 16 : 0), `items.${i}.body`, { s: 15, c: cd.muted }));
    });
    return out;
  });

  extend('stats', ['좌측 제목 + 세로 지표'], (ctx) => {
    const c = ctx.c, out = [], { list, n } = items(ctx, 2, 4);
    out.push(...kicker(ctx, X0, 96, { w: 400 }));
    out.push(...title(ctx, X0, 140, 420, 240, { max: 46, min: 28 }));
    out.push(...para(ctx, X0, 400, 400, 120, 'subtitle', { s: 17 }));
    const x = 560, w = X1 - x, top = 80, rh = Math.min(160, 560 / n);
    list.forEach((it, i) => {
      const y = top + i * rh;
      if (i) out.push(S({ x, y, w, h: 1, fill: c.line }));
      out.push(...title(ctx, x, y + 16, 280, rh - 32, { field: `items.${i}.value`, max: 64, min: 30, c: c.hi, va: 'middle', lh: 1 }));
      out.push(...title(ctx, x + 300, y + 22, w - 300, 34, { field: `items.${i}.title`, max: 21, min: 16 }));
      out.push(...para(ctx, x + 300, y + 60, w - 300, rh - 76, `items.${i}.body`, { s: 15 }));
    });
    return out;
  });

  extend('section', ['하단 정렬'], (ctx) => {
    const c = ctx.c, d = ctx.d, out = [], n = d.number || SF.pad2(ctx.num);
    out.push(T({ x: X0, y: 72, w: 200, h: 40, text: n, f: 'head', s: 30, wt: 800, c: c.hi, lh: 1.2, field: 'number' }));
    out.push(...kicker(ctx, X0 + 90, 80, { w: 600, style: 'text' }));
    out.push(...title(ctx, X0, 240, 1040, 300, { max: 92, min: 48, va: 'bottom', lh: 1.02 }));
    out.push(S({ x: X0, y: 566, w: CW, h: 2, fill: c.ink }));
    out.push(...para(ctx, X0, 586, 800, 60, 'body', { s: 19 }));
    return out;
  });

  extend('closing', ['좌측 메시지 + 연락처'], (ctx) => {
    const c = ctx.c, out = [], { list } = items(ctx, 0, 4);
    // stack kicker → title → body as one block, vertically centred
    const tn = title(ctx, X0, 0, 620, 260, { max: 84, min: 44 });
    const th = tn.length ? Math.min(260, SF.lines(tn[0].text, ctx.fp.head, tn[0].s, ctx.fp.hw, 620, ctx.fp.track) * tn[0].s * tn[0].lh + 8) : 0;
    const kh = ctx.d.kicker ? 46 : 0, bh = ctx.d.body ? 110 : 0, y0 = Math.max(80, (H - (kh + th + 24 + bh)) / 2);
    out.push(...kicker(ctx, X0, y0, { w: 600 }));
    tn.forEach(n => { n.y = y0 + kh; n.h = th; });
    out.push(...tn);
    out.push(...para(ctx, X0, y0 + kh + th + 24, 560, 110, 'body', { s: 19 }));
    if (list.length) {
      const x = 780, w = X1 - x, rh = 84, top = (H - rh * list.length) / 2;
      list.forEach((it, i) => {
        const y = top + i * rh;
        out.push(S({ x, y, w, h: 1, fill: c.line }));
        if (it.title) out.push(T({ x, y: y + 16, w, h: 22, text: it.title, s: 12, wt: 700, c: c.hi, up: true, ls: 0.12, lh: 1.4, field: `items.${i}.title` }));
        out.push(...para(ctx, x, y + 40, w, 32, `items.${i}.body`, { s: 17, wt: 600, c: c.ink }));
      });
    }
    return out;
  });

  extend('features', ['가로 아이콘 열'], (ctx) => {
    const c = ctx.c, out = [], { list, n } = items(ctx, 2, 6);
    const h = header(ctx, X0, 72, CW, { th: 64 }); out.push(...h.nodes);
    out.push(...para(ctx, X0, Math.max(h.y, 210), 900, 56, 'body', { s: 17 }));
    const gap = 28, w = (CW - gap * (n - 1)) / n, y = 340;
    list.forEach((it, i) => {
      const x = X0 + i * (w + gap);
      out.push(S({ x, y, w, h: 2, fill: i === 0 ? c.hi : c.line }));
      out.push(...icon(ctx, it.icon || 'sparkles', x, y + 30, 30, { c: c.hi }));
      out.push(...title(ctx, x, y + 84, w, 60, { field: `items.${i}.title`, max: 21, min: 15 }));
      out.push(...para(ctx, x, y + 150, w, 140, `items.${i}.body`, { s: 15 }));
    });
    return out;
  });

  extend('text', ['본문 + 사이드 노트'], (ctx) => {
    const c = ctx.c, out = [];
    const h = header(ctx, X0, 64, CW, { th: 64, max: 40, sub: false }); out.push(...h.nodes);
    const top = Math.max(h.y + 20, 200);
    out.push(...para(ctx, X0, top, 740, 640 - top, 'body', { s: 17, lh: 1.75, c: c.ink }));
    if (ctx.d.subtitle) {
      const x = 880, w = X1 - x, cd = card(ctx, x, top, w, 260); out.push(...cd.nodes);
      const p = cd.pad || 0, t = cd.top || p;
      out.push({ t: 'icon', name: 'quote', x: x + p, y: top + t, w: 26, h: 26, c: cd.acc, sw: 1.8 });
      out.push(...title(ctx, x + p, top + t + 40, w - p * 2, 260 - t - 40 - p, { field: 'subtitle', max: 26, min: 17, c: cd.ink }));
    }
    return out;
  });

  extend('faq', ['1열 목록'], (ctx) => {
    const c = ctx.c, out = [], { list, n } = items(ctx, 2, 6);
    const h = header(ctx, X0, 64, CW, { th: 64, max: 40 }); out.push(...h.nodes);
    const top = Math.max(h.y + 20, 200), rh = (640 - top) / n;
    list.forEach((it, i) => {
      const y = top + i * rh;
      out.push(S({ x: X0, y, w: CW, h: 1, fill: c.line }));
      out.push(T({ x: X0, y: y + 14, w: 60, h: 30, text: 'Q' + (i + 1), s: 15, wt: 800, c: c.hi, lh: 1.3 }));
      out.push(...title(ctx, X0 + 70, y + 12, 440, rh - 20, { field: `items.${i}.title`, max: 20, min: 15 }));
      out.push(...para(ctx, X0 + 560, y + 14, CW - 560, rh - 22, `items.${i}.body`, { s: 15.5 }));
    });
    return out;
  });


  /* =====================================================================
     12단 그리드 시스템
     - 좌우 여백 72px, 단 12개, 단 간격(거터) 24px → 단 너비 약 72.7px
     - 세로 모듈: 위 64 · 아래 656, 6행, 행 간격 24px
     - 아래 구성은 모두 이 그리드의 단 경계에 맞춰 배치함
     ===================================================================== */
  const GUT = 24, GCW = (CW - GUT * 11) / 12;
  const gx = c => X0 + c * (GCW + GUT);                       // c번째 단의 왼쪽
  const G = (c0, span) => ({ x: gx(c0), w: span * GCW + (span - 1) * GUT });
  const GTOP = 64, GBOT = 656, GRH = (GBOT - GTOP - GUT * 5) / 6;
  const gy = r => GTOP + r * (GRH + GUT);
  SF.grid = { cols: 12, gutter: GUT, margin: X0, colW: GCW, x0: X0, x1: X1, top: GTOP, bottom: GBOT, rows: 6, rowH: GRH, rowGutter: GUT, colX: gx, span: G, rowY: gy };
  const metaParts = ctx => String(ctx.d.meta || '').split(/\s*[·|]\s*/).map(s => s.trim()).filter(Boolean);
  const onPanel = ctx => ({ ink: ctx.c.onHi, muted: SF.mix(ctx.c.onHi, ctx.c.hi, 0.28) });
  // n개 항목을 12단 안에서 고르게 나눔(12의 약수면 단 경계에 정확히 맞춤)
  function colsOf(n, c0 = 0, span = 12) {
    if (span % n === 0) { const s = span / n; return Array.from({ length: n }, (_, i) => G(c0 + i * s, s)); }
    const a = G(c0, span), w = (a.w - GUT * (n - 1)) / n;
    return Array.from({ length: n }, (_, i) => ({ x: a.x + i * (w + GUT), w }));
  }
  // 단 하나에 들어가는 기본 블록: (아이콘|번호) + 제목 + 설명
  function colBlock(ctx, x, y, w, h, i, o = {}) {
    const c = ctx.c, out = [], it = (ctx.d.items || [])[i] || {};
    let ty = y;
    if (o.rule !== false) { out.push(S({ x, y, w, h: o.ruleH || 2, fill: i === 0 && o.hlFirst !== false ? c.hi : (o.ruleC || c.ink) })); ty += 22; }
    if (o.icon && it.icon && !ctx.noIcons) { out.push(...icon(ctx, it.icon, x, ty, o.iconS || 28, { chip: o.chip })); ty += (o.chip ? Math.round((o.iconS || 28) * 2.1) : (o.iconS || 28)) + 18; }
    else if (o.num !== false) { out.push(T({ x, y: ty, w, h: 30, text: num(i), s: 14, wt: 800, c: c.hi, ls: 0.08, lh: 1.4 })); ty += 38; }
    const th = o.th || 64;
    out.push(...title(ctx, x, ty, w, th, { field: `items.${i}.title`, max: o.tmax || 24, min: 15 }));
    out.push(...para(ctx, x, ty + th + 8, w, Math.max(30, y + h - (ty + th + 8)), `items.${i}.body`, { s: o.bs || 15.5, lh: 1.6 }));
    return out;
  }

  // ---------------- 표지 +8 ----------------
  extend('cover', ['4+8 컬러 패널', '3단 메타 + 대형 제목', '보고서형', '하단 이미지 띠', '아치 이미지', '중앙 프레임', '컬러 블록 3단', '연도 워터마크'], (ctx, v) => {
    const c = ctx.c, out = [], mp = metaParts(ctx);
    if (v === 0) {
      const pw = gx(4) - GUT / 2, pc = onPanel(ctx);
      out.push(S({ x: 0, y: 0, w: pw, h: H, fill: c.hi }));
      out.push(...kicker(ctx, X0, GTOP + 8, { w: pw - X0 - 24, c: pc.ink, style: 'text' }));
      mp.forEach((m, i) => out.push(T({ x: X0, y: 600 - (mp.length - 1 - i) * 26, w: pw - X0 - 24, h: 24, text: m, s: 14, wt: i ? 500 : 700, c: i ? pc.muted : pc.ink, lh: 1.5 })));
      const a = G(5, 7);
      out.push(...title(ctx, a.x, 150, a.w, 330, { max: 72, min: 40, va: 'bottom' }));
      out.push(S({ x: a.x, y: 506, w: GCW, h: 4, fill: c.hi }));
      out.push(...para(ctx, a.x, 532, a.w, 80, 'subtitle', { s: 20 }));
    } else if (v === 1) {
      const cols = [G(0, 4), G(4, 4), G(8, 4)], vals = [ctx.d.kicker || '', mp[0] || '', mp.slice(1).join(' · ')];
      cols.forEach((a, i) => { out.push(S({ x: a.x, y: GTOP, w: a.w, h: 1, fill: c.ink })); if (vals[i]) out.push(T({ x: a.x, y: GTOP + 14, w: a.w, h: 22, text: vals[i], s: 13, wt: i ? 600 : 800, c: i ? c.muted : c.ink, up: !i, ls: i ? 0.02 : 0.12, lh: 1.4, al: i === 2 ? 'right' : 'left', field: i ? 'meta' : 'kicker' })); });
      const a = G(0, 11);
      out.push(...title(ctx, a.x, 140, a.w, 400, { max: 112, min: 56, va: 'bottom', lh: 1.0 }));
      const b = G(0, 6);
      out.push(...para(ctx, b.x, 572, b.w, 80, 'subtitle', { s: 20, c: c.ink }));
      out.push(S({ x: gx(11), y: 572, w: GCW, h: GCW, fill: c.hi }));
    } else if (v === 2) {
      out.push(S({ x: X0, y: GTOP, w: CW, h: 3, fill: c.ink }));
      out.push(...kicker(ctx, X0, GTOP + 18, { w: 600, style: 'text' }));
      out.push(T({ x: X1 - 300, y: GTOP + 18, w: 300, h: 22, text: 'REPORT', s: 13, wt: 800, c: c.muted, al: 'right', ls: 0.2, lh: 1.4 }));
      const a = G(0, 9);
      out.push(...title(ctx, a.x, 200, a.w, 230, { max: 64, min: 36, va: 'bottom' }));
      out.push(...para(ctx, a.x, 448, G(0, 7).w, 70, 'subtitle', { s: 19 }));
      const labels = ['발행', '작성', '구분', '비고'];
      const info = mp.length ? mp : [''];
      info.slice(0, 4).forEach((m, i) => {
        const b = G(i * 3, 3);
        out.push(S({ x: b.x, y: 572, w: b.w, h: 1, fill: c.line }));
        out.push(T({ x: b.x, y: 586, w: b.w, h: 20, text: labels[i], s: 11.5, wt: 700, c: c.muted, ls: 0.1, lh: 1.4 }));
        out.push(T({ x: b.x, y: 610, w: b.w, h: 26, text: m, s: 15, wt: 600, c: c.ink, lh: 1.4, field: 'meta' }));
      });
    } else if (v === 3) {
      out.push(...img(ctx, 0, 430, W, H - 430, 'image', { bleed: true }));
      out.push(...kicker(ctx, X0, GTOP + 8, { w: 600 }));
      out.push(...para(ctx, X1 - 420, GTOP + 8, 420, 24, 'meta', { s: 14, wt: 600, al: 'right' }));
      const a = G(0, 10);
      out.push(...title(ctx, a.x, 120, a.w, 210, { max: 70, min: 38, va: 'bottom' }));
      out.push(...para(ctx, a.x, 346, G(0, 7).w, 64, 'subtitle', { s: 19 }));
    } else if (v === 4) {
      const b = G(7, 5);
      out.push(...img(ctx, b.x, 64, b.w, 592, 'image', { mask: 'arch' }));
      const a = G(0, 6);
      out.push(...kicker(ctx, a.x, 150, { w: a.w }));
      out.push(...title(ctx, a.x, 196, a.w, 260, { max: 64, min: 36, va: 'top' }));
      out.push(...para(ctx, a.x, 470, a.w, 80, 'subtitle', { s: 19 }));
      out.push(S({ x: a.x, y: 600, w: a.w, h: 1, fill: c.line }));
      out.push(...para(ctx, a.x, 614, a.w, 26, 'meta', { s: 13.5, wt: 600 }));
    } else if (v === 5) {
      out.push(S({ x: 40, y: 40, w: W - 80, h: H - 80, fill: null, stroke: c.ink, sw: 1, sa: 0.55 }));
      out.push(...kicker(ctx, 140, 130, { al: 'center', w: 1000, style: 'text' }));
      out.push(...title(ctx, 180, 190, 920, 250, { max: 72, min: 40, al: 'center', va: 'middle' }));
      out.push(...para(ctx, 260, 456, 760, 64, 'subtitle', { s: 19, al: 'center' }));
      out.push(S({ x: W / 2 - 120, y: 580, w: 240, h: 1, fill: c.line }));
      out.push(...para(ctx, 240, 594, 800, 26, 'meta', { s: 13.5, wt: 600, al: 'center' }));
    } else if (v === 6) {
      out.push(...kicker(ctx, X0, GTOP + 8, { w: 700 }));
      const a = G(0, 10);
      out.push(...title(ctx, a.x, 130, a.w, 250, { max: 76, min: 42, va: 'bottom' }));
      out.push(...para(ctx, a.x, 396, G(0, 7).w, 64, 'subtitle', { s: 19 }));
      const fills = [c.hi, c.a2 || c.hi, c.a3 || c.ink];
      [G(0, 4), G(4, 4), G(8, 4)].forEach((b, i) => {
        out.push(S({ x: b.x, y: 520, w: b.w, h: 136, fill: fills[i] }));
        if (mp[i]) out.push(T({ x: b.x + 20, y: 618, w: b.w - 40, h: 24, text: mp[i], s: 13.5, wt: 700, c: SF.contrast('#FFFFFF', fills[i]) > 3 ? '#FFFFFF' : '#111111', lh: 1.4 }));
      });
    } else {
      const yr = (String(ctx.d.kicker || '') + ' ' + String(ctx.d.meta || '')).match(/(19|20)\d{2}/);
      if (yr) out.push(T({ x: 300, y: 260, w: 980, h: 520, text: yr[0], f: 'head', s: 400, wt: 800, c: SF.mix(c.bg, c.ink, c.darkBg ? 0.1 : 0.06), al: 'right', lh: 1, ls: -0.06 }));
      const a = G(0, 8);
      out.push(...kicker(ctx, a.x, 150, { w: a.w }));
      out.push(...title(ctx, a.x, 196, a.w, 260, { max: 72, min: 40 }));
      out.push(...para(ctx, a.x, 470, G(0, 6).w, 70, 'subtitle', { s: 19 }));
      out.push(...para(ctx, a.x, 616, a.w, 26, 'meta', { s: 13.5, wt: 600 }));
    }
    return out;
  });

  // ---------------- 목차 +6 ----------------
  L.agenda.fields = ['kicker', 'title', 'items', 'image'];
  extend('agenda', ['6단 번호 그리드', '4+8 컬러 패널', '표 형식', '좌측 이미지 + 목록', '세로 진행선', '대형 번호 가로 배열'], (ctx, v) => {
    const c = ctx.c, out = [], { list, n } = items(ctx, 2, 8);
    if (v === 0) {
      const h = header(ctx, X0, GTOP, CW, { th: 64, max: 44, sub: false }); out.push(...h.nodes);
      const per = n <= 6 ? 3 : 4, rows = Math.ceil(n / per), top = Math.max(h.y + 24, 210), rh = (GBOT - top - GUT * (rows - 1)) / rows;
      const cs = colsOf(per);
      list.forEach((it, i) => {
        const a = cs[i % per], y = top + Math.floor(i / per) * (rh + GUT);
        out.push(S({ x: a.x, y, w: a.w, h: 2, fill: i === 0 ? c.hi : c.ink }));
        out.push(T({ x: a.x, y: y + 16, w: a.w, h: 50, text: num(i), f: 'head', s: 40, wt: 300, c: c.hi, lh: 1, ls: -0.04 }));
        out.push(...title(ctx, a.x, y + 76, a.w, 34, { field: `items.${i}.title`, max: 21, min: 15 }));
        out.push(...para(ctx, a.x, y + 112, a.w, Math.max(24, rh - 116), `items.${i}.body`, { s: 14.5 }));
      });
    } else if (v === 1) {
      const pw = gx(4) - GUT / 2, pc = onPanel(ctx);
      out.push(S({ x: 0, y: 0, w: pw, h: H, fill: c.hi }));
      out.push(...kicker(ctx, X0, GTOP + 8, { w: pw - X0 - 24, c: pc.ink, style: 'text' }));
      out.push(...title(ctx, X0, 420, pw - X0 - 24, 200, { max: 60, min: 34, va: 'bottom', c: pc.ink }));
      const a = G(5, 7), rh = Math.min(86, (GBOT - GTOP) / n);
      const top = GTOP + ((GBOT - GTOP) - rh * n) / 2;
      list.forEach((it, i) => {
        const y = top + i * rh;
        out.push(S({ x: a.x, y, w: a.w, h: 1, fill: c.line }));
        out.push(T({ x: a.x, y: y + 16, w: GCW, h: 30, text: num(i), s: 16, wt: 800, c: c.hi, lh: 1.3 }));
        out.push(...title(ctx, gx(6), y + 13, G(6, 3).w, rh - 22, { field: `items.${i}.title`, max: 23, min: 16 }));
        out.push(...para(ctx, gx(9), y + 16, G(9, 3).w, rh - 22, `items.${i}.body`, { s: 14.5 }));
      });
    } else if (v === 2) {
      const h = header(ctx, X0, GTOP, CW, { th: 64, max: 44, sub: false }); out.push(...h.nodes);
      const top = Math.max(h.y + 24, 200), rh = Math.min(64, (GBOT - top - 36) / n);
      const cN = G(0, 1), cT = G(1, 4), cB = G(5, 7);
      out.push(S({ x: X0, y: top, w: CW, h: 2, fill: c.ink }));
      [[cN, 'No.'], [cT, '항목'], [cB, '내용']].forEach(([a, t]) => out.push(T({ x: a.x, y: top + 8, w: a.w, h: 20, text: t, s: 12, wt: 700, c: c.muted, ls: 0.06, lh: 1.4 })));
      list.forEach((it, i) => {
        const y = top + 36 + i * rh;
        out.push(S({ x: X0, y, w: CW, h: 1, fill: c.line }));
        out.push(T({ x: cN.x, y: y + (rh - 24) / 2, w: cN.w, h: 24, text: num(i), s: 15, wt: 800, c: c.hi, lh: 1.4 }));
        out.push(...title(ctx, cT.x, y + 8, cT.w, rh - 16, { field: `items.${i}.title`, max: 20, min: 14, va: 'middle' }));
        out.push(...para(ctx, cB.x, y + 8, cB.w, rh - 16, `items.${i}.body`, { s: 15, va: 'middle' }));
      });
    } else if (v === 3) {
      out.push(...img(ctx, 0, 0, gx(5) - GUT / 2, H, 'image', { bleed: true }));
      const a = G(6, 6);
      out.push(...kicker(ctx, a.x, GTOP + 8, { w: a.w }));
      out.push(...title(ctx, a.x, GTOP + 50, a.w, 70, { max: 44, min: 30 }));
      const top = 214, rh = Math.min(76, (GBOT - top) / n);
      list.forEach((it, i) => {
        const y = top + i * rh;
        out.push(S({ x: a.x, y, w: a.w, h: 1, fill: c.line }));
        out.push(T({ x: a.x, y: y + 14, w: 50, h: 30, text: num(i), s: 15, wt: 800, c: c.hi, lh: 1.4 }));
        out.push(...title(ctx, a.x + 56, y + 12, a.w - 56, 30, { field: `items.${i}.title`, max: 20, min: 15 }));
        out.push(...para(ctx, a.x + 56, y + 42, a.w - 56, rh - 48, `items.${i}.body`, { s: 14 }));
      });
    } else if (v === 4) {
      const a = G(0, 4);
      out.push(...kicker(ctx, a.x, GTOP + 8, { w: a.w }));
      out.push(...title(ctx, a.x, GTOP + 50, a.w, 200, { max: 60, min: 34 }));
      const lx = gx(5), top = GTOP + 12, rh = (GBOT - top - 20) / n;
      out.push(S({ x: lx + 7, y: top + 10, w: 2, h: rh * (n - 1), fill: c.line }));
      list.forEach((it, i) => {
        const y = top + i * rh;
        out.push(S({ k: 'ellipse', x: lx, y: y + 3, w: 16, h: 16, fill: i === 0 ? c.hi : c.bg, stroke: c.hi, sw: 2 }));
        out.push(T({ x: gx(6), y, w: GCW, h: 24, text: num(i), s: 14, wt: 800, c: c.hi, lh: 1.5 }));
        out.push(...title(ctx, gx(7), y - 2, G(7, 5).w, 32, { field: `items.${i}.title`, max: 22, min: 16 }));
        out.push(...para(ctx, gx(7), y + 32, G(7, 5).w, Math.max(22, rh - 40), `items.${i}.body`, { s: 14.5 }));
      });
    } else {
      const h = header(ctx, X0, GTOP, CW, { th: 64, max: 44, sub: false }); out.push(...h.nodes);
      const per = Math.min(4, n), rows = Math.ceil(n / per), top = Math.max(h.y + 30, 220), rh = (GBOT - top - GUT * (rows - 1)) / rows;
      const cs = colsOf(per);
      list.forEach((it, i) => {
        const a = cs[i % per], y = top + Math.floor(i / per) * (rh + GUT), big = rows === 1 ? 120 : 64;
        out.push(T({ x: a.x - 4, y, w: a.w, h: big + 8, text: num(i), f: 'head', s: big, wt: 200, c: c.hi, lh: 1, ls: -0.05 }));
        out.push(S({ x: a.x, y: y + big + 20, w: a.w, h: 1, fill: c.ink }));
        out.push(...title(ctx, a.x, y + big + 36, a.w, 32, { field: `items.${i}.title`, max: 21, min: 15 }));
        out.push(...para(ctx, a.x, y + big + 72, a.w, Math.max(22, rh - big - 76), `items.${i}.body`, { s: 14.5 }));
      });
    }
    return out;
  });

  // ---------------- 섹션 표지 +3 ----------------
  L.section.fields = ['number', 'kicker', 'title', 'body', 'image'];
  extend('section', ['4+8 패널', '이미지 배경 + 번호', '상단 번호 + 하단 제목'], (ctx, v) => {
    const c = ctx.c, out = [], n = ctx.d.number || SF.pad2(ctx.num);
    if (v === 0) {
      const pw = gx(4) - GUT / 2, pc = onPanel(ctx);
      out.push(S({ x: 0, y: 0, w: pw, h: H, fill: c.hi }));
      out.push(T({ x: X0, y: 440, w: pw - X0, h: 220, text: n, f: 'head', s: 200, wt: 800, c: pc.ink, lh: 1, ls: -0.06, field: 'number' }));
      const a = G(5, 7);
      out.push(...kicker(ctx, a.x, 250, { w: a.w }));
      out.push(...title(ctx, a.x, 292, a.w, 170, { max: 58, min: 34 }));
      out.push(...para(ctx, a.x, 476, G(5, 6).w, 80, 'body', { s: 19 }));
    } else if (v === 1) {
      out.push(...img(ctx, 0, 0, W, H, 'image', { bleed: true }));
      out.push({ t: 'grad', x: 0, y: 0, w: W, h: H, angle: 90, stops: [['#000000', 0.72, 0], ['#000000', 0.2, 1]] });
      out.push(T({ x: X0, y: 150, w: 600, h: 230, text: n, f: 'head', s: 210, wt: 800, c: '#FFFFFF', lh: 1, ls: -0.06, field: 'number' }));
      const a = G(0, 7);
      out.push(...kicker(ctx, a.x, 400, { w: a.w, c: '#FFFFFF', style: 'text' }));
      out.push(...title(ctx, a.x, 440, a.w, 140, { max: 56, min: 32, c: '#FFFFFF' }));
      out.push(...para(ctx, a.x, 590, a.w, 60, 'body', { s: 18, c: '#E4E4E4' }));
    } else {
      out.push(S({ x: X0, y: GTOP, w: CW, h: 1, fill: c.ink }));
      out.push(...kicker(ctx, X0, GTOP + 16, { w: 700 }));
      out.push(T({ x: X1 - 300, y: GTOP + 12, w: 300, h: 140, text: n, f: 'head', s: 120, wt: 300, c: c.hi, al: 'right', lh: 1, ls: -0.05, field: 'number' }));
      const a = G(0, 9);
      out.push(...title(ctx, a.x, 300, a.w, 230, { max: 80, min: 44, va: 'bottom' }));
      out.push(S({ x: X0, y: 552, w: CW, h: 1, fill: c.line }));
      out.push(...para(ctx, a.x, 570, G(0, 7).w, 80, 'body', { s: 19 }));
    }
    return out;
  });

  // ---------------- 마무리 +2 ----------------
  extend('closing', ['그리드 연락처 열', '컬러 패널 + 연락처'], (ctx, v) => {
    const c = ctx.c, out = [], { list } = items(ctx, 0, 4);
    if (v === 0) {
      const a = G(0, 9);
      out.push(...kicker(ctx, a.x, GTOP + 40, { w: a.w }));
      out.push(...title(ctx, a.x, GTOP + 86, a.w, 190, { max: 96, min: 48, va: 'bottom' }));
      out.push(...para(ctx, a.x, 360, G(0, 7).w, 80, 'body', { s: 19 }));
      const cs = colsOf(Math.max(1, list.length || 1));
      list.forEach((it, i) => {
        const b = cs[i];
        out.push(S({ x: b.x, y: 540, w: b.w, h: 2, fill: i === 0 ? c.hi : c.ink }));
        out.push(T({ x: b.x, y: 558, w: b.w, h: 20, text: it.title || '', s: 12, wt: 700, c: c.muted, up: true, ls: 0.12, lh: 1.4, field: `items.${i}.title` }));
        out.push(...para(ctx, b.x, 584, b.w, 50, `items.${i}.body`, { s: 17, wt: 600, c: c.ink }));
      });
    } else {
      const px = gx(7) - GUT / 2, pc = onPanel(ctx);
      out.push(S({ x: px, y: 0, w: W - px, h: H, fill: c.hi }));
      const a = G(0, 6);
      out.push(...kicker(ctx, a.x, 180, { w: a.w }));
      out.push(...title(ctx, a.x, 224, a.w, 200, { max: 72, min: 40 }));
      out.push(...para(ctx, a.x, 440, a.w, 80, 'body', { s: 19 }));
      if (ctx.d.cta) {
        const tw = Math.min(a.w, SF.measure(ctx.d.cta, ctx.fp.body, 16, 700) + 56);
        out.push(S({ k: ctx.mood.radius ? 'round' : 'rect', x: a.x, y: 556, w: tw, h: 52, fill: c.ink, r: 26 }));
        out.push(T({ x: a.x, y: 556, w: tw, h: 52, text: ctx.d.cta, s: 16, wt: 700, c: c.bg, al: 'center', va: 'middle', lh: 1.2, field: 'cta' }));
      }
      const b = G(8, 4), rh = 96, top = (H - rh * list.length) / 2;
      list.forEach((it, i) => {
        const y = top + i * rh;
        out.push(S({ x: b.x, y, w: b.w, h: 1, fill: pc.ink, a: 0.5 }));
        out.push(T({ x: b.x, y: y + 16, w: b.w, h: 20, text: it.title || '', s: 12, wt: 700, c: pc.muted, up: true, ls: 0.12, lh: 1.4, field: `items.${i}.title` }));
        out.push(...para(ctx, b.x, y + 42, b.w, 44, `items.${i}.body`, { s: 17, wt: 600, c: pc.ink }));
      });
    }
    return out;
  });

  // ======================= GRID COLUMNS (그리드) =======================
  def('columns', {
    name: '그리드 단 구성', group: '그리드', role: 'content',
    variants: ['2단 (6+6)', '3단 (4+4+4)', '4단 (3×4)', '6단 (2×6)', '4+8 비대칭', '8+4 이미지', '3+9 사이드바', '4+8 모듈 2×3', '6+3+3 강조', '이미지 3단'],
    fields: ['kicker', 'title', 'subtitle', 'image', 'items'], itemFields: ['title', 'body', 'icon', 'image'], min: 2, max: 6,
    sample: {
      kicker: 'Operating Model', title: '운영 모델은 여섯 개의 역량으로 나뉩니다.', subtitle: '각 역량의 책임 조직과 핵심 지표를 정해 분기마다 점검합니다.',
      items: [
        { title: '고객 이해', body: '정량 조사와 행동 데이터를 합쳐 세그먼트별 핵심 과업을 정의함', icon: 'users' },
        { title: '서비스 설계', body: '접점별 표준 경험을 문서화하고 예외 상황의 처리 기준을 정함', icon: 'layers' },
        { title: '데이터 운영', body: '지표 정의서를 단일화하고 주간 대시보드로 공유함', icon: 'chart-column' },
        { title: '품질 관리', body: '오류 유형을 분류하고 재발 방지 조치를 72시간 안에 반영함', icon: 'shield-check' },
        { title: '조직 역량', body: '역할별 교육 과정과 온보딩 체크리스트를 운영함', icon: 'graduation-cap' },
        { title: '성과 관리', body: '분기 OKR과 연동해 투자 우선순위를 다시 조정함', icon: 'target' }
      ]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v;
      const head = (x, w, o = {}) => { const h = header(ctx, x, o.y || GTOP, w, Object.assign({ th: 64, max: 40, subH: 52 }, o)); out.push(...h.nodes); return h.y; };
      if (v <= 3) {
        const per = [2, 3, 4, 6][v], { n } = items(ctx, 2, per), k = Math.min(n, per);
        const top = Math.max(head(X0, G(0, 9).w) + 28, 230), cs = colsOf(k);
        for (let i = 0; i < k; i++) out.push(...colBlock(ctx, cs[i].x, top, cs[i].w, GBOT - top, i, { icon: per >= 4, iconS: per === 6 ? 26 : 30, chip: per === 4, tmax: per === 6 ? 18 : per === 4 ? 21 : 24, th: per === 6 ? 52 : 60, bs: per === 6 ? 14 : per === 2 ? 17 : 15.5 }));
      } else if (v === 4) {
        const a = G(0, 4), { list, n } = items(ctx, 2, 6);
        out.push(...kicker(ctx, a.x, GTOP, { w: a.w }));
        out.push(...title(ctx, a.x, GTOP + 44, a.w, 220, { max: 44, min: 28 }));
        out.push(...para(ctx, a.x, GTOP + 280, a.w, 140, 'subtitle', { s: 17 }));
        const b = G(5, 7), rh = (GBOT - GTOP) / n;
        list.forEach((it, i) => {
          const y = GTOP + i * rh;
          out.push(S({ x: b.x, y, w: b.w, h: 1, fill: i === 0 ? c.ink : c.line }));
          out.push(T({ x: b.x, y: y + 14, w: GCW, h: 26, text: num(i), s: 15, wt: 800, c: c.hi, lh: 1.4 }));
          out.push(...title(ctx, gx(6), y + 12, G(6, 2).w + 40, rh - 20, { field: `items.${i}.title`, max: 19, min: 14 }));
          out.push(...para(ctx, gx(8) + 40, y + 14, G(8, 4).w - 40, rh - 20, `items.${i}.body`, { s: 14.5 }));
        });
      } else if (v === 5) {
        const a = G(0, 7);
        out.push(...img(ctx, 0, 0, a.x + a.w, H, 'image', { bleed: true }));
        const b = G(8, 4), { list, n } = items(ctx, 2, 4);
        out.push(...kicker(ctx, b.x, GTOP, { w: b.w }));
        out.push(...title(ctx, b.x, GTOP + 44, b.w, 150, { max: 34, min: 22 }));
        const top = 290, rh = (GBOT - top) / n;
        list.forEach((it, i) => {
          const y = top + i * rh;
          out.push(S({ x: b.x, y, w: b.w, h: 1, fill: c.line }));
          out.push(...title(ctx, b.x, y + 12, b.w, 28, { field: `items.${i}.title`, max: 17, min: 14 }));
          out.push(...para(ctx, b.x, y + 42, b.w, rh - 48, `items.${i}.body`, { s: 13.5 }));
        });
      } else if (v === 6) {
        const a = G(0, 3);
        out.push(S({ x: 0, y: 0, w: a.x + a.w + GUT / 2, h: H, fill: c.surface }));
        out.push(...kicker(ctx, a.x, GTOP, { w: a.w }));
        out.push(...title(ctx, a.x, GTOP + 44, a.w, 260, { max: 34, min: 22 }));
        out.push(...para(ctx, a.x, GTOP + 320, a.w, 200, 'subtitle', { s: 15 }));
        const { n } = items(ctx, 2, 6), per = 3, rows = Math.ceil(n / per), rh = (GBOT - GTOP - GUT * (rows - 1)) / rows;
        for (let i = 0; i < n; i++) { const b = G(3 + (i % per) * 3, 3), y = GTOP + Math.floor(i / per) * (rh + GUT); out.push(...colBlock(ctx, b.x, y, b.w, rh, i, { icon: true, iconS: 26, tmax: 19, th: 50, bs: 14 })); }
      } else if (v === 7) {
        const a = G(0, 4);
        out.push(...kicker(ctx, a.x, GTOP, { w: a.w }));
        out.push(...title(ctx, a.x, GTOP + 44, a.w, 220, { max: 42, min: 26 }));
        out.push(...para(ctx, a.x, GTOP + 280, a.w, 160, 'subtitle', { s: 16 }));
        const { n } = items(ctx, 2, 6), rows = Math.ceil(n / 2), rh = (GBOT - GTOP - GUT * (rows - 1)) / rows;
        for (let i = 0; i < n; i++) {
          const b = G(4 + (i % 2) * 4, 4), y = GTOP + Math.floor(i / 2) * (rh + GUT), cd = card(ctx, b.x, y, b.w, rh);
          out.push(...cd.nodes);
          const p = cd.pad || 0, t = cd.top || p;
          out.push(T({ x: b.x + p, y: y + t, w: 60, h: 22, text: num(i), s: 13, wt: 800, c: cd.acc, lh: 1.4 }));
          out.push(...title(ctx, b.x + p, y + t + 28, b.w - p * 2, 30, { field: `items.${i}.title`, max: 19, min: 14, c: cd.ink }));
          out.push(...para(ctx, b.x + p, y + t + 62, b.w - p * 2, Math.max(20, rh - t - 62 - p), `items.${i}.body`, { s: 14, c: cd.muted }));
        }
      } else if (v === 8) {
        const top = Math.max(head(X0, G(0, 9).w, { sub: false }) + 24, 200), { n } = items(ctx, 3, 3);
        const a = G(0, 6), cd = card(ctx, a.x, top, a.w, GBOT - top, { hl: true });
        out.push(...cd.nodes);
        out.push(...icon(ctx, ((ctx.d.items || [])[0] || {}).icon, a.x + 32, top + 32, 34, { c: cd.acc }));
        out.push(...title(ctx, a.x + 32, top + 100, a.w - 64, 90, { field: 'items.0.title', max: 34, min: 22, c: cd.ink }));
        out.push(...para(ctx, a.x + 32, top + 200, a.w - 64, GBOT - top - 232, 'items.0.body', { s: 17, c: cd.muted }));
        [G(6, 3), G(9, 3)].forEach((b, j) => { if (j + 1 < n) out.push(...colBlock(ctx, b.x, top, b.w, GBOT - top, j + 1, { icon: true, iconS: 26, hlFirst: false, tmax: 20, th: 56, bs: 14.5 })); });
      } else {
        const top = Math.max(head(X0, G(0, 9).w, { sub: false }) + 24, 196), { n } = items(ctx, 3, 3), cs = colsOf(3), ih = 220;
        for (let i = 0; i < n; i++) {
          const a = cs[i];
          out.push(...img(ctx, a.x, top, a.w, ih, `items.${i}.image`, { k: i }));
          out.push(...title(ctx, a.x, top + ih + 20, a.w, 32, { field: `items.${i}.title`, max: 20, min: 15 }));
          out.push(...para(ctx, a.x, top + ih + 58, a.w, GBOT - top - ih - 58, `items.${i}.body`, { s: 14.5 }));
        }
      }
      return out;
    }
  });

  // ======================= EXECUTIVE SUMMARY (핵심 요약) =======================
  def('summary', {
    name: '핵심 요약', group: '메시지', role: 'content',
    variants: ['결론 + 근거 3단', '좌측 결론 패널', '상황·문제·해결', '권고안 + 수치'],
    fields: ['kicker', 'title', 'body', 'items', 'source'], itemFields: ['value', 'title', 'body'], min: 2, max: 4,
    sample: {
      kicker: 'Executive Summary', title: '재구매율 개선이 내년 매출 성장의 가장 큰 지렛대입니다.',
      body: '권고: 첫 90일 온보딩에 예산의 40%를 우선 배정하고, 분기마다 코호트 잔존율로 성과를 판단함',
      source: '내부 CRM 데이터(2025. 1~2026. 9), 고객 설문 n=1,204',
      items: [
        { value: '62%', title: '매출 중 재구매 비중', body: '신규 고객보다 기존 고객의 기여가 2년 연속 커짐' },
        { value: '3.1배', title: '온보딩 완료 고객의 생애 가치', body: '첫 90일 안에 핵심 기능을 쓴 고객과 그렇지 않은 고객의 차이' },
        { value: '-24%', title: '획득 비용 대비 효율', body: '광고 단가 상승으로 신규 획득 효율은 전년보다 낮아짐' }
      ]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 2, v === 2 ? 3 : 4);
      if (v === 0) {
        out.push(...kicker(ctx, X0, GTOP, { w: 700 }));
        out.push(...title(ctx, X0, GTOP + 44, G(0, 10).w, 120, { max: 40, min: 26 }));
        const by = 250;
        out.push(S({ x: X0, y: by, w: 4, h: 76, fill: c.hi }));
        out.push(...para(ctx, X0 + 24, by, G(0, 10).w - 24, 76, 'body', { s: 18, c: c.ink, wt: 600, va: 'middle' }));
        const cs = colsOf(n), top = 368;
        list.forEach((it, i) => {
          const a = cs[i];
          out.push(S({ x: a.x, y: top, w: a.w, h: 1, fill: c.ink }));
          out.push(T({ x: a.x, y: top + 18, w: a.w, h: 64, text: it.value || '', f: 'head', s: SF.fit(it.value || '', ctx.fp.head, 800, a.w, 64, 52, 26, 1, -0.03), wt: 800, c: i === 0 ? c.hi : c.ink, lh: 1, ls: -0.03, fit: 1, field: `items.${i}.value` }));
          out.push(...title(ctx, a.x, top + 96, a.w, 30, { field: `items.${i}.title`, max: 18, min: 14 }));
          out.push(...para(ctx, a.x, top + 130, a.w, GBOT - top - 150, `items.${i}.body`, { s: 14.5 }));
        });
      } else if (v === 1) {
        const pw = gx(5) - GUT / 2, a = G(0, 5);
        out.push(S({ x: 0, y: 0, w: pw, h: H, fill: c.surface }));
        out.push(...kicker(ctx, a.x, GTOP, { w: a.w - 24 }));
        out.push(...title(ctx, a.x, GTOP + 44, a.w - 24, 250, { max: 40, min: 26 }));
        out.push(S({ x: a.x, y: 400, w: 40, h: 3, fill: c.hi }));
        out.push(...para(ctx, a.x, 420, a.w - 24, 200, 'body', { s: 16.5, c: c.ink }));
        const b = G(6, 6), rh = (GBOT - GTOP - 20) / n;
        list.forEach((it, i) => {
          const y = GTOP + i * rh;
          if (i) out.push(S({ x: b.x, y, w: b.w, h: 1, fill: c.line }));
          out.push(T({ x: b.x, y: y + 18, w: G(6, 2).w, h: 56, text: it.value || '', f: 'head', s: SF.fit(it.value || '', ctx.fp.head, 800, G(6, 2).w, 56, 44, 22, 1, -0.03), wt: 800, c: c.hi, lh: 1, ls: -0.03, fit: 1, field: `items.${i}.value` }));
          out.push(...title(ctx, gx(8), y + 18, G(8, 4).w, 30, { field: `items.${i}.title`, max: 18, min: 14 }));
          out.push(...para(ctx, gx(8), y + 52, G(8, 4).w, rh - 64, `items.${i}.body`, { s: 14.5 }));
        });
      } else if (v === 2) {
        out.push(...kicker(ctx, X0, GTOP, { w: 700 }));
        out.push(...title(ctx, X0, GTOP + 44, G(0, 10).w, 110, { max: 38, min: 24 }));
        const labels = [['S', '상황'], ['C', '문제'], ['R', '해결']], cs = colsOf(3), top = 238, bh = 270;
        for (let i = 0; i < 3; i++) {
          const a = cs[i], hl = i === 2, cd = card(ctx, a.x, top, a.w, bh, { hl });
          out.push(...cd.nodes);
          const p = cd.pad || 0, t = cd.top || p;
          out.push(T({ x: a.x + p, y: top + t, w: a.w - p * 2, h: 22, text: `${labels[i][0]} · ${labels[i][1]}`, s: 13, wt: 800, c: cd.acc, ls: 0.08, lh: 1.4 }));
          out.push(...title(ctx, a.x + p, top + t + 36, a.w - p * 2, 60, { field: `items.${i}.title`, max: 21, min: 15, c: cd.ink }));
          out.push(...para(ctx, a.x + p, top + t + 104, a.w - p * 2, bh - t - 104 - p, `items.${i}.body`, { s: 14.5, c: cd.muted }));
          if (i < 2) out.push({ t: 'icon', name: 'arrow-right', x: a.x + a.w + 2, y: top + bh / 2 - 10, w: 20, h: 20, c: c.muted, sw: 2 });
        }
        out.push(S({ x: X0, y: 540, w: CW, h: 1, fill: c.line }));
        out.push(...para(ctx, X0, 556, G(0, 10).w, 70, 'body', { s: 16.5, c: c.ink, wt: 600 }));
      } else {
        out.push(...kicker(ctx, X0, GTOP, { w: 700 }));
        out.push(...title(ctx, X0, GTOP + 44, G(0, 10).w, 110, { max: 38, min: 24 }));
        const a = G(0, 7), top = 236, cd = card(ctx, a.x, top, a.w, GBOT - top - 20, { hl: true });
        out.push(...cd.nodes);
        out.push(T({ x: a.x + 32, y: top + 32, w: 300, h: 22, text: 'RECOMMENDATION', s: 12.5, wt: 800, c: cd.acc, ls: 0.14, lh: 1.4 }));
        out.push(...title(ctx, a.x + 32, top + 70, a.w - 64, GBOT - top - 140, { field: 'body', max: 30, min: 18, c: cd.ink }));
        const b = G(7, 5), rh = (GBOT - top - 20) / n;
        list.forEach((it, i) => {
          const y = top + i * rh, x = b.x + 8, w = b.w - 8;
          out.push(S({ x, y, w, h: 1, fill: c.line }));
          out.push(T({ x, y: y + 12, w: 150, h: 44, text: it.value || '', f: 'head', s: SF.fit(it.value || '', ctx.fp.head, 800, 150, 44, 34, 18, 1, -0.03), wt: 800, c: c.hi, lh: 1, ls: -0.03, fit: 1, field: `items.${i}.value` }));
          out.push(...title(ctx, x + 166, y + 12, w - 166, 26, { field: `items.${i}.title`, max: 16, min: 13 }));
          out.push(...para(ctx, x + 166, y + 40, w - 166, rh - 46, `items.${i}.body`, { s: 13.5 }));
        });
      }
      return out;
    }
  });

  // Keep existing automatic choices stable. These compositions are explicit choices.
  for (const id of ['cover', 'statement', 'closing', 'bullets', 'process', 'timeline', 'compare', 'stats']) {
    L[id].autoVariants = L[id].variants.length;
  }

  // Stack measured text around the optical centre before adding supporting rules.
  function messageStack(ctx, x, w, centre, options) {
    const { al = 'left', max, body = 'body', bodySize = 22 } = options;
    const { fp } = ctx;
    const main = title(ctx, x, 0, w, 232, { max, al });
    const detail = para(ctx, x, 0, w, 92, body, { s: bodySize, al, lh: 1.42 });
    const measure = nodes => nodes.reduce((height, n) => {
      const family = (n.f === 'head' ? fp.head : fp.body) + ",'Pretendard','Apple SD Gothic Neo',sans-serif";
      const lines = SF.lines(n.up ? n.text.toUpperCase() : n.text, family, n.s, n.wt, n.w * 0.97, n.ls);
      return height + Math.min(n.h, Math.ceil(lines * n.s * n.lh) + 5);
    }, 0);
    const mh = measure(main), dh = measure(detail);
    const labelGap = ctx.d.kicker ? 48 : 0;
    const bodyGap = dh && mh ? 24 : 0;
    const y = centre - (labelGap + mh + bodyGap + dh) / 2;
    return [
      ...kicker(ctx, x, y, { w, al }),
      ...main.map(n => ({ ...n, y: y + labelGap, h: mh })),
      ...detail.map(n => ({ ...n, y: y + labelGap + mh + bodyGap, h: dh }))
    ];
  }

  extend('cover', ['중심 제목과 하단 정보'], ctx => {
    const c = ctx.c, text = G(1, 6), note = G(8, 3), rule = G(1, 10);
    return [
      ...messageStack(ctx, text.x, text.w, 355, { max: 102, body: '' }),
      S({ x: note.x, y: 386, w: 38, h: 2, fill: c.hi }),
      ...para(ctx, note.x, 410, note.w, 94, 'subtitle', { s: 20, c: c.ink, lh: 1.38 }),
      S({ x: rule.x, y: 590, w: rule.w, h: 1, fill: c.line }),
      ...para(ctx, rule.x, 610, rule.w, 37, 'meta', { s: 13, al: 'right' })
    ];
  });

  extend('statement', ['중심 메시지'], ctx => {
    const a = G(1, 10);
    return messageStack(ctx, a.x, a.w, 352, { max: 76, al: 'center' });
  });

  extend('closing', ['중심 결정 요청'], ctx => {
    const a = G(1, 10);
    return [
      ...messageStack(ctx, a.x, a.w, 352, { max: 77, al: 'center', bodySize: 20 }),
      S({ x: W / 2 - 23, y: 596, w: 46, h: 3, fill: ctx.c.hi })
    ];
  });

  extend('bullets', ['중심 3열 요점', '중심 분할 목록'], (ctx, v) => {
    const { list, n } = items(ctx, 2, 6), c = ctx.c;
    if (v === 0) {
      const h = header(ctx, X0, 140, CW, { th: 88, max: 55 });
      const cols = Math.min(3, n), rows = Math.ceil(n / cols), rowH = rows === 1 ? 220 : 142;
      const top = rows === 1 ? Math.max(326, h.y + 28) : Math.max(295, h.y + 16);
      return [...h.nodes, ...list.flatMap((it, i) => {
        const a = G(i % cols * (12 / cols), 12 / cols), y = top + Math.floor(i / cols) * rowH;
        return [
          S({ x: a.x, y, w: a.w, h: 1, fill: c.line }),
          T({ x: a.x, y: y + 17, w: 88, h: 52, text: num(i), f: 'head', s: 40, wt: 700, c: c.hi, lh: 1 }),
          ...title(ctx, a.x, y + 67, a.w, 34, { field: `items.${i}.title`, max: 27, min: 16 }),
          ...para(ctx, a.x, y + 108, a.w, rowH - 109, `items.${i}.body`, { s: 16, lh: 1.38 })
        ];
      })];
    }
    const left = G(0, 5), right = G(6, 6), copy = G(7, 5);
    const rowH = Math.min(126, 510 / n), top = (H - rowH * n) / 2;
    return [
      ...messageStack(ctx, left.x, left.w, 344, { max: 57, body: 'subtitle', bodySize: 17 }),
      ...list.flatMap((it, i) => {
        const y = top + i * rowH;
        const compact = n > 4;
        return [
          S({ x: right.x, y, w: right.w, h: 1, fill: c.line }),
          T({ x: right.x, y: y + 15, w: GCW, h: 36, text: num(i), s: 18, wt: 700, c: c.ink, lh: 1.12 }),
          ...title(ctx, copy.x, y + 14, copy.w, compact ? 26 : 42, { field: `items.${i}.title`, max: compact ? 20 : 30, min: 15 }),
          ...para(ctx, copy.x, y + (compact ? 45 : 62), copy.w, rowH - (compact ? 48 : 66), `items.${i}.body`, { s: compact ? 13 : 17, lh: 1.35 })
        ];
      })
    ];
  });

  function splitStages(ctx, timed) {
    const { list, n } = items(ctx, 3, 6), c = ctx.c, left = G(0, 5), right = G(6, 6);
    const label = G(6, 2), copy = G(timed ? 8 : 7, timed ? 4 : 5);
    const rh = Math.min(124, 504 / n), top = (H - rh * n) / 2;
    return [
      ...messageStack(ctx, left.x, left.w, 348, { max: 51, body: 'subtitle', bodySize: 17 }),
      ...list.flatMap((it, i) => {
        const y = top + rh * i, compact = n > 4;
        const tag = timed
          ? title(ctx, label.x, y + 18, label.w, 44, { field: `items.${i}.value`, max: 24, min: 14, c: c.hi })
          : [T({ x: label.x, y: y + 19, w: GCW, h: 36, text: num(i), s: 23, wt: 700, c: c.hi, lh: 1 })];
        return [
          S({ x: right.x, y, w: right.w, h: 1, fill: c.line }),
          ...tag,
          ...title(ctx, copy.x, y + 16, copy.w, compact ? 28 : 40, { field: `items.${i}.title`, max: compact ? 21 : 29, min: 14 }),
          ...para(ctx, copy.x, y + (compact ? 46 : 60), copy.w, rh - (compact ? 49 : 64), `items.${i}.body`, { s: compact ? 13 : 16, lh: 1.35 })
        ];
      })
    ];
  }

  extend('process', ['중심 분할 단계'], ctx => splitStages(ctx, false));
  extend('timeline', ['중심 분할 일정'], ctx => splitStages(ctx, true));

  extend('compare', ['중심 2열 비교'], ctx => {
    const c = ctx.c, h = header(ctx, X0, 139, CW, { th: 106, max: 54 });
    const top = Math.max(333, h.y + 36);
    return [
      ...h.nodes,
      ...[G(0, 6), G(6, 6)].flatMap((a, i) => [
        S({ x: a.x, y: top, w: a.w, h: i ? 3 : 1, fill: i ? c.hi : c.line }),
        ...title(ctx, a.x, top + 23, a.w - 24, 58, { field: `items.${i}.title`, max: 34, min: 20 }),
        ...para(ctx, a.x, top + 94, a.w - 24, 620 - top - 94, `items.${i}.body`, { s: 23, c: c.ink, lh: 1.45 })
      ])
    ];
  });

  extend('stats', ['중심 대표 지표'], ctx => {
    const { list } = items(ctx, 2, 4), c = ctx.c, lead = G(0, 6), side = G(7, 5);
    const { nodes } = header(ctx, lead.x, 114, lead.w, { th: 86, max: 47 });
    const rest = list.slice(1), rh = Math.min(142, 424 / Math.max(1, rest.length));
    const start = 388 - rh * rest.length / 2;
    return [
      ...nodes,
      ...title(ctx, lead.x, 257, lead.w, 196, { field: 'items.0.value', max: 151, min: 49, c: c.hi, lh: 1, va: 'middle' }),
      ...title(ctx, lead.x, 468, lead.w, 44, { field: 'items.0.title', max: 28, min: 17 }),
      ...para(ctx, lead.x, 518, lead.w, 72, 'items.0.body', { s: 17 }),
      ...rest.flatMap((it, k) => {
        const i = k + 1, y = start + rh * k;
        const number = G(7, 2), copy = G(9, 3);
        return [
          S({ x: side.x, y, w: side.w, h: 1, fill: c.line }),
          ...title(ctx, number.x, y + 22, number.w, 72, { field: `items.${i}.value`, max: 56, min: 22, lh: 1 }),
          ...title(ctx, copy.x, y + 24, copy.w, 36, { field: `items.${i}.title`, max: 22, min: 15 }),
          ...para(ctx, copy.x, y + 65, copy.w, rh - 70, `items.${i}.body`, { s: 15, lh: 1.35 })
        ];
      })
    ];
  });

  extend('process', ['가운데 연결 단계'], ctx => {
    const { list, n } = items(ctx, 3, 6), c = ctx.c;
    const h = header(ctx, X0, 137, CW, { th: 88, max: 50 });
    const y = Math.max(340, h.y + 26), gap = 24, w = (CW - gap * (n - 1)) / n;
    return [
      ...h.nodes,
      ...list.flatMap((it, i) => {
        const x = X0 + i * (w + gap);
        return [
          S({ x, y, w, h: 2, fill: i === n - 1 ? c.hi : c.line }),
          T({ x, y: y + 21, w, h: 54, text: num(i), f: 'head', s: 40, wt: 700, c: c.hi, lh: 1 }),
          ...title(ctx, x, y + 82, w, 46, { field: `items.${i}.title`, max: 30, min: 16 }),
          ...para(ctx, x, y + 139, w, 620 - y - 139, `items.${i}.body`, { s: 17, lh: 1.4 })
        ];
      })
    ];
  });

  // group order for gallery
  SF.layoutGroups = ['오프닝', '메시지', '텍스트', '그리드', '구조', '흐름', '데이터', '리서치', '인사이트', '전략', '스토리텔링', '이미지', '에디토리얼', '사람', '비즈니스', '디자인 시스템', '결과·검증', '클로징'];

  /* =====================================================================
     시그니처 표지·목차·간지 (2026-12-14)
     - 짧은 강조 선 없이 크기·색면·여백으로 위계를 만듦
     - 12단 그리드 경계에 맞추고, 큰 글자는 시각 보정 정렬(render.js opticalAlign)로 작은 글자와 같은 선에 섬
     ===================================================================== */
  const tint = (ctx, a) => SF.mix(ctx.c.bg, ctx.c.hi, ctx.c.darkBg ? a * 1.6 : a);
  const rad = (ctx, r) => (ctx.mood.radius ? Math.max(r, ctx.mood.radius) : 0);
  const yearOf = ctx => { const m = String((ctx.d.kicker || '') + ' ' + (ctx.d.meta || '')).match(/(19|20)\d{2}/); return m ? m[0] : ''; };
  function chipsRow(ctx, parts, x, y, o = {}) {
    const out = []; let cx = x; const s = 14, padX = 16, h = 34, r = rad(ctx, 17) ? 17 : 0, fam = ctx.fp.body;
    parts.forEach(t => {
      const w = Math.ceil(SF.measure(t, fam, s, 600)) + padX * 2;
      if (cx + w > (o.max || X1)) return;
      out.push(S({ k: r ? 'round' : 'rect', r, x: cx, y, w, h, fill: o.fill || tint(ctx, 0.1) }));
      out.push(T({ x: cx, y, w, h, text: t, s, wt: 600, c: o.c || ctx.c.hi, al: 'center', va: 'middle', lh: 1, noOptical: true }));
      cx += w + 8;
    });
    return out;
  }

  extend('cover', ['시그니처 · 대형 타이포', '시그니처 · 컬러 반면', '시그니처 · 카드'], (ctx, v) => {
    const c = ctx.c, d = ctx.d, out = [], meta = metaParts(ctx);
    if (v === 0) {
      out.push(S({ k: 'ellipse', x: X1 - 300, y: -260, w: 720, h: 720, fill: tint(ctx, 0.09) }));
      out.push(S({ k: 'ellipse', x: X1 - 120, y: 380, w: 260, h: 260, fill: tint(ctx, 0.16) }));
      out.push(...kicker(ctx, X0, GTOP + 6, { w: G(0, 8).w, style: 'text' }));
      out.push(...title(ctx, X0, 140, G(0, 11).w, 330, { max: 108, min: 56, va: 'bottom', lh: 1.04 }));
      out.push(...para(ctx, X0, 492, G(0, 8).w, 64, 'subtitle', { s: 22 }));
      out.push(...chipsRow(ctx, meta.length ? meta : [], X0, GBOT - 34, { max: G(0, 10).x + G(0, 10).w }));
    } else if (v === 1) {
      const px = gx(7) + GUT / 2, pc = onPanel(ctx), yr = yearOf(ctx);
      out.push(S({ x: px, y: 0, w: W - px, h: H, fill: c.hi }));
      out.push(...kicker(ctx, px + 48, GTOP + 6, { w: W - px - 96, c: pc.ink, style: 'text' }));
      if (yr) out.push(T({ x: px + 48, y: GBOT - 200, w: W - px - 96, h: 200, text: yr, f: 'head', s: 170, wt: 800, c: SF.mix(c.hi, c.onHi, 0.22), al: 'right', va: 'bottom', lh: 1, ls: -0.05 }));
      const a = G(0, 6);
      out.push(...title(ctx, a.x, 150, a.w, 300, { max: 72, min: 40, va: 'bottom' }));
      out.push(...para(ctx, a.x, 470, a.w, 80, 'subtitle', { s: 20 }));
      meta.forEach((m, i) => out.push(T({ x: a.x, y: GBOT - 26 - (meta.length - 1 - i) * 26, w: a.w, h: 24, text: m, s: 15, wt: i === 0 ? 700 : 500, c: i === 0 ? c.ink : c.muted, lh: 1.4 })));
    } else {
      const r = rad(ctx, 28), m = 40;
      out.push(S({ x: 0, y: 0, w: W, h: H, fill: tint(ctx, 0.08) }));
      out.push(S({ k: r ? 'round' : 'rect', r, x: m, y: m, w: W - m * 2, h: H - m * 2, fill: c.darkBg ? SF.mix(c.bg, '#FFFFFF', 0.05) : '#FFFFFF' }));
      out.push(S({ k: 'ellipse', x: X1 - 64, y: GTOP + 4, w: 22, h: 22, fill: c.hi }));
      out.push(...kicker(ctx, X0 + 24, GTOP + 6, { w: G(0, 8).w, style: 'text' }));
      out.push(...title(ctx, X0 + 24, 170, G(0, 10).w, 300, { max: 92, min: 48, va: 'bottom', lh: 1.04 }));
      out.push(...para(ctx, X0 + 24, 488, G(0, 7).w, 70, 'subtitle', { s: 20 }));
      out.push(...para(ctx, X1 - 24 - 420, GBOT - 40, 420, 26, 'meta', { s: 15, wt: 600, al: 'right', c: c.muted }));
    }
    return out;
  });

  extend('agenda', ['시그니처 · 번호 카드', '시그니처 · 컬러 패널 목록'], (ctx, v) => {
    const c = ctx.c, out = [], { list, n } = items(ctx, 2, 8), r = rad(ctx, 16);
    if (v === 0) {
      const L0 = G(0, 4);
      out.push(...kicker(ctx, L0.x, GTOP + 6, { w: L0.w, style: 'text' }));
      out.push(...title(ctx, L0.x, GTOP + 44, L0.w, 200, { max: 72, min: 40 }));
      out.push(T({ x: L0.x, y: GBOT - 30, w: L0.w, h: 26, text: `${n}개 파트`, s: 15, wt: 600, c: c.muted, lh: 1.4 }));
      const R = G(5, 7), cols = n > 4 ? 2 : 1, rows = Math.ceil(n / cols), gap = 16;
      const cw = (R.w - gap * (cols - 1)) / cols, ch = (GBOT - GTOP - gap * (rows - 1)) / rows;
      list.forEach((it, i) => {
        const x = R.x + (i % cols) * (cw + gap), y = GTOP + Math.floor(i / cols) * (ch + gap), hl = i === 0;
        out.push(S({ k: r ? 'round' : 'rect', r, x, y, w: cw, h: ch, fill: hl ? c.hi : tint(ctx, 0.07) }));
        const ink = hl ? c.onHi : c.ink, mu = hl ? SF.mix(c.onHi, c.hi, 0.28) : c.muted, ac = hl ? c.onHi : c.hi;
        const ns = Math.min(44, ch * 0.42);
        out.push(T({ x: x + 24, y: y + (ch - ns * 1.05) / 2, w: ns * 1.6, h: ns * 1.1, text: num(i), f: 'head', s: ns, wt: 800, c: ac, lh: 1, ls: -0.03 }));
        const tx = x + 24 + ns * 1.6 + 8, tw = cw - (tx - x) - 20;
        out.push(...title(ctx, tx, y + ch / 2 - (it.body ? 30 : 16), tw, 32, { field: `items.${i}.title`, max: 22, min: 15, c: ink, va: 'bottom' }));
        if (it.body) out.push(...para(ctx, tx, y + ch / 2 + 4, tw, 26, `items.${i}.body`, { s: 14, c: mu }));
      });
    } else {
      const pw = gx(4) - GUT / 2, pc = onPanel(ctx);
      out.push(S({ x: 0, y: 0, w: pw, h: H, fill: c.hi }));
      out.push(...kicker(ctx, X0, GTOP + 6, { w: pw - X0 - 32, c: pc.ink, style: 'text' }));
      out.push(...title(ctx, X0, GBOT - 220, pw - X0 - 32, 220, { max: 76, min: 40, va: 'bottom', c: pc.ink }));
      const R = G(5, 7), rh = Math.min(84, (GBOT - GTOP - 8 * (n - 1)) / n), top = GTOP + (GBOT - GTOP - (rh * n + 8 * (n - 1))) / 2;
      list.forEach((it, i) => {
        const y = top + i * (rh + 8);
        if (i % 2 === 0) out.push(S({ k: r ? 'round' : 'rect', r: Math.min(r, 12), x: R.x - 16, y, w: R.w + 16, h: rh, fill: tint(ctx, 0.06) }));
        out.push(T({ x: R.x, y, w: 72, h: rh, text: num(i), f: 'head', s: 30, wt: 800, c: c.hi, va: 'middle', lh: 1 }));
        out.push(...title(ctx, R.x + 84, y, R.w * 0.5, rh, { field: `items.${i}.title`, max: 22, min: 15, va: 'middle' }));
        out.push(...para(ctx, R.x + 84 + R.w * 0.5 + 12, y, R.w * 0.5 - 112, rh, `items.${i}.body`, { s: 14, va: 'middle' }));
      });
    }
    return out;
  });

  extend('section', ['시그니처 · 진행 표시', '시그니처 · 풀 컬러', '시그니처 · 분할 번호'], (ctx, v) => {
    const c = ctx.c, out = [], n = ctx.d.number || SF.pad2((ctx.secIdx || 0) + 1 || ctx.num), secs = ctx.secs || [], cur = ctx.secIdx || 0;
    if (v === 0) {
      out.push(...kicker(ctx, X0, GTOP + 6, { w: G(0, 6).w, style: 'text' }));
      out.push(T({ x: X0, y: 130, w: G(0, 5).w, h: 260, text: n, f: 'head', s: 240, wt: 800, c: c.hi, lh: 1, ls: -0.06, field: 'number' }));
      const a = G(5, 7);
      out.push(...title(ctx, a.x, 150, a.w, 220, { max: 64, min: 36, va: 'bottom' }));
      out.push(...para(ctx, a.x, 390, a.w, 70, 'body', { s: 19 }));
      if (secs.length > 1) {
        const k = Math.min(secs.length, 6), gap = 12, w = (CW - gap * (k - 1)) / k, y = GBOT - 64, start = Math.max(0, Math.min(cur - 2, secs.length - k));
        for (let j = 0; j < k; j++) {
          const si = start + j, on = si === cur, x = X0 + j * (w + gap);
          out.push(S({ k: rad(ctx, 8) ? 'round' : 'rect', r: 8, x, y, w, h: 8, fill: on ? c.hi : tint(ctx, 0.14), keep: true }));
          out.push(T({ x, y: y + 20, w, h: 40, text: `${SF.pad2(si + 1)}  ${secs[si] || ''}`, s: 13, wt: on ? 700 : 500, c: on ? c.ink : c.muted, lh: 1.35 }));
        }
      }
    } else if (v === 1) {
      const pc = onPanel(ctx);
      out.push(S({ x: 0, y: 0, w: W, h: H, fill: c.hi }));
      out.push(T({ x: X0, y: 40, w: CW, h: 660, text: n, f: 'head', s: 560, wt: 800, c: SF.mix(c.hi, c.onHi, 0.12), al: 'right', va: 'bottom', lh: 0.9, ls: -0.06 }));
      out.push(...kicker(ctx, X0, GTOP + 6, { w: G(0, 6).w, c: pc.ink, style: 'text' }));
      const a = G(0, 8);
      out.push(...title(ctx, a.x, 260, a.w, 220, { max: 80, min: 44, va: 'bottom', c: pc.ink }));
      out.push(...para(ctx, a.x, 500, G(0, 6).w, 80, 'body', { s: 20, c: pc.muted }));
    } else {
      const pw = W / 2;
      out.push(S({ x: 0, y: 0, w: pw, h: H, fill: tint(ctx, 0.1) }));
      out.push(T({ x: 0, y: 0, w: pw, h: H, text: n, f: 'head', s: 300, wt: 800, c: c.hi, al: 'center', va: 'middle', lh: 1, ls: -0.06, field: 'number' }));
      const x = pw + 56, w = X1 - x;
      out.push(...kicker(ctx, x, 230, { w, style: 'text' }));
      out.push(...title(ctx, x, 270, w, 200, { max: 60, min: 34 }));
      out.push(...para(ctx, x, 480, w, 80, 'body', { s: 19 }));
      if (secs.length > 1) out.push(T({ x, y: GBOT - 26, w, h: 24, text: `${SF.pad2(cur + 1)} / ${SF.pad2(secs.length)}`, s: 14, wt: 700, c: c.muted, lh: 1.4 }));
    }
    return out;
  });
  /* 구조형 표지 (2026-12-14) — 제목 위치·크기·색면 구성이 서로 확실히 다르게.
     배경은 테마의 장표 종류별 배경과 상관없이 각 구성이 직접 칠함 */
  extend('cover', ['구조 · 다크 포스터', '구조 · 기하 타일', '구조 · 대형 원', '구조 · 하단 컬러 바닥', '구조 · 세로 컬러 블록', '구조 · 점 그래프', '구조 · 아치 창'], (ctx, v) => {
    const c = ctx.c, out = [], meta = metaParts(ctx), pc = onPanel(ctx), dk = !!c.darkBg;
    const a3 = c.a3 || tint(ctx, 0.3), soft = tint(ctx, 0.12);
    const metaCol = (x, y, w, col, al = 'left') => meta.forEach((m, i) => out.push(T({ x, y: y + i * 24, w, h: 22, text: m, s: 15, wt: i === 0 ? 700 : 500, c: col, al, lh: 1.35 })));
    if (v === 0) { // 짙은 바탕 + 화면을 채우는 제목
      const bg = dk ? SF.mix(c.bg, '#000000', 0.35) : c.ink, fg = SF.mix(dk ? c.ink : c.bg, '#FFFFFF', 0.5);
      out.push(S({ x: 0, y: 0, w: W, h: H, fill: bg }));
      out.push(S({ k: 'ellipse', x: X1 - 96, y: GTOP, w: 96, h: 96, fill: c.hi }));
      out.push(...kicker(ctx, X0, GTOP + 6, { w: G(0, 6).w, c: SF.mix(fg, bg, 0.35), style: 'text' }));
      metaCol(G(6, 4).x, GTOP + 4, G(6, 4).w, SF.mix(fg, bg, 0.35));
      out.push(...title(ctx, X0, 120, CW, 470, { max: 128, min: 64, va: 'bottom', lh: 1, c: fg }));
      out.push(...para(ctx, X0, 604, G(0, 8).w, 56, 'subtitle', { s: 19, c: SF.mix(fg, bg, 0.3) }));
    } else if (v === 1) { // 오른쪽 기하 타일 2×2
      const px = gx(6) + GUT / 2, tw = (W - px) / 2, th = H / 2;
      const T4 = [[c.hi, 'ellipse', c.hi2 || a3], [a3, 'arch', c.hi], [dk ? c.surface || soft : c.ink, 'tri', c.hi2 || c.hi], [c.hi2 || soft, 'half', c.bg]];
      T4.forEach(([bgc, k, fc], i) => {
        const x = px + (i % 2) * tw, y = Math.floor(i / 2) * th, m = Math.min(tw, th) * 0.78;
        out.push(S({ x, y, w: tw + 1, h: th + 1, fill: bgc }));
        if (k === 'ellipse') out.push(S({ k, x: x + (tw - m) / 2, y: y + (th - m) / 2, w: m, h: m, fill: fc }));
        if (k === 'arch') out.push(S({ k, x: x + (tw - m) / 2, y: y + th - m * 1.05, w: m, h: m * 1.05, fill: fc }));
        if (k === 'tri') out.push(S({ k, x: x + (tw - m) / 2, y: y + (th - m * 0.86) / 2, w: m, h: m * 0.86, fill: fc }));
        if (k === 'half') out.push(S({ k: 'arch', x: x + (tw - m) / 2, y: y + th - m / 2, w: m, h: m / 2, fill: fc }));
      });
      const L0 = G(0, 5);
      out.push(...kicker(ctx, X0, GTOP + 6, { w: L0.w, style: 'text' }));
      out.push(...title(ctx, X0, 150, L0.w, 330, { max: 76, min: 40, va: 'bottom', lh: 1.04 }));
      out.push(...para(ctx, X0, 500, L0.w, 72, 'subtitle', { s: 19 }));
      metaCol(X0, GBOT - 46, L0.w, c.muted);
    } else if (v === 2) { // 화면 밖으로 나가는 대형 원
      const R = 500, cx = X1 + 40, cy = H / 2 + 40;
      out.push(S({ k: 'ellipse', x: cx - R, y: cy - R, w: R * 2, h: R * 2, fill: c.hi }));
      out.push(S({ k: 'ellipse', x: cx - R - 70, y: 40, w: 150, h: 150, fill: c.hi2 || a3 }));
      const L0 = G(0, 6);
      out.push(...kicker(ctx, X0, GTOP + 6, { w: L0.w, style: 'text' }));
      out.push(...title(ctx, X0, 170, L0.w, 330, { max: 84, min: 44, va: 'bottom', lh: 1.04 }));
      out.push(...para(ctx, X0, 520, L0.w - 40, 72, 'subtitle', { s: 19 }));
      metaCol(G(8, 4).x, GBOT - 46, G(8, 4).w, pc.ink);
    } else if (v === 3) { // 위는 큰 제목, 아래는 컬러 바닥
      const by = 452;
      out.push(S({ x: 0, y: by, w: W, h: H - by, fill: c.hi }));
      out.push(...kicker(ctx, X0, GTOP + 6, { w: G(0, 8).w, style: 'text' }));
      out.push(...title(ctx, X0, 110, G(0, 11).w, 300, { max: 104, min: 52, va: 'bottom', lh: 1.02 }));
      out.push(...para(ctx, X0, by + 48, G(0, 6).w, 90, 'subtitle', { s: 20, c: pc.ink }));
      meta.slice(0, 3).forEach((m, i) => { const g = G(6 + i * 2, 2); out.push(T({ x: g.x, y: H - 86, w: g.w + GUT, h: 40, text: m, s: 17, wt: i === 0 ? 700 : 500, c: pc.ink, lh: 1.3 })); });
    } else if (v === 4) { // 왼쪽 세로 컬러 블록 3개
      const pw = gx(4) - GUT / 2, ws = [0.5, 0.3, 0.2], cols = [c.hi, c.hi2 || a3, a3];
      let x = 0; ws.forEach((r, i) => { out.push(S({ x, y: 0, w: pw * r + 1, h: H, fill: cols[i] })); x += pw * r; });
      const R0 = G(5, 7);
      out.push(...kicker(ctx, R0.x, GTOP + 6, { w: R0.w, style: 'text' }));
      out.push(...title(ctx, R0.x, 150, R0.w, 320, { max: 80, min: 42, va: 'bottom', lh: 1.04 }));
      out.push(...para(ctx, R0.x, 490, R0.w, 72, 'subtitle', { s: 19 }));
      metaCol(R0.x, GBOT - 46, R0.w, c.muted);
    } else if (v === 5) { // 점으로 그린 상승 막대
      const A = G(7, 5), cols = 9, rows = 9, gap = (A.w - 0) / cols, d = Math.min(18, gap * 0.42), hs = [2, 3, 3, 4, 5, 5, 6, 8, 9];
      const top = GBOT - rows * gap;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const on = rows - j <= hs[i], last = i === cols - 1;
        out.push(S({ k: 'ellipse', x: A.x + i * gap + (gap - d) / 2, y: top + j * gap + (gap - d) / 2, w: d, h: d, fill: on ? (last ? (c.hi2 || c.hi) : c.hi) : tint(ctx, 0.14), keep: true }));
      }
      const L0 = G(0, 6);
      out.push(...kicker(ctx, X0, GTOP + 6, { w: L0.w, style: 'text' }));
      out.push(...title(ctx, X0, 150, L0.w, 330, { max: 80, min: 42, va: 'bottom', lh: 1.04 }));
      out.push(...para(ctx, X0, 500, L0.w, 72, 'subtitle', { s: 19 }));
      metaCol(X0, GBOT - 46, L0.w, c.muted);
    } else { // 아래에서 올라오는 아치 창 3개
      const k = 3, aw = (CW - GUT * 2) / k, hs = [300, 380, 250], cols = [c.hi, c.hi2 || a3, a3];
      for (let i = 0; i < k; i++) out.push(S({ k: 'arch', x: X0 + i * (aw + GUT), y: H - hs[i], w: aw, h: hs[i] + 2, fill: cols[i] }));
      out.push(...kicker(ctx, X0, GTOP + 6, { w: G(0, 7).w, style: 'text' }));
      metaCol(G(8, 4).x, GTOP + 4, G(8, 4).w, c.muted, 'right');
      out.push(...title(ctx, X0, 100, G(0, 11).w, 220, { max: 84, min: 44, va: 'bottom', lh: 1.02 }));
    }
    return out;
  });

  // 자동 선택 때 고르는 구성: 구조가 서로 다른 것 위주
  L.cover.autoPick = [17, 18, 19, 20, 21, 22, 23, 14, 15, 16];
  L.agenda.autoPick = [9, 10, 0, 3];
  L.section.autoPick = [8, 9, 10, 0, 5];

  // helpers exported for the renderer
  SF.lx = { footer, X0, X1, CW };
  SF.lh = { T, S, title, para, kicker, header, card, img, icon, items, num, split, def, extend, G, gx, colsOf, colBlock, GTOP, GBOT, GUT, GCW, gy, GRH, X0, X1, CW, W, H, L };
})();
