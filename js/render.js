/* Slide Form — rhythm engine + HTML renderer (nodes → DOM string), charts, tables, placeholders */
(function () {
  const SF = window.SF, W = SF.W, H = SF.H;
  SF.assets = SF.assets || {}; // id → dataURL
  SF.monoFont = "'IBM Plex Mono', ui-monospace, monospace";

  /* ---------------- rhythm engine ----------------
     Turns 'auto' choices into concrete tone / variant / bg / decor so 200 slides never feel templated. */
  SF.bandBgs = ['ruleTop', 'bandTop', 'topband', 'paperband', 'sidebar', 'blockR', 'blockB', 'splitV'];
  SF.slideRoles = { cover: '표지·마무리', section: '간지', content: '본문', statement: '강조 문장' };
  SF.roleSamples = { cover: 'cover', section: 'section', content: 'cards', statement: 'statement' };
  SF.slideRole = function (layout) {
    const lay = SF.layouts[layout] || {};
    if (layout === 'cover' || layout === 'closing') return 'cover';
    return lay.role === 'section' ? 'section' : lay.role === 'statement' ? 'statement' : 'content';
  };
  SF.resolveDeck = function (deck) {
    if (deck.theme && deck.theme.customPalettes) SF.registerPalettes(deck.theme.customPalettes);
    const th = deck.theme, mood = SF.moods[th.mood] || SF.moods.minimal;
    const counts = {}, out = [];
    let prev = null, contentN = 0, stmtN = 0;
    const stmtCycle = { minimal: ['dark', 'soft'], editorial: ['soft', 'dark'], bold: ['brand', 'dark'], gradient: ['dark', 'soft', 'brand'], tech: ['dark', 'brand'], soft: ['soft', 'brand'], corporate: ['brand', 'soft'], playful: ['brand', 'soft'], luxe: ['dark', 'soft'], magazine: ['dark', 'brand'] }[th.mood] || ['dark', 'soft'];
    deck.slides.forEach((s, i) => {
      const lay = SF.layouts[s.layout] || SF.layouts.statement;
      const seed = SF.hash(s.id + ':' + (s.mix || 0));
      // 테마의 장표 종류별 기본값(표지·간지·본문·강조 문장). 장표 세부에서 고른 값이 있으면 그것이 우선
      const role = SF.slideRole(s.layout), rr = (th.roles && th.roles[role]) || {}, rv = k => rr[k] && rr[k] !== 'auto' ? rr[k] : null;
      let tone = s.tone && s.tone !== 'auto' ? s.tone : rv('tone');
      if (!tone) {
        if (s.layout === 'cover' || s.layout === 'closing') tone = mood.cover;
        else if (lay.role === 'section') tone = mood.section;
        else if (lay.role === 'statement') tone = stmtCycle[stmtN++ % stmtCycle.length];
        else { contentN++; tone = th.rhythm !== false && contentN % 6 === 0 ? (mood.cover === 'light' ? 'soft' : 'soft') : (th.baseTone || 'light'); }
        if (['cover', 'closing'].includes(s.layout) && th.baseTone === 'dark' && tone === 'light') tone = 'dark';
        if (lay.role === 'content' && th.baseTone === 'dark' && tone === 'light') tone = 'dark';
      }
      const nv = lay.autoVariants || lay.variants.length;
      const k = (counts[s.layout] = (counts[s.layout] || 0) + 1) - 1;
      let v;
      if (s.variant != null && s.variant !== 'auto') v = Math.min(lay.variants.length - 1, +s.variant);
      else {
        const okv = i2 => !lay.ok || lay.ok(s.content || {}, i2);
        v = (seed % nv + k) % nv;
        for (let t = 0; t < nv && !okv(v); t++) v = (v + 1) % nv;
        if (prev && prev.layout === s.layout && prev.v === v && nv > 1 && okv((v + 1) % nv)) v = (v + 1) % nv;
        if (lay.autoPick) { const P = lay.autoPick.filter(okv); if (P.length) { v = P[(seed % P.length + k) % P.length]; if (prev && prev.layout === s.layout && prev.v === v && P.length > 1) v = P[(P.indexOf(v) + 1) % P.length]; } }
      }
      let list = mood[tone] || mood.light;
      // 테마에서 '배경 띠·선'을 끄면 상단 룰·컬러 밴드·블록처럼 선이나 띠가 생기는 배경을 빼고 고름
      if (th.bands === false) { const nb = list.filter(k => !SF.bandBgs.includes(k)); list = nb.length ? nb : ['solid']; }
      let bg = s.bg && s.bg !== 'auto' ? s.bg : rv('bg') || list[(seed >>> 4) % list.length];
      if ((!s.bg || s.bg === 'auto') && !rv('bg') && prev && prev.bg === bg && prev.tone === tone && list.length > 1) bg = list[(list.indexOf(bg) + 1) % list.length];
      let decor = s.decor && s.decor !== 'auto' ? s.decor : (lay.noDecor ? 'none' : rv('decor') || mood.decor[(seed >>> 7) % mood.decor.length]);
      // frame (화면 틀) — auto only on content slides, never twice in a row
      // deck default is 기본 (none); 'mix' lets the style rotate frames on content slides
      const tf = th.frame || 'none', frames = tf === 'mix' ? (SF.moodFrames[th.mood] || ['none']) : [tf];
      const framable = (lay.role === 'content' || lay.role === 'statement') && !lay.noFrame;
      let frame = s.frame && s.frame !== 'auto' ? s.frame : rv('frame') || (framable ? frames[(seed >>> 10) % frames.length] : 'none');
      if ((!s.frame || s.frame === 'auto') && !rv('frame') && tf === 'mix' && prev && prev.frame === frame && frame !== 'none') frame = 'none';
      const card = s.card && s.card !== 'auto' ? s.card : (th.card && th.card !== 'auto' ? th.card : mood.card);
      const r = { layout: s.layout, tone, v, bg, decor, frame, card, seed, palette: s.palette || th.palette };
      out.push(r); prev = r;
    });
    return out;
  };

  /* 화면 틀: wraps any layout without touching it (content is scaled into the frame). */
  SF.frameKinds = { none: '기본', panel: '카드 패널', border: '테두리', side: '사이드 컬러', bar: '상단 컬러 바' };
  SF.cardKinds = { fill: '채움', panel: '흰 패널', outline: '외곽선', line: '가는 선', rule: '굵은 선', glass: '유리' };
  SF.moodFrames = { report: ['none', 'none', 'none', 'panel'], swiss: ['none', 'none', 'border'], office: ['none', 'panel', 'panel'], minimal: ['none', 'none', 'border'], editorial: ['none', 'border'], bold: ['none', 'side'], gradient: ['none', 'panel', 'panel'], tech: ['none', 'border'], soft: ['none', 'panel'], corporate: ['none', 'bar', 'side'], playful: ['none', 'panel'], luxe: ['none', 'border'], magazine: ['none', 'side'], nordic: ['none', 'panel'], clean: ['none', 'border'], paperNote: ['none', 'border'], heritage: ['none', 'border'], earth: ['none', 'panel'], pop: ['none', 'side'], neon: ['none', 'border'], blueprint: ['none', 'border'], dawn: ['none', 'panel'], poster: ['none', 'bar'] };
  SF.textSizes = [[0.8, '아주 작게'], [0.9, '작게'], [1, '기본'], [1.1, '크게'], [1.2, '아주 크게']];
  function frameSpec(kind, ctx) {
    const c = ctx.c, r = ctx.res, rad = ctx.mood.radius ? Math.max(ctx.mood.radius, 14) : 0;
    const accent = SF.contrast(c.hi, c.bg) > 1.6 ? c.hi : c.ink;
    if (kind === 'panel') {
      const under = [];
      if (['solid', 'bandTop', 'ruleTop', 'topband', 'sidebar'].includes(r.bg) || !SF.bgKinds[r.bg]) {
        const outer = r.tone === 'light' || r.tone === 'soft' ? SF.mix(c.bg, c.ink, 0.07) : SF.mix(c.bg, '#000000', r.tone === 'brand' ? 0.2 : 0.4);
        under.push({ t: 'shape', k: 'rect', x: 0, y: 0, w: W, h: H, fill: outer });
      }
      under.push({ t: 'shape', k: rad ? 'round' : 'rect', r: rad, x: 36, y: 26, w: W - 72, h: H - 52, fill: c.bg, stroke: c.darkBg ? null : c.line, sw: 1 });
      return { under, sc: 0.9, dx: 0, dy: 0 };
    }
    if (kind === 'border') return { under: [{ t: 'shape', k: 'rect', x: 26, y: 26, w: W - 52, h: H - 52, fill: null, stroke: SF.mix(c.line, c.ink, 0.3), sw: 1 }], sc: 0.94, dx: 0, dy: 0 };
    if (kind === 'side') return { under: [{ t: 'shape', k: 'rect', x: 0, y: 0, w: 40, h: H, fill: accent }], sc: 0.94, dx: 22, dy: 0 };
    if (kind === 'bar') return { under: [{ t: 'shape', k: 'rect', x: 0, y: 0, w: W, h: 12, fill: accent }], sc: 0.96, dx: 0, dy: 8 };
    return null;
  }
  // 제목 스타일: the main title node gets a mark or colour, without touching layouts
  function titleStyle(nodes, ctx) {
    const st = ctx.theme.titleStyle, c = ctx.c;
    if (st !== 'bar' && st !== 'color') return nodes;
    const i = nodes.findIndex(n => n.t === 'text' && n.field === 'title');
    if (i < 0) return nodes;
    const n = nodes[i];
    if (n.c !== c.ink) return nodes; // titles on images/colour blocks keep their colour
    if (st === 'color') {
      const col = SF.contrast(c.hi, c.bg) >= 3 ? c.hi : c.ink;
      return nodes.map((m, j) => j === i ? Object.assign({}, m, { c: col }) : m);
    }
    if (n.al !== 'left' || n.x < 60) return nodes;
    const fp = ctx.fp, lines = SF.lines(n.text, fp.head, n.s, fp.hw, n.w * 0.97, n.ls), th = Math.min(n.h, lines * n.s * n.lh);
    const top = n.va === 'bottom' ? n.y + n.h - th : n.va === 'middle' ? n.y + (n.h - th) / 2 : n.y;
    const bar = { t: 'shape', k: 'rect', x: n.x - 26, y: top + n.s * n.lh * 0.12, w: 6, h: n.s * n.lh * 0.76, fill: c.hi };
    return [...nodes.slice(0, i), bar, ...nodes.slice(i)];
  }
  function scaleNode(n, sc, dx, dy) {
    const m = Object.assign({}, n);
    m.x = W / 2 + (n.x - W / 2) * sc + dx; m.y = H / 2 + (n.y - H / 2) * sc + dy; m.w = n.w * sc; m.h = n.h * sc;
    if (n.s) m.s = n.s * sc; if (n.r) m.r = n.r * sc; if (n.t === 'line' && n.sw) m.sw = n.sw * sc;
    return m;
  }

  /* 정보 밀도·보이는 요소에 따라 내용을 덜어냄 (원본 내용은 그대로) */
  const LOW_TRIM = ['agenda', 'bullets', 'cards', 'features', 'process', 'timeline', 'stats'];
  SF.filterContent = function (d, th, layout) {
    const sh = th.show || {}, low = th.density === 'low' && LOW_TRIM.includes(layout);
    if (sh.kicker !== false && sh.subtitle !== false && !low) return d;
    const o = Object.assign({}, d);
    if (sh.kicker === false) delete o.kicker;
    if (sh.subtitle === false || low) delete o.subtitle;
    if (low && Array.isArray(o.items)) o.items = o.items.map(it => Object.assign({}, it, { body: '' }));
    return o;
  };
  SF.titleStyles = { plain: '기본', bar: '포인트 바', color: '컬러 제목', light: '가는 제목', serif: '명조 제목' };
  SF.densityKinds = { low: '낮음 · 핵심만 크게', normal: '보통', high: '높음 · 많이 담기' };
  SF.kickerKinds = { auto: '스타일 따름', pill: '알약', line: '선 + 글자', index: '번호', plain: '작은 글자', mono: '모노', text: '대문자 라벨' };
  SF.radiusKinds = { auto: '스타일 따름', square: '각진', round: '둥근', pill: '아주 둥근' };
  SF.numPosKinds = { br: '오른쪽 아래', bl: '왼쪽 아래', bc: '가운데 아래', tr: '오른쪽 위', none: '없음' };
  SF.srcPosKinds = { bl: '왼쪽 아래', br: '오른쪽 아래', tr: '오른쪽 위' };

  SF.ctxFor = function (deck, i, res, contentOverride) {
    const s = deck.slides[i], r = res[i], th = deck.theme;
    const fp = SF.effectiveFonts(th, s.fonts);
    const lay = SF.layouts[s.layout] || SF.layouts.statement;
    const mood = Object.assign({}, SF.moods[th.mood] || SF.moods.minimal, r.card ? { card: r.card } : {});
    if (th.kicker && th.kicker !== 'auto') mood.kicker = th.kicker;
    if (th.radius && th.radius !== 'auto') mood.radius = { square: 0, round: 12, pill: 26 }[th.radius] ?? mood.radius;
    if (th.titleStyle === 'serif') Object.assign(fp, { head: "'Noto Serif KR'", hw: 700, track: -0.035, upper: false, pptHead: 'Noto Serif KR', sz: 0.94 });
    if (th.titleStyle === 'light') fp.hw = Math.min(fp.hw, 400);
    const dens = { low: 1.1, high: 0.88 }[th.density] || 1;
    // 간지 진행 표시용: 덱 안의 간지 목록과 지금 간지의 순서
    const secList = deck.slides.filter(x => x.layout === 'section'), secs = secList.map(x => (x.content && x.content.title) || ''), secIdx = secList.indexOf(s);
    const ts = (+s.ts || 1) * (+th.tsz || 1) * (mood.tsz || 1) * dens;
    return {
      c: SF.colors(r.palette, r.tone), theme: th, mood, fp, ts, noIcons: th.show && th.show.icons === false,
      d: SF.filterContent(contentOverride || s.content || {}, th, s.layout), v: r.v, k: (th.textScale || 1.3) * ts, kt: 1.15, seed: r.seed, num: i + 1, total: deck.slides.length,
      noFooter: lay.noFooter || s.noFooter, layout: lay, res: r, slide: s, secs, secIdx: secIdx < 0 ? 0 : secIdx
    };
  };

  /* Build every node for a slide: decor (behind) + layout + footer. */
  SF.dataMarkLayouts = ['funnel', 'rank', 'share', 'change', 'target', 'scatter', 'radar', 'stakeholder', 'problem', 'mindmap'];
  SF.isAccentMark = function (n) {
    if (n.t !== 'shape' || n.keep || n.field || n.stroke || !n.fill || (n.k && n.k !== 'rect' && n.k !== 'round')) return false;
    return (n.h >= 1 && n.h <= 6 && n.w >= 12 && n.w <= 120) || (n.w >= 3 && n.w <= 8 && n.h >= 24 && n.h <= 520);
  };
  /* 시각 보정 정렬: 글자 상자 대신 실제 잉크 경계를 기준선에 맞춤
     - 왼쪽 정렬: 첫 글자의 왼쪽 여백만큼 당김(큰 숫자·제목이 작은 라벨과 같은 선에 서도록)
     - 오른쪽 정렬: 마지막 글자의 오른쪽 여백과 자간 꼬리만큼 밂 */
  SF.opticalAlign = function (n, fp) {
    if (n.t !== 'text' || n.noOptical || !n.text || n.al === 'center' || n.al === 'justify') return n;
    const txt = String(n.up ? String(n.text).toUpperCase() : n.text).trim(); if (!txt) return n;
    const famN = n.f === 'head' ? fp.head : n.f === 'mono' ? SF.monoFont : fp.body, k = n.s / 100;
    let dx = 0;
    if (n.al === 'right') {
      const lastLine = txt.split('\n').pop(), ch = [...lastLine].pop();
      const b = SF.inkBox(ch, famN, n.wt); dx = (b.w - b.r) * k + (n.ls || 0) * n.s;
    } else {
      const ch = [...txt][0], b = SF.inkBox(ch, famN, n.wt); dx = b.l * k; // l<0: 잉크가 기준점보다 오른쪽에서 시작
    }
    dx = Math.max(-0.14 * n.s, Math.min(0.14 * n.s, dx));
    if (Math.abs(dx) < 0.4) return n;
    return n.al === 'right' ? Object.assign({}, n, { w: n.w + dx }) : Object.assign({}, n, { x: n.x + dx, w: n.w - dx });
  };
  SF.buildSlide = function (deck, i, res, contentOverride) {
    const ctx = SF.ctxFor(deck, i, res, contentOverride), lay = ctx.layout, s = deck.slides[i];
    let nodes = [];
    try { nodes = lay.render(ctx) || []; } catch (e) { console.error('layout error', s.layout, e); nodes = []; }
    if (s.flip && lay.flip) nodes = nodes.map(n => Object.assign({}, n, { x: W - n.x - n.w }, n.t === 'line' ? { dir: n.dir === 'up' ? 'down' : 'up' } : {}));
    if (ctx.ts < 1) nodes = nodes.map(n => n.t === 'text' && !n.fit ? Object.assign({}, n, { s: n.s * ctx.ts }) : n);
    // 키가 큰 제목 서체(명조·IBM Plex)를 따로 고른 경우 제목 글자를 조금 줄여 상자 안에 맞춤
    if (ctx.fp.sz && ctx.fp.sz < 1) nodes = nodes.map(n => n.t === 'text' && n.f === 'head' ? Object.assign({}, n, { s: n.s * ctx.fp.sz }) : n);
    nodes = titleStyle(nodes, ctx);
    // 라벨·제목 옆 짧은 강조 선(가로·세로)은 기본으로 그리지 않음. 테마 만들기 › 보이는 요소 '강조 선'으로 켬
    // 막대·축·연결선처럼 짧은 도형이 데이터인 레이아웃은 건드리지 않음
    if (!ctx.theme.accentLines && !SF.dataMarkLayouts.includes(s.layout)) nodes = nodes.filter(n => !SF.isAccentMark(n));
    nodes = nodes.map(n => SF.opticalAlign(n, ctx.fp));
    let deco = SF.decorNodes(ctx.res.decor, ctx);
    if (ctx.res.frame === 'panel') deco = deco.filter(n => n.t !== 'glow'); // glows would spill past the panel edge
    const foot = SF.lx.footer(ctx);
    const layers = SF.bgLayers(ctx.res.bg, ctx.c, ctx.seed);
    let all = [...deco, ...nodes, ...foot];
    // 여백형 스타일: 장표 전체를 안쪽으로 모아 넓은 여백을 만듦
    if (ctx.mood.space && ctx.mood.space < 1) all = all.map(n => scaleNode(n, ctx.mood.space, 0, 0));
    const fr = frameSpec(ctx.res.frame, ctx);
    if (fr) all = [...fr.under, ...all.map(n => scaleNode(n, fr.sc, fr.dx, fr.dy))];
    const graphics = (Array.isArray(s.graphics) ? s.graphics : []).map(item => SF.graphicNodes(item, ctx));
    return { ctx, layers, nodes: [...all, ...graphics.flat()], graphics };
  };

  /* ---------------- placeholder art (no image yet) ---------------- */
  SF.phLayers = function (pal, seed, w, h) {
    const r = SF.rng(seed * 13 + 5), base = SF.mix(pal[3], pal[2] || pal[0], 0.55);
    const L = [{ t: 'fill', c: base }];
    const cs = [pal[0], pal[1], pal[2]];
    for (let i = 0; i < 3; i++) L.push({ t: 'radial', x: r(), y: r(), r: Math.max(w, h) * (0.55 + r() * 0.4), c: cs[i], a: 0.75 });
    L.push({ t: 'noise', a: 0.06 });
    return L;
  };

  /* ---------------- HTML renderer ---------------- */
  const px = v => (Math.round(v * 100) / 100) + 'px';
  const box = n => `left:${px(n.x)};top:${px(n.y)};width:${px(n.w)};height:${px(n.h)};`;
  function fam(n, fp) { return n.f === 'head' ? fp.head : n.f === 'mono' ? SF.monoFont : fp.body; }

  function textHTML(n, fp) {
    const jc = n.va === 'middle' ? 'center' : n.va === 'bottom' ? 'flex-end' : 'flex-start';
    const st = box(n) + `font-family:${fam(n, fp)},'Pretendard','Apple SD Gothic Neo',sans-serif;font-size:${px(n.s)};font-weight:${n.wt};line-height:${n.lh};letter-spacing:${n.ls || 0}em;color:${n.c};text-align:${n.al};justify-content:${jc};` + (n.up ? 'text-transform:uppercase;' : '') + (n.it ? 'font-style:italic;' : '') + (n.op != null ? `opacity:${n.op};` : '');
    let inner;
    if (n.bullets) inner = String(n.text).split('\n').filter(l => l.trim()).map(l => `<span class="sf-bl">${SF.esc(l.replace(/^[-•·]\s*/, ''))}</span>`).join('');
    else inner = SF.esc(n.text);
    return `<div class="sf-n sf-t${n.deco ? ' sf-deco' : ''}"${n.field ? ` data-field="${n.field}"` : ''} style="${st}"><div class="sf-ti">${inner}</div></div>`;
  }
  function shapeCSS(n) {
    const fill = n.fill ? SF.rgba(n.fill, n.a == null ? 1 : n.a) : 'transparent';
    let st = box(n) + `background:${fill};`;
    if (n.stroke) st += `box-shadow:inset 0 0 0 ${n.sw || 1}px ${SF.rgba(n.stroke, n.sa == null ? 1 : n.sa)};`;
    const k = n.k;
    if (k === 'round') st += `border-radius:${px(Math.min(n.r || 12, n.w / 2, n.h / 2))};`;
    if (k === 'ellipse') st += 'border-radius:50%;';
    if (k === 'arch') st += `border-radius:${px(n.w / 2)} ${px(n.w / 2)} 0 0;`;
    const d = n.h / 2;
    if (k === 'chevron') st += `clip-path:polygon(0 0, calc(100% - ${d}px) 0, 100% 50%, calc(100% - ${d}px) 100%, 0 100%, ${d}px 50%);`;
    if (k === 'homePlate') st += `clip-path:polygon(0 0, calc(100% - ${d}px) 0, 100% 50%, calc(100% - ${d}px) 100%, 0 100%);`;
    if (k === 'star4') st += 'clip-path:polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%);';
    if (k === 'tri') st += 'clip-path:polygon(50% 0, 100% 100%, 0 100%);';
    return st;
  }
  function iconSVG(name, color, sw) {
    const p = (window.SF_ICONS || {})[name] || '';
    return `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="${color}" stroke-width="${sw || 1.8}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  }
  SF.iconSVG = iconSVG;
  function maskCSS(n) {
    if (n.mask === 'circle') return 'border-radius:50%;';
    if (n.mask === 'arch') return `border-radius:${px(n.w / 2)} ${px(n.w / 2)} 0 0;`;
    if (n.mask === 'round') return `border-radius:${px(n.r || 16)};`;
    return '';
  }
  function imageHTML(n) {
    const src = n.src && SF.assets[n.src];
    const fld = n.field ? ` data-field="${n.field}" data-img="1"` : '';
    if (src) return `<div class="sf-n sf-img"${fld} style="${box(n)}${maskCSS(n)}background:url('${src}') center/cover no-repeat;"></div>`;
    const L = SF.phLayers(n.pal, n.seed, n.w, n.h), css = SF.bgCSS(L);
    const s = Math.min(48, Math.max(24, Math.min(n.w, n.h) * 0.12));
    return `<div class="sf-n sf-img sf-ph"${fld} style="${box(n)}${maskCSS(n)}background-color:${css.color};background-image:${css.image};background-size:${css.size};background-position:${css.position};background-repeat:${css.repeat};"><div class="sf-noise" style="background-image:url(${css.noise ? css.noise.url : ''});opacity:${css.noise ? css.noise.a * 3 : 0}"></div><div class="sf-ph-i" style="width:${s}px;height:${s}px${n.w >= 1000 ? ';position:absolute;top:36px;right:40px' : ''}">${iconSVG('image', 'rgba(255,255,255,.85)', 1.5)}</div></div>`;
  }

  // 선: x,y,w,h 상자의 대각선(dir 'down' = 왼쪽 위→오른쪽 아래, 'up' = 왼쪽 아래→오른쪽 위)
  SF.lineEnds = n => { const e = n.dir === 'up' ? [n.x, n.y + n.h, n.x + n.w, n.y] : [n.x, n.y, n.x + n.w, n.y + n.h]; return n.rev ? [e[2], e[3], e[0], e[1]] : e; };
  SF.lineHTML = function (n) {
    const [x1, y1, x2, y2] = SF.lineEnds(n), sw = n.sw || 1.5;
    const mk = n.head ? `<defs><marker id="ah${Math.round(x1)}_${Math.round(y1)}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="${Math.max(5, 9 - sw)}" markerHeight="${Math.max(5, 9 - sw)}" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${n.c}"/></marker></defs>` : '';
    return `<svg class="sf-n" style="left:0;top:0;width:${W}px;height:${H}px;overflow:visible;pointer-events:none" viewBox="0 0 ${W} ${H}">${mk}<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${n.c}" stroke-width="${sw}"${n.a != null ? ` stroke-opacity="${n.a}"` : ''}${n.dash ? ` stroke-dasharray="${n.dash}"` : ''} stroke-linecap="round"${n.head ? ` marker-end="url(#ah${Math.round(x1)}_${Math.round(y1)})"` : ''}/></svg>`;
  };
  SF.nodeHTML = function (n, fp) {
    switch (n.t) {
      case 'text': return textHTML(n, fp);
      case 'shape': return `<div class="sf-n${n.deco ? ' sf-deco' : ''}" style="${shapeCSS(n)}"></div>`;
      case 'glow': return `<div class="sf-n sf-deco" style="${box(n)}background:radial-gradient(closest-side, ${SF.rgba(n.c, n.a)}, ${SF.rgba(n.c, 0)});"></div>`;
      case 'grad': return `<div class="sf-n" style="${box(n)}background:linear-gradient(${n.angle}deg, ${n.stops.map(s => SF.rgba(s[0], s[1]) + ' ' + s[2] * 100 + '%').join(',')});"></div>`;
      case 'icon': return `<div class="sf-n" style="${box(n)}">${iconSVG(n.name, n.c, n.sw)}</div>`;
      case 'image': return imageHTML(n);
      case 'chart': return `<div class="sf-n sf-chart" data-field="${n.field || 'chart'}" style="${box(n)}">${SF.chartSVG(n)}</div>`;
      case 'table': return SF.tableHTML(n);
      case 'line': return SF.lineHTML(n);
    }
    return '';
  };

  SF.slideHTML = function (deck, i, res, opts) {
    opts = opts || {};
    const b = opts.built || SF.buildSlide(deck, i, res, opts.content);
    const css = SF.bgCSS(b.layers);
    const fp = b.ctx.fp;
    let h = `<div class="sf-slide" data-i="${i}" style="width:${W}px;height:${H}px;background-color:${css.color};background-image:${css.image};background-size:${css.size};background-position:${css.position};background-repeat:${css.repeat};color:${b.ctx.c.ink};">`;
    if (css.noise) h += `<div class="sf-noise" style="background-image:url(${css.noise.url});opacity:${Math.min(1, css.noise.a * 2.2)}"></div>`;
    const count = b.graphics.reduce((total, nodes) => total + nodes.length, 0);
    for (const n of b.nodes.slice(0, b.nodes.length - count)) h += SF.nodeHTML(n, fp);
    b.graphics.forEach((nodes, i) => {
      if (!nodes.length) return;
      const inner = nodes.map(n => SF.nodeHTML(n, fp)).join('');
      if (!opts.editGraphics) { h += inner; return; }
      const bounds = SF.graphicBox(b.ctx.slide.graphics[i]);
      h += `<div class="graphic-layer" data-graphic-layer="${i}">${inner}<div class="graphic-grip" data-graphic-grip="${i}" style="${box(bounds)}"></div></div>`;
    });
    h += '</div>';
    return h;
  };

  /* ---------------- charts (SVG; PPTX uses native charts) ---------------- */
  function niceMax(v) { if (v <= 0) return 1; const e = Math.pow(10, Math.floor(Math.log10(v))); const m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e; }
  const fmt = v => (Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10) / 10).toLocaleString('ko-KR');
  SF.barPointColor = function (chart, colors, index, count) {
    const labels = chart.labels || [];
    const requested = chart.highlightLabel ? labels.indexOf(chart.highlightLabel) : -1;
    const highlight = requested >= 0 ? requested : count - 1;
    return index === highlight ? colors.hi : SF.mix(colors.hi, colors.bg, requested >= 0 ? 0.55 : 0.45);
  };

  SF.barCountScale = function (chart, values) {
    if (!['column', 'bar'].includes(chart.type) || !/^(명|건)$/.test(chart.unit) ||
        !values.every(v => Number.isInteger(v) && v >= 0)) return null;
    const max = Math.max(0, ...values);
    const step = Math.max(1, niceMax((max + 1) / 4));
    return { major: step, max: Math.max(4, Math.ceil((max + 1) / step)) * step };
  };

  SF.chartSVG = function (n) {
    const ch = n.chart || {}, c = n.c, w = n.w, h = n.h, fp = n.fp;
    const labels = ch.labels || [], series = (ch.series || []).filter(s => s && s.values);
    const font = `font-family:${fp.body},'Pretendard',sans-serif`;
    let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="overflow:visible;${font}">`;
    const cols = c.series;
    if (!series.length) return s + `<text x="${w / 2}" y="${h / 2}" text-anchor="middle" fill="${c.muted}" font-size="14">차트 데이터를 입력하세요</text></svg>`;
    if (ch.type === 'donut' || ch.type === 'pie') {
      const vals = series[0].values.map(v => Math.max(0, +v || 0)), tot = vals.reduce((a, b) => a + b, 0) || 1;
      const legendH = Math.min(labels.length, 6) * 26;
      const R = Math.min(w / 2, (h - legendH - 20) / 2) - 4, cx = w / 2, cy = R + 4, ir = ch.type === 'pie' ? 0 : R * 0.62;
      let a0 = -Math.PI / 2;
      vals.forEach((v, i) => {
        const a1 = a0 + (v / tot) * Math.PI * 2, large = a1 - a0 > Math.PI ? 1 : 0;
        const p = (r, a) => `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
        const col = cols[i % cols.length];
        if (v / tot >= 0.9999) s += `<circle cx="${cx}" cy="${cy}" r="${(R + ir) / 2}" fill="none" stroke="${col}" stroke-width="${R - ir}"/>`;
        else s += `<path d="M${p(R, a0)} A${R},${R} 0 ${large} 1 ${p(R, a1)} L${p(ir, a1)} ${ir ? `A${ir},${ir} 0 ${large} 0 ${p(ir, a0)}` : ''} Z" fill="${col}" stroke="${c.bg}" stroke-width="2"/>`;
        a0 = a1;
      });
      const mi = vals.indexOf(Math.max(...vals));
      if (ir) {
        s += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="${Math.round(R * 0.36)}" font-weight="800" fill="${c.ink}" style="font-family:${fp.head}">${Math.round(vals[mi] / tot * 100)}%</text>`;
        s += `<text x="${cx}" y="${cy + R * 0.3}" text-anchor="middle" font-size="14" fill="${c.muted}">${SF.esc(labels[mi] || '')}</text>`;
      }
      const ly = cy + R + 24;
      labels.slice(0, 6).forEach((l, i) => {
        const col = i % 2, row = Math.floor(i / 2), lx = col ? w / 2 + 10 : 10, yy = ly + row * 26;
        s += `<rect x="${lx}" y="${yy}" width="12" height="12" rx="3" fill="${cols[i % cols.length]}"/><text x="${lx + 20}" y="${yy + 11}" font-size="14" fill="${c.ink}">${SF.esc(l)} <tspan fill="${c.muted}">${Math.round(vals[i] / tot * 100)}%</tspan></text>`;
      });
      return s + '</svg>';
    }
    const legend = series.length > 1, horiz = ch.type === 'bar';
    const pt = legend ? 34 : 16, pb = 34, pr = 14;
    const labelWidth = horiz ? Math.max(0, ...labels.map(label => SF.measure(String(label), fp.body, 13, 400))) : 0;
    const pl = Math.min(w * 0.35, Math.max(48, Math.ceil(labelWidth) + 18));
    const pw = w - pl - pr, ph = h - pt - pb;
    const all = series.flatMap(x => x.values.map(v => +v || 0));
    const countScale = SF.barCountScale(ch, all);
    const ticks = countScale ? countScale.max / countScale.major : 4, mn0 = Math.min(...all), mx0 = Math.max(...all, 0);
    let min = 0;
    if ((ch.type === 'line') && mn0 > 0 && mn0 > mx0 * 0.4) { const st = niceMax((mx0 - mn0) / ticks * 1.2); min = Math.floor(mn0 / st) * st; }
    const max = countScale?.max ?? (min + niceMax(mx0 - min) > mx0 ? min + niceMax(mx0 - min) : niceMax(mx0));
    if (legend) series.forEach((se, i) => { const lx = w - (series.length - i) * 120; s += `<rect x="${lx}" y="4" width="12" height="12" rx="3" fill="${cols[i % cols.length]}"/><text x="${lx + 20}" y="15" font-size="13" fill="${c.ink}">${SF.esc(se.name || '')}</text>`; });
    if (ch.unit) s += `<text x="0" y="${pt - 12}" font-size="12" fill="${c.muted}">(${SF.esc(ch.unit)})</text>`;
    for (let t = 0; t <= ticks; t++) {
      const val = min + (max - min) * t / ticks;
      if (horiz) { const x = pl + pw * t / ticks; s += `<line x1="${x}" y1="${pt}" x2="${x}" y2="${pt + ph}" stroke="${c.line}"/><text x="${x}" y="${pt + ph + 22}" text-anchor="middle" font-size="12" fill="${c.muted}">${fmt(val)}</text>`; }
      else { const y = pt + ph - ph * t / ticks; s += `<line x1="${pl}" y1="${y}" x2="${pl + pw}" y2="${y}" stroke="${c.line}"/><text x="${pl - 10}" y="${y + 4}" text-anchor="end" font-size="12" fill="${c.muted}">${fmt(val)}</text>`; }
    }
    const nL = labels.length || series[0].values.length;
    if (ch.type === 'line' || ch.type === 'area') {
      const step = pw / Math.max(1, nL - 1);
      labels.forEach((l, i) => { s += `<text x="${pl + step * i}" y="${pt + ph + 22}" text-anchor="middle" font-size="13" fill="${c.muted}">${SF.esc(l)}</text>`; });
      series.forEach((se, si) => {
        const col = cols[si % cols.length];
        const pts = se.values.map((v, i) => [pl + step * i, pt + ph - ph * ((+v || 0) - min) / (max - min)]);
        if (ch.type === 'area') s += `<path d="M${pts[0][0]},${pt + ph} ${pts.map(p => 'L' + p.join(',')).join(' ')} L${pts[pts.length - 1][0]},${pt + ph} Z" fill="${col}" opacity="${si ? 0.18 : 0.28}"/>`;
        s += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${si ? 2.5 : 3.5}" stroke-linejoin="round" stroke-linecap="round" ${si ? 'stroke-dasharray="6 6"' : ''}/>`;
        if (!si) pts.forEach((p, i) => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${c.bg}" stroke="${col}" stroke-width="3"/>`; if (i === pts.length - 1) s += `<text x="${p[0]}" y="${p[1] - 14}" text-anchor="end" font-size="15" font-weight="800" fill="${col}">${fmt(+se.values[i])}</text>`; });
      });
      return s + '</svg>';
    }
    const gW = (horiz ? ph : pw) / nL, bw = Math.min(64, gW * 0.62 / series.length), off = (gW - bw * series.length) / 2;
    for (let i = 0; i < nL; i++) {
      const lab = labels[i] || '';
      if (horiz) s += `<text x="${pl - 10}" y="${pt + gW * i + gW / 2 + 4}" text-anchor="end" font-size="13" fill="${c.muted}">${SF.esc(lab)}</text>`;
      else s += `<text x="${pl + gW * i + gW / 2}" y="${pt + ph + 22}" text-anchor="middle" font-size="13" fill="${c.muted}">${SF.esc(lab)}</text>`;
      series.forEach((se, si) => {
        const v = +se.values[i] || 0, len = (horiz ? pw : ph) * v / max, col = series.length === 1 ? SF.barPointColor(ch, c, i, nL) : cols[si % cols.length];
        if (horiz) { const y = pt + gW * i + off + bw * si; s += `<rect x="${pl}" y="${y}" width="${Math.max(0, len)}" height="${bw - 3}" rx="3" fill="${col}"/>`; if (series.length === 1) s += `<text x="${pl + len + 8}" y="${y + bw / 2 + 3}" font-size="13" font-weight="700" fill="${c.ink}">${fmt(v)}</text>`; }
        else { const x = pl + gW * i + off + bw * si, y = pt + ph - len; s += `<rect x="${x}" y="${y}" width="${bw - 3}" height="${Math.max(0, len)}" rx="3" fill="${col}"/>`; if (series.length === 1) s += `<text x="${x + bw / 2 - 1.5}" y="${y - 8}" text-anchor="middle" font-size="14" font-weight="800" fill="${c.ink}">${fmt(v)}</text>`; }
      });
    }
    return s + '</svg>';
  };

  /* ---------------- table ---------------- */
  SF.tableGeom = function (n) {
    const rows = (n.rows || []).filter(r => r && r.length), nr = rows.length || 1, rh = Math.min(64, n.h / nr);
    return { rows, rh, cols: Math.max(1, ...rows.map(r => r.length)), fs: rh > 48 ? 16 : rh > 38 ? 15 : 13 };
  };
  SF.tableHTML = function (n) {
    const g = SF.tableGeom(n), c = n.c, fp = n.fp;
    let h = `<div class="sf-n sf-table" data-field="${n.field || 'table'}" style="${box(n)}height:auto;font-family:${fp.body},'Pretendard',sans-serif;"><table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:${g.fs}px;">`;
    g.rows.forEach((r, i) => {
      h += '<tr>';
      for (let j = 0; j < g.cols; j++) {
        const v = r[j] == null ? '' : r[j], head = i === 0;
        const st = `height:${g.rh}px;padding:0 16px;text-align:${j === 0 ? 'left' : 'left'};` + (head ? `background:${c.hi};color:${c.onHi};font-weight:800;` : `color:${j === 0 ? c.ink : c.muted};font-weight:${j === 0 ? 700 : 400};border-bottom:1px solid ${c.line};` + (i % 2 === 0 ? `background:${SF.rgba(c.surface, 0.55)};` : ''));
        h += `<td style="${st}">${SF.esc(v)}</td>`;
      }
      h += '</tr>';
    });
    return h + '</table></div>';
  };
})();
