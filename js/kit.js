/* Slide Form — 디자인 키트 확장: 정보 시각화·관계 구조·리서치·인사이트·에디토리얼·디자인 시스템·결과 검증
   모든 도형은 기본 요소(글자·사각형·원·선)로 그려서 PPTX·SVG·Figma에서 그대로 편집됨.
   배치는 12단 그리드(SF.grid)를 따름. */
(function () {
  const SF = window.SF, h = SF.lh;
  const { T, S, title, para, kicker, header, card, img, icon, items, num, def, G, gx, colsOf, GTOP, GBOT, GUT, GCW, X0, X1, CW, W, H } = h;
  const nv = v => { const m = String(v == null ? '' : v).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : 0; };
  const Ln = (x1, y1, x2, y2, o = {}) => Object.assign({ t: 'line', x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), dir: (x2 - x1) * (y2 - y1) < 0 ? 'up' : 'down', rev: x2 < x1 || (x2 === x1 && y2 < y1) }, o);
  const pct = (v, t) => (t ? Math.round(v / t * 1000) / 10 : 0);
  const fmt = v => { const r = Math.round(v * 10) / 10; return (Math.abs(r) >= 1000 ? r.toLocaleString('ko-KR') : String(r)); };
  const seriesCol = (ctx, i) => { const s = ctx.c.series; return i < s.length ? s[i] : SF.mix(s[i % s.length], ctx.c.bg, 0.35); };
  const onCol = fill => (SF.contrast('#FFFFFF', fill) >= 3 ? '#FFFFFF' : '#111111');
  // 상단 머리: 라벨 + 제목(+부제). 남은 영역의 시작 y를 돌려줌
  const top = (ctx, out, o = {}) => { const r = header(ctx, X0, GTOP, o.w || G(0, 10).w, { th: 64, max: 38, min: 24, subH: 46, sub: o.sub }); out.push(...r.nodes); return Math.max(r.y + (o.gap || 20), o.ymin || 190); };
  const label = (ctx, x, y, w, text, o = {}) => T(Object.assign({ x, y, w, h: o.h || 22, text: String(text || ''), s: o.s || 14, wt: o.wt || 600, c: o.c || ctx.c.ink, al: o.al || 'left', va: o.va || 'top', lh: 1.35 }, o.field ? { field: o.field } : {}, o.extra || {}));
  const vfit = (ctx, text, w, h, max, min) => SF.fit(String(text || ''), ctx.fp.head, 800, w, h, max, min || 14, 1, -0.02);
  const bigVal = (ctx, x, y, w, hh, text, o = {}) => T({ x, y, w, h: hh, text: String(text || ''), f: 'head', s: vfit(ctx, text, w, hh, o.max || 40, o.min), wt: 800, c: o.c || ctx.c.ink, lh: 1, ls: -0.02, al: o.al || 'left', va: o.va || 'top', fit: 1, field: o.field });

  /* ======================= 정량 시각화 ======================= */
  const RANK_S = {
    kicker: '채널 분석', title: '신규 가입의 60%는 검색과 추천에서 나옵니다.', subtitle: '2026년 3분기 신규 가입자 유입 경로, 단위 %',
    source: '내부 유입 로그(2026. 7~9), 신규 가입자 n=12,480',
    items: [{ title: '검색', value: '34', body: '브랜드 키워드 비중 61%' }, { title: '지인 추천', value: '26', body: '추천 코드 사용 포함' }, { title: 'SNS', value: '18', body: '숏폼 콘텐츠 중심' }, { title: '제휴', value: '12', body: '카드사·통신사' }, { title: '오프라인', value: '7', body: '팝업 스토어 QR' }, { title: '기타', value: '3', body: '' }]
  };
  def('rank', {
    name: '크기 비교', group: '데이터', role: 'content',
    variants: ['가로 막대', '롤리팝', '도트 플롯', '픽토그램', '비례 원'],
    fields: ['kicker', 'title', 'subtitle', 'items', 'source'], itemFields: ['title', 'value', 'body', 'icon'], itemLabels: { title: '항목', value: '수치', body: '메모' }, min: 2, max: 8,
    sample: RANK_S,
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 2, v === 4 ? 6 : 8);
      const y0 = top(ctx, out), vals = list.map(it => nv(it.value)), mx = Math.max(...vals, 1);
      const order = vals.map((_, i) => i);
      if (v === 4) {
        const cs = colsOf(n), D = Math.min(200, cs[0].w), cy = y0 + (GBOT - y0 - 120) / 2;
        list.forEach((it, i) => {
          const d = Math.max(16, D * Math.sqrt(vals[i] / mx)), a = cs[i];
          out.push(S({ k: 'ellipse', x: a.x + (a.w - d) / 2, y: cy - d / 2, w: d, h: d, fill: i === 0 ? c.hi : SF.mix(c.hi, c.bg, 0.55) }));
          out.push(bigVal(ctx, a.x, cy + D / 2 + 14, a.w, 36, it.value, { max: 28, al: 'center', field: `items.${i}.value` }));
          out.push(label(ctx, a.x, cy + D / 2 + 54, a.w, it.title, { al: 'center', field: `items.${i}.title` }));
        });
        return out;
      }
      const rh = Math.min(62, (GBOT - y0) / n), lab = G(0, 3), bar = G(3, 8), valx = gx(11);
      if (v === 2) { out.push(S({ x: bar.x, y: y0, w: 1, h: rh * n, fill: c.line })); out.push(label(ctx, bar.x, GBOT - 2, 60, '0', { s: 11, c: c.muted })); out.push(label(ctx, bar.x + bar.w - 80, GBOT - 2, 80, fmt(mx), { s: 11, c: c.muted, al: 'right' })); }
      order.forEach(i => {
        const it = list[i], y = y0 + i * rh, cy = y + rh / 2, w = Math.max(4, bar.w * vals[i] / mx), hl = vals[i] === mx;
        out.push(T({ x: lab.x, y, w: lab.w, h: rh, text: it.title || '', s: 15, wt: 700, c: c.ink, va: 'middle', lh: 1.25, field: `items.${i}.title` }));
        if (v === 0) out.push(S({ x: bar.x, y: cy - rh * 0.26, w, h: rh * 0.52, fill: hl ? c.hi : SF.mix(c.hi, c.bg, 0.6) }));
        if (v === 1) { out.push(S({ x: bar.x, y: cy - 1, w, h: 2, fill: hl ? c.hi : c.muted })); out.push(S({ k: 'ellipse', x: bar.x + w - 9, y: cy - 9, w: 18, h: 18, fill: hl ? c.hi : c.muted })); }
        if (v === 2) { out.push(S({ x: bar.x, y: cy - 0.5, w: bar.w, h: 1, fill: c.line })); out.push(S({ k: 'ellipse', x: bar.x + w - 8, y: cy - 8, w: 16, h: 16, fill: hl ? c.hi : c.bg, stroke: c.hi, sw: 2 })); }
        if (v === 3) {
          const cnt = 10, on = Math.round(vals[i] / mx * cnt), s = Math.min(rh * 0.6, (bar.w - 9 * 10) / cnt), nm = (it.icon || 'user');
          for (let k = 0; k < cnt; k++) out.push({ t: 'icon', name: nm, x: bar.x + k * (s + 10), y: cy - s / 2, w: s, h: s, c: k < on ? (hl ? c.hi : c.ink) : c.line, sw: 2 });
        }
        out.push(T({ x: v === 0 || v === 1 ? Math.min(bar.x + w + 14, valx) : valx, y, w: GCW + 20, h: rh, text: it.value || '', f: 'head', s: 20, wt: 800, c: hl ? c.hi : c.ink, va: 'middle', lh: 1, field: `items.${i}.value` }));
      });
      return out;
    }
  });

  const SHARE_S = {
    kicker: '예산 구성', title: '예산의 3분의 2는 제작과 집행에 쓰입니다.', subtitle: '2027년 마케팅 예산 48억 원, 단위 %',
    source: '2027년 마케팅 예산안(초안)',
    items: [{ title: '콘텐츠 제작', value: '38', body: '영상·사진·카피' }, { title: '미디어 집행', value: '27', body: '검색·SNS·디지털 OOH' }, { title: '리서치', value: '15', body: '정량·정성 조사' }, { title: '개발', value: '12', body: '캠페인 페이지' }, { title: '운영', value: '8', body: '대행 수수료 포함' }]
  };
  function treemap(list, x, y, w, h) {
    if (list.length === 1) return [{ i: list[0].i, x, y, w, h }];
    const tot = list.reduce((a, b) => a + b.v, 0); let acc = 0, k = 0;
    while (k < list.length - 1 && acc + list[k].v <= tot / 2) acc += list[k++].v;
    if (k === 0) { acc = list[0].v; k = 1; }
    const A = list.slice(0, k), B = list.slice(k), r = acc / tot;
    return w >= h ? [...treemap(A, x, y, w * r, h), ...treemap(B, x + w * r, y, w * (1 - r), h)] : [...treemap(A, x, y, w, h * r), ...treemap(B, x, y + h * r, w, h * (1 - r))];
  }
  def('share', {
    name: '구성비', group: '데이터', role: 'content',
    variants: ['와플', '트리맵', '100% 누적 막대', '비율 카드'],
    fields: ['kicker', 'title', 'subtitle', 'items', 'source'], itemFields: ['title', 'value', 'body'], itemLabels: { title: '항목', value: '비율·수치', body: '메모' }, min: 2, max: 6,
    sample: SHARE_S,
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 2, 6);
      const y0 = top(ctx, out), vals = list.map(it => Math.max(0, nv(it.value))), tot = vals.reduce((a, b) => a + b, 0) || 1;
      const legend = (x, y, w, rh) => list.forEach((it, i) => {
        const yy = y + i * rh;
        out.push(S({ x, y: yy + 6, w: 14, h: 14, fill: seriesCol(ctx, i) }));
        out.push(T({ x: x + 26, y: yy, w: 90, h: 30, text: pct(vals[i], tot) + '%', f: 'head', s: 22, wt: 800, c: c.ink, lh: 1.1 }));
        out.push(label(ctx, x + 120, yy + 2, w - 120, it.title, { field: `items.${i}.title`, s: 15, wt: 700 }));
        if (it.body) out.push(label(ctx, x + 120, yy + 26, w - 120, it.body, { s: 13, wt: 400, c: c.muted, field: `items.${i}.body` }));
      });
      if (v === 0) {
        const area = Math.min(GBOT - y0, G(0, 5).w), gap = 5, s = (area - gap * 9) / 10;
        const cells = []; list.forEach((it, i) => { const k = Math.round(vals[i] / tot * 100); for (let j = 0; j < k; j++) cells.push(i); });
        for (let j = 0; j < 100; j++) { const col = j % 10, row = Math.floor(j / 10); out.push(S({ x: X0 + col * (s + gap), y: y0 + row * (s + gap), w: s, h: s, fill: cells[j] != null ? seriesCol(ctx, cells[j]) : c.line, k: ctx.mood.radius ? 'round' : 'rect', r: 3 })); }
        legend(gx(6), y0, G(6, 6).w, Math.min(76, (GBOT - y0) / n));
      } else if (v === 1) {
        const a = { x: X0, y: y0, w: CW, h: GBOT - y0 };
        const rects = treemap(list.map((it, i) => ({ i, v: vals[i] || 0.001 })).sort((p, q) => q.v - p.v), a.x, a.y, a.w, a.h);
        rects.forEach(r => {
          const it = list[r.i], fill = seriesCol(ctx, r.i), ink = onCol(fill);
          out.push(S({ x: r.x + 2, y: r.y + 2, w: r.w - 4, h: r.h - 4, fill }));
          if (r.w > 90 && r.h > 60) {
            out.push(T({ x: r.x + 18, y: r.y + 14, w: r.w - 36, h: 44, text: pct(vals[r.i], tot) + '%', f: 'head', s: Math.min(40, Math.max(18, r.h * 0.22)), wt: 800, c: ink, lh: 1 }));
            out.push(T({ x: r.x + 18, y: r.y + r.h - 40, w: r.w - 36, h: 24, text: it.title || '', s: 14, wt: 700, c: ink, lh: 1.3, field: `items.${r.i}.title` }));
          }
        });
      } else if (v === 2) {
        const by = y0 + 50, bh = 86; let x = X0;
        list.forEach((it, i) => {
          const w = CW * vals[i] / tot, fill = seriesCol(ctx, i);
          out.push(S({ x: x + 1, y: by, w: Math.max(1, w - 2), h: bh, fill }));
          if (w > 60) out.push(T({ x: x + 12, y: by + 12, w: w - 20, h: 30, text: pct(vals[i], tot) + '%', f: 'head', s: 22, wt: 800, c: onCol(fill), lh: 1 }));
          x += w;
        });
        const cs = colsOf(n), ly = by + bh + 40;
        list.forEach((it, i) => {
          const a = cs[i];
          out.push(S({ x: a.x, y: ly, w: a.w, h: 3, fill: seriesCol(ctx, i) }));
          out.push(label(ctx, a.x, ly + 16, a.w, it.title, { s: 15, wt: 700, field: `items.${i}.title` }));
          out.push(...para(ctx, a.x, ly + 44, a.w, GBOT - ly - 44, `items.${i}.body`, { s: 13.5 }));
        });
      } else {
        const per = n <= 3 ? n : Math.ceil(n / 2), rows = Math.ceil(n / per), cs = colsOf(per), rh = (GBOT - y0 - GUT * (rows - 1)) / rows;
        list.forEach((it, i) => {
          const a = cs[i % per], y = y0 + Math.floor(i / per) * (rh + GUT), cd = card(ctx, a.x, y, a.w, rh), p = cd.pad || 0, t = cd.top || p;
          out.push(...cd.nodes);
          out.push(bigVal(ctx, a.x + p, y + t, a.w - p * 2, 56, pct(vals[i], tot) + '%', { max: 48, c: i === 0 ? c.hi : cd.ink }));
          out.push(S({ x: a.x + p, y: y + t + 70, w: a.w - p * 2, h: 6, fill: c.line }));
          out.push(S({ x: a.x + p, y: y + t + 70, w: (a.w - p * 2) * vals[i] / tot, h: 6, fill: i === 0 ? c.hi : cd.ink }));
          out.push(label(ctx, a.x + p, y + t + 92, a.w - p * 2, it.title, { s: 15, wt: 700, c: cd.ink, field: `items.${i}.title` }));
          out.push(...para(ctx, a.x + p, y + t + 120, a.w - p * 2, Math.max(20, rh - t - 128 - p), `items.${i}.body`, { s: 13, c: cd.muted }));
        });
      }
      return out;
    }
  });

  def('change', {
    name: '전후 변화', group: '데이터', role: 'content',
    variants: ['슬로프 차트', '덤벨 차트', '전후 막대'],
    fields: ['kicker', 'title', 'subtitle', 'items', 'source'], itemFields: ['title', 'value', 'value2', 'body'], itemLabels: { title: '지표', value: '이전 값', value2: '이후 값', body: '메모' }, min: 2, max: 7,
    fieldLabels: { subtitle: '부제 (기간·단위)' },
    sample: {
      kicker: 'Before / After', title: '개편 후 다섯 지표 중 네 개가 올랐습니다.', subtitle: '2025 상반기 → 2026 상반기, 100점 만점',
      source: '고객 경험 정기 조사(반기), 각 n=1,000',
      items: [{ title: '전반 만족도', value: '62', value2: '78' }, { title: '재방문 의향', value: '48', value2: '66' }, { title: '탐색 용이성', value: '55', value2: '74' }, { title: '결제 편의', value: '70', value2: '72' }, { title: '고객 지원', value: '58', value2: '54' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 2, 7);
      const y0 = top(ctx, out), A = list.map(it => nv(it.value)), B = list.map(it => nv(it.value2));
      const all = [...A, ...B], lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.12 || 5;
      const vmin = Math.max(0, lo - pad), vmax = hi + pad;
      const up = i => B[i] >= A[i], col = i => (up(i) ? c.hi : c.muted), diff = i => { const d = Math.round((B[i] - A[i]) * 10) / 10; return (d > 0 ? '+' : '') + d; };
      const yr = (ctx.d.subtitle || '').split(/→|->/).map(s => s.split(',')[0].trim());
      if (v === 0) {
        const xa = gx(4), xb = gx(8) + GCW, top0 = y0 + 34, bot = GBOT - 10, sy = val => bot - (val - vmin) / (vmax - vmin) * (bot - top0);
        out.push(S({ x: xa, y: top0 - 10, w: 1, h: bot - top0 + 20, fill: c.line }), S({ x: xb, y: top0 - 10, w: 1, h: bot - top0 + 20, fill: c.line }));
        out.push(label(ctx, xa - 100, y0, 200, yr[0] || '이전', { s: 13, c: c.muted, al: 'center', wt: 700 }), label(ctx, xb - 100, y0, 200, yr[1] || '이후', { s: 13, c: c.muted, al: 'center', wt: 700 }));
        const spread = (ys) => { const o = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y); for (let k = 1; k < o.length; k++) if (o[k].y - o[k - 1].y < 26) o[k].y = o[k - 1].y + 26; const r = []; o.forEach(p => { r[p.i] = p.y; }); return r; };
        const la = spread(A.map(sy)), lb = spread(B.map(sy));
        list.forEach((it, i) => {
          out.push(Ln(xa, sy(A[i]), xb, sy(B[i]), { c: col(i), sw: up(i) ? 3 : 2 }));
          out.push(S({ k: 'ellipse', x: xa - 6, y: sy(A[i]) - 6, w: 12, h: 12, fill: col(i) }), S({ k: 'ellipse', x: xb - 6, y: sy(B[i]) - 6, w: 12, h: 12, fill: col(i) }));
          out.push(T({ x: X0, y: la[i] - 12, w: xa - X0 - 18, h: 24, text: `${it.title || ''}  ${it.value || ''}`, s: 14, wt: 600, c: c.ink, al: 'right', va: 'middle', lh: 1.2 }));
          out.push(T({ x: xb + 18, y: lb[i] - 12, w: X1 - xb - 18, h: 24, text: `${it.value2 || ''}  (${diff(i)})  ${it.title || ''}`, s: 14, wt: 700, c: col(i), va: 'middle', lh: 1.2 }));
        });
      } else {
        const rh = Math.min(64, (GBOT - y0 - 30) / n), lab = G(0, 3), bar = G(3, 7), dx = gx(10);
        const sx = val => bar.x + (val - (v === 2 ? 0 : vmin)) / (vmax - (v === 2 ? 0 : vmin)) * bar.w;
        out.push(S({ k: 'ellipse', x: bar.x, y: y0 + 4, w: 12, h: 12, fill: v === 2 ? SF.mix(c.hi, c.bg, 0.6) : c.muted }), label(ctx, bar.x + 18, y0, 160, yr[0] || '이전', { s: 12.5, c: c.muted }));
        out.push(S({ k: 'ellipse', x: bar.x + 180, y: y0 + 4, w: 12, h: 12, fill: c.hi }), label(ctx, bar.x + 198, y0, 160, yr[1] || '이후', { s: 12.5, c: c.muted }));
        out.push(label(ctx, dx, y0, G(10, 2).w, '변화', { s: 12.5, c: c.muted, al: 'right' }));
        list.forEach((it, i) => {
          const y = y0 + 30 + i * rh, cy = y + rh / 2;
          out.push(S({ x: X0, y: y + rh - 1, w: CW, h: 1, fill: c.line }));
          out.push(T({ x: lab.x, y, w: lab.w, h: rh, text: it.title || '', s: 15, wt: 700, c: c.ink, va: 'middle', lh: 1.25, field: `items.${i}.title` }));
          if (v === 1) {
            const a = sx(A[i]), b = sx(B[i]);
            out.push(S({ x: Math.min(a, b), y: cy - 2, w: Math.abs(b - a), h: 4, fill: SF.mix(col(i), c.bg, 0.5) }));
            out.push(S({ k: 'ellipse', x: a - 8, y: cy - 8, w: 16, h: 16, fill: c.muted }), S({ k: 'ellipse', x: b - 9, y: cy - 9, w: 18, h: 18, fill: col(i) }));
            out.push(T({ x: Math.min(a, b) - 70, y: cy - 10, w: 60, h: 20, text: String(Math.min(A[i], B[i])), s: 12.5, wt: 600, c: c.muted, al: 'right', va: 'middle', lh: 1 }));
            out.push(T({ x: Math.max(a, b) + 12, y: cy - 10, w: 60, h: 20, text: String(Math.max(A[i], B[i])), s: 12.5, wt: 700, c: c.ink, va: 'middle', lh: 1 }));
          } else {
            const bh = Math.min(16, rh * 0.26);
            out.push(S({ x: bar.x, y: cy - bh - 2, w: sx(A[i]) - bar.x, h: bh, fill: SF.mix(c.hi, c.bg, 0.6) }), S({ x: bar.x, y: cy + 2, w: sx(B[i]) - bar.x, h: bh, fill: c.hi }));
          }
          out.push(T({ x: dx, y, w: G(10, 2).w, h: rh, text: diff(i), f: 'head', s: 20, wt: 800, c: col(i), al: 'right', va: 'middle', lh: 1 }));
        });
      }
      return out;
    }
  });

  def('waterfall', {
    name: '증감 분석', group: '데이터', role: 'content',
    variants: ['워터폴'],
    fields: ['kicker', 'title', 'subtitle', 'items', 'source'], itemFields: ['title', 'value', 'body'], itemLabels: { title: '항목', value: '증감 (첫 줄은 시작값, = 은 합계)', body: '메모' }, min: 3, max: 8,
    sample: {
      kicker: '손익 분석', title: '원가 절감이 인건비 증가를 상쇄했습니다.', subtitle: '영업이익 변동 요인, 단위 억 원', source: '2026년 관리회계 보고서',
      items: [{ title: '2025 영업이익', value: '120' }, { title: '매출 증가', value: '+48' }, { title: '원가 절감', value: '+22' }, { title: '인건비', value: '-30' }, { title: '마케팅', value: '-18' }, { title: '2026 영업이익', value: '=' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], { list, n } = items(ctx, 3, 8), y0 = top(ctx, out);
      let run = 0; const bars = list.map((it, i) => {
        const raw = String(it.value || '').trim();
        if (i === 0) { run = nv(raw); return { a: 0, b: run, kind: 'total' }; }
        if (raw === '=' || raw === '') return { a: 0, b: run, kind: 'total' };
        const d = nv(raw), a = run; run += d; return { a, b: run, kind: d >= 0 ? 'up' : 'down', d };
      });
      const mx = Math.max(...bars.map(b => Math.max(b.a, b.b)), 1), mn = Math.min(0, ...bars.map(b => Math.min(b.a, b.b)));
      const ch = { x: X0, y: y0 + 30, w: CW, h: GBOT - y0 - 80 }, bw = ch.w / n, sy = val => ch.y + ch.h - (val - mn) / (mx - mn) * ch.h;
      out.push(S({ x: ch.x, y: sy(0), w: ch.w, h: 1, fill: c.ink }));
      bars.forEach((b, i) => {
        const x = ch.x + i * bw + bw * 0.18, w = bw * 0.64, y1 = sy(Math.max(b.a, b.b)), y2 = sy(Math.min(b.a, b.b));
        const fill = b.kind === 'total' ? c.ink : b.kind === 'up' ? c.hi : SF.mix(c.muted, c.bg, 0.2);
        out.push(S({ x, y: y1, w, h: Math.max(2, y2 - y1), fill }));
        if (i < n - 1) out.push(Ln(x + w, sy(b.b), x + bw, sy(b.b), { c: c.muted, sw: 1, dash: '3 3' }));
        const txt = b.kind === 'total' ? fmt(b.b) : (b.d > 0 ? '+' : '') + fmt(b.d);
        out.push(T({ x: x - 20, y: y1 - 30, w: w + 40, h: 24, text: txt, f: 'head', s: 17, wt: 800, c: b.kind === 'down' ? c.muted : b.kind === 'up' ? c.hi : c.ink, al: 'center', lh: 1.2 }));
        out.push(T({ x: ch.x + i * bw + 4, y: ch.y + ch.h + 12, w: bw - 8, h: 40, text: list[i].title || '', s: 13, wt: 600, c: c.ink, al: 'center', lh: 1.3, field: `items.${i}.title` }));
      });
      return out;
    }
  });

  def('heatmap', {
    name: '교차 분석', group: '데이터', role: 'content',
    variants: ['히트맵', '버블 매트릭스'],
    fields: ['kicker', 'title', 'subtitle', 'table', 'source'], fieldLabels: { table: '표 (첫 행·첫 열은 머리글, 나머지는 숫자)' },
    sample: {
      kicker: '세그먼트 분석', title: '30대는 모든 접점에서 만족도가 가장 높습니다.', subtitle: '연령대 × 접점별 만족도, 100점 만점', source: '고객 경험 정기 조사(2026 상반기), n=1,000',
      table: [['구분', '앱', '웹', '매장', '고객센터', '배송'], ['20대', '72', '64', '58', '51', '69'], ['30대', '81', '74', '70', '63', '77'], ['40대', '76', '71', '73', '60', '72'], ['50대', '64', '66', '78', '67', '70'], ['60대 이상', '52', '55', '80', '71', '65']]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, rows = (ctx.d.table || []).filter(r => r && r.length);
      const y0 = top(ctx, out); if (rows.length < 2) return out;
      const head = rows[0], body = rows.slice(1), nc = head.length - 1, nr = body.length;
      const nums = body.flatMap(r => r.slice(1).map(nv)), lo = Math.min(...nums), hi = Math.max(...nums);
      const lw = G(0, 2).w + GUT, gxs = X0 + lw, cw = (CW - lw) / nc, rh = Math.min(70, (GBOT - y0 - 40) / nr);
      head.slice(1).forEach((t, j) => out.push(label(ctx, gxs + j * cw, y0, cw, t, { al: 'center', s: 13.5, wt: 700, c: c.muted })));
      body.forEach((r, i) => {
        const y = y0 + 36 + i * rh;
        out.push(T({ x: X0, y, w: lw - 12, h: rh, text: r[0] || '', s: 15, wt: 700, c: c.ink, va: 'middle', lh: 1.2 }));
        r.slice(1).forEach((val, j) => {
          const t = hi === lo ? 1 : (nv(val) - lo) / (hi - lo), x = gxs + j * cw;
          if (v === 0) {
            const fill = SF.mix(c.bg, c.hi, 0.08 + t * 0.92);
            out.push(S({ x: x + 2, y: y + 2, w: cw - 4, h: rh - 4, fill }));
            out.push(T({ x, y, w: cw, h: rh, text: String(val), f: 'head', s: 17, wt: 700, c: SF.contrast(c.ink, fill) > 4.5 ? c.ink : onCol(fill), al: 'center', va: 'middle', lh: 1 }));
          } else {
            const d = Math.max(8, (Math.min(cw, rh) - 10) * (0.3 + 0.7 * t));
            if (i === 0) out.push(S({ x: x + cw / 2 - 0.5, y: y0 + 30, w: 1, h: nr * rh + 6, fill: c.line }));
            out.push(S({ k: 'ellipse', x: x + (cw - d) / 2, y: y + (rh - d) / 2, w: d, h: d, fill: t > 0.75 ? c.hi : SF.mix(c.hi, c.bg, 0.55) }));
            if (d > 34) out.push(T({ x, y, w: cw, h: rh, text: String(val), s: 12.5, wt: 700, c: onCol(t > 0.75 ? c.hi : SF.mix(c.hi, c.bg, 0.55)), al: 'center', va: 'middle', lh: 1 }));
          }
        });
      });
      return out;
    }
  });

  def('target', {
    name: '목표 대비 실적', group: '데이터', role: 'content',
    variants: ['불릿 차트', '달성률 카드'],
    fields: ['kicker', 'title', 'subtitle', 'items', 'source'], itemFields: ['title', 'value', 'value2', 'body'], itemLabels: { title: '지표', value: '실적', value2: '목표', body: '메모' }, min: 2, max: 6,
    sample: {
      kicker: 'KPI 점검', title: '네 개 지표 중 세 개가 목표의 90%를 넘었습니다.', subtitle: '2026년 3분기 누적 기준', source: '경영지원팀 KPI 대시보드',
      items: [{ title: '신규 고객', value: '8,400', value2: '10,000', body: '단위 명' }, { title: '매출', value: '92', value2: '100', body: '단위 억 원' }, { title: 'NPS', value: '41', value2: '45', body: '순추천지수' }, { title: '재구매율', value: '38', value2: '35', body: '단위 %' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 2, 6), y0 = top(ctx, out);
      const R = list.map(it => { const a = nv(it.value), b = nv(it.value2) || 1; return { a, b, r: a / b }; });
      if (v === 0) {
        const rh = Math.min(96, (GBOT - y0) / n), lab = G(0, 3), bar = G(3, 7), vx = gx(10);
        list.forEach((it, i) => {
          const y = y0 + i * rh, cy = y + rh / 2, mxv = Math.max(R[i].a, R[i].b) * 1.15, sx = val => bar.x + val / mxv * bar.w, ok = R[i].r >= 1;
          out.push(label(ctx, lab.x, cy - 22, lab.w, it.title, { s: 16, wt: 700, field: `items.${i}.title` }));
          if (it.body) out.push(label(ctx, lab.x, cy + 2, lab.w, it.body, { s: 12.5, wt: 400, c: c.muted, field: `items.${i}.body` }));
          [[1.15, 0.07], [0.9, 0.13], [0.7, 0.2]].forEach(([f, t]) => out.push(S({ x: bar.x, y: cy - 16, w: sx(R[i].b * f) - bar.x, h: 32, fill: SF.mix(c.bg, c.ink, t) })));
          out.push(S({ x: bar.x, y: cy - 6, w: sx(R[i].a) - bar.x, h: 12, fill: ok ? c.hi : c.ink }));
          out.push(S({ x: sx(R[i].b) - 1.5, y: cy - 20, w: 3, h: 40, fill: c.ink }));
          out.push(T({ x: vx, y: cy - 24, w: G(10, 2).w, h: 28, text: Math.round(R[i].r * 100) + '%', f: 'head', s: 24, wt: 800, c: ok ? c.hi : c.ink, al: 'right', lh: 1 }));
          out.push(T({ x: vx, y: cy + 6, w: G(10, 2).w, h: 20, text: `${it.value || ''} / ${it.value2 || ''}`, s: 12.5, wt: 500, c: c.muted, al: 'right', lh: 1.2 }));
        });
      } else {
        const cs = colsOf(n), hh = GBOT - y0;
        list.forEach((it, i) => {
          const a = cs[i], cd = card(ctx, a.x, y0, a.w, hh, { hl: R[i].r >= 1 && false }), p = cd.pad || 0, t = cd.top || p, ok = R[i].r >= 1;
          out.push(...cd.nodes);
          out.push(label(ctx, a.x + p, y0 + t, a.w - p * 2, it.title, { s: 15, wt: 700, c: cd.ink, field: `items.${i}.title` }));
          out.push(bigVal(ctx, a.x + p, y0 + t + 40, a.w - p * 2, 70, Math.round(R[i].r * 100) + '%', { max: 60, c: ok ? c.hi : cd.ink }));
          const by = y0 + t + 128, bw = a.w - p * 2;
          out.push(S({ x: a.x + p, y: by, w: bw, h: 10, fill: c.line }), S({ x: a.x + p, y: by, w: bw * Math.min(1, R[i].r), h: 10, fill: ok ? c.hi : cd.ink }));
          out.push(label(ctx, a.x + p, by + 24, bw, `실적 ${it.value || ''}  ·  목표 ${it.value2 || ''}`, { s: 13, wt: 600, c: cd.muted }));
          out.push(...para(ctx, a.x + p, by + 52, bw, Math.max(20, y0 + hh - by - 52 - p), `items.${i}.body`, { s: 13, c: cd.muted }));
        });
      }
      return out;
    }
  });

  /* ======================= 관계·구조 ======================= */
  def('diagram', {
    name: '관계·구조도', group: '구조', role: 'content',
    variants: ['벤 다이어그램', '동심원', '허브 앤 스포크', '순환 프로세스', '트리 구조', '더블 다이아몬드'],
    fields: ['kicker', 'title', 'subtitle', 'items'], itemFields: ['title', 'body'], min: 3, max: 6,
    sample: {
      kicker: '서비스 구조', title: '세 영역이 겹치는 곳에서 경험이 완성됩니다.', subtitle: '고객 경험을 만드는 세 축과 공통 가치',
      items: [{ title: '발견', body: '고객이 처음 알게 되는 순간' }, { title: '정의', body: '진짜 문제를 좁히는 단계' }, { title: '발전', body: '여러 해결안을 만들어 봄' }, { title: '전달', body: '검증한 해결안을 내놓음' }, { title: '학습', body: '성과를 측정하고 다음에 반영' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list } = items(ctx, 3, 6), y0 = top(ctx, out, { sub: v !== 1 && v !== 2 });
      const n = list.length, area = { x: X0, y: y0, w: CW, h: GBOT - y0 }, cx = W / 2, cy = y0 + area.h / 2;
      const txt = (i, x, y, w, al, o = {}) => { out.push(label(ctx, x, y, w, list[i].title, { s: o.ts || 17, wt: 800, al, c: o.c || c.ink, field: `items.${i}.title` })); if (list[i].body && o.body !== false) out.push(T({ x, y: y + 28, w, h: o.bh || 44, text: list[i].body, s: 13.5, wt: 400, c: o.mc || c.muted, al, lh: 1.45, field: `items.${i}.body` })); };
      if (v === 0) {
        const R = Math.min(area.h * 0.36, 170), d = R * 0.62, pts = [[cx - d, cy - d * 0.5], [cx + d, cy - d * 0.5], [cx, cy + d * 0.62]];
        pts.forEach(([x, y], i) => out.push(S({ k: 'ellipse', x: x - R, y: y - R, w: R * 2, h: R * 2, fill: seriesCol(ctx, i), a: 0.22, stroke: seriesCol(ctx, i), sw: 1.5 })));
        txt(0, X0, cy - d * 0.5 - 30, cx - d - R - X0 - 24, 'right');
        txt(1, cx + d + R + 24, cy - d * 0.5 - 30, X1 - (cx + d + R + 24), 'left');
        txt(2, cx - 140, cy + d * 0.62 + R + 4 > GBOT - 40 ? cy + d * 0.62 + R * 0.35 : cy + d * 0.62 + R + 4, 280, 'center', { body: false });
        if (list[3]) out.push(label(ctx, cx - 70, cy - 4, 140, list[3].title, { al: 'center', s: 14, wt: 800, c: c.ink, field: 'items.3.title' }));
      } else if (v === 1) {
        const k = Math.min(n, 4), R0 = Math.min(area.h / 2 - 4, 250), ox = gx(2) + R0 - 40;
        for (let i = k - 1; i >= 0; i--) { const r = R0 * (i + 1) / k; out.push(S({ k: 'ellipse', x: ox - r, y: cy - r, w: r * 2, h: r * 2, fill: i === 0 ? c.hi : SF.mix(c.bg, c.hi, 0.1 + (k - 1 - i) * 0.12), stroke: c.bg, sw: 2 })); }
        const lx = gx(7);
        for (let i = 0; i < k; i++) {
          const r = R0 * (i + 0.5) / k, py = cy - r * 0.0, yy = y0 + 10 + i * (area.h / k);
          out.push(Ln(ox + R0 * (i + 1) / k - 14, cy, lx - 16, yy + 12, { c: c.muted, sw: 1 }));
          out.push(S({ k: 'ellipse', x: ox + R0 * (i + 1) / k - 18, y: cy - 4, w: 8, h: 8, fill: c.ink }));
          txt(i, lx, yy, X1 - lx, 'left');
          void r; void py;
        }
      } else if (v === 2) {
        const hub = 92, k = n - 1, rx = 340, ry = area.h / 2 - 60;
        list.slice(1).forEach((it, j) => {
          const a = -Math.PI / 2 + j * 2 * Math.PI / k, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
          out.push(Ln(cx, cy, x, y, { c: c.line, sw: 2 }));
          out.push(S({ k: 'ellipse', x: x - 34, y: y - 34, w: 68, h: 68, fill: c.bg, stroke: c.hi, sw: 2 }));
          out.push(T({ x: x - 34, y: y - 34, w: 68, h: 68, text: num(j), s: 16, wt: 800, c: c.hi, al: 'center', va: 'middle', lh: 1 }));
          const right = Math.cos(a) > 0.2, left = Math.cos(a) < -0.2;
          const sw = right ? X1 - x - 46 : left ? x - 46 - X0 : 240; txt(j + 1, right ? x + 46 : left ? X0 : x - 120, right || left ? y - 22 : (Math.sin(a) < 0 ? y - 96 : y + 40), sw, right ? 'left' : left ? 'right' : 'center', { bh: 60 });
        });
        out.push(S({ k: 'ellipse', x: cx - hub, y: cy - hub, w: hub * 2, h: hub * 2, fill: c.hi }));
        out.push(T({ x: cx - hub + 14, y: cy - hub, w: hub * 2 - 28, h: hub * 2, text: list[0].title || '', s: 20, wt: 800, c: c.onHi, al: 'center', va: 'middle', lh: 1.25, field: 'items.0.title' }));
      } else if (v === 3) {
        const R = Math.min(area.h / 2 - 50, 210), node = 112, ocx = gx(3) + R - 20;
        const pts = list.map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [ocx + R * Math.cos(a), cy + R * Math.sin(a), a]; });
        pts.forEach(([x, y], i) => { const [x2, y2] = pts[(i + 1) % n], a = Math.atan2(y2 - y, x2 - x), off = node / 2 + 6; out.push(Ln(x + off * Math.cos(a), y + off * Math.sin(a), x2 - off * Math.cos(a), y2 - off * Math.sin(a), { c: c.muted, sw: 1.5, head: 1 })); });
        pts.forEach(([x, y], i) => {
          out.push(S({ k: 'ellipse', x: x - node / 2, y: y - node / 2, w: node, h: node, fill: i === 0 ? c.hi : c.surface }));
          out.push(T({ x: x - node / 2 + 8, y: y - node / 2, w: node - 16, h: node, text: list[i].title || '', s: 15, wt: 800, c: i === 0 ? c.onHi : c.ink, al: 'center', va: 'middle', lh: 1.2, field: `items.${i}.title` }));
        });
        const lx = gx(8), rh = area.h / n;
        list.forEach((it, i) => { out.push(T({ x: lx, y: y0 + i * rh, w: 40, h: 24, text: num(i), s: 13, wt: 800, c: c.hi, lh: 1.5 })); out.push(...para(ctx, lx + 44, y0 + i * rh, X1 - lx - 44, rh - 8, `items.${i}.body`, { s: 14.5, c: c.ink })); });
      } else if (v === 4) {
        const k = n - 1, cs = colsOf(k), rootW = G(4, 4), ry = y0 + 10, rh2 = 84, cyL = ry + rh2 + 50;
        out.push(S({ k: ctx.mood.radius ? 'round' : 'rect', x: rootW.x, y: ry, w: rootW.w, h: rh2, fill: c.hi, r: 10 }));
        out.push(T({ x: rootW.x + 16, y: ry, w: rootW.w - 32, h: rh2, text: list[0].title || '', s: 19, wt: 800, c: c.onHi, al: 'center', va: 'middle', lh: 1.25, field: 'items.0.title' }));
        out.push(S({ x: W / 2 - 1, y: ry + rh2, w: 2, h: 25, fill: c.ink }));
        out.push(S({ x: cs[0].x + cs[0].w / 2, y: ry + rh2 + 24, w: cs[k - 1].x + cs[k - 1].w / 2 - (cs[0].x + cs[0].w / 2), h: 2, fill: c.ink }));
        list.slice(1).forEach((it, j) => {
          const a = cs[j], bx = a.x, cd = card(ctx, bx, cyL, a.w, GBOT - cyL), p = cd.pad || 0, t = cd.top || p;
          out.push(S({ x: a.x + a.w / 2 - 1, y: ry + rh2 + 24, w: 2, h: 26, fill: c.ink }));
          out.push(...cd.nodes);
          out.push(label(ctx, bx + p, cyL + t, a.w - p * 2, it.title, { s: 17, wt: 800, c: cd.ink, field: `items.${j + 1}.title` }));
          out.push(...para(ctx, bx + p, cyL + t + 34, a.w - p * 2, GBOT - cyL - t - 34 - p, `items.${j + 1}.body`, { s: 14, c: cd.muted }));
        });
      } else {
        const ph = list.slice(0, 4), qw = CW / 4, my = y0 + (area.h - 70) / 2, hh = Math.min(150, (area.h - 90) / 2);
        for (let d = 0; d < 2; d++) {
          const xa = X0 + d * 2 * qw, xm = xa + qw, xb = xa + 2 * qw;
          out.push(Ln(xa, my, xm, my - hh, { c: c.hi, sw: 2 }), Ln(xm, my - hh, xb, my, { c: c.hi, sw: 2 }), Ln(xa, my, xm, my + hh, { c: c.hi, sw: 2 }), Ln(xm, my + hh, xb, my, { c: c.hi, sw: 2 }));
          out.push(S({ x: xm - 0.5, y: my - hh, w: 1, h: hh * 2, fill: c.line }));
        }
        ph.forEach((it, i) => {
          const x = X0 + i * qw;
          out.push(T({ x: x + 10, y: my - 22, w: qw - 20, h: 44, text: it.title || '', s: 19, wt: 800, c: c.ink, al: 'center', va: 'middle', lh: 1.2, field: `items.${i}.title` }));
          out.push(T({ x: x + 10, y: my + hh + 22, w: qw - 20, h: 60, text: it.body || '', s: 13.5, c: c.muted, al: 'center', lh: 1.45, field: `items.${i}.body` }));
          out.push(T({ x: x + 10, y: my - hh - 40, w: qw - 20, h: 22, text: i % 2 ? '수렴' : '확산', s: 12, wt: 700, c: c.hi, al: 'center', ls: 0.1, lh: 1.4 }));
        });
      }
      return out;
    }
  });


  /* ======================= 리서치 ======================= */
  def('persona', {
    name: '페르소나', group: '리서치', role: 'content',
    variants: ['프로필 + 4분면', '인용 중심'],
    fields: ['kicker', 'title', 'meta', 'subtitle', 'image', 'items'], itemFields: ['title', 'body'], itemLabels: { title: '항목 (목표·불편 등)', body: '내용' }, min: 2, max: 4,
    fieldLabels: { title: '이름 · 나이', meta: '직업 · 지역 · 특징', subtitle: '대표 인용' },
    sample: {
      kicker: 'Persona 01', title: '김서연 · 34세', meta: '마케팅 매니저 · 서울 · 주 3회 재택', subtitle: '“점심시간 10분 안에 끝낼 수 있어야 써요.”',
      items: [{ title: '목표', body: '퇴근 전까지 팀 보고 자료를 정리하고, 주말에는 일을 열지 않는 것' }, { title: '불편', body: '도구마다 로그인과 파일 형식이 달라 같은 자료를 세 번 옮김' }, { title: '행동', body: '출근길에 모바일로 확인하고, 실제 작업은 노트북에서 몰아서 함' }, { title: '동기', body: '팀장에게 빠르게 공유했을 때 받는 짧은 칭찬' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 2, 4);
      if (v === 0) {
        const a = G(0, 4);
        out.push(...kicker(ctx, a.x, GTOP, { w: a.w }));
        out.push(...img(ctx, a.x, GTOP + 40, 180, 180, 'image', { mask: 'circle' }));
        out.push(...title(ctx, a.x, GTOP + 240, a.w, 50, { max: 32, min: 22 }));
        out.push(...para(ctx, a.x, GTOP + 292, a.w, 48, 'meta', { s: 14.5, wt: 600 }));
        out.push(S({ x: a.x, y: GTOP + 356, w: 40, h: 3, fill: c.hi }));
        out.push(...title(ctx, a.x, GTOP + 376, a.w, GBOT - GTOP - 376, { field: 'subtitle', max: 22, min: 15, c: c.ink }));
        const per = 2, rows = Math.ceil(n / per), rh = (GBOT - GTOP - GUT * (rows - 1)) / rows;
        list.forEach((it, i) => {
          const b = G(4 + (i % 2) * 4, 4), y = GTOP + Math.floor(i / 2) * (rh + GUT), cd = card(ctx, b.x, y, b.w, rh), p = cd.pad || 0, t = cd.top || p;
          out.push(...cd.nodes);
          out.push(T({ x: b.x + p, y: y + t, w: b.w - p * 2, h: 22, text: it.title || '', s: 13, wt: 800, c: cd.acc, ls: 0.08, lh: 1.4, field: `items.${i}.title` }));
          out.push(...para(ctx, b.x + p, y + t + 34, b.w - p * 2, rh - t - 34 - p, `items.${i}.body`, { s: 16, c: cd.ink, lh: 1.6 }));
        });
      } else {
        const a = G(0, 4);
        out.push(...img(ctx, a.x, GTOP, a.w, 380, 'image', { mask: 'arch' }));
        out.push(...title(ctx, a.x, GTOP + 400, a.w, 46, { max: 28, min: 20 }));
        out.push(...para(ctx, a.x, GTOP + 446, a.w, 44, 'meta', { s: 14, wt: 600 }));
        const b = G(5, 7);
        out.push(...kicker(ctx, b.x, GTOP, { w: b.w }));
        out.push(...title(ctx, b.x, GTOP + 40, b.w, 200, { field: 'subtitle', max: 40, min: 24, c: c.ink }));
        const cs = colsOf(Math.min(n, 4), 5, 7 + (n === 4 ? 1 : 0) > 7 ? 7 : 7), yy = GTOP + 290;
        list.forEach((it, i) => { const q = cs[i]; out.push(S({ x: q.x, y: yy, w: q.w, h: 2, fill: i === 0 ? c.hi : c.ink })); out.push(label(ctx, q.x, yy + 16, q.w, it.title, { s: 13, wt: 800, c: c.hi, field: `items.${i}.title` })); out.push(...para(ctx, q.x, yy + 46, q.w, GBOT - yy - 46, `items.${i}.body`, { s: 14, lh: 1.6 })); });
      }
      return out;
    }
  });

  def('empathy', {
    name: '공감지도', group: '리서치', role: 'content',
    variants: ['공감지도'],
    fields: ['kicker', 'title', 'subtitle', 'items'], itemFields: ['title', 'body'], itemLabels: { title: '영역 (말·생각·행동·감정)', body: '관찰 내용' }, min: 4, max: 4, fieldLabels: { subtitle: '가운데 인물' },
    sample: {
      kicker: 'Empathy Map', title: '말과 행동 사이에 불안이 숨어 있습니다.', subtitle: '첫 달 사용자',
      items: [{ title: '말', body: '“일단 써 보고 판단할게요.” · “설정은 나중에 해도 되죠?”' }, { title: '생각', body: '잘못 눌러서 데이터가 날아가면 어떡하지 · 다들 쉽다는데 나만 어려운가' }, { title: '행동', body: '튜토리얼을 건너뜀 · 같은 화면을 여러 번 오감 · 동료에게 캡처를 보내 물어봄' }, { title: '감정', body: '처음엔 기대, 사흘째부터 피로 · 도움을 청하는 게 부담스러움' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], { list } = items(ctx, 4, 4), y0 = top(ctx, out, { sub: false, ymin: 170 });
      const a = { x: X0, y: y0, w: CW, h: GBOT - y0 }, cx = a.x + a.w / 2, cy = a.y + a.h / 2, hw = a.w / 2, hh = a.h / 2;
      out.push(S({ x: a.x, y: cy - 0.5, w: a.w, h: 1, fill: c.line }), S({ x: cx - 0.5, y: a.y, w: 1, h: a.h, fill: c.line }));
      list.forEach((it, i) => {
        const left = i % 2 === 0, topq = i < 2, x = left ? a.x : cx + 110, w = hw - 110 - 24, y = topq ? a.y : cy + 24;
        out.push(T({ x: left ? x : x, y, w, h: 26, text: it.title || '', s: 15, wt: 800, c: c.hi, ls: 0.06, lh: 1.4, al: left ? 'left' : 'left', field: `items.${i}.title` }));
        out.push(...para(ctx, x, y + 34, w, hh - 70, `items.${i}.body`, { s: 15, c: c.ink, lh: 1.6 }));
      });
      out.push(S({ k: 'ellipse', x: cx - 84, y: cy - 84, w: 168, h: 168, fill: c.hi }));
      out.push({ t: 'icon', name: 'user', x: cx - 18, y: cy - 52, w: 36, h: 36, c: c.onHi, sw: 2 });
      out.push(T({ x: cx - 76, y: cy - 6, w: 152, h: 56, text: ctx.d.subtitle || '', s: 15, wt: 800, c: c.onHi, al: 'center', lh: 1.3, field: 'subtitle' }));
      return out;
    }
  });

  def('journey', {
    name: '사용자 여정지도', group: '리서치', role: 'content',
    variants: ['감정 곡선', '단계 카드 + 감정'],
    fields: ['kicker', 'title', 'items'], itemFields: ['title', 'body', 'value', 'cta'], itemLabels: { title: '단계', body: '행동 · 생각', value: '감정 점수 (1~5)', cta: '기회' }, min: 3, max: 6,
    sample: {
      kicker: 'Customer Journey', title: '설정 단계에서 감정이 가장 크게 떨어집니다.',
      items: [{ title: '인지', body: '동료 추천으로 알게 됨', value: '4', cta: '추천 링크에 바로 쓰는 예시 제공' }, { title: '가입', body: '소셜 로그인으로 1분 만에 완료', value: '5', cta: '현재 수준 유지' }, { title: '설정', body: '팀 초대와 권한 설정에서 막힘', value: '1', cta: '기본 권한 자동 추천' }, { title: '첫 사용', body: '템플릿으로 첫 문서 작성', value: '3', cta: '역할별 시작 템플릿' }, { title: '정착', body: '주간 보고를 매주 이 도구로 씀', value: '4', cta: '반복 업무 자동화 제안' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 3, 6), y0 = top(ctx, out, { sub: false, ymin: 160 });
      const lw = G(0, 2).w, x0 = X0 + lw + GUT, cw = (X1 - x0) / n, score = it => Math.max(1, Math.min(5, nv(it.value) || 3));
      const rowsY = v === 0 ? { stage: y0, act: y0 + 60, emo: y0 + 168, opp: y0 + 168 + 190 } : { stage: y0, act: y0 + 60, emo: y0 + 240, opp: y0 + 240 + 150 };
      const rowLabel = (y, t) => out.push(label(ctx, X0, y, lw, t, { s: 12.5, wt: 800, c: c.muted, extra: { ls: 0.06 } }));
      rowLabel(rowsY.stage + 12, '단계'); rowLabel(rowsY.act + 6, '행동 · 생각'); rowLabel(rowsY.emo + 6, '감정'); rowLabel(rowsY.opp + 6, '기회');
      [rowsY.act, rowsY.emo, rowsY.opp].forEach(y => out.push(S({ x: X0, y: y - 8, w: CW, h: 1, fill: c.line })));
      const eh = v === 0 ? 150 : 110, ey = val => rowsY.emo + 10 + (5 - val) / 4 * (eh - 30);
      list.forEach((it, i) => {
        const x = x0 + i * cw;
        if (v === 0) { out.push(S({ k: 'homePlate', x: x + 2, y: rowsY.stage, w: cw - 4, h: 44, fill: i === 0 ? c.hi : SF.mix(c.hi, c.bg, 0.35 + i * 0.08) })); out.push(T({ x: x + 14, y: rowsY.stage, w: cw - 40, h: 44, text: it.title || '', s: 15, wt: 800, c: onCol(i === 0 ? c.hi : SF.mix(c.hi, c.bg, 0.35 + i * 0.08)), va: 'middle', lh: 1.2, field: `items.${i}.title` })); }
        else { out.push(S({ x: x + 6, y: rowsY.stage + 40, w: cw - 12, h: 2, fill: c.ink })); out.push(T({ x: x + 6, y: rowsY.stage, w: cw - 12, h: 36, text: `${num(i)}  ${it.title || ''}`, s: 16, wt: 800, c: c.ink, va: 'middle', lh: 1.2, field: `items.${i}.title` })); }
        out.push(...para(ctx, x + 6, rowsY.act, cw - 12, (v === 0 ? 96 : 166), `items.${i}.body`, { s: 14, c: c.ink, lh: 1.5 }));
        out.push(...para(ctx, x + 6, rowsY.opp, cw - 12, GBOT - rowsY.opp, `items.${i}.cta`, { s: 13.5, c: c.hi, wt: 600, lh: 1.5 }));
      });
      const pts = list.map((it, i) => [x0 + i * cw + cw / 2, ey(score(it)), score(it)]);
      pts.forEach((p, i) => { if (i) out.push(Ln(pts[i - 1][0], pts[i - 1][1], p[0], p[1], { c: c.hi, sw: 3 })); });
      pts.forEach(([x, y, s2], i) => { const low = s2 <= 2; out.push(S({ k: 'ellipse', x: x - 9, y: y - 9, w: 18, h: 18, fill: low ? c.bg : c.hi, stroke: c.hi, sw: 3 })); out.push(T({ x: x - 40, y: y - 34, w: 80, h: 20, text: low ? '불편' : String(s2), s: 12, wt: 800, c: low ? c.ink : c.muted, al: 'center', lh: 1.3 })); void i; });
      return out;
    }
  });

  /* ======================= 인사이트·문제 정의 ======================= */
  def('insight', {
    name: '인사이트', group: '인사이트', role: 'content',
    variants: ['관찰 → 해석 → 인사이트', '인사이트 카드', '어피니티 묶음'],
    fields: ['kicker', 'title', 'body', 'items'], itemFields: ['title', 'body'], itemLabels: { title: '요지', body: '근거 (· 로 나누면 메모가 됨)' }, min: 2, max: 5, fieldLabels: { body: '기회 영역' },
    sample: {
      kicker: 'Insight', title: '고객은 기능이 아니라 다음 행동 하나를 원합니다.', body: '기회 영역: 첫 화면에서 “지금 할 일” 하나를 제안하는 시작 경험',
      items: [{ title: '10명 중 7명이 첫 화면에서 검색창부터 누름', body: '인터뷰 12명 · 행동 로그 4주 · 현장 관찰 3회' }, { title: '무엇부터 해야 할지 모를 때 검색으로 길을 찾음', body: '검색어 1위 “시작” · 2위 “템플릿” · 도움말 조회 급증' }, { title: '첫 화면은 기능 목록이 아니라 다음 행동을 제안해야 함', body: '제안형 화면 시안에서 과제 성공률 +31%p' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 2, 5);
      if (v === 0) {
        const y0 = top(ctx, out, { sub: false }), k = Math.min(3, n), cs = colsOf(k), labs = ['관찰', '해석', '인사이트'], bh = GBOT - y0 - 100;
        list.slice(0, k).forEach((it, i) => {
          const a = cs[i], hl = i === k - 1, cd = card(ctx, a.x, y0, a.w, bh, { hl }), p = cd.pad || 0, t = cd.top || p;
          out.push(...cd.nodes);
          out.push(T({ x: a.x + p, y: y0 + t, w: a.w - p * 2, h: 22, text: `${num(i)}  ${labs[i] || ''}`, s: 13, wt: 800, c: cd.acc, ls: 0.06, lh: 1.4 }));
          out.push(...title(ctx, a.x + p, y0 + t + 36, a.w - p * 2, bh - t - 36 - 80 - p, { field: `items.${i}.title`, max: 24, min: 16, c: cd.ink }));
          out.push(...para(ctx, a.x + p, y0 + bh - 76 - p, a.w - p * 2, 76, `items.${i}.body`, { s: 13, c: cd.muted }));
          if (i < k - 1) out.push({ t: 'icon', name: 'arrow-right', x: a.x + a.w + 2, y: y0 + bh / 2 - 10, w: 20, h: 20, c: c.muted, sw: 2 });
        });
        out.push(S({ x: X0, y: GBOT - 76, w: CW, h: 76, fill: c.surface }));
        out.push(S({ x: X0, y: GBOT - 76, w: 6, h: 76, fill: c.hi }));
        out.push(...para(ctx, X0 + 28, GBOT - 76, CW - 56, 76, 'body', { s: 16.5, wt: 700, c: c.ink, va: 'middle' }));
      } else if (v === 1) {
        const y0 = top(ctx, out, { sub: false }), cs = colsOf(n), hh = GBOT - y0;
        list.forEach((it, i) => {
          const a = cs[i];
          out.push(S({ x: a.x, y: y0, w: a.w, h: 4, fill: i === 0 ? c.hi : c.ink }));
          out.push(T({ x: a.x, y: y0 + 20, w: a.w, h: 22, text: 'INSIGHT ' + num(i), s: 12.5, wt: 800, c: c.hi, ls: 0.12, lh: 1.4 }));
          out.push(...title(ctx, a.x, y0 + 56, a.w, hh - 200, { field: `items.${i}.title`, max: n > 3 ? 22 : 28, min: 16 }));
          out.push(S({ x: a.x, y: GBOT - 130, w: a.w, h: 1, fill: c.line }));
          out.push(T({ x: a.x, y: GBOT - 116, w: a.w, h: 20, text: '근거', s: 12, wt: 800, c: c.muted, lh: 1.4 }));
          out.push(...para(ctx, a.x, GBOT - 92, a.w, 92, `items.${i}.body`, { s: 13.5 }));
        });
      } else {
        const y0 = top(ctx, out, { sub: false }), cs = colsOf(n);
        list.forEach((it, i) => {
          const a = cs[i], notes = String(it.body || '').split(/\s*[·\n]\s*/).filter(Boolean).slice(0, 4), nh = Math.min(96, (GBOT - y0 - 90) / Math.max(1, notes.length) - 12);
          out.push(T({ x: a.x, y: y0, w: a.w, h: 70, text: it.title || '', s: 16, wt: 800, c: c.ink, lh: 1.35, field: `items.${i}.title` }));
          out.push(S({ x: a.x, y: y0 + 74, w: a.w, h: 2, fill: c.hi }));
          notes.forEach((t, j) => {
            const y = y0 + 90 + j * (nh + 12), fill = SF.mix(c.bg, seriesCol(ctx, i), c.darkBg ? 0.3 : 0.16);
            out.push(S({ x: a.x + (j % 2 ? 8 : 0), y, w: a.w - 8, h: nh, fill }));
            out.push(T({ x: a.x + (j % 2 ? 8 : 0) + 14, y: y + 10, w: a.w - 36, h: nh - 20, text: t, s: 13.5, wt: 500, c: c.ink, lh: 1.45 }));
          });
        });
      }
      return out;
    }
  });

  def('problem', {
    name: '문제 정의', group: '인사이트', role: 'content',
    variants: ['피시본', '문제 트리', '5 Whys', 'HMW 질문'],
    fields: ['kicker', 'title', 'body', 'items'], itemFields: ['title', 'body'], itemLabels: { title: '원인 · 질문', body: '설명' }, min: 3, max: 6, fieldLabels: { body: '문제 진술' },
    sample: {
      kicker: '문제 정의', title: '이탈의 원인은 하나가 아니라 첫 주의 마찰이 쌓인 결과입니다.', body: '신규 고객 64%가 7일 안에 떠남',
      items: [{ title: '가입 절차가 길다', body: '필수 입력 9개 항목' }, { title: '다음 행동이 보이지 않는다', body: '첫 화면 이탈률 41%' }, { title: '알림이 너무 많다', body: '첫 주 평균 23건' }, { title: '도움말을 찾기 어렵다', body: '검색어 1위 “시작”' }, { title: '혜택 지급이 늦다', body: '평균 6일 소요' }, { title: '상담 연결이 느리다', body: '평균 대기 11분' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 3, 6), y0 = top(ctx, out, { sub: false });
      if (v === 0) {
        const hw = G(9, 3).w, sy = y0 + (GBOT - y0) / 2, sx0 = X0, sx1 = gx(9) - 20;
        out.push(S({ x: sx0, y: sy - 1.5, w: sx1 - sx0, h: 3, fill: c.ink }));
        out.push(S({ k: ctx.mood.radius ? 'round' : 'rect', x: gx(9), y: sy - 70, w: hw, h: 140, fill: c.hi, r: 10 }));
        out.push(...para(ctx, gx(9) + 18, sy - 62, hw - 36, 124, 'body', { s: 17, wt: 700, c: c.onHi, va: 'middle' }));
        const half = Math.ceil(n / 2), step = (sx1 - sx0 - 60) / half, bh = (GBOT - y0) / 2 - 40;
        list.forEach((it, i) => {
          const upper = i % 2 === 0, k = Math.floor(i / 2), bx = sx0 + 60 + k * step + step * 0.55, by = upper ? sy - bh : sy + bh;
          out.push(Ln(bx - bh * 0.45, by, bx, sy, { c: c.muted, sw: 1.5 }));
          const tx = bx - bh * 0.45 - 20, ty = upper ? by - 58 : by + 6;
          out.push(label(ctx, tx, ty, step - 10, it.title, { s: 14.5, wt: 800, field: `items.${i}.title` }));
          if (it.body) out.push(label(ctx, tx, ty + 24, step - 10, it.body, { s: 12.5, wt: 400, c: c.muted, field: `items.${i}.body` }));
        });
      } else if (v === 1) {
        const rx = X0, rw = G(0, 3).w, ry = y0 + (GBOT - y0) / 2 - 60;
        out.push(S({ k: ctx.mood.radius ? 'round' : 'rect', x: rx, y: ry, w: rw, h: 120, fill: c.hi, r: 10 }));
        out.push(...para(ctx, rx + 18, ry + 8, rw - 36, 104, 'body', { s: 17, wt: 700, c: c.onHi, va: 'middle' }));
        const bx = gx(4), bw = G(4, 8).w, rh = (GBOT - y0) / n, jx = gx(3) + GCW / 2 + 10;
        out.push(S({ x: rx + rw, y: ry + 59, w: jx - rx - rw, h: 2, fill: c.ink }));
        out.push(S({ x: jx, y: y0 + rh / 2, w: 2, h: rh * (n - 1), fill: c.ink }));
        list.forEach((it, i) => {
          const y = y0 + i * rh, cy = y + rh / 2;
          out.push(S({ x: jx, y: cy - 1, w: bx - jx, h: 2, fill: c.ink }));
          out.push(S({ x: bx, y: y + 6, w: bw, h: rh - 12, fill: c.surface }));
          out.push(T({ x: bx + 18, y: y + 6, w: G(4, 4).w - 18, h: rh - 12, text: it.title || '', s: 16, wt: 700, c: c.ink, va: 'middle', lh: 1.3, field: `items.${i}.title` }));
          out.push(T({ x: gx(8), y: y + 6, w: G(8, 4).w - 18, h: rh - 12, text: it.body || '', s: 14, c: c.muted, va: 'middle', lh: 1.4, field: `items.${i}.body` }));
        });
      } else if (v === 2) {
        const k = Math.min(5, n), rh = (GBOT - y0) / k, step = G(0, 2).w / 1.4;
        list.slice(0, k).forEach((it, i) => {
          const x = X0 + i * step, y = y0 + i * rh, w = X1 - x - 100, last = i === k - 1;
          out.push(T({ x, y, w: 90, h: rh - 10, text: last ? '근본 원인' : `Why ${i + 1}`, s: 13, wt: 800, c: last ? c.hi : c.muted, va: 'middle', lh: 1.3 }));
          out.push(S({ x: x + 100, y: y + 4, w, h: rh - 12, fill: last ? c.hi : c.surface }));
          out.push(T({ x: x + 120, y: y + 4, w: w - 40, h: rh - 12, text: it.title || '', s: 16, wt: last ? 800 : 600, c: last ? c.onHi : c.ink, va: 'middle', lh: 1.3, field: `items.${i}.title` }));
          if (!last) out.push({ t: 'icon', name: 'arrow-right', x: x + 100 + 10, y: y + rh - 14, w: 14, h: 14, c: c.muted, sw: 2 });
        });
      } else {
        const a = G(0, 4), k = Math.min(3, n), cs = colsOf(k, 5, 7), bh = GBOT - y0;
        out.push(T({ x: a.x, y: y0, w: a.w, h: 22, text: '문제', s: 13, wt: 800, c: c.muted, ls: 0.1, lh: 1.4 }));
        out.push(...title(ctx, a.x, y0 + 32, a.w, bh - 32, { field: 'body', max: 30, min: 18 }));
        out.push({ t: 'icon', name: 'arrow-right', x: gx(4) + GCW / 2 + 2, y: y0 + bh / 2 - 12, w: 24, h: 24, c: c.hi, sw: 2 });
        list.slice(0, k).forEach((it, i) => {
          const q = cs[i], cd = card(ctx, q.x, y0, q.w, bh, { hl: i === 0 }), p = cd.pad || 0, t = cd.top || p;
          out.push(...cd.nodes);
          out.push(T({ x: q.x + p, y: y0 + t, w: q.w - p * 2, h: 22, text: 'HMW ' + num(i), s: 12.5, wt: 800, c: cd.acc, ls: 0.1, lh: 1.4 }));
          out.push(...title(ctx, q.x + p, y0 + t + 34, q.w - p * 2, bh - t - 34 - 90 - p, { text: '어떻게 하면 ' + String(it.title || '').replace(/^어떻게 하면\s*/, ''), field: `items.${i}.title`, max: 21, min: 15, c: cd.ink }));
          out.push(...para(ctx, q.x + p, y0 + bh - 90 - p, q.w - p * 2, 90, `items.${i}.body`, { s: 13, c: cd.muted }));
        });
      }
      return out;
    }
  });

  /* ======================= 에디토리얼 ======================= */
  const LONG = '처음 일주일은 고객이 서비스와 관계를 맺는 시간이다. 우리는 이 기간에 고객이 무엇을 보고, 어디서 멈추고, 누구에게 도움을 청하는지 4주 동안 기록했다. 기록에서 가장 자주 나온 장면은 의외로 단순했다. 첫 화면에서 검색창을 누르고, 아무것도 입력하지 못한 채 다시 닫는 장면이었다.\n고객은 기능이 부족해서 떠나지 않았다. 무엇부터 해야 할지 모르는 상태가 길어질 때 떠났다. 그래서 이번 개편은 새 기능을 더하는 대신, 지금 할 일 하나를 제안하는 데서 시작한다. 제안은 고객의 역할과 지난 행동을 바탕으로 바뀌고, 끝낸 일은 바로 다음 일로 이어진다.\n이 방식은 파일럿에서 과제 성공률을 31%p 높였다. 숫자보다 중요한 변화는 인터뷰에서 들렸다. “이제 뭘 해야 할지 고민하지 않아요.” 좋은 첫 경험은 이렇게 설명이 필요 없는 상태를 만드는 일이다.';
  function flow(ctx, text, cols, y, h, size, lh) {
    size = Math.round(size * Math.max(0.85, Math.min(1.2, (ctx.k || 1.3) / 1.1)) * 2) / 2;
    const fam = ctx.fp.body, sents = String(text || '').split(/\n+/).flatMap((p, pi) => p.split(/(?<=[.!?”])\s+/).map((t, ti) => (ti === 0 && pi > 0 ? '\n' : '') + t));
    const out = []; let ci = 0, buf = '';
    const linesOf = t => t.split('\n').reduce((a, p) => a + (p ? SF.lines(p, fam, size, 400, cols[ci].w * 0.97) : 0), 0) + (t.match(/\n/g) || []).length * 0.4;
    const total = sents.reduce((a, t) => a + SF.lines(t.replace(/^\n/, ''), fam, size, 400, cols[0].w * 0.97), 0) + sents.length * 0.5;
    const cap = Math.min(Math.floor(h / (size * lh)), Math.ceil(total / cols.length) + 1);
    for (const s of sents) {
      const next = buf ? buf + (s.startsWith('\n') ? '\n' + s.slice(1) : ' ' + s) : s.replace(/^\n/, '');
      if (buf && linesOf(next) > cap && ci < cols.length - 1) { out.push(buf); buf = s.replace(/^\n/, ''); ci++; } else buf = next;
    }
    if (buf) out.push(buf);
    return out.map((t, i) => T({ x: cols[i].x, y, w: cols[i].w, h, text: t.replace(/\n/g, '\n'), s: size, wt: 400, c: ctx.c.ink, lh, al: 'left', va: 'top', fit: 1 }));
  }
  def('editorial', {
    name: '에디토리얼 조판', group: '에디토리얼', role: 'content',
    variants: ['리드문 + 2단 본문', '3단 본문 + 사이드바', '대형 인용 + 본문', '챕터 오프너', '인터뷰'],
    fields: ['kicker', 'title', 'subtitle', 'body', 'quote', 'author', 'image', 'items'], itemFields: ['title', 'body'], itemLabels: { title: '질문 · 사이드바 제목', body: '답 · 사이드바 내용' }, min: 0, max: 4,
    fieldLabels: { subtitle: '리드문', quote: '인용', author: '인물 · 출처' },
    sample: {
      kicker: 'Field Notes · 03', title: '첫 화면에서 검색창을 닫는 사람들', subtitle: '4주 동안 신규 고객 12명의 첫 일주일을 따라가며 기록한 장면들. 고객은 기능이 아니라 다음 행동 하나를 찾고 있었다.',
      body: LONG, quote: '이제 뭘 해야 할지 고민하지 않아요.', author: '파일럿 참가자 · 마케팅 매니저',
      items: [{ title: '왜 첫 주에 집중했나요?', body: '이탈의 64%가 7일 안에 일어나기 때문이에요. 그 뒤의 개선은 이미 떠난 고객에게 닿지 않습니다.' }, { title: '가장 의외였던 장면은요?', body: '검색창을 열고 아무것도 입력하지 못한 채 닫는 장면이요. 질문할 말조차 모르는 상태였어요.' }, { title: '다음 단계는 무엇인가요?', body: '역할별 제안을 더 정교하게 만들고, 두 번째 주의 경험까지 넓혀 볼 계획입니다.' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, d = ctx.d;
      if (v === 0) {
        out.push(...kicker(ctx, X0, GTOP, { w: 600 }));
        out.push(...title(ctx, X0, GTOP + 40, G(0, 10).w, 110, { max: 44, min: 28 }));
        out.push(...para(ctx, X0, GTOP + 160, G(0, 4).w, GBOT - GTOP - 160, 'subtitle', { s: 19, wt: 600, c: c.ink, lh: 1.6 }));
        out.push(S({ x: gx(4) + GCW / 2, y: GTOP + 160, w: 1, h: GBOT - GTOP - 160, fill: c.line }));
        out.push(...flow(ctx, d.body, [G(5, 3.5 | 0), G(8, 4)].map((a, i) => i === 0 ? { x: gx(5), w: G(5, 3).w + GCW / 2 + 12 } : { x: gx(8) + GCW / 2 + 12, w: G(8, 4).w - GCW / 2 - 12 }), GTOP + 160, GBOT - GTOP - 160, 14.5, 1.75));
      } else if (v === 1) {
        out.push(...kicker(ctx, X0, GTOP, { w: 600 }));
        out.push(...title(ctx, X0, GTOP + 40, G(0, 9).w, 80, { max: 38, min: 26 }));
        out.push(S({ x: X0, y: GTOP + 136, w: CW, h: 2, fill: c.ink }));
        out.push(...flow(ctx, d.body, [G(0, 3), G(3, 3), G(6, 3)], GTOP + 158, GBOT - GTOP - 158, 13.5, 1.75));
        const sb = G(9, 3), it = (d.items || [])[0] || {};
        out.push(S({ x: sb.x, y: GTOP + 158, w: sb.w, h: GBOT - GTOP - 158, fill: c.surface }));
        out.push(T({ x: sb.x + 20, y: GTOP + 178, w: sb.w - 40, h: 22, text: 'SIDEBAR', s: 11.5, wt: 800, c: c.hi, ls: 0.14, lh: 1.4 }));
        out.push(...title(ctx, sb.x + 20, GTOP + 210, sb.w - 40, 80, { field: 'items.0.title', max: 19, min: 14 }));
        out.push(...para(ctx, sb.x + 20, GTOP + 296, sb.w - 40, GBOT - GTOP - 316, 'items.0.body', { s: 13.5, lh: 1.65 }));
        void it;
      } else if (v === 2) {
        const a = G(0, 7);
        out.push(T({ x: a.x - 6, y: GTOP - 10, w: 120, h: 150, text: '“', f: 'head', s: 140, wt: 800, c: c.hi, lh: 1 }));
        out.push(...title(ctx, a.x, GTOP + 110, a.w, 300, { field: 'quote', max: 52, min: 30 }));
        out.push(S({ x: a.x, y: GTOP + 430, w: 40, h: 2, fill: c.hi }));
        out.push(...para(ctx, a.x, GTOP + 446, a.w, 30, 'author', { s: 15, wt: 700, c: c.ink }));
        out.push(...flow(ctx, d.body, [G(8, 4)], GTOP, GBOT - GTOP, 13.5, 1.75));
      } else if (v === 3) {
        out.push(...img(ctx, 0, 0, W, H * 0.58, 'image', { bleed: true }));
        out.push(...kicker(ctx, X0, H * 0.58 + 36, { w: 600 }));
        out.push(...title(ctx, X0, H * 0.58 + 76, G(0, 7).w, 180, { max: 54, min: 30 }));
        out.push(...para(ctx, gx(8), H * 0.58 + 40, G(8, 4).w, H * 0.42 - 80, 'subtitle', { s: 15.5, c: c.ink, lh: 1.65 }));
      } else {
        const a = G(0, 4);
        out.push(...img(ctx, a.x, GTOP, a.w, 330, 'image'));
        out.push(...kicker(ctx, a.x, GTOP + 352, { w: a.w }));
        out.push(...title(ctx, a.x, GTOP + 388, a.w, 110, { max: 28, min: 20 }));
        out.push(...para(ctx, a.x, GTOP + 504, a.w, 60, 'author', { s: 14, wt: 600 }));
        const { list, n } = items(ctx, 1, 4), b = G(5, 7), rh = (GBOT - GTOP) / n;
        list.forEach((it, i) => {
          const y = GTOP + i * rh;
          out.push(T({ x: b.x, y, w: 40, h: 26, text: 'Q', f: 'head', s: 20, wt: 800, c: c.hi, lh: 1.2 }));
          out.push(...title(ctx, b.x + 40, y, b.w - 40, 30, { field: `items.${i}.title`, max: 18, min: 14 }));
          out.push(...para(ctx, b.x + 40, y + 36, b.w - 40, rh - 50, `items.${i}.body`, { s: 14.5, c: c.ink, lh: 1.65 }));
        });
      }
      return out;
    }
  });

  def('archive', {
    name: '이미지 아카이브', group: '에디토리얼', role: 'content',
    variants: ['균등 그리드', '비균등 그리드', '콘택트 시트', '이미지 주석', '포토 에세이'],
    fields: ['kicker', 'title', 'body', 'image', 'items'], itemFields: ['title', 'body', 'image'], itemLabels: { title: '캡션', body: '메모 · 주석' }, min: 3, max: 12,
    sample: {
      kicker: 'Visual Archive', title: '현장에서 모은 12개의 장면', body: '2026. 9 · 매장 3곳 관찰 기록',
      items: Array.from({ length: 8 }, (_, i) => ({ title: ['입구 안내판', '대기 공간', '셀프 계산대', '상품 진열', '포장 테이블', '직원 동선', '출구 피드백', '야간 조명'][i], body: ['첫 시선이 머무는 곳', '평균 대기 4분', '사용법 문의 잦음', '눈높이 진열 집중', '포장재 부족', '교차 동선 발생', '종이 설문 미사용', '간판 가독성 낮음'][i] }))
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 3, 12);
      const head = () => { out.push(...kicker(ctx, X0, GTOP, { w: 500 })); out.push(...title(ctx, X0, GTOP + 36, G(0, 8).w, 50, { max: 32, min: 22 })); out.push(...para(ctx, gx(8), GTOP + 44, G(8, 4).w, 40, 'body', { s: 13.5, al: 'right' })); return GTOP + 110; };
      if (v === 0 || v === 2) {
        const y0 = head(), per = v === 2 ? 6 : (n <= 6 ? 3 : 4), rows = Math.ceil(n / per), cs = colsOf(per), gap = v === 2 ? 8 : GUT;
        const cap = v === 2 ? 20 : 46, rh = (GBOT - y0 - gap * (rows - 1)) / rows, ih = rh - cap;
        list.forEach((it, i) => {
          const a = cs[i % per], y = y0 + Math.floor(i / per) * (rh + gap);
          out.push(...img(ctx, a.x, y, a.w, ih, `items.${i}.image`, { k: i, mask: 'rect', r: 0 }));
          out.push(T({ x: a.x, y: y + ih + 6, w: v === 2 ? 30 : a.w, h: 18, text: v === 2 ? SF.pad2(i + 1) : `${SF.pad2(i + 1)}  ${it.title || ''}`, s: 11.5, wt: 700, c: c.ink, lh: 1.3, field: v === 2 ? undefined : `items.${i}.title` }));
          if (v === 0 && it.body) out.push(T({ x: a.x, y: y + ih + 26, w: a.w, h: 18, text: it.body, s: 11.5, c: c.muted, lh: 1.3, field: `items.${i}.body` }));
        });
      } else if (v === 1) {
        const y0 = head(), k = Math.min(n, 5), hh = GBOT - y0, A = G(0, 6), B = G(6, 3), C2 = G(9, 3);
        const slots = [[A.x, y0, A.w, hh], [B.x, y0, B.w, hh * 0.58], [C2.x, y0, C2.w, hh * 0.38], [B.x, y0 + hh * 0.58 + GUT, B.w, hh * 0.42 - GUT], [C2.x, y0 + hh * 0.38 + GUT, C2.w, hh * 0.62 - GUT]];
        list.slice(0, k).forEach((it, i) => { const [x, y, w, hh2] = slots[i]; out.push(...img(ctx, x, y, w, hh2 - 26, `items.${i}.image`, { k: i, mask: 'rect', r: 0 })); out.push(T({ x, y: y + hh2 - 20, w, h: 18, text: `${SF.pad2(i + 1)}  ${it.title || ''}`, s: 11.5, wt: 700, c: c.ink, lh: 1.3, field: `items.${i}.title` })); });
      } else if (v === 3) {
        const a = G(0, 8);
        out.push(...img(ctx, a.x, GTOP, a.w, GBOT - GTOP, 'image', { mask: 'rect', r: 0 }));
        const k = Math.min(n, 4), pts = [[0.22, 0.3], [0.62, 0.22], [0.4, 0.66], [0.78, 0.7]], b = G(8, 4);
        out.push(...kicker(ctx, b.x + 12, GTOP, { w: b.w - 12 }));
        out.push(...title(ctx, b.x + 12, GTOP + 36, b.w - 12, 80, { max: 26, min: 18 }));
        const rh = (GBOT - GTOP - 140) / k;
        list.slice(0, k).forEach((it, i) => {
          const px = a.x + a.w * pts[i][0], py = GTOP + (GBOT - GTOP) * pts[i][1], ly = GTOP + 140 + i * rh;
          out.push(S({ k: 'ellipse', x: px - 15, y: py - 15, w: 30, h: 30, fill: c.hi, stroke: '#FFFFFF', sw: 2 }));
          out.push(T({ x: px - 15, y: py - 15, w: 30, h: 30, text: String(i + 1), s: 13, wt: 800, c: c.onHi, al: 'center', va: 'middle', lh: 1 }));
          out.push(S({ k: 'ellipse', x: b.x + 12, y: ly + 2, w: 22, h: 22, fill: c.hi }));
          out.push(T({ x: b.x + 12, y: ly + 2, w: 22, h: 22, text: String(i + 1), s: 11, wt: 800, c: c.onHi, al: 'center', va: 'middle', lh: 1 }));
          out.push(label(ctx, b.x + 46, ly, b.w - 46, it.title, { s: 14.5, wt: 800, field: `items.${i}.title` }));
          out.push(...para(ctx, b.x + 46, ly + 26, b.w - 46, rh - 32, `items.${i}.body`, { s: 13 }));
        });
      } else {
        const k = Math.min(n, 3);
        out.push(...img(ctx, 0, 0, G(0, 7).x + G(0, 7).w, H, 'items.0.image', { bleed: true, k: 0 }));
        const b = G(8, 4);
        out.push(...kicker(ctx, b.x, GTOP, { w: b.w }));
        out.push(...title(ctx, b.x, GTOP + 36, b.w, 110, { max: 30, min: 20 }));
        list.slice(1, k).forEach((it, i) => { const y = GTOP + 170 + i * 200; out.push(...img(ctx, b.x, y, b.w, 150, `items.${i + 1}.image`, { k: i + 1, mask: 'rect', r: 0 })); out.push(T({ x: b.x, y: y + 156, w: b.w, h: 30, text: it.title || '', s: 12.5, wt: 600, c: c.muted, lh: 1.35, field: `items.${i + 1}.title` })); });
        out.push(T({ x: X0, y: GBOT - 4, w: 500, h: 20, text: '01  ' + (list[0].title || ''), s: 12, wt: 700, c: '#FFFFFF', lh: 1.3 }));
      }
      return out;
    }
  });

  /* ======================= 디자인 시스템 (테마에서 자동 생성) ======================= */
  def('brandsys', {
    name: '디자인 시스템', group: '디자인 시스템', role: 'content',
    variants: ['컬러 팔레트', '컬러 비율', '타이포그래피 스케일', '그리드 시스템', '아이콘 세트'],
    fields: ['kicker', 'title', 'subtitle'],
    sample: { kicker: 'Design System', title: '덱 전체에 쓰는 기본 규칙', subtitle: '색·글자·그리드·아이콘은 테마를 바꾸면 이 장표도 함께 바뀝니다.' },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, th = ctx.theme, pal = SF.palettes[th.palette] || SF.palettes.federation, fp = ctx.fp;
      const y0 = top(ctx, out, { ymin: 200 });
      const rgb = hx => SF.hex2rgb(hx).join(' · ');
      const sw = [['Primary', pal.accent, '포인트·강조'], ['Secondary', pal.accent2, '보조 강조'], ['Tint', pal.accent3, '면·배경 강조'], ['Ink', pal.light.ink, '글자'], ['Paper', pal.light.bg, '기본 바탕'], ['Deep', pal.dark.bg, '어두운 바탕']];
      if (v === 0) {
        const cs = colsOf(6), hh = GBOT - y0;
        sw.forEach(([nm, hx, role], i) => {
          const a = cs[i];
          out.push(S({ x: a.x, y: y0, w: a.w, h: hh - 110, fill: hx, stroke: c.line, sw: 1 }));
          out.push(label(ctx, a.x, GBOT - 98, a.w, nm, { s: 14, wt: 800 }));
          out.push(label(ctx, a.x, GBOT - 74, a.w, hx.toUpperCase(), { s: 13, wt: 600, extra: { f: 'mono' } }));
          out.push(label(ctx, a.x, GBOT - 52, a.w, 'RGB ' + rgb(hx), { s: 11, wt: 500, c: c.muted }));
          out.push(label(ctx, a.x, GBOT - 32, a.w, role, { s: 11.5, wt: 500, c: c.muted }));
        });
      } else if (v === 1) {
        const parts = [[pal.light.bg, 60, '바탕'], [pal.light.ink, 25, '글자·선'], [pal.accent, 10, '포인트'], [pal.accent2, 5, '보조']], bh = 160; let x = X0;
        parts.forEach(([hx, p, nm]) => { const w = CW * p / 100; out.push(S({ x, y: y0, w, h: bh, fill: hx, stroke: c.line, sw: 1 })); out.push(T({ x: x + 14, y: y0 + bh + 14, w: Math.max(120, w - 14), h: 30, text: p + '%', f: 'head', s: 26, wt: 800, c: c.ink, lh: 1 })); out.push(label(ctx, x + 14, y0 + bh + 50, Math.max(120, w - 14), nm, { s: 13, wt: 600, c: c.muted })); x += w; });
        const cs = colsOf(3), ry = y0 + bh + 110, rules = [['한 장에 강조색은 하나', '강조색은 결론·핵심 수치에만 씀'], ['글자는 Ink 하나로', '보조 글자는 Ink를 바탕에 섞어 만듦'], ['면 강조는 Tint로', '카드·표 머리 등 넓은 면에 씀']];
        rules.forEach(([t1, t2], i) => { const a = cs[i]; out.push(S({ x: a.x, y: ry, w: a.w, h: 2, fill: i === 0 ? c.hi : c.ink })); out.push(label(ctx, a.x, ry + 14, a.w, t1, { s: 15, wt: 800 })); out.push(label(ctx, a.x, ry + 40, a.w, t2, { s: 13, wt: 400, c: c.muted, h: 40 })); });
      } else if (v === 2) {
        const sc = [['Display', 64, fp.hw, 'head'], ['Heading 1', 44, fp.hw, 'head'], ['Heading 2', 28, fp.hw, 'head'], ['Body', 18, fp.bw, 'body'], ['Caption', 14, fp.bw, 'body'], ['Label', 12, 700, 'body']];
        const rowH = sz => Math.max(sz * 1.25 + 14, 52), tot = sc.reduce((a, s2) => a + rowH(s2[1]), 0), k = Math.min(1, (GBOT - y0) / tot); let y = y0;
        sc.forEach(([nm, sz, wt, f]) => {
          const s2 = Math.round(sz * k), rh = rowH(sz) * k;
          out.push(label(ctx, X0, y + (rh - 20) / 2 - 4, G(0, 2).w, nm, { s: 12.5, wt: 800, c: c.muted }));
          out.push(label(ctx, X0, y + (rh - 20) / 2 + 14, G(0, 2).w, `${sz}px · ${wt}`, { s: 11, wt: 500, c: c.muted }));
          out.push(T({ x: gx(2), y, w: G(2, 10).w, h: rh, text: nm === 'Label' ? 'LABEL · 라벨 텍스트' : '전달력 좋은 프레젠테이션 Aa 123', f, s: s2, wt, c: c.ink, va: 'middle', lh: 1.15, ls: f === 'head' ? fp.track : 0, up: nm === 'Label' }));
          out.push(S({ x: X0, y: y + rh, w: CW, h: 1, fill: c.line }));
          y += rh;
        });
        out.push(label(ctx, gx(8), y0 - 34, G(8, 4).w, `${fp.pptHead} / ${fp.pptBody}`, { s: 12.5, wt: 700, c: c.hi, al: 'right' }));
      } else if (v === 3) {
        const g = SF.grid, k = (GBOT - y0) / H, ox = X0, oy = y0, fw = W * k, fh = H * k;
        out.push(S({ x: ox, y: oy, w: fw, h: fh, fill: c.bg, stroke: c.ink, sw: 1 }));
        for (let i = 0; i < 12; i++) out.push(S({ x: ox + g.colX(i) * k, y: oy, w: g.colW * k, h: fh, fill: c.hi, a: 0.14 }));
        for (let j = 0; j < 6; j++) out.push(S({ x: ox + g.x0 * k, y: oy + g.rowY(j) * k, w: (g.x1 - g.x0) * k, h: 1, fill: c.hi, a: 0.6 }));
        const b = { x: ox + fw + 40, w: X1 - ox - fw - 40 }, specs = [['캔버스', `${W} × ${H}px`], ['단', '12단'], ['좌우 여백', g.margin + 'px'], ['단 간격', g.gutter + 'px'], ['단 너비', Math.round(g.colW * 10) / 10 + 'px'], ['행', `6행 · 위 ${g.top} · 아래 ${H - g.bottom}`]];
        specs.forEach(([a1, b1], i) => { const y = oy + i * 52; out.push(S({ x: b.x, y, w: b.w, h: 1, fill: c.line })); out.push(label(ctx, b.x, y + 14, 110, a1, { s: 13, wt: 700, c: c.muted })); out.push(label(ctx, b.x + 110, y + 12, b.w - 110, b1, { s: 16, wt: 800 })); });
      } else {
        const names = Object.keys(window.SF_ICONS || {}).slice(0, 36), per = 12, cs = colsOf(per), rows = Math.ceil(names.length / per), rh = Math.min(120, (GBOT - y0) / rows);
        names.forEach((nm, i) => { const a = cs[i % per], y = y0 + Math.floor(i / per) * rh; out.push({ t: 'icon', name: nm, x: a.x + (a.w - 28) / 2, y: y + 10, w: 28, h: 28, c: c.ink, sw: 1.8 }); out.push(T({ x: a.x - 6, y: y + 50, w: a.w + 12, h: 30, text: nm, s: 9.5, wt: 500, c: c.muted, al: 'center', lh: 1.25 })); });
      }
      return out;
    }
  });

  /* ======================= 결과·검증 ======================= */
  def('mockup', {
    name: '목업', group: '결과·검증', role: 'content',
    variants: ['모바일 화면', '노트북 화면', '모바일 3대', '포스터 액자'],
    fields: ['kicker', 'title', 'body', 'image', 'items'], itemFields: ['title', 'body', 'image'], min: 0, max: 3,
    sample: { kicker: 'Final Design', title: '첫 화면은 지금 할 일 하나로 시작합니다.', body: '역할과 지난 행동을 바탕으로 제안이 바뀌고, 끝낸 일은 바로 다음 일로 이어집니다.', items: [{ title: '오늘의 제안', body: '역할별 첫 과제' }, { title: '진행 현황', body: '팀 전체 진척' }, { title: '빠른 공유', body: '한 번에 보내기' }] },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list } = items(ctx, 0, 3), dev = c.darkBg ? '#2A2A2E' : '#16161A';
      const phone = (x, y, w, field, k) => { const h2 = w * 2.05; out.push(S({ k: 'round', x, y, w, h: h2, fill: dev, r: w * 0.16 })); out.push(...img(ctx, x + w * 0.05, y + w * 0.05, w * 0.9, h2 - w * 0.1, field, { mask: 'round', r: w * 0.12, k })); out.push(S({ k: 'round', x: x + w * 0.36, y: y + w * 0.08, w: w * 0.28, h: w * 0.07, fill: dev, r: w * 0.035 })); return h2; };
      if (v === 0) {
        const a = G(0, 5);
        out.push(...kicker(ctx, a.x, 200, { w: a.w }));
        out.push(...title(ctx, a.x, 240, a.w, 170, { max: 40, min: 26 }));
        out.push(...para(ctx, a.x, 420, a.w, 120, 'body', { s: 16 }));
        const w = 270, h2 = w * 2.05; phone(gx(7) + (G(7, 5).w - w) / 2, (H - h2) / 2 + 40 > GTOP ? Math.max(24, (H - h2) / 2) : GTOP, w, 'image', 0);
      } else if (v === 1) {
        const top0 = top(ctx, out, { sub: false, w: G(0, 8).w }), lw = G(1, 10).w, lx = gx(1), sh = Math.min(GBOT - top0 - 40, lw * 0.6), sw2 = sh / 0.625;
        const x = W / 2 - sw2 / 2 - 18;
        out.push(S({ k: 'round', x, y: top0, w: sw2 + 36, h: sh + 36, fill: dev, r: 16 }));
        out.push(...img(ctx, x + 18, top0 + 18, sw2, sh, 'image', { mask: 'rect', r: 0 }));
        out.push(S({ k: 'round', x: x - 70, y: top0 + sh + 36, w: sw2 + 176, h: 18, fill: SF.mix(dev, '#FFFFFF', 0.25), r: 9 }));
        void lw; void lx;
      } else if (v === 2) {
        const y0 = top(ctx, out, { sub: false }), cs = colsOf(3), w = Math.min(cs[0].w * 0.72, (GBOT - y0 - 60) / 2.05);
        cs.forEach((a, i) => { const hh2 = phone(a.x + (a.w - w) / 2, y0 + (i === 1 ? 0 : 24), w, `items.${i}.image`, i); if (list[i]) { out.push(label(ctx, a.x, y0 + hh2 + (i === 1 ? 8 : 32), a.w, list[i].title, { al: 'center', s: 14.5, wt: 800, field: `items.${i}.title` })); } });
      } else {
        const a = G(0, 5);
        out.push(...kicker(ctx, a.x, 220, { w: a.w }));
        out.push(...title(ctx, a.x, 260, a.w, 170, { max: 40, min: 26 }));
        out.push(...para(ctx, a.x, 440, a.w, 120, 'body', { s: 16 }));
        const fh = GBOT - GTOP + 20, fw = fh / 1.414, fx = gx(7) + (G(7, 5).w - fw) / 2;
        out.push(S({ x: fx, y: GTOP - 10, w: fw, h: fh, fill: dev }));
        out.push(S({ x: fx + 10, y: GTOP, w: fw - 20, h: fh - 20, fill: '#FFFFFF' }));
        out.push(...img(ctx, fx + 40, GTOP + 30, fw - 80, fh - 80, 'image', { mask: 'rect', r: 0 }));
      }
      return out;
    }
  });

  def('hypothesis', {
    name: '가설 검증', group: '결과·검증', role: 'content',
    variants: ['가설 카드', '가설 표'],
    fields: ['kicker', 'title', 'items', 'source'], itemFields: ['title', 'body', 'value'], itemLabels: { title: '가설', body: '근거', value: '판정 (채택·기각·보류)' }, min: 2, max: 5,
    sample: {
      kicker: '가설 검증', title: '세 가설 중 두 개가 채택되었습니다.', source: '파일럿 A/B 테스트(12주), 참가자 n=2,400',
      items: [{ title: '첫 화면에 할 일 하나를 제안하면 과제 성공률이 오른다', body: '성공률 52% → 83% (+31%p), p<0.01', value: '채택' }, { title: '알림을 줄이면 7일 내 이탈이 줄어든다', body: '이탈 64% → 51%, 알림 23건 → 9건', value: '채택' }, { title: '튜토리얼 영상이 설정 완료율을 높인다', body: '시청률 8%, 완료율 차이 없음', value: '기각' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 2, 5), y0 = top(ctx, out, { sub: false });
      const tone = val => /채택|accept|확인/i.test(val || '') ? c.hi : /기각|reject/i.test(val || '') ? c.ink : c.muted;
      const badge = (x, y, val) => { const t = String(val || '보류'), w = Math.max(64, SF.measure(t, ctx.fp.body, 13, 800) + 28), f = tone(t); out.push(S({ k: 'round', x, y, w, h: 28, fill: /기각/.test(t) ? null : f, stroke: f, sw: 1.5, r: 14 })); out.push(T({ x, y, w, h: 28, text: t, s: 13, wt: 800, c: /기각/.test(t) ? f : onCol(f), al: 'center', va: 'middle', lh: 1 })); return w; };
      if (v === 0) {
        const cs = colsOf(n), hh = GBOT - y0;
        list.forEach((it, i) => {
          const a = cs[i], cd = card(ctx, a.x, y0, a.w, hh), p = cd.pad || 0, t = cd.top || p;
          out.push(...cd.nodes);
          out.push(T({ x: a.x + p, y: y0 + t, w: 60, h: 22, text: 'H' + (i + 1), s: 14, wt: 800, c: c.hi, lh: 1.4 }));
          badge(a.x + a.w - p - 80, y0 + t - 3, it.value);
          out.push(...title(ctx, a.x + p, y0 + t + 40, a.w - p * 2, hh - t - 40 - 120 - p, { field: `items.${i}.title`, max: 21, min: 15, c: cd.ink }));
          out.push(S({ x: a.x + p, y: y0 + hh - 116 - p, w: a.w - p * 2, h: 1, fill: c.line }));
          out.push(T({ x: a.x + p, y: y0 + hh - 104 - p, w: 60, h: 20, text: '근거', s: 12, wt: 800, c: c.muted, lh: 1.4 }));
          out.push(...para(ctx, a.x + p, y0 + hh - 80 - p, a.w - p * 2, 80, `items.${i}.body`, { s: 13.5, c: cd.ink }));
        });
      } else {
        const rh = Math.min(100, (GBOT - y0 - 36) / n), cH = G(0, 1), cT = G(1, 6), cB = G(7, 4), cV = G(11, 1);
        out.push(S({ x: X0, y: y0, w: CW, h: 2, fill: c.ink }));
        [[cH, 'No.'], [cT, '가설'], [cB, '근거'], [cV, '판정']].forEach(([a, t]) => out.push(label(ctx, a.x, y0 + 8, a.w + 20, t, { s: 12, wt: 700, c: c.muted })));
        list.forEach((it, i) => {
          const y = y0 + 36 + i * rh;
          out.push(S({ x: X0, y: y + rh - 1, w: CW, h: 1, fill: c.line }));
          out.push(T({ x: cH.x, y, w: cH.w, h: rh, text: 'H' + (i + 1), s: 15, wt: 800, c: c.hi, va: 'middle', lh: 1 }));
          out.push(...title(ctx, cT.x, y + 8, cT.w - 20, rh - 16, { field: `items.${i}.title`, max: 18, min: 14, va: 'middle' }));
          out.push(...para(ctx, cB.x, y + 8, cB.w - 10, rh - 16, `items.${i}.body`, { s: 13.5, va: 'middle', c: c.ink }));
          badge(X1 - 80, y + (rh - 28) / 2, it.value);
        });
      }
      return out;
    }
  });

  def('appendix', {
    name: '부록·참고문헌', group: '결과·검증', role: 'content',
    variants: ['참고문헌 2단', '출처·크레디트 표'],
    fields: ['kicker', 'title', 'items'], itemFields: ['title', 'body'], itemLabels: { title: '저자 · 출처', body: '제목 · 상세' }, min: 1, max: 14,
    sample: {
      kicker: 'Appendix', title: '참고문헌 및 출처',
      items: [{ title: 'Norman, D. (2013)', body: 'The Design of Everyday Things. Basic Books.' }, { title: 'Design Council (2019)', body: 'Framework for Innovation: The Double Diamond.' }, { title: 'Christensen, C. 외 (2016)', body: 'Competing Against Luck. HarperBusiness.' }, { title: '한국인터넷진흥원 (2025)', body: '인터넷이용실태조사 보고서.' }, { title: '내부 자료 (2026)', body: '고객 경험 정기 조사, 상반기·하반기.' }, { title: '내부 자료 (2026)', body: '파일럿 A/B 테스트 결과 보고서.' }, { title: '이미지', body: '모든 사진은 직접 촬영 또는 사용 허가를 받은 자료임.' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 1, 14), y0 = top(ctx, out, { sub: false, ymin: 170 });
      if (v === 0) {
        const per = Math.ceil(n / 2), rh = Math.min(64, (GBOT - y0) / per), cs = [G(0, 6), G(6, 6)];
        list.forEach((it, i) => { const a = cs[Math.floor(i / per)], y = y0 + (i % per) * rh; out.push(T({ x: a.x, y, w: 34, h: 20, text: `[${i + 1}]`, s: 12, wt: 700, c: c.hi, lh: 1.5 })); out.push(T({ x: a.x + 40, y, w: a.w - 60, h: 20, text: it.title || '', s: 13, wt: 700, c: c.ink, lh: 1.5, field: `items.${i}.title` })); out.push(T({ x: a.x + 40, y: y + 21, w: a.w - 60, h: rh - 24, text: it.body || '', s: 12.5, c: c.muted, lh: 1.45, field: `items.${i}.body` })); });
      } else {
        const rh = Math.min(48, (GBOT - y0 - 30) / n), cA = G(0, 4), cB = G(4, 8);
        out.push(S({ x: X0, y: y0, w: CW, h: 2, fill: c.ink }));
        out.push(label(ctx, cA.x, y0 + 8, cA.w, '저자 · 출처', { s: 12, wt: 700, c: c.muted }), label(ctx, cB.x, y0 + 8, cB.w, '제목 · 상세', { s: 12, wt: 700, c: c.muted }));
        list.forEach((it, i) => { const y = y0 + 34 + i * rh; out.push(S({ x: X0, y: y + rh - 1, w: CW, h: 1, fill: c.line })); out.push(T({ x: cA.x, y, w: cA.w, h: rh, text: it.title || '', s: 13, wt: 700, c: c.ink, va: 'middle', lh: 1.3, field: `items.${i}.title` })); out.push(T({ x: cB.x, y, w: cB.w, h: rh, text: it.body || '', s: 13, c: c.muted, va: 'middle', lh: 1.3, field: `items.${i}.body` })); });
      }
      return out;
    }
  });


  /* ======================= 2단계: 전략 도구 ======================= */
  const bl = t => String(t || '').split(/\s*(?:\n|·)\s*/).filter(Boolean);
  const bul = (ctx, x, y, w, h, field, o = {}) => { const t = bl(SF.getPath(ctx.d, field)).join('\n'); return t ? para(ctx, x, y, w, h, field, Object.assign({ text: t, bullets: true, s: 15, lh: 1.5 }, o)) : []; };

  // 모든 점과 먼저 배치한 이름표를 피하면서, 점에서 가장 가까운 빈 자리를 찾음
  function plotLabels(ctx, out, bounds, points, reserved = []) {
    const gap = 4, markers = points.map(({ x, y, d, fill, stroke }) =>
      S({ k: 'ellipse', x: x - d / 2, y: y - d / 2, w: d, h: d, fill, stroke, sw: stroke ? 2 : 0 }));
    const occupied = [...markers, ...reserved], labels = [], leaders = [];
    const crosses = (x1, y1, x2, y2, b) => {
      let enter = 0, exit = 1;
      for (const [start, end, min, max] of [
        [x1, x2, b.x, b.x + b.w], [y1, y2, b.y, b.y + b.h]
      ]) {
        const d = end - start;
        if (!d) {
          if (start <= min || start >= max) return false;
          continue;
        }
        const a = (min - start) / d, z = (max - start) / d;
        enter = Math.max(enter, Math.min(a, z));
        exit = Math.min(exit, Math.max(a, z));
      }
      return enter < exit;
    };
    const fits = ({ x, y, w, h }) => x >= bounds.x && y >= bounds.y &&
      x + w <= bounds.x + bounds.w && y + h <= bounds.y + bounds.h &&
      !occupied.some(b => x < b.x + b.w + gap && x + w + gap > b.x &&
        y < b.y + b.h + gap && y + h + gap > b.y);
    points.forEach((p, i) => {
      const text = p.title || '';
      if (!text) return;
      const wt = p.wt || 700, scale = Math.max(0.85, Math.min(1.2, ctx.k / 1.1)) * Math.min(1, ctx.ts);
      const max = Math.round((p.size || 13) * scale * 2) / 2, lh = 1.2, h = Math.ceil(max * lh * 2 + 2);
      const family = ctx.fp.body + ",'Pretendard','Apple SD Gothic Neo',sans-serif";
      const w = Math.min(160, Math.max(24, Math.ceil(SF.measure(text, family, max, wt)) + 8));
      const size = SF.fit(text, family, wt, w, h, max, Math.min(9, max), lh);
      const edge = p.d / 2 + 8, clamp = (n, min, max) => Math.min(max, Math.max(min, n));
      const xs = [p.x + edge, p.x - edge - w, p.x - w / 2];
      const ys = [p.y - h / 2, p.y - edge - h, p.y + edge];
      const candidates = ys.flatMap(y => xs.map(x => ({
        x: clamp(x, bounds.x, bounds.x + bounds.w - w),
        y: clamp(y, bounds.y, bounds.y + bounds.h - h), w, h
      })));
      let spot = candidates.find(fits);
      if (!spot) {
        let nearest = Infinity;
        for (let y = bounds.y; y + h <= bounds.y + bounds.h; y += 8) {
          for (let x = bounds.x; x + w <= bounds.x + bounds.w; x += 8) {
            const candidate = { x, y, w, h };
            const distance = Math.hypot(x + w / 2 - p.x, y + h / 2 - p.y);
            if (distance >= nearest || !fits(candidate)) continue;
            spot = candidate;
            nearest = distance;
          }
        }
      }
      if (!spot) return;
      occupied.push(spot);
      const endX = clamp(p.x, spot.x, spot.x + w), endY = clamp(p.y, spot.y, spot.y + h);
      if (Math.hypot(endX - p.x, endY - p.y) > edge + 4) {
        leaders.push({ x1: p.x, y1: p.y, x2: endX, y2: endY, spot });
      }
      labels.push(T({ ...spot, text, s: size, wt, lh, fit: 1, c: p.color || ctx.c.ink, va: 'middle', field: `items.${i}.title` }));
    });
    const guides = leaders.filter(({ x1, y1, x2, y2, spot }) =>
      !occupied.slice(markers.length).some(b => b !== spot && crosses(x1, y1, x2, y2, b)));
    out.push(...guides.map(({ x1, y1, x2, y2 }) => Ln(x1, y1, x2, y2, { c: ctx.c.muted, sw: 1 })),
      ...markers, ...labels);
  }

  def('swot', {
    name: 'SWOT', group: '전략', role: 'content',
    variants: ['4분면', '가로 4단'],
    fields: ['kicker', 'title', 'items'], itemFields: ['title', 'body'], itemLabels: { title: '영역 이름', body: '내용 (· 또는 줄바꿈으로 나눔)' }, min: 4, max: 4,
    sample: {
      kicker: 'SWOT', title: '강한 재구매 기반을 신규 고객 경험으로 넓힐 때입니다.',
      items: [{ title: '강점', body: '재구매 고객 비중 62% · 업계 최고 수준의 배송 속도 · 자체 물류 거점 5곳' }, { title: '약점', body: '가입 후 7일 이탈 64% · 앱 첫 화면 탐색이 어려움 · 신규 획득 비용 상승' }, { title: '기회', body: '1인 가구 정기 구매 수요 증가 · 제휴 카드 결제 확대 · 지역 매장 픽업 선호' }, { title: '위협', body: '대형 플랫폼의 당일 배송 확대 · 광고 단가 상승 · 개인정보 규제 강화' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list } = items(ctx, 4, 4), L4 = ['S', 'W', 'O', 'T'], y0 = top(ctx, out, { sub: false });
      if (v === 0) {
        const hh = (GBOT - y0 - GUT) / 2;
        list.forEach((it, i) => {
          const a = G((i % 2) * 6, 6), y = y0 + Math.floor(i / 2) * (hh + GUT), cd = card(ctx, a.x, y, a.w, hh, { hl: i === 0 }), p = cd.pad || 0, t = cd.top || p;
          out.push(...cd.nodes);
          out.push(T({ x: a.x + a.w - p - 80, y: y + t - 14, w: 80, h: 80, text: L4[i], f: 'head', s: 64, wt: 800, c: i === 0 ? cd.ink : c.hi, al: 'right', lh: 1, op: i === 0 ? 0.35 : 0.22 }));
          out.push(label(ctx, a.x + p, y + t, a.w - p * 2 - 90, it.title, { s: 18, wt: 800, c: cd.ink, h: 28, field: `items.${i}.title` }));
          out.push(...bul(ctx, a.x + p, y + t + 40, a.w - p * 2, hh - t - 40 - p, `items.${i}.body`, { c: cd.ink, s: 17 }));
        });
      } else {
        const cs = colsOf(4), hh = GBOT - y0;
        list.forEach((it, i) => {
          const a = cs[i];
          out.push(S({ x: a.x, y: y0, w: a.w, h: 96, fill: i < 2 ? (i === 0 ? c.hi : c.ink) : SF.mix(c.hi, c.bg, 0.55 + (i - 2) * 0.2) }));
          const f = i < 2 ? (i === 0 ? c.hi : c.ink) : SF.mix(c.hi, c.bg, 0.55 + (i - 2) * 0.2);
          out.push(T({ x: a.x + 20, y: y0 + 14, w: 80, h: 70, text: L4[i], f: 'head', s: 56, wt: 800, c: onCol(f), lh: 1.1 }));
          out.push(T({ x: a.x + 86, y: y0, w: a.w - 100, h: 96, text: it.title || '', s: 17, wt: 800, c: onCol(f), va: 'middle', lh: 1.25, field: `items.${i}.title` }));
          out.push(...bul(ctx, a.x, y0 + 120, a.w, hh - 120, `items.${i}.body`, { c: c.ink }));
        });
        out.push(label(ctx, cs[0].x, GBOT + 2, cs[1].x + cs[1].w - cs[0].x, '내부 요인', { s: 11.5, wt: 700, c: c.muted, al: 'center' }), label(ctx, cs[2].x, GBOT + 2, cs[3].x + cs[3].w - cs[2].x, '외부 요인', { s: 11.5, wt: 700, c: c.muted, al: 'center' }));
      }
      return out;
    }
  });

  def('bmc', {
    name: '비즈니스 모델 캔버스', group: '전략', role: 'content',
    variants: ['9블록 캔버스'],
    fields: ['kicker', 'title', 'items'], itemFields: ['title', 'body'], itemLabels: { title: '블록 이름', body: '내용 (· 로 나눔)' }, min: 9, max: 9,
    sample: {
      kicker: 'Business Model Canvas', title: '정기 구매가 수익의 중심이 됩니다.',
      items: [{ title: '핵심 파트너', body: '산지 협력 농가 · 지역 물류사 · 제휴 카드사' }, { title: '핵심 활동', body: '수요 예측 · 콜드체인 운영 · 큐레이션' }, { title: '핵심 자원', body: '물류 거점 5곳 · 구매 데이터 · 브랜드 신뢰' }, { title: '가치 제안', body: '매주 고민 없이 받는 신선한 한 끼 · 남기지 않는 1인 분량' }, { title: '고객 관계', body: '자동 정기 구매 · 취향 학습 추천 · 1:1 상담' }, { title: '채널', body: '앱 · 웹 · 매장 픽업' }, { title: '고객 세그먼트', body: '1~2인 가구 직장인 · 건강 관리층' }, { title: '비용 구조', body: '원재료 48% · 물류 22% · 마케팅 12%' }, { title: '수익원', body: '정기 구독료 · 단품 구매 · 제휴 수수료' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], { list } = items(ctx, 9, 9), y0 = top(ctx, out, { sub: false, ymin: 160 });
      const hh = GBOT - y0, topH = hh * 0.68, botH = hh - topH - 8, cw = (CW - 8 * 4) / 5, X = k => X0 + k * (cw + 8);
      const slots = [[X(0), y0, cw, topH], [X(1), y0, cw, topH / 2 - 4], [X(1), y0 + topH / 2 + 4, cw, topH / 2 - 4], [X(2), y0, cw, topH], [X(3), y0, cw, topH / 2 - 4], [X(3), y0 + topH / 2 + 4, cw, topH / 2 - 4], [X(4), y0, cw, topH], [X0, y0 + topH + 8, (CW - 8) / 2, botH], [X0 + (CW - 8) / 2 + 8, y0 + topH + 8, (CW - 8) / 2, botH]];
      list.forEach((it, i) => {
        const [x, y, w, h2] = slots[i], hl = i === 3;
        out.push(S({ x, y, w, h: h2, fill: hl ? c.hi : c.surface }));
        out.push(label(ctx, x + 14, y + 12, w - 28, it.title, { s: 12.5, wt: 800, c: hl ? c.onHi : c.hi, field: `items.${i}.title` }));
        out.push(...bul(ctx, x + 14, y + 40, w - 28, h2 - 50, `items.${i}.body`, { s: 12.5, c: hl ? c.onHi : c.ink, lh: 1.45 }));
      });
      return out;
    }
  });

  def('scamper', {
    name: 'SCAMPER 아이디어', group: '전략', role: 'content',
    variants: ['7칸 그리드', '세로 목록'],
    fields: ['kicker', 'title', 'items'], itemFields: ['title', 'body'], itemLabels: { title: '질문 (대체·결합 등)', body: '아이디어' }, min: 7, max: 7,
    sample: {
      kicker: 'SCAMPER', title: '일곱 가지 질문으로 정기 구매 경험을 다시 봅니다.',
      items: [{ title: '대체', body: '종이 영수증 대신 앱 속 레시피 카드' }, { title: '결합', body: '식재료와 조리 영상을 한 상자로' }, { title: '적용', body: '구독 OTT의 “다음 화” 방식을 다음 주 메뉴에' }, { title: '수정', body: '1인분 포장을 0.5인분 단위로 세분' }, { title: '다른 용도', body: '남은 보냉팩을 회수해 포인트로' }, { title: '제거', body: '정기 구매 해지 위약 조건 없애기' }, { title: '재배열', body: '결제를 주문 전이 아니라 수령 후로' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list } = items(ctx, 7, 7), y0 = top(ctx, out, { sub: false }), L7 = 'SCAMPER'.split('');
      if (v === 0) {
        const cs = colsOf(4), hh = (GBOT - y0 - GUT) / 2;
        list.forEach((it, i) => {
          const a = cs[i % 4], y = y0 + Math.floor(i / 4) * (hh + GUT), cd = card(ctx, a.x, y, a.w, hh), p = cd.pad || 0, t = cd.top || p;
          out.push(...cd.nodes);
          out.push(T({ x: a.x + p, y: y + t - 6, w: 60, h: 56, text: L7[i], f: 'head', s: 44, wt: 800, c: c.hi, lh: 1.1 }));
          out.push(label(ctx, a.x + p + 52, y + t + 10, a.w - p * 2 - 52, it.title, { s: 14, wt: 800, c: cd.ink, field: `items.${i}.title` }));
          out.push(...para(ctx, a.x + p, y + t + 62, a.w - p * 2, hh - t - 62 - p, `items.${i}.body`, { s: 15, c: cd.ink }));
        });
        const a = cs[3], y = y0 + hh + GUT;
        out.push(S({ x: a.x, y, w: a.w, h: hh, fill: c.hi }));
        out.push(T({ x: a.x + 24, y: y + 24, w: a.w - 48, h: hh - 48, text: '7개 질문으로\n아이디어를 넓히고\n평가표로 좁힘', s: 17, wt: 800, c: c.onHi, lh: 1.45, va: 'bottom' }));
      } else {
        const rh = (GBOT - y0) / 7;
        list.forEach((it, i) => {
          const y = y0 + i * rh;
          out.push(S({ x: X0, y: y + rh - 1, w: CW, h: 1, fill: c.line }));
          out.push(T({ x: X0, y, w: 60, h: rh, text: L7[i], f: 'head', s: Math.min(34, rh * 0.62), wt: 800, c: c.hi, va: 'middle', lh: 1 }));
          out.push(T({ x: X0 + 70, y, w: G(0, 3).w - 70, h: rh, text: it.title || '', s: 15, wt: 800, c: c.ink, va: 'middle', lh: 1.2, field: `items.${i}.title` }));
          out.push(T({ x: gx(3), y, w: G(3, 9).w, h: rh, text: it.body || '', s: 15.5, c: c.ink, va: 'middle', lh: 1.35, field: `items.${i}.body` }));
        });
      }
      return out;
    }
  });

  def('positioning', {
    name: '포지셔닝 맵', group: '전략', role: 'content',
    variants: ['포지셔닝 맵', '영향·노력 매트릭스'],
    fields: ['kicker', 'title', 'meta', 'items'], itemFields: ['title', 'value', 'value2', 'body'], itemLabels: { title: '이름', value: '가로 위치 (0~100)', value2: '세로 위치 (0~100)', body: '메모' }, min: 2, max: 10,
    fieldLabels: { meta: '축 이름 (가로 낮음 · 가로 높음 · 세로 낮음 · 세로 높음)' },
    sample: {
      kicker: 'Positioning', title: '전문성과 합리적 가격 사이의 빈자리를 노립니다.', meta: '가격 낮음 · 가격 높음 · 범용 · 전문',
      items: [{ title: '우리 서비스', value: '38', value2: '78', body: '목표 위치' }, { title: 'A사', value: '82', value2: '84' }, { title: 'B사', value: '25', value2: '30' }, { title: 'C사', value: '60', value2: '45' }, { title: 'D사', value: '72', value2: '22' }, { title: 'E사', value: '15', value2: '58' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list } = items(ctx, 2, 10), y0 = top(ctx, out, { sub: false });
      const ax = bl(ctx.d.meta), A = G(v === 0 ? 2 : 0, 8), box = { x: A.x, y: y0 + 10, w: A.w, h: GBOT - y0 - 50 };
      const px = it => box.x + Math.max(0, Math.min(100, nv(it.value))) / 100 * box.w, py = it => box.y + box.h - Math.max(0, Math.min(100, nv(it.value2))) / 100 * box.h;
      if (v === 1) {
        const q = [['빠른 성과', '영향 크고 노력 적음'], ['큰 과제', '영향 크고 노력 많음'], ['작은 개선', '영향 작고 노력 적음'], ['보류', '영향 작고 노력 많음']];
        q.forEach(([t1, t2], i) => { const x = box.x + (i % 2) * box.w / 2, y = box.y + Math.floor(i / 2) * box.h / 2; out.push(S({ x: x + 2, y: y + 2, w: box.w / 2 - 4, h: box.h / 2 - 4, fill: i === 0 ? SF.mix(c.bg, c.hi, 0.14) : c.surface })); out.push(label(ctx, x + 16, y + 12, box.w / 2 - 32, t1, { s: 14, wt: 800, c: i === 0 ? c.hi : c.muted })); out.push(label(ctx, x + 16, y + 34, box.w / 2 - 32, t2, { s: 11.5, wt: 500, c: c.muted })); });
        ax[0] = ax[0] || '노력 적음'; ax[1] = ax[1] || '노력 많음'; ax[2] = ax[2] || '영향 작음'; ax[3] = ax[3] || '영향 큼';
      } else {
        out.push(S({ x: box.x, y: box.y + box.h / 2, w: box.w, h: 1.5, fill: c.ink }), S({ x: box.x + box.w / 2, y: box.y, w: 1.5, h: box.h, fill: c.ink }));
      }
      out.push(label(ctx, box.x, box.y + box.h + 10, 200, ax[0] || '', { s: 12.5, c: c.muted, wt: 700 }), label(ctx, box.x + box.w - 200, box.y + box.h + 10, 200, (ax[1] || '') + ' →', { s: 12.5, c: c.muted, wt: 700, al: 'right' }));
      if (v === 0) { out.push(label(ctx, box.x + box.w / 2 + 10, box.y + box.h - 22, 200, ax[2] || '', { s: 12.5, c: c.muted, wt: 700 }), label(ctx, box.x + box.w / 2 + 10, box.y, 200, '↑ ' + (ax[3] || ''), { s: 12.5, c: c.muted, wt: 700 })); }
      else { out.push(label(ctx, box.x - 4, box.y - 26, 200, '↑ ' + (ax[3] || ''), { s: 12.5, c: c.muted, wt: 700 })); }
      const labels = out.filter(n => n.t === 'text').map(n => ({ ...n, w: Math.min(n.w, SF.measure(n.text, ctx.fp.body, n.s * 1.2, n.wt) + 8) }));
      plotLabels(ctx, out, box, list.map((it, i) => ({
        x: px(it), y: py(it), title: it.title, d: i ? 18 : 28, fill: i ? c.bg : c.hi,
        stroke: i ? c.ink : c.hi, size: i ? 14 : 16, wt: i ? 600 : 800, color: i ? c.ink : c.hi
      })), labels);
      if (v === 1) {
        const b = G(8, 4), rh = Math.min(56, (GBOT - box.y - 28) / list.length);
        out.push(label(ctx, b.x + 24, box.y, b.w - 24, '항목', { s: 12, wt: 800, c: c.muted }));
        list.forEach((it, i) => { const y = box.y + 28 + i * rh; out.push(S({ x: b.x + 24, y: y + rh - 1, w: b.w - 24, h: 1, fill: c.line })); out.push(T({ x: b.x + 24, y, w: b.w - 24, h: rh, text: `${it.title || ''}${it.body ? '  ·  ' + it.body : ''}`, s: 13.5, wt: 600, c: c.ink, va: 'middle', lh: 1.3 })); });
      }
      return out;
    }
  });

  def('scorecard', {
    name: '평가표', group: '전략', role: 'content',
    variants: ['점수 점', '점수 막대'],
    fields: ['kicker', 'title', 'subtitle', 'table', 'source'], fieldLabels: { table: '표 (첫 행: 기준 | 안 이름들, 아래: 기준 | 점수 1~5)' },
    sample: {
      kicker: '대안 평가', title: 'B안이 다섯 기준 중 네 개에서 가장 높습니다.', subtitle: '각 기준 5점 만점, 팀 6명 평균',
      table: [['기준', 'A안 · 기능 추가', 'B안 · 첫 화면 개편', 'C안 · 혜택 강화'], ['고객 가치', '3', '5', '4'], ['구현 난이도(쉬울수록 높음)', '2', '4', '5'], ['비용 효율', '2', '4', '3'], ['브랜드 적합성', '4', '5', '3'], ['측정 용이성', '3', '4', '4']]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, rows = (ctx.d.table || []).filter(r => r && r.length), y0 = top(ctx, out);
      if (rows.length < 2) return out;
      const head = rows[0], body = rows.slice(1), nc = head.length - 1, nr = body.length;
      const sums = head.slice(1).map((_, j) => body.reduce((a, r) => a + nv(r[j + 1]), 0)), best = sums.indexOf(Math.max(...sums));
      const lw = G(0, 4).w, cw = (CW - lw) / nc, rh = Math.min(64, (GBOT - y0 - 120) / nr);
      out.push(S({ x: X0 + lw + best * cw, y: y0 - 6, w: cw, h: 56 + nr * rh + 70, fill: SF.mix(c.bg, c.hi, 0.09) }));
      head.slice(1).forEach((t, j) => out.push(T({ x: X0 + lw + j * cw + 8, y: y0, w: cw - 16, h: 44, text: t, s: 14, wt: 800, c: j === best ? c.hi : c.ink, al: 'center', va: 'middle', lh: 1.25 })));
      body.forEach((r, i) => {
        const y = y0 + 52 + i * rh;
        out.push(S({ x: X0, y, w: CW, h: 1, fill: c.line }));
        out.push(T({ x: X0, y, w: lw - 16, h: rh, text: r[0] || '', s: 14.5, wt: 600, c: c.ink, va: 'middle', lh: 1.3 }));
        r.slice(1, nc + 1).forEach((val, j) => {
          const sc = Math.max(0, Math.min(5, nv(val))), cx = X0 + lw + j * cw + cw / 2, cy = y + rh / 2, col = j === best ? c.hi : c.ink;
          if (v === 0) {
            const d = Math.min(16, rh - 24), g2 = 7, k = Math.round(sc), sx0 = cx - (5 * d + 4 * g2) / 2;
            for (let q = 0; q < 5; q++) out.push(S({ k: 'ellipse', x: sx0 + q * (d + g2), y: cy - d / 2, w: d, h: d, fill: q < k ? col : c.bg, stroke: q < k ? col : c.line, sw: 1.5 }));
          } else {
            const bw = cw - 70;
            out.push(S({ x: cx - bw / 2, y: cy - 5, w: bw, h: 10, fill: c.line }), S({ x: cx - bw / 2, y: cy - 5, w: bw * sc / 5, h: 10, fill: col }));
            out.push(T({ x: cx + bw / 2 + 8, y: cy - 10, w: 30, h: 20, text: String(val), s: 13, wt: 800, c: col, va: 'middle', lh: 1 }));
          }
        });
      });
      const ty = y0 + 52 + nr * rh;
      out.push(S({ x: X0, y: ty, w: CW, h: 2, fill: c.ink }));
      out.push(T({ x: X0, y: ty + 8, w: lw, h: 50, text: '합계', s: 15, wt: 800, c: c.ink, va: 'middle', lh: 1 }));
      sums.forEach((s2, j) => out.push(T({ x: X0 + lw + j * cw, y: ty + 8, w: cw, h: 50, text: `${fmt(s2)} / ${nr * 5}`, f: 'head', s: 22, wt: 800, c: j === best ? c.hi : c.ink, al: 'center', va: 'middle', lh: 1 })));
      return out;
    }
  });

  /* ======================= 2단계: 비주얼 스토리텔링 ======================= */
  def('storyboard', {
    name: '스토리보드', group: '스토리텔링', role: 'content',
    variants: ['6컷 스토리보드', '3컷 시나리오', 'Before / After', '스토리 아크'],
    fields: ['kicker', 'title', 'items'], itemFields: ['title', 'body', 'value', 'image'], itemLabels: { title: '장면', body: '설명 · 대사', value: '긴장도 (스토리 아크, 1~5)' }, min: 2, max: 6,
    sample: {
      kicker: 'Storyboard', title: '퇴근길 10분, 저녁 메뉴가 정해집니다.',
      items: [{ title: '퇴근 지하철', body: '“오늘 저녁 뭐 먹지?” 냉장고에 뭐가 있는지 기억나지 않음', value: '2' }, { title: '앱 알림', body: '남은 재료로 만들 수 있는 메뉴 3개가 도착', value: '3' }, { title: '한 번에 선택', body: '부족한 재료 2개만 담아 30분 뒤 픽업 예약', value: '4' }, { title: '매장 픽업', body: '줄 서지 않고 보관함에서 바로 수령', value: '5' }, { title: '저녁 식탁', body: '레시피 카드대로 20분 만에 완성', value: '4' }, { title: '다음 주', body: '맛 평가가 다음 주 추천에 반영됨', value: '3' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 2, 6), y0 = top(ctx, out, { sub: false });
      if (v === 0 || v === 1) {
        const k = v === 0 ? Math.min(6, n) : Math.min(3, n), per = v === 0 ? 3 : 3, rows = Math.ceil(k / per), cs = colsOf(per), rh = (GBOT - y0 - GUT * (rows - 1)) / rows, ih = rh - (v === 0 ? 74 : 120);
        list.slice(0, k).forEach((it, i) => {
          const a = cs[i % per], y = y0 + Math.floor(i / per) * (rh + GUT);
          out.push(...img(ctx, a.x, y, a.w, ih, `items.${i}.image`, { k: i, mask: 'rect', r: 0 }));
          out.push(S({ x: a.x, y, w: 40, h: 28, fill: c.ink }));
          out.push(T({ x: a.x, y, w: 40, h: 28, text: SF.pad2(i + 1), s: 13, wt: 800, c: onCol(c.ink), al: 'center', va: 'middle', lh: 1 }));
          out.push(label(ctx, a.x, y + ih + 10, a.w, it.title, { s: 15, wt: 800, field: `items.${i}.title` }));
          out.push(...para(ctx, a.x, y + ih + 38, a.w, rh - ih - 38, `items.${i}.body`, { s: 13.5, c: c.ink }));
          if (v === 1 && i < k - 1) out.push({ t: 'icon', name: 'arrow-right', x: a.x + a.w + 2, y: y + ih / 2 - 10, w: 20, h: 20, c: c.muted, sw: 2 });
        });
      } else if (v === 2) {
        const hh = GBOT - y0, labs = ['BEFORE', 'AFTER'];
        [0, 1].forEach(i => {
          const a = G(i * 6, 6), it = list[i] || {};
          out.push(...img(ctx, a.x, y0, a.w, hh - 96, `items.${i}.image`, { k: i, mask: 'rect', r: 0 }));
          out.push(S({ x: a.x, y: y0, w: 104, h: 32, fill: i ? c.hi : c.ink }));
          out.push(T({ x: a.x, y: y0, w: 104, h: 32, text: labs[i], s: 12.5, wt: 800, c: onCol(i ? c.hi : c.ink), al: 'center', va: 'middle', ls: 0.12, lh: 1 }));
          out.push(label(ctx, a.x, GBOT - 84, a.w, it.title, { s: 17, wt: 800, field: `items.${i}.title` }));
          out.push(...para(ctx, a.x, GBOT - 54, a.w, 54, `items.${i}.body`, { s: 14, c: c.ink }));
        });
        out.push(S({ k: 'ellipse', x: W / 2 - 22, y: y0 + (GBOT - y0 - 96) / 2 - 22, w: 44, h: 44, fill: c.bg, stroke: c.line, sw: 1 }));
        out.push({ t: 'icon', name: 'arrow-right', x: W / 2 - 11, y: y0 + (GBOT - y0 - 96) / 2 - 11, w: 22, h: 22, c: c.hi, sw: 2 });
      } else {
        const k = Math.min(6, n), cw = CW / k, ch = { y: y0 + 20, h: 210 }, sy = val => ch.y + ch.h - (Math.max(1, Math.min(5, nv(val) || 3)) - 1) / 4 * ch.h;
        const pts = list.slice(0, k).map((it, i) => [X0 + cw * i + cw / 2, sy(it.value)]);
        out.push(S({ x: X0, y: ch.y + ch.h + 1, w: CW, h: 1, fill: c.line }));
        pts.forEach((p, i) => { if (i) out.push(Ln(pts[i - 1][0], pts[i - 1][1], p[0], p[1], { c: c.hi, sw: 3 })); });
        const peak = list.slice(0, k).reduce((b, it, i) => (nv(it.value) > nv(list[b].value) ? i : b), 0);
        pts.forEach(([x, y], i) => {
          out.push(S({ k: 'ellipse', x: x - 10, y: y - 10, w: 20, h: 20, fill: i === peak ? c.hi : c.bg, stroke: c.hi, sw: 3 }));
          if (i === peak) out.push(T({ x: x - 60, y: y - 38, w: 120, h: 22, text: '절정', s: 12, wt: 800, c: c.hi, al: 'center', lh: 1.3 }));
          const tx = X0 + cw * i + 6, ty = ch.y + ch.h + 24;
          out.push(T({ x: tx, y: ty, w: cw - 12, h: 20, text: SF.pad2(i + 1), s: 12, wt: 800, c: c.hi, lh: 1.4 }));
          out.push(label(ctx, tx, ty + 24, cw - 12, list[i].title, { s: 15, wt: 800, field: `items.${i}.title` }));
          out.push(...para(ctx, tx, ty + 52, cw - 12, GBOT - ty - 52, `items.${i}.body`, { s: 13.5, c: c.ink }));
        });
      }
      return out;
    }
  });

  /* ======================= 2단계: 서비스 블루프린트·이해관계자 ======================= */
  def('blueprint', {
    name: '서비스 블루프린트', group: '리서치', role: 'content',
    variants: ['블루프린트'],
    fields: ['kicker', 'title', 'table'], fieldLabels: { table: '표 (첫 행: 구분 | 단계들, 아래: 영역 | 내용)' },
    sample: {
      kicker: 'Service Blueprint', title: '픽업 경험의 병목은 보이지 않는 재고 확인입니다.',
      table: [['구분', '주문', '결제', '준비 알림', '픽업', '후기'], ['고객 행동', '앱에서 메뉴 선택', '간편 결제', '알림 확인', '보관함에서 수령', '맛 평가 남김'], ['접점', '추천 화면', '결제 화면', '푸시 알림', '매장 보관함', '평가 카드'], ['직원 행동', '—', '—', '재고 확인 후 포장', '보관함 적재', '불만 응대'], ['지원 시스템', '추천 엔진', 'PG 연동', '재고 시스템(수동)', '보관함 잠금 API', 'CRM']]
    },
    render(ctx) {
      const c = ctx.c, out = [], rows = (ctx.d.table || []).filter(r => r && r.length), y0 = top(ctx, out, { sub: false, ymin: 160 });
      if (rows.length < 2) return out;
      const head = rows[0], body = rows.slice(1), nc = head.length - 1, nr = body.length, lw = G(0, 2).w, x0 = X0 + lw + 12, cw = (X1 - x0) / nc;
      const rh = (GBOT - y0 - 44) / nr, lines = { 1: '상호작용선', 2: '가시선', 3: '내부 상호작용선' };
      head.slice(1).forEach((t, j) => { out.push(S({ k: 'homePlate', x: x0 + j * cw + 2, y: y0, w: cw - 4, h: 34, fill: j === 0 ? c.hi : SF.mix(c.hi, c.bg, 0.35 + j * 0.08) })); out.push(T({ x: x0 + j * cw + 12, y: y0, w: cw - 36, h: 34, text: t, s: 13.5, wt: 800, c: onCol(j === 0 ? c.hi : SF.mix(c.hi, c.bg, 0.35 + j * 0.08)), va: 'middle', lh: 1.2 })); });
      body.forEach((r, i) => {
        const y = y0 + 44 + i * rh;
        if (lines[i]) { out.push(Ln(X0, y - 2, X1, y - 2, { c: i === 2 ? c.hi : c.muted, sw: 1.2, dash: '5 4' })); out.push(T({ x: X1 - 160, y: y - 18, w: 160, h: 16, text: lines[i], s: 10.5, wt: 700, c: i === 2 ? c.hi : c.muted, al: 'right', lh: 1.3 })); }
        out.push(T({ x: X0, y: y + 6, w: lw, h: rh - 12, text: r[0] || '', s: 13.5, wt: 800, c: c.ink, va: 'middle', lh: 1.3 }));
        r.slice(1, nc + 1).forEach((val, j) => {
          const empty = !val || /^[—\-–]$/.test(val.trim()), pain = /수동|지연|병목|!/.test(val || '');
          if (!empty) out.push(S({ k: ctx.mood.radius ? 'round' : 'rect', x: x0 + j * cw + 4, y: y + 8, w: cw - 8, h: rh - 18, fill: pain ? SF.mix(c.bg, c.hi, 0.22) : i === 0 ? c.surface : c.bg, stroke: pain ? c.hi : c.line, sw: pain ? 1.5 : 1, r: 6 }));
          out.push(T({ x: x0 + j * cw + 14, y: y + 8, w: cw - 28, h: rh - 18, text: empty ? '' : val, s: 12.5, wt: pain ? 700 : 500, c: c.ink, va: 'middle', lh: 1.35 }));
        });
      });
      return out;
    }
  });

  def('stakeholder', {
    name: '이해관계자 지도', group: '리서치', role: 'content',
    variants: ['동심원 지도', '영향력·관심도'],
    fields: ['kicker', 'title', 'items'], itemFields: ['title', 'value', 'value2', 'body'], itemLabels: { title: '이해관계자', value: '거리 1~3 / 영향력 0~100', value2: '관심도 0~100', body: '메모' }, min: 2, max: 10,
    sample: {
      kicker: 'Stakeholder Map', title: '매장 직원이 가장 가까운 협력자입니다.',
      items: [{ title: '1인 가구 고객', value: '1', value2: '90', body: '핵심 사용자' }, { title: '매장 직원', value: '1', value2: '80', body: '픽업 운영' }, { title: '물류 파트너', value: '2', value2: '55', body: '배송·회수' }, { title: '산지 농가', value: '2', value2: '40', body: '원재료' }, { title: '제휴 카드사', value: '3', value2: '35', body: '결제 혜택' }, { title: '지자체', value: '3', value2: '20', body: '포장재 규제' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list } = items(ctx, 2, 10), y0 = top(ctx, out, { sub: false });
      if (v === 0) {
        const R = Math.min((GBOT - y0) / 2, 240), cx = gx(3) + R * 0.6, cy = y0 + (GBOT - y0) / 2, rings = ['핵심', '직접 관계', '간접 관계'];
        for (let k = 3; k >= 1; k--) { const r = R * k / 3; out.push(S({ k: 'ellipse', x: cx - r, y: cy - r, w: r * 2, h: r * 2, fill: SF.mix(c.bg, c.hi, 0.04 + (3 - k) * 0.07), stroke: c.line, sw: 1 })); out.push(T({ x: cx - 60, y: cy - r + 6, w: 120, h: 18, text: rings[k - 1], s: 11, wt: 700, c: c.muted, al: 'center', lh: 1.3 })); }
        out.push(S({ k: 'ellipse', x: cx - 22, y: cy - 22, w: 44, h: 44, fill: c.hi }));
        out.push({ t: 'icon', name: 'star', x: cx - 10, y: cy - 10, w: 20, h: 20, c: c.onHi, sw: 2 });
        const points = list.map(it => ({ title: it.title, ring: Math.max(1, Math.min(3, Math.round(nv(it.value) || 2))) }));
        [1, 2, 3].forEach(ring => {
          const members = points.filter(p => p.ring === ring);
          members.forEach((p, j) => {
            const r = R * (ring - 0.38) / 3, a = -Math.PI * 0.8 + (j + 0.5) * Math.PI * 1.6 / members.length;
            Object.assign(p, { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), d: 16, fill: ring === 1 ? c.hi : c.ink });
          });
        });
        const reserved = [
          { x: cx - 22, y: cy - 22, w: 44, h: 44 },
          ...rings.map((_, i) => ({ x: cx - 34, y: cy - R * (i + 1) / 3 + 6, w: 68, h: 22 }))
        ];
        plotLabels(ctx, out, { x: X0, y: y0, w: G(0, 8).w, h: GBOT - y0 }, points, reserved);
        const b = G(8, 4), rh = Math.min(56, (GBOT - y0) / list.length);
        list.forEach((it, i) => { const y = y0 + i * rh; out.push(S({ x: b.x, y: y + rh - 1, w: b.w, h: 1, fill: c.line })); out.push(T({ x: b.x, y, w: b.w * 0.5, h: rh, text: it.title || '', s: 14, wt: 800, c: c.ink, va: 'middle', lh: 1.25 })); out.push(T({ x: b.x + b.w * 0.5, y, w: b.w * 0.5, h: rh, text: it.body || '', s: 13, c: c.muted, va: 'middle', lh: 1.3, field: `items.${i}.body` })); });
      } else {
        const A = G(0, 8), box = { x: A.x, y: y0 + 28, w: A.w, h: GBOT - y0 - 64 };
        const q = [['적극 관리', '영향력 높음 · 관심 높음'], ['만족 유지', '영향력 높음 · 관심 낮음'], ['정보 공유', '영향력 낮음 · 관심 높음'], ['관찰', '영향력 낮음 · 관심 낮음']];
        [[1, 0], [0, 0], [1, 1], [0, 1]].forEach(([qx, qy], i) => { const x = box.x + qx * box.w / 2, y = box.y + qy * box.h / 2; out.push(S({ x: x + 2, y: y + 2, w: box.w / 2 - 4, h: box.h / 2 - 4, fill: i === 0 ? SF.mix(c.bg, c.hi, 0.14) : c.surface })); out.push(label(ctx, x + 14, y + 10, box.w / 2 - 28, q[i][0], { s: 13.5, wt: 800, c: i === 0 ? c.hi : c.muted })); });
        out.push(label(ctx, box.x, box.y + box.h + 8, box.w, '관심도 →', { s: 12, wt: 700, c: c.muted, al: 'right' }));
        out.push(label(ctx, box.x, box.y - 26, 200, '↑ 영향력', { s: 12, wt: 700, c: c.muted }));
        const headings = out.filter(n => n.t === 'text' && n.y >= box.y && n.y < box.y + box.h)
          .map(n => ({ ...n, w: SF.measure(n.text, ctx.fp.body, n.s * 1.2, n.wt) + 8 }));
        plotLabels(ctx, out, box, list.map(it => {
          const influence = { 1: 85, 2: 55, 3: 25 }[Math.round(nv(it.value))] || nv(it.value);
          const x = box.x + Math.max(3, Math.min(97, nv(it.value2))) / 100 * box.w;
          const y = box.y + box.h - Math.max(5, Math.min(95, influence)) / 100 * box.h;
          return { x, y, title: it.title, d: 18, fill: c.hi };
        }), headings);
        const b = G(8, 4); out.push(label(ctx, b.x + 24, y0 + 4, b.w - 24, '관리 방법', { s: 12, wt: 800, c: c.muted }));
        q.forEach(([t1, t2], i) => { const y = y0 + 34 + i * 70; out.push(S({ x: b.x + 24, y, w: 4, h: 50, fill: i === 0 ? c.hi : c.line })); out.push(label(ctx, b.x + 40, y, b.w - 40, t1, { s: 15, wt: 800 })); out.push(label(ctx, b.x + 40, y + 26, b.w - 40, t2, { s: 12.5, wt: 500, c: c.muted })); });
      }
      return out;
    }
  });

  /* ======================= 2단계: 지도 ======================= */
  const KR = { '경기': [1, 0], '강원': [2, 0], '인천': [0, 1], '서울': [1, 1], '충북': [2, 1], '경북': [3, 1], '충남': [0, 2], '세종': [1, 2], '대전': [2, 2], '대구': [3, 2], '울산': [4, 2], '전북': [1, 3], '경남': [2, 3], '부산': [3, 3], '광주': [0, 4], '전남': [1, 4], '제주': [0, 5] };
  const KR_ALIAS = s => String(s || '').replace(/특별자치시|특별자치도|특별시|광역시|도$/g, '').replace('경기도', '경기').replace('충청북', '충북').replace('충청남', '충남').replace('전라북', '전북').replace('전라남', '전남').replace('경상북', '경북').replace('경상남', '경남').trim();
  def('map', {
    name: '지역 지도', group: '데이터', role: 'content',
    variants: ['타일 지도', '타일 지도 + 순위'],
    fields: ['kicker', 'title', 'subtitle', 'table', 'source'], fieldLabels: { table: '표 (지역 | 값, 17개 시·도 이름)' },
    sample: {
      kicker: '지역 분포', title: '수도권과 부산·대구에 고객의 70%가 모여 있습니다.', subtitle: '시·도별 활성 고객 수, 단위 천 명', source: '내부 CRM(2026. 9 기준)',
      table: [['지역', '고객'], ['서울', '412'], ['경기', '388'], ['인천', '96'], ['부산', '142'], ['대구', '88'], ['광주', '41'], ['대전', '52'], ['울산', '33'], ['세종', '18'], ['강원', '22'], ['충북', '27'], ['충남', '35'], ['전북', '24'], ['전남', '19'], ['경북', '38'], ['경남', '61'], ['제주', '15']]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, y0 = top(ctx, out), rows = (ctx.d.table || []).slice(1).filter(r => r && r[0]);
      const val = {}; rows.forEach(r => { val[KR_ALIAS(r[0])] = nv(r[1]); });
      const vs = Object.values(val), lo = Math.min(...vs, 0), hi = Math.max(...vs, 1);
      const avH = GBOT - y0, s = Math.min(avH / 6 - 6, 92), gap = 6, mapW = 5 * s + 4 * gap, ox = v === 0 ? gx(1) : X0, oy = y0 + (avH - (6 * s + 5 * gap)) / 2;
      Object.entries(KR).forEach(([nm, [cx, cy]]) => {
        const has = nm in val, t = has ? (hi === lo ? 1 : (val[nm] - lo) / (hi - lo)) : 0, fill = has ? SF.mix(c.bg, c.hi, 0.12 + t * 0.88) : c.surface, ink = SF.contrast(c.ink, fill) > 4.5 ? c.ink : onCol(fill);
        const x = ox + cx * (s + gap), y = oy + cy * (s + gap);
        out.push(S({ k: ctx.mood.radius ? 'round' : 'rect', x, y, w: s, h: s, fill, r: 6 }));
        out.push(T({ x: x + 8, y: y + 8, w: s - 16, h: 20, text: nm, s: 13, wt: 800, c: ink, lh: 1.2 }));
        if (has) out.push(T({ x: x + 8, y: y + s - 30, w: s - 16, h: 24, text: fmt(val[nm]), f: 'head', s: 17, wt: 800, c: ink, lh: 1.2 }));
      });
      const lx = ox + mapW + 48;
      if (v === 0) {
        const lw = 260;
        out.push(label(ctx, lx, oy + 6 * (s + gap) - 70, lw, '낮음', { s: 11.5, c: c.muted }), label(ctx, lx + lw - 60, oy + 6 * (s + gap) - 70, 60, '높음', { s: 11.5, c: c.muted, al: 'right' }));
        for (let k = 0; k < 6; k++) out.push(S({ x: lx + k * lw / 6, y: oy + 6 * (s + gap) - 44, w: lw / 6 - 2, h: 14, fill: SF.mix(c.bg, c.hi, 0.12 + k / 5 * 0.88) }));
        const top3 = Object.entries(val).sort((a, b) => b[1] - a[1]).slice(0, 3), tot = vs.reduce((a, b) => a + b, 0) || 1;
        top3.forEach(([nm, x], i) => { const y = oy + i * 100; out.push(T({ x: lx, y, w: 360, h: 50, text: `${pct(x, tot)}%`, f: 'head', s: 40, wt: 800, c: i === 0 ? c.hi : c.ink, lh: 1.1 })); out.push(label(ctx, lx, y + 52, 360, `${nm} · ${fmt(x)}`, { s: 14, wt: 700, c: c.muted })); });
      } else {
        const sorted = Object.entries(val).sort((a, b) => b[1] - a[1]).slice(0, 10), rh = Math.min(44, avH / sorted.length), bw = X1 - lx - 200;
        sorted.forEach(([nm, x], i) => {
          const y = y0 + i * rh, cy = y + rh / 2;
          out.push(T({ x: lx, y, w: 30, h: rh, text: String(i + 1), s: 13, wt: 800, c: i < 3 ? c.hi : c.muted, va: 'middle', lh: 1 }));
          out.push(T({ x: lx + 34, y, w: 80, h: rh, text: nm, s: 14, wt: 700, c: c.ink, va: 'middle', lh: 1.2 }));
          out.push(S({ x: lx + 120, y: cy - 7, w: Math.max(3, bw * x / hi), h: 14, fill: i < 3 ? c.hi : SF.mix(c.hi, c.bg, 0.55) }));
          out.push(T({ x: lx + 128 + bw * x / hi, y, w: 70, h: rh, text: fmt(x), s: 13.5, wt: 800, c: c.ink, va: 'middle', lh: 1 }));
        });
      }
      return out;
    }
  });

  const WORLD = { '북미': [0.2, 0.32], '중남미': [0.3, 0.68], '유럽': [0.5, 0.26], '중동': [0.59, 0.44], '아프리카': [0.52, 0.62], '남아시아': [0.64, 0.5], '동아시아': [0.82, 0.28], '동남아시아': [0.74, 0.7], '오세아니아': [0.88, 0.78] };
  def('worldmap', {
    name: '권역 지도', group: '데이터', role: 'content',
    variants: ['권역 버블'],
    fields: ['kicker', 'title', 'subtitle', 'items', 'source'], itemFields: ['title', 'value', 'body'], itemLabels: { title: '권역 (북미·유럽·동아시아 등)', value: '값', body: '메모' }, min: 1, max: 9,
    sample: {
      kicker: 'Global', title: '해외 매출의 절반이 동아시아에서 나옵니다.', subtitle: '권역별 해외 매출, 단위 억 원', source: '2026 회계연도 해외 매출',
      items: [{ title: '동아시아', value: '124', body: '일본·대만 중심' }, { title: '동남아시아', value: '58', body: '싱가포르 거점' }, { title: '북미', value: '41', body: '온라인 판매' }, { title: '유럽', value: '22', body: '파트너 유통' }, { title: '오세아니아', value: '9', body: '시범 진출' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], { list } = items(ctx, 1, 9), y0 = top(ctx, out), A = { x: X0, y: y0, w: G(0, 9).w, h: GBOT - y0 };
      for (let gy2 = 0; gy2 < 12; gy2++) for (let gx2 = 0; gx2 < 30; gx2++) out.push(S({ k: 'ellipse', x: A.x + gx2 * A.w / 30 + 4, y: A.y + gy2 * A.h / 12 + 4, w: 3, h: 3, fill: c.line }));
      const mx = Math.max(...list.map(it => nv(it.value)), 1);
      list.forEach((it, i) => {
        const pos = WORLD[String(it.title || '').trim()]; if (!pos) return;
        const d = 24 + 110 * Math.sqrt(nv(it.value) / mx), x = A.x + pos[0] * A.w, y = A.y + pos[1] * A.h;
        out.push(S({ k: 'ellipse', x: x - d / 2, y: y - d / 2, w: d, h: d, fill: c.hi, a: i === 0 ? 0.9 : 0.55 }));
        out.push(T({ x: x - 70, y: y + d / 2 + 4, w: 140, h: 20, text: `${it.title} ${it.value || ''}`, s: 12.5, wt: 800, c: c.ink, al: 'center', lh: 1.3 }));
      });
      Object.keys(WORLD).filter(k => !list.some(it => String(it.title || '').trim() === k)).forEach(k => { const [px2, py2] = WORLD[k]; out.push(T({ x: A.x + px2 * A.w - 60, y: A.y + py2 * A.h - 9, w: 120, h: 18, text: k, s: 11, wt: 600, c: c.muted, al: 'center', lh: 1.3 })); });
      const b = G(9, 3), rh = Math.min(70, A.h / list.length);
      list.forEach((it, i) => { const y = y0 + i * rh; out.push(S({ x: b.x, y: y + rh - 1, w: b.w, h: 1, fill: c.line })); out.push(label(ctx, b.x, y + 8, b.w * 0.6, it.title, { s: 14.5, wt: 800, field: `items.${i}.title` })); out.push(T({ x: b.x + b.w * 0.55, y: y + 4, w: b.w * 0.45, h: 30, text: it.value || '', f: 'head', s: 22, wt: 800, c: i === 0 ? c.hi : c.ink, al: 'right', lh: 1.2, field: `items.${i}.value` })); if (it.body) out.push(label(ctx, b.x, y + 34, b.w, it.body, { s: 12, wt: 400, c: c.muted, field: `items.${i}.body` })); });
      return out;
    }
  });

  def('route', {
    name: '동선 지도', group: '데이터', role: 'content',
    variants: ['공간 동선'],
    fields: ['kicker', 'title', 'items'], itemFields: ['title', 'body', 'value'], itemLabels: { title: '구역', body: '관찰 · 체류', value: '체류 시간(분)' }, min: 3, max: 6,
    sample: {
      kicker: '매장 동선', title: '고객은 입구 진열대에서 가장 오래 머뭅니다.', 
      items: [{ title: '입구', body: '행사 안내 확인', value: '1' }, { title: '신선 진열대', body: '가장 오래 비교', value: '6' }, { title: '밀키트', body: '레시피 카드 집음', value: '3' }, { title: '음료', body: '빠르게 지나감', value: '1' }, { title: '픽업 보관함', body: '앱 주문 수령', value: '2' }, { title: '계산대', body: '대기 평균 4분', value: '4' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], { list, n } = items(ctx, 3, 6), y0 = top(ctx, out, { sub: false }), A = { x: X0, y: y0, w: G(0, 8).w, h: GBOT - y0 };
      out.push(S({ x: A.x, y: A.y, w: A.w, h: A.h, fill: c.surface, stroke: c.ink, sw: 2 }));
      const per = Math.ceil(n / 2), cw = A.w / per, rh = A.h / 2, mxv = Math.max(...list.map(it => nv(it.value)), 1);
      const centers = list.map((it, i) => { const row = i < per ? 0 : 1, col = row === 0 ? i : per - 1 - (i - per); return [A.x + col * cw + cw / 2, A.y + row * rh + rh / 2, col, row]; });
      list.forEach((it, i) => {
        const [, , col, row] = centers[i], x = A.x + col * cw, y = A.y + row * rh, t = nv(it.value) / mxv;
        out.push(S({ x: x + 10, y: y + 10, w: cw - 20, h: rh - 20, fill: SF.mix(c.bg, c.hi, 0.05 + t * 0.4), stroke: c.line, sw: 1 }));
        out.push(T({ x: x + 22, y: y + 18, w: cw - 44, h: 22, text: it.title || '', s: 14, wt: 800, c: c.ink, lh: 1.3, field: `items.${i}.title` }));
      });
      centers.forEach(([x, y], i) => { if (i) out.push(Ln(centers[i - 1][0], centers[i - 1][1] + 16, x, y + 16, { c: c.hi, sw: 2.5, head: 1 })); });
      centers.forEach(([x, y], i) => { out.push(S({ k: 'ellipse', x: x - 15, y: y + 1, w: 30, h: 30, fill: c.hi })); out.push(T({ x: x - 15, y: y + 1, w: 30, h: 30, text: String(i + 1), s: 13, wt: 800, c: c.onHi, al: 'center', va: 'middle', lh: 1 })); });
      const b = G(8, 4), lh2 = A.h / n;
      list.forEach((it, i) => {
        const y = y0 + i * lh2;
        out.push(T({ x: b.x + 24, y, w: 30, h: 24, text: String(i + 1), s: 13, wt: 800, c: c.hi, lh: 1.5 }));
        out.push(label(ctx, b.x + 56, y, b.w - 140, it.title, { s: 14.5, wt: 800 }));
        out.push(T({ x: X1 - 80, y, w: 80, h: 24, text: (it.value || '0') + '분', s: 14, wt: 800, c: nv(it.value) === mxv ? c.hi : c.ink, al: 'right', lh: 1.5 }));
        out.push(...para(ctx, b.x + 56, y + 26, b.w - 56, lh2 - 32, `items.${i}.body`, { s: 13 }));
      });
      return out;
    }
  });


  /* ======================= 4단계: 남은 정량·판단·검증 유형 ======================= */
  // 보기 좋은 눈금(1·2·2.5·5 단위)
  const niceTicks = (lo, hi, n = 5) => {
    if (hi === lo) hi = lo + 1;
    const raw = (hi - lo) / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
    const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
    const a = Math.floor(lo / step) * step, b = Math.ceil(hi / step) * step, t = [];
    for (let v = a; v <= b + step / 2; v += step) t.push(Math.round(v * 1000) / 1000);
    return t;
  };

  def('scatter', {
    name: '상관 분석', group: '데이터', role: 'content',
    variants: ['산점도 + 추세선', '버블 차트'],
    fields: ['kicker', 'title', 'subtitle', 'meta', 'body', 'items', 'source'], itemFields: ['title', 'value', 'value2', 'size'], itemLabels: { title: '이름', value: '가로 값', value2: '세로 값', size: '버블 크기 (버블 차트)' }, min: 3, max: 14,
    fieldLabels: { meta: '축 이름 (가로 · 세로)', body: '해석 (오른쪽 설명)' },
    sample: {
      kicker: '상관 분석', title: '첫 주 방문이 많을수록 3개월 잔존율이 높습니다.', subtitle: '고객군 10개, 2026년 상반기 가입자', meta: '첫 주 방문 횟수 · 3개월 잔존율(%)',
      body: '방문 1회가 늘 때마다 잔존율이 약 6%p 높아짐. 온보딩의 목표를 첫 주 3회 방문으로 잡을 근거',
      source: '내부 행동 로그, 고객군별 평균',
      items: [{ title: '추천 가입', value: '4.2', value2: '68', size: '320' }, { title: '검색 유입', value: '3.1', value2: '55', size: '540' }, { title: 'SNS 광고', value: '1.6', value2: '31', size: '410' }, { title: '제휴 카드', value: '2.4', value2: '47', size: '180' }, { title: '오프라인 QR', value: '2.8', value2: '44', size: '120' }, { title: '이벤트', value: '1.2', value2: '22', size: '260' }, { title: '앱 마켓', value: '2.0', value2: '39', size: '300' }, { title: '재가입', value: '4.8', value2: '74', size: '90' }, { title: '블로그', value: '2.2', value2: '41', size: '150' }, { title: '지인 선물', value: '3.6', value2: '61', size: '110' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list } = items(ctx, 3, 14), y0 = top(ctx, out), ax = bl(ctx.d.meta);
      const xs = list.map(it => nv(it.value)), ys = list.map(it => nv(it.value2));
      const tx = niceTicks(Math.min(...xs), Math.max(...xs)), ty = niceTicks(Math.min(...ys), Math.max(...ys));
      const A = G(0, 9), box = { x: A.x + 48, y: y0 + 8, w: A.w - 48, h: GBOT - y0 - 50 };
      const sx = val => box.x + (val - tx[0]) / (tx[tx.length - 1] - tx[0]) * box.w, sy = val => box.y + box.h - (val - ty[0]) / (ty[ty.length - 1] - ty[0]) * box.h;
      ty.forEach(t => { const y = sy(t); out.push(S({ x: box.x, y, w: box.w, h: 1, fill: t === ty[0] ? c.ink : c.line })); out.push(T({ x: A.x, y: y - 9, w: 40, h: 18, text: fmt(t), s: 11, wt: 500, c: c.muted, al: 'right', lh: 1.3 })); });
      tx.forEach(t => out.push(T({ x: sx(t) - 30, y: box.y + box.h + 6, w: 60, h: 18, text: fmt(t), s: 11, wt: 500, c: c.muted, al: 'center', lh: 1.3 })));
      out.push(T({ x: box.x + box.w - 300, y: box.y + box.h + 24, w: 300, h: 20, text: (ax[0] || '가로') + ' →', s: 12, wt: 700, c: c.muted, al: 'right', lh: 1.3 }));
      out.push(T({ x: box.x + 8, y: box.y - 2, w: 300, h: 20, text: '↑ ' + (ax[1] || '세로'), s: 12, wt: 700, c: c.muted, lh: 1.3 }));
      if (v === 0 && list.length > 2) {
        const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
        const sxy = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0), sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0) || 1, b = sxy / sxx, a0 = my - b * mx;
        const xa = tx[0], xb = tx[tx.length - 1], clampY = val => Math.max(ty[0], Math.min(ty[ty.length - 1], val));
        out.push(Ln(sx(xa), sy(clampY(a0 + b * xa)), sx(xb), sy(clampY(a0 + b * xb)), { c: c.hi, sw: 2, dash: '6 4' }));
      }
      const sizes = list.map(it => nv(it.size)), smax = Math.max(...sizes, 1);
      const pts = list.map((it, i) => {
        const d = v === 1 ? Math.max(14, 76 * Math.sqrt(sizes[i] / smax)) : 16, hl = i === 0;
        return { x: sx(xs[i]), y: sy(ys[i]), d, fill: v === 1 ? SF.mix(c.bg, hl ? c.hi : c.ink, hl ? 0.85 : 0.28) : hl ? c.hi : c.bg, stroke: v === 1 ? null : hl ? c.hi : c.ink, title: it.title, size: 12.5, wt: hl ? 800 : 600, color: hl ? c.hi : c.ink };
      });
      plotLabels(ctx, out, { x: box.x, y: box.y, w: box.w, h: box.h }, pts);
      const b2 = G(9, 3);
      out.push(S({ x: b2.x + 12, y: y0 + 8, w: 3, h: 40, fill: c.hi }));
      out.push(...para(ctx, b2.x + 28, y0 + 8, b2.w - 28, GBOT - y0 - 60, 'body', { s: 15.5, c: c.ink, lh: 1.6 }));
      if (v === 1) out.push(label(ctx, b2.x + 28, GBOT - 40, b2.w - 28, '원 크기 = 고객 수', { s: 11.5, wt: 600, c: c.muted }));
      return out;
    }
  });

  def('radar', {
    name: '역량 비교', group: '데이터', role: 'content',
    variants: ['레이더 차트'],
    fields: ['kicker', 'title', 'subtitle', 'meta', 'items', 'source'], itemFields: ['title', 'value', 'value2'], itemLabels: { title: '평가 축', value: '첫 번째 대상 점수', value2: '두 번째 대상 점수' }, min: 3, max: 8,
    fieldLabels: { meta: '비교 대상 이름 (첫 번째 · 두 번째)' },
    sample: {
      kicker: '경쟁 비교', title: '속도와 신선도는 앞서고, 가격 인식은 뒤처집니다.', subtitle: '고객 평가 5점 만점, 각 n=600', meta: '우리 서비스 · 업계 평균',
      source: '브랜드 인식 조사(2026. 10)',
      items: [{ title: '배송 속도', value: '4.6', value2: '3.8' }, { title: '신선도', value: '4.4', value2: '3.9' }, { title: '가격 만족', value: '3.1', value2: '3.7' }, { title: '앱 사용성', value: '3.9', value2: '3.6' }, { title: '상품 다양성', value: '3.4', value2: '4.1' }, { title: '고객 지원', value: '4.0', value2: '3.5' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], { list, n } = items(ctx, 3, 8), y0 = top(ctx, out), nm = bl(ctx.d.meta);
      const A = list.map(it => nv(it.value)), B = list.map(it => nv(it.value2)), mxv = Math.max(...A, ...B, 0), scale = mxv <= 5 ? 5 : mxv <= 10 ? 10 : 100;
      const R = Math.min((GBOT - y0) / 2 - 30, 230), cx = gx(1) + R + 70, cy = y0 + (GBOT - y0) / 2;
      const pt = (i, val) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n, r = R * Math.max(0, Math.min(scale, val)) / scale; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
      for (let k = 1; k <= 5; k++) { const ring = list.map((_, i) => pt(i, scale * k / 5)); ring.forEach((p, i) => { const q = ring[(i + 1) % n]; out.push(Ln(p[0], p[1], q[0], q[1], { c: c.line, sw: k === 5 ? 1.5 : 1 })); }); }
      list.forEach((it, i) => {
        const [x, y] = pt(i, scale); out.push(Ln(cx, cy, x, y, { c: c.line, sw: 1 }));
        const a = -Math.PI / 2 + i * 2 * Math.PI / n, lx = cx + (R + 18) * Math.cos(a), ly = cy + (R + 18) * Math.sin(a), right = Math.cos(a) > 0.2, left = Math.cos(a) < -0.2;
        out.push(T({ x: right ? lx : left ? lx - 130 : lx - 65, y: ly - (Math.sin(a) < -0.5 ? 26 : Math.sin(a) > 0.5 ? -4 : 11), w: 130, h: 22, text: it.title || '', s: 13, wt: 700, c: c.ink, al: right ? 'left' : left ? 'right' : 'center', lh: 1.3, field: `items.${i}.title` }));
      });
      const poly = (vals, col, sw, dash) => { const ps = vals.map((val, i) => pt(i, val)); ps.forEach((p, i) => { const q = ps[(i + 1) % n]; out.push(Ln(p[0], p[1], q[0], q[1], Object.assign({ c: col, sw }, dash ? { dash } : {}))); }); return ps; };
      poly(B, c.muted, 2, '5 4').forEach(([x, y]) => out.push(S({ k: 'ellipse', x: x - 4, y: y - 4, w: 8, h: 8, fill: c.muted })));
      poly(A, c.hi, 3).forEach(([x, y]) => out.push(S({ k: 'ellipse', x: x - 6, y: y - 6, w: 12, h: 12, fill: c.hi })));
      const b = G(7, 5), rh = Math.min(52, (GBOT - y0 - 60) / n);
      out.push(S({ x: b.x, y: y0 + 8, w: 22, h: 3, fill: c.hi }), label(ctx, b.x + 30, y0, 150, nm[0] || '대상 1', { s: 13, wt: 800 }));
      out.push(S({ x: b.x + 180, y: y0 + 8, w: 22, h: 3, fill: c.muted }), label(ctx, b.x + 210, y0, 150, nm[1] || '대상 2', { s: 13, wt: 700, c: c.muted }));
      list.forEach((it, i) => {
        const y = y0 + 44 + i * rh, d = Math.round((A[i] - B[i]) * 10) / 10;
        out.push(S({ x: b.x, y: y + rh - 1, w: b.w, h: 1, fill: c.line }));
        out.push(T({ x: b.x, y, w: b.w * 0.45, h: rh, text: it.title || '', s: 14, wt: 700, c: c.ink, va: 'middle', lh: 1.25 }));
        out.push(T({ x: b.x + b.w * 0.45, y, w: b.w * 0.18, h: rh, text: String(it.value || ''), f: 'head', s: 18, wt: 800, c: c.hi, al: 'right', va: 'middle', lh: 1 }));
        out.push(T({ x: b.x + b.w * 0.63, y, w: b.w * 0.17, h: rh, text: String(it.value2 || ''), s: 14, wt: 600, c: c.muted, al: 'right', va: 'middle', lh: 1 }));
        out.push(T({ x: b.x + b.w * 0.8, y, w: b.w * 0.2, h: rh, text: (d > 0 ? '+' : '') + d, s: 14, wt: 800, c: d >= 0 ? c.hi : c.ink, al: 'right', va: 'middle', lh: 1 }));
      });
      return out;
    }
  });

  def('decision', {
    name: '의사결정 흐름', group: '구조', role: 'content',
    variants: ['예/아니오 트리', '단계형 판단'],
    fields: ['kicker', 'title', 'items'], itemFields: ['title', 'body'], itemLabels: { title: '질문 · 결과 (1·2번 질문, 3·5번 아니오 결과, 4번 최종 결과)', body: '설명' }, min: 3, max: 5,
    sample: {
      kicker: '판단 기준', title: '세 가지 질문으로 개선 우선순위를 정합니다.',
      items: [{ title: '고객 과업을 막는 문제인가?', body: '로그·인터뷰에서 확인된 막힘만 해당' }, { title: '한 스프린트 안에 고칠 수 있는가?', body: '2주 · 개발 1명 기준' }, { title: '다음 분기 검토 목록', body: '영향이 작아 모아서 개선' }, { title: '이번 스프린트 착수', body: '빠른 성과로 바로 배포' }, { title: '별도 과제로 기획', body: '범위·담당·일정을 따로 정함' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 3, 5), y0 = top(ctx, out, { sub: false }), rad = ctx.mood.radius ? 'round' : 'rect';
      const qBox = (i, x, y, w, h) => { out.push(S({ k: rad, x, y, w, h, fill: c.bg, stroke: c.ink, sw: 2, r: 10 })); out.push(T({ x: x + 16, y: y + 8, w: w - 32, h: h - 16, text: list[i].title || '', s: 16, wt: 800, c: c.ink, al: 'center', va: 'middle', lh: 1.3, field: `items.${i}.title` })); };
      const rBox = (i, x, y, w, h, hl) => {
        const it = list[i] || {}, fill = hl ? c.hi : c.surface, ink = hl ? c.onHi : c.ink;
        out.push(S({ k: rad, x, y, w, h, fill, r: 10 }));
        out.push(T({ x: x + 18, y: y + 14, w: w - 36, h: 26, text: it.title || '', s: 16, wt: 800, c: ink, lh: 1.3, field: `items.${i}.title` }));
        if (it.body) out.push(T({ x: x + 18, y: y + 44, w: w - 36, h: h - 54, text: it.body, s: 13, c: hl ? SF.mix(c.onHi, c.hi, 0.25) : c.muted, lh: 1.45, field: `items.${i}.body` }));
      };
      const tag = (x, y, t, yes) => { out.push(S({ k: 'round', x: x - 34, y: y - 13, w: 68, h: 26, fill: yes ? c.hi : c.bg, stroke: yes ? c.hi : c.muted, sw: 1.5, r: 13 })); out.push(T({ x: x - 34, y: y - 13, w: 68, h: 26, text: t, s: 12, wt: 800, c: yes ? c.onHi : c.muted, al: 'center', va: 'middle', lh: 1 })); };
      if (v === 0) {
        const hh = GBOT - y0, bh = Math.min(96, hh / 3 - 30), L1 = G(4, 4), L2a = G(1, 4), L2b = G(7, 4), ly1 = y0, ly2 = y0 + (hh - bh) / 2, ly3 = GBOT - bh;
        qBox(0, L1.x, ly1, L1.w, bh);
        const q1x = L1.x + L1.w / 2, aX = L2a.x + L2a.w / 2, bX = L2b.x + L2b.w / 2, midY = ly1 + bh + (ly2 - ly1 - bh) / 2;
        out.push(S({ x: q1x - 1, y: ly1 + bh, w: 2, h: midY - ly1 - bh, fill: c.ink }), S({ x: aX, y: midY - 1, w: bX - aX, h: 2, fill: c.ink }), S({ x: aX - 1, y: midY, w: 2, h: ly2 - midY, fill: c.ink }), S({ x: bX - 1, y: midY, w: 2, h: ly2 - midY, fill: c.ink }));
        tag(aX + 60, midY, '예', true); tag(bX - 60, midY, '아니오', false);
        if (n >= 5) {
          qBox(1, L2a.x, ly2, L2a.w, bh);
          rBox(2, L2b.x, ly2, L2b.w, bh + 20, false);
          const L3a = G(0, 3), L3b = G(3, 3), cX = L3a.x + L3a.w / 2, dX = L3b.x + L3b.w / 2, mid2 = ly2 + bh + (ly3 - ly2 - bh) / 2;
          out.push(S({ x: aX - 1, y: ly2 + bh, w: 2, h: mid2 - ly2 - bh, fill: c.ink }), S({ x: cX, y: mid2 - 1, w: dX - cX, h: 2, fill: c.ink }), S({ x: cX - 1, y: mid2, w: 2, h: ly3 - mid2, fill: c.ink }), S({ x: dX - 1, y: mid2, w: 2, h: ly3 - mid2, fill: c.ink }));
          rBox(3, L3a.x, ly3, L3a.w, bh, true); rBox(4, L3b.x, ly3, L3b.w, bh, false);
          tag(cX + 50, mid2, '예', true); tag(dX - 50, mid2, '아니오', false);
        } else { rBox(1, L2a.x, ly2, L2a.w, bh, true); rBox(2, L2b.x, ly2, L2b.w, bh, false); }
      } else {
        // 트리와 같은 데이터를 순서대로 읽음: 5개면 질문 1·2 → 아니오 결과 3·5 → 최종 결과 4, 3~4개면 질문 1 → 아니오 결과 3 → 최종 결과 2
        const steps = n >= 5 ? [[0, 2], [1, 4]] : [[0, 2]], fin = n >= 5 ? 3 : 1, rows = steps.length + 1;
        const rh = (GBOT - y0) / rows, bh = Math.min(96, rh - 44), Q = G(0, 6), Rr = G(8, 4);
        steps.forEach(([qi, ni], k) => {
          const y = y0 + k * rh;
          out.push(T({ x: Q.x, y: y - 2, w: 60, h: 18, text: 'Q' + (k + 1), s: 11.5, wt: 800, c: c.hi, lh: 1.3 }));
          qBox(qi, Q.x, y + 18, Q.w, bh - 18);
          const my = y + 18 + (bh - 18) / 2;
          out.push(Ln(Q.x + Q.w, my, Rr.x - 4, my, { c: c.muted, sw: 1.5, head: 1 }));
          tag((Q.x + Q.w + Rr.x) / 2, my - 18, '아니오', false);
          rBox(ni, Rr.x, y + 18, Rr.w, bh - 18, false);
          out.push(Ln(Q.x + Q.w / 2, y + bh, Q.x + Q.w / 2, y + rh + 14, { c: c.hi, sw: 2, head: 1 }));
          tag(Q.x + Q.w / 2 + 50, y + bh + (rh + 14 - bh) / 2, '예', true);
        });
        rBox(fin, Q.x, y0 + steps.length * rh + 18, Q.w, bh, true);
      }
      return out;
    }
  });

  def('usability', {
    name: '사용성 테스트', group: '결과·검증', role: 'content',
    variants: ['과업 성공률', '이슈 심각도'],
    fields: ['kicker', 'title', 'subtitle', 'items', 'source'], itemFields: ['title', 'value', 'value2', 'body', 'cta'], itemLabels: { title: '과업', value: '성공률 (%)', value2: '평균 시간', body: '주요 이슈', cta: '심각도 (높음·중간·낮음)' }, min: 2, max: 6,
    sample: {
      kicker: '사용성 테스트', title: '다섯 과업 중 팀 초대만 성공률이 절반에 못 미칩니다.', subtitle: '참가자 8명, 모더레이트 원격 테스트', source: '사용성 테스트 2차(2026. 11)',
      items: [{ title: '회원 가입', value: '100', value2: '1분 12초', body: '문제 없음', cta: '낮음' }, { title: '첫 문서 만들기', value: '88', value2: '2분 40초', body: '템플릿 목록에서 원하는 형식을 찾기 어려움', cta: '중간' }, { title: '팀 초대', value: '38', value2: '5분 05초', body: '초대 버튼이 설정 메뉴 안에 숨어 있음', cta: '높음' }, { title: '권한 바꾸기', value: '63', value2: '3분 30초', body: '보기·편집 권한의 차이를 설명하는 문구가 없음', cta: '높음' }, { title: '공유 링크 보내기', value: '75', value2: '1분 58초', body: '링크 복사 완료 표시가 잘 보이지 않음', cta: '중간' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 2, 6), y0 = top(ctx, out);
      const sev = t => (/높/.test(t || '') ? 3 : /중/.test(t || '') ? 2 : 1), sevCol = k => (k === 3 ? c.hi : k === 2 ? SF.mix(c.hi, c.bg, 0.45) : c.line);
      const badge = (x, y, t) => { const k = sev(t), f = sevCol(k); out.push(S({ k: 'round', x, y, w: 64, h: 26, fill: f, r: 13 })); out.push(T({ x, y, w: 64, h: 26, text: t || '낮음', s: 12, wt: 800, c: k === 1 ? c.ink : onCol(f), al: 'center', va: 'middle', lh: 1 })); };
      if (v === 0) {
        const rh = Math.min(78, (GBOT - y0 - 30) / n), cT = G(0, 3), cB = G(3, 4), cTm = G(7, 1), cI = G(8, 4);
        [[cT, '과업'], [cB, '성공률'], [cTm, '평균 시간'], [cI, '주요 이슈']].forEach(([a, t]) => out.push(label(ctx, a.x, y0, a.w + 20, t, { s: 12, wt: 700, c: c.muted })));
        list.forEach((it, i) => {
          const y = y0 + 28 + i * rh, cy = y + rh / 2, p = Math.max(0, Math.min(100, nv(it.value))), low = p < 50;
          out.push(S({ x: X0, y: y + rh - 1, w: CW, h: 1, fill: c.line }));
          out.push(T({ x: cT.x, y, w: cT.w, h: rh, text: it.title || '', s: 15.5, wt: 800, c: c.ink, va: 'middle', lh: 1.25, field: `items.${i}.title` }));
          const bw = cB.w - 70;
          out.push(S({ x: cB.x, y: cy - 7, w: bw, h: 14, fill: c.line }), S({ x: cB.x, y: cy - 7, w: bw * p / 100, h: 14, fill: low ? c.hi : c.ink }));
          out.push(S({ x: cB.x + bw * 0.8, y: cy - 12, w: 1.5, h: 24, fill: c.muted }));
          out.push(T({ x: cB.x + bw + 8, y, w: 62, h: rh, text: p + '%', f: 'head', s: 19, wt: 800, c: low ? c.hi : c.ink, va: 'middle', lh: 1 }));
          out.push(T({ x: cTm.x, y, w: cTm.w + 10, h: rh, text: it.value2 || '', s: 13, wt: 600, c: c.ink, va: 'middle', lh: 1.3 }));
          out.push(T({ x: cI.x, y, w: cI.w, h: rh, text: it.body || '', s: 13.5, c: low ? c.ink : c.muted, wt: low ? 700 : 400, va: 'middle', lh: 1.4, field: `items.${i}.body` }));
        });
        out.push(label(ctx, cB.x + (cB.w - 70) * 0.8 - 60, GBOT - 2, 120, '목표 80%', { s: 11, wt: 700, c: c.muted, al: 'center' }));
      } else {
        const order = list.map((it, i) => i).filter(i => !/^문제 없음|^없음/.test(list[i].body || '')).sort((a, b) => sev(list[b].cta) - sev(list[a].cta) || nv(list[a].value) - nv(list[b].value));
        const cS = G(0, 1), cI = G(1, 6), cT = G(7, 3), cP = G(10, 2), rh = Math.min(86, (GBOT - y0 - 30) / Math.max(1, order.length));
        out.push(S({ x: X0, y: y0 + 24, w: CW, h: 2, fill: c.ink }));
        [[cS, '심각도'], [cI, '이슈'], [cT, '과업'], [cP, '성공률']].forEach(([a, t]) => out.push(label(ctx, a.x, y0, a.w + 20, t, { s: 12, wt: 700, c: c.muted })));
        order.forEach((i, k) => {
          const it = list[i], y = y0 + 30 + k * rh;
          out.push(S({ x: X0, y: y + rh - 1, w: CW, h: 1, fill: c.line }));
          badge(cS.x, y + (rh - 26) / 2, it.cta);
          out.push(T({ x: cI.x + 16, y, w: cI.w - 16, h: rh, text: it.body || '', s: 16, wt: 700, c: c.ink, va: 'middle', lh: 1.35, field: `items.${i}.body` }));
          out.push(T({ x: cT.x, y, w: cT.w, h: rh, text: it.title || '', s: 14, wt: 600, c: c.muted, va: 'middle', lh: 1.3 }));
          out.push(T({ x: cP.x, y, w: cP.w, h: rh, text: (it.value || '') + '%', f: 'head', s: 20, wt: 800, c: sev(it.cta) === 3 ? c.hi : c.ink, al: 'right', va: 'middle', lh: 1 }));
        });
      }
      return out;
    }
  });

  def('mindmap', {
    name: '마인드맵', group: '인사이트', role: 'content',
    variants: ['방사형', '가로 트리'],
    fields: ['kicker', 'title', 'subtitle', 'items'], itemFields: ['title', 'body'], itemLabels: { title: '가지', body: '세부 아이디어 (· 로 나눔)' }, min: 2, max: 6, fieldLabels: { subtitle: '중심 주제' },
    sample: {
      kicker: '아이디어 발산', title: '첫 주 경험을 바꿀 아이디어 18개를 모았습니다.', subtitle: '첫 주 경험',
      items: [{ title: '안내', body: '역할별 첫 과제 · 3분 둘러보기 · 빈 화면 예시' }, { title: '알림', body: '하루 한 번 요약 · 끝낸 일 칭찬 · 조용한 시간' }, { title: '협업', body: '초대 링크 · 동료 진행 보기 · 댓글 바로 답장' }, { title: '보상', body: '첫 주 배지 · 템플릿 선물 · 저장 공간 추가' }, { title: '지원', body: '채팅 상담 · 짧은 영상 · 자주 묻는 질문' }, { title: '측정', body: '첫 과제 완료율 · 재방문 일수 · 이탈 지점' }]
    },
    render(ctx) {
      const c = ctx.c, out = [], v = ctx.v, { list, n } = items(ctx, 2, 6), y0 = top(ctx, out, { sub: false }), hh = GBOT - y0;
      const center = ctx.d.subtitle || '';
      if (v === 0) {
        const cx = W / 2, cy = y0 + hh / 2, cw = 210, ch = 84, half = Math.ceil(n / 2), bw = G(0, 4).w;
        const sides = [list.slice(0, half).map((it, k) => [it, k]), list.slice(half).map((it, k) => [it, half + k])];
        sides.forEach((arr, s) => {
          const rh = hh / arr.length;
          arr.forEach(([it, i], k) => {
            const y = y0 + k * rh, by = y + 8, left = s === 1, bx = left ? X0 : X1 - bw, ax = left ? bx + bw : bx, sxp = left ? cx - cw / 2 : cx + cw / 2;
            out.push(Ln(sxp, cy, ax + (left ? 8 : -8), by + 14, { c: seriesCol(ctx, i), sw: 2.5 }));
            out.push(S({ k: 'ellipse', x: ax + (left ? 2 : -14), y: by + 8, w: 12, h: 12, fill: seriesCol(ctx, i) }));
            out.push(T({ x: bx + (left ? 0 : 24), y: by, w: bw - 24, h: 28, text: it.title || '', s: 17, wt: 800, c: c.ink, al: left ? 'right' : 'left', lh: 1.3, field: `items.${i}.title` }));
            out.push(T({ x: bx + (left ? 0 : 24), y: by + 32, w: bw - 24, h: rh - 48, text: bl(it.body).join('\n'), s: 13.5, c: c.muted, al: left ? 'right' : 'left', lh: 1.5, field: `items.${i}.body` }));
          });
        });
        out.push(S({ k: 'round', x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch, fill: c.hi, r: ch / 2 }));
        out.push(T({ x: cx - cw / 2 + 16, y: cy - ch / 2, w: cw - 32, h: ch, text: center, s: 20, wt: 800, c: c.onHi, al: 'center', va: 'middle', lh: 1.25, field: 'subtitle' }));
      } else {
        const C = G(0, 2), B = G(2, 2), rh = hh / n, cy = y0 + hh / 2, jx = C.x + C.w + 20;
        out.push(S({ k: 'round', x: C.x, y: cy - 50, w: C.w, h: 100, fill: c.hi, r: 12 }));
        out.push(T({ x: C.x + 12, y: cy - 50, w: C.w - 24, h: 100, text: center, s: 18, wt: 800, c: c.onHi, al: 'center', va: 'middle', lh: 1.25, field: 'subtitle' }));
        out.push(S({ x: C.x + C.w, y: cy - 1, w: 20, h: 2, fill: c.ink }), S({ x: jx - 1, y: y0 + rh / 2, w: 2, h: rh * (n - 1), fill: c.ink }));
        list.forEach((it, i) => {
          const y = y0 + i * rh, my = y + rh / 2, col = seriesCol(ctx, i);
          out.push(S({ x: jx, y: my - 1, w: B.x - jx, h: 2, fill: c.ink }));
          out.push(S({ k: ctx.mood.radius ? 'round' : 'rect', x: B.x, y: my - 20, w: B.w, h: 40, fill: c.bg, stroke: col, sw: 2, r: 8 }));
          out.push(T({ x: B.x + 10, y: my - 20, w: B.w - 20, h: 40, text: it.title || '', s: 15, wt: 800, c: c.ink, al: 'center', va: 'middle', lh: 1.2, field: `items.${i}.title` }));
          let x = B.x + B.w + 30;
          out.push(S({ x: B.x + B.w, y: my - 1, w: 30, h: 2, fill: col }));
          bl(it.body).slice(0, 4).forEach(t => {
            const tw = Math.min(X1 - x, SF.measure(t, ctx.fp.body, 15.5, 600) + 34); if (tw < 60) return;
            out.push(S({ k: 'round', x, y: my - 17, w: tw, h: 34, fill: SF.mix(c.bg, col, c.darkBg ? 0.3 : 0.14), r: 17 }));
            out.push(T({ x: x + 12, y: my - 17, w: tw - 24, h: 34, text: t, s: 13, wt: 600, c: c.ink, al: 'center', va: 'middle', lh: 1.2 }));
            x += tw + 10;
          });
        });
      }
      return out;
    }
  });

  // 새 레이아웃의 고정 크기 글자(라벨·수치)도 글자 크기 설정을 따르도록 보정
  ['rank', 'share', 'change', 'waterfall', 'heatmap', 'target', 'diagram', 'persona', 'empathy', 'journey', 'insight', 'problem', 'editorial', 'archive', 'brandsys', 'mockup', 'hypothesis', 'appendix', 'swot', 'bmc', 'scamper', 'positioning', 'scorecard', 'storyboard', 'blueprint', 'stakeholder', 'map', 'worldmap', 'route', 'scatter', 'radar', 'decision', 'usability', 'mindmap'].forEach(id => {
    const L = SF.layouts[id], r = L.render;
    L.render = ctx => { const k = Math.max(0.85, Math.min(1.2, (ctx.k || 1.3) / 1.1)); return r(ctx).map(n => { if (n.t !== 'text' || n.fit || n.s >= 30) return n; const s2 = Math.round(n.s * k * 2) / 2, one = (n.lh || 1.45) * s2; return Object.assign({}, n, { s: s2 }, n.h < n.s * (n.lh || 1.45) * 1.6 ? { h: Math.max(n.h, one + 2) } : {}); }); };
  });
  SF._kit = { nv, Ln, pct, fmt, seriesCol, onCol, top, label, bigVal };
})();
