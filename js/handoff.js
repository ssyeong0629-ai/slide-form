/* Slide Form — hand-off exports: PNG images, code (HTML/CSS + JSON spec for AI·Figma), 디자인 MD */
(function () {
  const SF = window.SF, W = SF.W, H = SF.H;
  const famOf = (n, fp) => (n.f === 'head' ? fp.head : n.f === 'mono' ? SF.monoFont : fp.body) + ",'Pretendard','Apple SD Gothic Neo',sans-serif";

  /* ---------------- PNG: draw the same nodes on a canvas ---------------- */
  function shapePath(x, n) {
    const k = n.k, d = n.h / 2;
    x.beginPath();
    if (k === 'round') { const r = Math.min(n.r || 12, n.w / 2, n.h / 2); x.roundRect(n.x, n.y, n.w, n.h, r); }
    else if (k === 'ellipse') x.ellipse(n.x + n.w / 2, n.y + n.h / 2, n.w / 2, n.h / 2, 0, 0, Math.PI * 2);
    else if (k === 'arch') { x.moveTo(n.x, n.y + n.h); x.lineTo(n.x, n.y + n.w / 2); x.arc(n.x + n.w / 2, n.y + n.w / 2, n.w / 2, Math.PI, 0); x.lineTo(n.x + n.w, n.y + n.h); x.closePath(); }
    else if (k === 'chevron') { x.moveTo(n.x, n.y); x.lineTo(n.x + n.w - d, n.y); x.lineTo(n.x + n.w, n.y + d); x.lineTo(n.x + n.w - d, n.y + n.h); x.lineTo(n.x, n.y + n.h); x.lineTo(n.x + d, n.y + d); x.closePath(); }
    else if (k === 'homePlate') { x.moveTo(n.x, n.y); x.lineTo(n.x + n.w - d, n.y); x.lineTo(n.x + n.w, n.y + d); x.lineTo(n.x + n.w - d, n.y + n.h); x.lineTo(n.x, n.y + n.h); x.closePath(); }
    else if (k === 'star4') { const cx = n.x + n.w / 2, cy = n.y + n.h / 2; [[.5, 0], [.6, .4], [1, .5], [.6, .6], [.5, 1], [.4, .6], [0, .5], [.4, .4]].forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, n.x + a * n.w, n.y + b * n.h)); x.closePath(); void cx; void cy; }
    else if (k === 'tri') { x.moveTo(n.x + n.w / 2, n.y); x.lineTo(n.x + n.w, n.y + n.h); x.lineTo(n.x, n.y + n.h); x.closePath(); }
    else x.rect(n.x, n.y, n.w, n.h);
  }
  function drawText(x, n, fp) {
    const fam = famOf(n, fp), txt = n.up ? String(n.text).toUpperCase() : String(n.text);
    x.save();
    x.font = `${n.it ? 'italic ' : ''}${n.wt || 400} ${n.s}px ${fam}`;
    if ('letterSpacing' in x) x.letterSpacing = ((n.ls || 0) * n.s) + 'px';
    x.fillStyle = n.c; if (n.op != null) x.globalAlpha = n.op;
    x.textBaseline = 'middle';
    let lines = [];
    if (n.bullets) txt.split('\n').filter(l => l.trim()).forEach(l => SF.wrapLines(l.replace(/^[-•·]\s*/, ''), fam, n.s, n.wt, n.w - n.s * 1.1, n.ls).forEach((t, i) => lines.push({ t, b: i === 0, ind: n.s * 1.1 })));
    else lines = SF.wrapLines(txt, fam, n.s, n.wt, n.w, n.ls).map(t => ({ t, ind: 0 }));
    const lh = n.s * (n.lh || 1.3), th = lines.length * lh;
    const top = n.va === 'middle' ? n.y + (n.h - th) / 2 : n.va === 'bottom' ? n.y + n.h - th : n.y;
    lines.forEach((l, i) => {
      const y = top + lh * (i + 0.5);
      if (l.b) { x.beginPath(); x.arc(n.x + n.s * 0.35, y, n.s * 0.14, 0, Math.PI * 2); x.fill(); }
      const w = x.measureText(l.t).width;
      const lx = n.al === 'center' ? n.x + (n.w - w) / 2 : n.al === 'right' ? n.x + n.w - w : n.x + l.ind;
      x.fillText(l.t, lx, y);
    });
    x.restore();
  }
  function drawTable(x, n) {
    const g = SF.tableGeom(n), c = n.c, fp = n.fp, cw = n.w / g.cols;
    g.rows.forEach((r, i) => {
      const y = n.y + i * g.rh, head = i === 0;
      x.fillStyle = head ? c.hi : (i % 2 === 0 ? SF.rgba(c.surface, 0.55) : 'rgba(0,0,0,0)'); x.fillRect(n.x, y, n.w, g.rh);
      if (!head) { x.fillStyle = c.line; x.fillRect(n.x, y + g.rh - 1, n.w, 1); }
      for (let j = 0; j < g.cols; j++) {
        const v = r[j] == null ? '' : String(r[j]);
        x.font = `${head || j === 0 ? 700 : 400} ${g.fs}px ${fp.body},'Pretendard',sans-serif`;
        x.fillStyle = head ? c.onHi : j === 0 ? c.ink : c.muted; x.textBaseline = 'middle';
        x.fillText(v, n.x + j * cw + 16, y + g.rh / 2, cw - 24);
      }
    });
  }
  SF.slideCanvas = async function (deck, i, res, scale) {
    scale = scale || 2;
    res = res || SF.resolveDeck(deck);
    await document.fonts.ready;
    const b = SF.buildSlide(deck, i, res), fp = b.ctx.fp;
    const cv = document.createElement('canvas'); cv.width = W * scale; cv.height = H * scale;
    SF.bgCanvas(b.layers, scale, W, H, cv);
    const x = cv.getContext('2d'); x.setTransform(scale, 0, 0, scale, 0, 0);
    for (const n of b.nodes) {
      if (n.t === 'text') { if (String(n.text).trim()) drawText(x, n, fp); }
      else if (n.t === 'shape') {
        shapePath(x, n);
        if (n.fill) { x.fillStyle = SF.rgba(n.fill, n.a == null ? 1 : n.a); x.fill(); }
        if (n.stroke) { x.strokeStyle = SF.rgba(n.stroke, n.sa == null ? 1 : n.sa); x.lineWidth = n.sw || 1; x.stroke(); }
      } else if (n.t === 'table') drawTable(x, n);
      else if (n.t === 'line') {
        const [x1, y1, x2, y2] = SF.lineEnds(n); x.save(); x.strokeStyle = SF.rgba(n.c, n.a == null ? 1 : n.a); x.lineWidth = n.sw || 1.5; x.lineCap = 'round';
        if (n.dash) x.setLineDash(String(n.dash).split(/\s+/).map(Number));
        x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
        if (n.head) { const a = Math.atan2(y2 - y1, x2 - x1), L = 9; x.setLineDash([]); x.fillStyle = n.c; x.beginPath(); x.moveTo(x2, y2); x.lineTo(x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)); x.lineTo(x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)); x.closePath(); x.fill(); }
        x.restore();
      }
      else if (n.t === 'chart') {
        const svg = SF.chartSVG(n).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
        try { const im = await SF._loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)); x.drawImage(im, n.x, n.y, n.w, n.h); } catch (e) { }
      } else if (['glow', 'grad', 'image', 'icon'].includes(n.t)) {
        const im = await SF._loadImg(await SF._raster(n)); x.drawImage(im, n.x, n.y, n.w, n.h);
      }
    }
    return cv;
  };
  const toBlob = cv => new Promise(r => cv.toBlob(r, 'image/png'));
  SF.exportPNG = async function (deck, which, cur, onProgress) {
    const res = SF.resolveDeck(deck), name = (deck.title || 'Slide Form').replace(/[\\/:*?"<>|]/g, '').slice(0, 60);
    const idx = which === 'current' ? [cur] : deck.slides.map((s, i) => i);
    const files = [];
    for (const i of idx) { files.push([`${name}-${SF.pad2(i + 1)}.png`, await toBlob(await SF.slideCanvas(deck, i, res, 2))]); if (onProgress) onProgress(files.length, idx.length); }
    if (files.length === 1) return { name: files[0][0], blob: files[0][1] };
    if (window.JSZip) {
      const z = new window.JSZip(); files.forEach(([n, b]) => z.file(n, b));
      return { name: name + '-images.zip', blob: await z.generateAsync({ type: 'blob' }) };
    }
    return { many: files };
  };

  /* ---------------- 코드 내보내기 (AI · Figma 재현용) ---------------- */
  SF.designTokens = function (deck) {
    const th = deck.theme, pal = SF.palettes[th.palette] || {}, fp = SF.effectiveFonts(th), mood = SF.moods[th.mood] || {};
    const tone = t => { const c = SF.colors(th.palette, t); return { bg: c.bg, ink: c.ink, muted: c.muted, line: c.line, surface: c.surface, accent: c.hi, onAccent: c.onHi, accent2: c.a2, accent3: c.a3 }; };
    return {
      canvas: { width: W, height: H, unit: 'px', ratio: '16:9' },
      grid: { columns: 12, margin: SF.grid.margin, gutter: SF.grid.gutter, columnWidth: Math.round(SF.grid.colW * 100) / 100, rows: 6, rowHeight: Math.round(SF.grid.rowH * 100) / 100, top: SF.grid.top, bottom: SF.grid.bottom },
      style: { id: th.mood, name: mood.name, palette: pal.name, fonts: fp.name },
      color: { light: tone('light'), soft: tone('soft'), dark: tone('dark'), brand: tone('brand') },
      type: { heading: { family: fp.pptHead, weight: fp.hw, tracking: fp.track }, body: { family: fp.pptBody, weight: fp.bw } },
      radius: mood.radius, components: SF.componentSummary(deck)
    };
  };
  SF.exportCode = function (deck, slideCSS) {
    const res = SF.resolveDeck(deck), tokens = SF.designTokens(deck);
    const spec = {
      format: 'slideform-spec', version: 1, title: deck.title || '', tokens,
      slides: deck.slides.map((s, i) => {
        const b = SF.buildSlide(deck, i, res), lay = SF.layouts[s.layout];
        return {
          index: i + 1, layout: s.layout, layoutName: lay.name, group: lay.group, composition: lay.variants[res[i].v], tone: res[i].tone,
          background: b.layers,
          nodes: b.nodes.map(n => { const o = Object.assign({}, n); delete o.fp; if (o.t === 'image' && o.src) o.src = 'asset:' + o.src; return o; }),
          notes: s.notes || ''
        };
      })
    };
    const slides = deck.slides.map((s, i) => {
      const lay = SF.layouts[s.layout];
      return `<!-- ${SF.pad2(i + 1)} · ${lay.group} · ${lay.name} · ${lay.variants[res[i].v]} -->\n<section class="frame" data-index="${i + 1}" data-layout="${s.layout}" aria-label="${SF.esc(SF.pad2(i + 1) + ' ' + lay.name)}">${SF.slideHTML(deck, i, res)}</section>`;
    }).join('\n');
    const css = Object.entries(tokens.color.light).map(([k, v]) => `  --light-${k}: ${v};`).concat(Object.entries(tokens.color.dark).map(([k, v]) => `  --dark-${k}: ${v};`)).join('\n');
    return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<title>${SF.esc(deck.title || 'Slide Form')} · code</title>
<!--
  Slide Form 코드 내보내기 (AI · Figma 재현용)
  - 장표 하나 = <section class="frame"> 안의 1280×720px 프레임. 모든 요소는 left/top/width/height 절대 좌표(px)
  - 글자: font-family·size·weight·line-height·letter-spacing·color가 요소마다 인라인으로 들어 있음
  - Figma에서 재현할 때: 1280×720 프레임을 만들고 각 요소를 같은 좌표에 놓으면 됨
  - 문서 맨 아래 slideform-spec 스크립트에 같은 내용이 JSON(노드 트리·배경 레이어·디자인 토큰)으로 들어 있음
-->
${SF.fontLinks}
<style>
:root {
${css}
}
${slideCSS}
html,body{margin:0;background:#E9E9EC}
body{display:grid;gap:48px;padding:48px;justify-content:center}
.frame{width:${W}px;height:${H}px;position:relative;box-shadow:0 2px 12px #0002}
.frame>.sf-slide{position:absolute;left:0;top:0}
</style></head>
<body>
${slides}
<script type="application/json" id="slideform-spec">${JSON.stringify(spec).replace(/</g, '\\u003c')}</script>
</body></html>`;
  };


  /* ---------------- SVG: Figma·Canva·일러스트레이터에서 레이어로 열리는 벡터 ---------------- */
  const xe = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const r2 = v => Math.round(v * 100) / 100;
  function shapeD(n) {
    const d = n.h / 2, x = n.x, y = n.y, w = n.w, h = n.h, k = n.k;
    if (k === 'chevron') return `M${x} ${y}H${x + w - d}L${x + w} ${y + d}L${x + w - d} ${y + h}H${x}L${x + d} ${y + d}Z`;
    if (k === 'homePlate') return `M${x} ${y}H${x + w - d}L${x + w} ${y + d}L${x + w - d} ${y + h}H${x}Z`;
    if (k === 'tri') return `M${x + w / 2} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`;
    if (k === 'arch') return `M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`;
    if (k === 'star4') return 'M' + [[.5, 0], [.6, .4], [1, .5], [.6, .6], [.5, 1], [.4, .6], [0, .5], [.4, .4]].map(([a, b]) => `${r2(x + a * w)} ${r2(y + b * h)}`).join('L') + 'Z';
    return null;
  }
  const layerName = (n, i) => (n.field ? n.field.replace(/[^\w.-]/g, '_') : n.t) + '__' + i;
  SF.slideSVG = async function (deck, i, res) {
    res = res || SF.resolveDeck(deck);
    await document.fonts.ready;
    const b = SF.buildSlide(deck, i, res), fp = b.ctx.fp, lay = SF.layouts[deck.slides[i].layout];
    const out = [], fonts = new Set();
    // 배경
    if (b.layers.length === 1 && b.layers[0].t === 'fill') out.push(`<rect id="background" x="0" y="0" width="${W}" height="${H}" fill="${b.layers[0].c}"/>`);
    else out.push(`<image id="background" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" href="${SF.bgCanvas(b.layers, 1.5).toDataURL('image/jpeg', 0.92)}"/>`);
    let k = 0;
    for (const n of b.nodes) {
      const id = layerName(n, k++);
      if (n.t === 'text') {
        if (!String(n.text).trim()) continue;
        const fam = famOf(n, fp), txt = n.up ? String(n.text).toUpperCase() : String(n.text);
        fonts.add(fam.split(',')[0].replace(/'/g, ''));
        let lines = [];
        if (n.bullets) String(txt).split('\n').filter(l => l.trim()).forEach(l => SF.wrapLines(l.replace(/^[-•·]\s*/, ''), fam, n.s, n.wt, n.w - n.s * 1.1, n.ls).forEach((t, j) => lines.push({ t, b: j === 0, ind: n.s * 1.1 })));
        else lines = SF.wrapLines(txt, fam, n.s, n.wt, n.w, n.ls).map(t => ({ t, ind: 0 }));
        const lh = n.s * (n.lh || 1.3), th = lines.length * lh;
        const top = n.va === 'middle' ? n.y + (n.h - th) / 2 : n.va === 'bottom' ? n.y + n.h - th : n.y;
        const anchor = n.al === 'center' ? 'middle' : n.al === 'right' ? 'end' : 'start';
        const ax = n.al === 'center' ? n.x + n.w / 2 : n.al === 'right' ? n.x + n.w : n.x;
        const bul = lines.filter(l => l.b).map((l, j) => `<circle cx="${r2(n.x + n.s * 0.35)}" cy="${r2(top + lh * (lines.indexOf(l) + 0.5))}" r="${r2(n.s * 0.14)}" fill="${n.c}"/>`).join('');
        const sp = lines.map((l, j) => `<tspan x="${r2(ax + l.ind)}" y="${r2(top + lh * (j + 0.5))}">${xe(l.t)}</tspan>`).join('');
        out.push(`<g id="${id}"${n.op != null ? ` opacity="${n.op}"` : ''}>${bul}<text font-family="${xe(fam)}" font-size="${n.s}" font-weight="${n.wt || 400}"${n.it ? ' font-style="italic"' : ''} letter-spacing="${r2((n.ls || 0) * n.s)}" fill="${n.c}" text-anchor="${anchor}" dominant-baseline="central">${sp}</text></g>`);
      } else if (n.t === 'shape') {
        const fill = n.fill ? `fill="${n.fill}"${n.a != null && n.a < 1 ? ` fill-opacity="${n.a}"` : ''}` : 'fill="none"';
        const st = n.stroke ? ` stroke="${n.stroke}" stroke-width="${n.sw || 1}"${n.sa != null && n.sa < 1 ? ` stroke-opacity="${n.sa}"` : ''}` : '';
        const d = shapeD(n);
        if (d) out.push(`<path id="${id}" d="${d}" ${fill}${st}/>`);
        else if (n.k === 'ellipse') out.push(`<ellipse id="${id}" cx="${r2(n.x + n.w / 2)}" cy="${r2(n.y + n.h / 2)}" rx="${r2(n.w / 2)}" ry="${r2(n.h / 2)}" ${fill}${st}/>`);
        else out.push(`<rect id="${id}" x="${r2(n.x)}" y="${r2(n.y)}" width="${r2(n.w)}" height="${r2(n.h)}"${n.k === 'round' ? ` rx="${Math.min(n.r || 12, n.w / 2, n.h / 2)}"` : ''} ${fill}${st}/>`);
      } else if (n.t === 'line') {
        const [x1, y1, x2, y2] = SF.lineEnds(n);
        out.push(`<line id="${id}" x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${n.c}" stroke-width="${n.sw || 1.5}"${n.a != null ? ` stroke-opacity="${n.a}"` : ''}${n.dash ? ` stroke-dasharray="${n.dash}"` : ''} stroke-linecap="round"/>`);
        if (n.head) { const a = Math.atan2(y2 - y1, x2 - x1), L = 9; out.push(`<path d="M${r2(x2)} ${r2(y2)}L${r2(x2 - L * Math.cos(a - 0.45))} ${r2(y2 - L * Math.sin(a - 0.45))}L${r2(x2 - L * Math.cos(a + 0.45))} ${r2(y2 - L * Math.sin(a + 0.45))}Z" fill="${n.c}"/>`); }
      } else if (n.t === 'icon') {
        out.push(`<svg id="${id}" x="${r2(n.x)}" y="${r2(n.y)}" width="${n.w}" height="${n.h}" viewBox="0 0 24 24" fill="none" stroke="${n.c}" stroke-width="${n.sw || 1.8}" stroke-linecap="round" stroke-linejoin="round">${(window.SF_ICONS || {})[n.name] || ''}</svg>`);
      } else if (n.t === 'chart') {
        const svg = SF.chartSVG(n).replace(/^<svg /, `<svg id="${id}" x="${r2(n.x)}" y="${r2(n.y)}" `).replace(/style="[^"]*"/, 'overflow="visible"');
        out.push(svg.replace(/(<svg[^>]*?)font-family/, '$1font-family'));
      } else if (n.t === 'table') {
        const g = SF.tableGeom(n), c = n.c, cw = n.w / g.cols; let t = `<g id="${id}">`;
        g.rows.forEach((r, ri) => {
          const y = n.y + ri * g.rh, head = ri === 0;
          if (head) t += `<rect x="${r2(n.x)}" y="${r2(y)}" width="${r2(n.w)}" height="${r2(g.rh)}" fill="${c.hi}"/>`;
          else { if (ri % 2 === 0) t += `<rect x="${r2(n.x)}" y="${r2(y)}" width="${r2(n.w)}" height="${r2(g.rh)}" fill="${c.surface}" fill-opacity="0.55"/>`; t += `<rect x="${r2(n.x)}" y="${r2(y + g.rh - 1)}" width="${r2(n.w)}" height="1" fill="${c.line}"/>`; }
          for (let j = 0; j < g.cols; j++) t += `<text x="${r2(n.x + j * cw + 16)}" y="${r2(y + g.rh / 2)}" dominant-baseline="central" font-family="${xe(fp.body)},Pretendard" font-size="${g.fs}" font-weight="${head || j === 0 ? 700 : 400}" fill="${head ? c.onHi : j === 0 ? c.ink : c.muted}">${xe(r[j] == null ? '' : r[j])}</text>`;
        });
        out.push(t + '</g>');
      } else if (['glow', 'grad', 'image'].includes(n.t)) {
        out.push(`<image id="${id}" x="${r2(n.x)}" y="${r2(n.y)}" width="${r2(n.w)}" height="${r2(n.h)}" preserveAspectRatio="none" href="${await SF._raster(n)}"/>`);
      }
    }
    const name = `${SF.pad2(i + 1)} ${lay.name} · ${lay.variants[res[i].v]}`;
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<title>${xe(name)}</title>
<desc>Slide Form · 1280×720 · 12단 그리드(여백 ${SF.grid.margin}px, 단 간격 ${SF.grid.gutter}px) · 사용 서체: ${xe([...fonts].join(', '))}</desc>
<g id="${xe(name)}">
${out.join('\n')}
</g>
</svg>`;
  };
  SF.exportSVG = async function (deck, which, cur, onProgress) {
    const res = SF.resolveDeck(deck), base = (deck.title || 'Slide Form').replace(/[\\/:*?"<>|]/g, '').slice(0, 60);
    const idx = which === 'current' ? [cur] : deck.slides.map((s, i) => i), files = [];
    for (const i of idx) { files.push([`${base}-${SF.pad2(i + 1)}.svg`, await SF.slideSVG(deck, i, res)]); if (onProgress) onProgress(files.length, idx.length); }
    if (files.length === 1) return { name: files[0][0], blob: new Blob([files[0][1]], { type: 'image/svg+xml' }) };
    const z = new window.JSZip(); files.forEach(([n, t]) => z.file(n, t));
    return { name: base + '-svg.zip', blob: await z.generateAsync({ type: 'blob' }) };
  };

  /* ---------------- 디자인 넘기기 패키지 (.zip) ---------------- */
  SF.exportHandoff = async function (deck, slideCSS, onProgress) {
    const res = SF.resolveDeck(deck), base = (deck.title || 'Slide Form').replace(/[\\/:*?"<>|]/g, '').slice(0, 60), z = new window.JSZip();
    const html = SF.exportCode(deck, slideCSS), spec = JSON.parse(html.match(/id="slideform-spec">([\s\S]*?)<\/script>/)[1].replace(/\\u003c/g, '<'));
    z.file('index.html', html);
    z.file('spec.json', JSON.stringify(spec, null, 2));
    z.file('tokens.json', JSON.stringify(Object.assign({ grid: { columns: 12, margin: SF.grid.margin, gutter: SF.grid.gutter, columnWidth: r2(SF.grid.colW), rows: 6, rowHeight: r2(SF.grid.rowH), top: SF.grid.top, bottom: SF.grid.bottom } }, spec.tokens), null, 2));
    z.file('design.md', SF.designMD(deck));
    const n = deck.slides.length;
    for (let i = 0; i < n; i++) {
      z.file(`svg/${SF.pad2(i + 1)}.svg`, await SF.slideSVG(deck, i, res));
      z.file(`png/${SF.pad2(i + 1)}.png`, await new Promise(r => SF.slideCanvas(deck, i, res, 2).then(cv => cv.toBlob(r, 'image/png'))));
      if (onProgress) onProgress(i + 1, n);
    }
    z.file('README-AI.md', SF.handoffReadme(deck, spec));
    return { name: base + '-handoff.zip', blob: await z.generateAsync({ type: 'blob' }) };
  };
  SF.handoffReadme = function (deck, spec) {
    const t = spec.tokens, fonts = [...new Set([t.type.heading.family, t.type.body.family])].join(', ');
    return `# 디자인 넘기기 패키지 · ${deck.title || 'Slide Form'}

이 폴더만 있으면 사람이든 AI든 같은 덱을 Figma·캔바·미리캔버스·파워포인트에서 다시 만들 수 있어요.

## 들어 있는 것
| 파일 | 내용 | 쓰는 곳 |
| --- | --- | --- |
| \`svg/NN.svg\` | 장표마다 벡터 파일. 글자는 글자로, 도형은 도형으로, 아이콘은 벡터로 들어 있고 레이어 이름이 필드 이름(title, items.0.title …)과 같음 | Figma에 끌어 놓기, 캔바·미리캔버스 업로드, 일러스트레이터 |
| \`png/NN.png\` | 2560×1440 미리보기 | 비교·검수, 썸네일 |
| \`index.html\` | 장표마다 1280×720 프레임. 요소는 절대 좌표 div | 브라우저 확인, html-to-design 류 Figma 플러그인 |
| \`spec.json\` | 장표별 노드 트리(x·y·w·h·글자 크기·굵기·행간·자간·색), 배경 레이어, 구성 이름 | AI에게 그대로 주고 재현시키기 |
| \`tokens.json\` | 12단 그리드, 컬러 역할(라이트·소프트·다크·브랜드), 타이포 | Figma 변수·스타일, 디자인 시스템 |
| \`design.md\` | 브리프·컬러·타이포·구성 요소·문장 규칙·장표 목록 | 사람이 읽는 규칙서 |

## 기준
- 캔버스 ${W}×${H}px (16:9). PPT 13.333×7.5in와 1:1
- 그리드: 12단, 좌우 여백 ${SF.grid.margin}px, 단 간격 ${SF.grid.gutter}px, 단 너비 ${r2(SF.grid.colW)}px / 세로 6행, 위 ${SF.grid.top}px · 아래 ${SF.grid.bottom}px
- 서체: ${fonts} (모두 상업 이용 가능한 무료 서체). 재현 전에 설치해야 글자 폭이 같아짐

## Figma에서
1. 서체를 먼저 설치함
2. \`svg\` 폴더의 파일을 캔버스로 끌어 놓음 → 장표마다 프레임 하나, 레이어는 편집 가능한 텍스트·벡터
3. 프레임에 Layout grid를 추가함: Columns 12 · Margin ${SF.grid.margin} · Gutter ${SF.grid.gutter} / Rows 6 · Margin ${SF.grid.top} · Gutter ${SF.grid.gutter}
4. \`tokens.json\`의 color 값을 Variables로 등록하면 테마 바꾸기가 쉬움

## 캔바 · 미리캔버스에서
- 가장 정확한 방법: Slide Form의 **PowerPoint (.pptx)** 를 가져오기(업로드)함. 글자·도형·표·차트가 편집 가능한 요소로 들어감
- 장표 하나만 쓸 때: \`svg/NN.svg\`를 업로드해 요소로 배치함
- 배경 그라데이션은 이미지로 들어가 있음. 단색 배경은 도형

## AI에게 맡길 때 (예시 지시문)
> spec.json의 slides[n].nodes를 순서대로 1280×720 프레임에 배치해 줘. t가 text면 텍스트 레이어(f: head=제목 서체, body=본문 서체), shape면 사각형·타원·패스, image·glow·grad는 이미지, icon은 Lucide 아이콘 이름. 좌표 단위는 px. 그리드는 tokens.json의 grid를 프레임 Layout grid로 넣어 줘.

## 노드 형식 요약
- 공통: \`x, y, w, h\` (px, 왼쪽 위 기준)
- text: \`text, s(글자 크기), wt(굵기), lh(행간 배수), ls(자간 em), c(색), al(정렬), va(세로 정렬), f(서체 역할), up(대문자), bullets(글머리표)\`
- shape: \`k(rect·round·ellipse·chevron·homePlate·arch·tri·star4), fill, a(불투명도), stroke, sw, r(모서리)\`
- image: \`mask(rect·round·circle·arch), src\` / icon: \`name, c, sw\` / chart: \`chart{type, labels, series}\` / table: \`rows\`
`;
  };

  /* ---------------- 디자인 MD ---------------- */
  const yes = v => (v ? '켬' : '끔');
  SF.componentSummary = function (deck) {
    const th = deck.theme, sh = th.show || {};
    return {
      density: SF.densityKinds[th.density || 'normal'], textSize: Math.round((th.tsz || 1) * 100) + '%',
      titleStyle: SF.titleStyles[th.titleStyle || 'plain'], label: SF.kickerKinds[th.kicker || 'auto'],
      card: th.card && th.card !== 'auto' ? SF.cardKinds[th.card] : '스타일 따름', radius: SF.radiusKinds[th.radius || 'auto'],
      frame: th.frame === 'mix' ? '스타일 따라 섞기' : SF.frameKinds[th.frame || 'none'],
      pageNumber: th.numbering === false ? '없음' : SF.numPosKinds[th.numPos || 'br'] + (th.numFmt === 'total' ? ' (5 / 40)' : ' (05)'),
      source: SF.srcPosKinds[th.srcPos || 'bl'],
      show: { label: sh.kicker !== false, subtitle: sh.subtitle !== false, icons: sh.icons !== false, decor: !!th.decor, footer: !!th.footer, rhythm: th.rhythm !== false }
    };
  };
  SF.designMD = function (deck) {
    const th = deck.theme, t = SF.designTokens(deck), cs = t.components, b = th.brief || {}, mood = SF.moods[th.mood] || {};
    const res = SF.resolveDeck(deck), fp = SF.effectiveFonts(th);
    const row = (...a) => '| ' + a.join(' | ') + ' |';
    const roles = [['bg', '배경'], ['ink', '글자'], ['muted', '보조 글자'], ['line', '선'], ['surface', '카드 면'], ['accent', '포인트'], ['onAccent', '포인트 위 글자'], ['accent2', '보조 포인트'], ['accent3', '세 번째 포인트']];
    const L = [];
    L.push(`# 디자인 MD · ${deck.title || 'Slide Form'}`, '', `> Slide Form에서 만든 프레젠테이션 디자인 규칙. 장표 크기 ${W}×${H}px(16:9), 좌표 단위 px.`, '');
    L.push('## 1. 브리프', '', row('항목', '값'), row('---', '---'), row('용도', SF.briefPurposes[b.purpose] || '미정'), row('청중', SF.briefAudiences[b.audience] || '미정'), row('문체', b.style ? `${SF.writeStyles[b.style]} — ${SF.writeStyleDesc[b.style]}` : '미정'), '');
    L.push('## 2. 스타일', '', `- 테마 스타일: ${mood.name} — ${mood.desc}`, `- 색 조합: ${t.style.palette}`, `- 서체 조합: ${t.style.fonts}`, `- 기본 톤: ${th.baseTone === 'dark' ? '다크' : '라이트'} · 리듬 변주 ${yes(th.rhythm !== false)}`, '');
    L.push('## 2-1. 그리드', '', `- 12단 · 좌우 여백 ${SF.grid.margin}px · 단 간격 ${SF.grid.gutter}px · 단 너비 ${Math.round(SF.grid.colW * 10) / 10}px`, `- 세로 6행 · 위 ${SF.grid.top}px · 아래 ${SF.grid.bottom}px · 행 간격 ${SF.grid.gutter}px`, '- 자주 쓰는 분할: 6+6(2단) · 4+4+4(3단) · 3×4(4단) · 2×6(6단) · 4+8 · 8+4 · 3+9', '');
    L.push('## 3. 컬러', '', row('역할', '라이트', '소프트', '다크', '브랜드'), row('---', '---', '---', '---', '---'));
    roles.forEach(([k, n]) => L.push(row(n, t.color.light[k], t.color.soft[k], t.color.dark[k], t.color.brand[k])));
    L.push('');
    const k = 1.3 * (th.tsz || 1) * ({ low: 1.1, high: 0.88 }[th.density] || 1) * (mood.tsz || 1);
    L.push('## 4. 타이포그래피', '', row('용도', '서체', '굵기', '크기'), row('---', '---', '---', '---'),
      row('표지 제목', fp.pptHead, fp.hw, `최대 ${Math.round(84 * (th.tsz || 1))}px`), row('장표 제목', fp.pptHead, fp.hw, `최대 ${Math.round(46 * (th.tsz || 1))}px, 넘치면 자동 축소`),
      row('본문', fp.pptBody, fp.bw, `${Math.round(18 * k)}px 안팎`), row('항목 설명', fp.pptBody, fp.bw, `${Math.round(15 * k)}px 안팎`), row('라벨', fp.pptBody, '600~700', '12.5~16px'), row('페이지 번호·출처', fp.pptBody, '500~700', '10.5~11px'), '');
    L.push('## 5. 구성 요소', '', row('요소', '설정'), row('---', '---'),
      row('정보 밀도', cs.density), row('글자 크기', cs.textSize), row('제목 스타일', cs.titleStyle), row('라벨 스타일', cs.label), row('카드 모양', cs.card), row('모서리', cs.radius + (mood.radius != null ? ` (스타일 기본 ${mood.radius}px)` : '')), row('화면 틀', cs.frame),
      row('페이지 번호', cs.pageNumber), row('출처 위치', cs.source), row('보이는 요소', `라벨 ${yes(cs.show.label)} · 부제 ${yes(cs.show.subtitle)} · 아이콘 ${yes(cs.show.icons)} · 장식 도형 ${yes(cs.show.decor)} · 푸터 ${yes(cs.show.footer)}`), '');
    L.push('## 6. 문장 규칙', '', '- 제목은 주제가 아니라 결론 문장으로 씀', '- 단어·구로 된 제목·라벨과 명사형(-함, -됨, -임)으로 끝나는 항목에는 마침표를 붙이지 않음', '- ‘-다’, ‘-습니다’, ‘-요’로 끝나는 완결된 서술문에는 마침표를 붙임', '- 핵심 수치는 크게, 비교·순서는 막대·단계로 보여 줌', '');
    L.push(`## 7. 장표 구성 (${deck.slides.length}장)`, '', row('#', '그룹', '레이아웃', '구성', '톤', '제목'), row('---', '---', '---', '---', '---', '---'));
    deck.slides.forEach((s, i) => { const lay = SF.layouts[s.layout], c = s.content || {}; L.push(row(SF.pad2(i + 1), lay.group, lay.name, lay.variants[res[i].v], SF.tones[res[i].tone], String(c.title || c.quote || '').replace(/\n/g, ' ').replace(/\|/g, '/'))); });
    L.push('', '## 8. 설정값 (Slide Form에 다시 불러오기)', '', '```json', JSON.stringify({ format: 'slideform-design-md', version: 1, theme: th }, null, 2), '```', '');
    return L.join('\n');
  };
  SF.parseDesignMD = function (text) {
    const m = /```json\s*([\s\S]*?)```/.exec(text || '');
    if (!m) return null;
    try { const o = JSON.parse(m[1]); return o && o.theme ? o.theme : null; } catch (e) { return null; }
  };
})();

/* ---------------- 전체 총괄: 모든 레이아웃·구성을 지금 테마로 한 덱에, 그리고 한 번에 내보내기 ---------------- */
(function () {
  const SF = window.SF;
  SF.overviewDeck = function (theme) {
    const lays = Object.values(SF.layouts), groups = SF.layoutGroups.slice();
    lays.forEach(l => { const g = l.group || '기타'; if (!groups.includes(g)) groups.push(g); });
    const total = lays.reduce((n, l) => n + l.variants.length, 0);
    const slides = [SF.newSlide('cover', { kicker: 'Slide Form', title: '전체 장표 총괄', subtitle: `레이아웃 ${lays.length}개 · 구성 ${total}가지를 지금 테마로`, meta: (theme.themeName || (SF.moods[theme.mood] || {}).name || '') + ' 테마' })];
    let gi = 0;
    for (const g of groups) {
      const ls = lays.filter(l => (l.group || '기타') === g);
      if (!ls.length) continue;
      gi++;
      slides.push(SF.newSlide('section', { number: SF.pad2(gi), kicker: 'Group ' + SF.pad2(gi), title: g, body: `${ls.map(l => l.name).join(' · ')} — 구성 ${ls.reduce((n, l) => n + l.variants.length, 0)}가지` }));
      for (const l of ls) l.variants.forEach((v, i) => { const s = SF.newSlide(l.id); s.variant = i; s.note = `${g} › ${l.name} › ${v}`; slides.push(s); });
    }
    return { version: 2, title: '전체 장표 총괄', theme: JSON.parse(JSON.stringify(theme)), slides, overview: true };
  };
  SF.exportOverview = async function (deck, slideCSS, onProgress) {
    const z = new window.JSZip(), res = SF.resolveDeck(deck), n = deck.slides.length, steps = n * 2 + 2;
    let k = 0; const tick = () => onProgress && onProgress(++k, steps);
    const ppt = await SF.exportPPTX(Object.assign({}, deck, { _blob: true }), (i, m) => onProgress && onProgress(Math.round(i / m), steps)); z.file('전체-총괄.pptx', ppt, { base64: true }); tick();
    for (let i = 0; i < n; i++) {
      const nm = SF.pad2(i + 1).padStart(3, '0');
      z.file(`svg/${nm}.svg`, await SF.slideSVG(deck, i, res)); tick();
      z.file(`png/${nm}.png`, await new Promise(r => SF.slideCanvas(deck, i, res, 1.5).then(cv => cv.toBlob(r, 'image/png')))); tick();
    }
    z.file('웹-발표.html', SF.exportHTML(deck, slideCSS));
    z.file('design.md', SF.designMD(deck));
    const rec = SF.extractTheme(deck.theme, deck.theme.themeName || '총괄 테마');
    z.file('theme.sftheme.json', JSON.stringify(rec, null, 2));
    const spec = SF.themeSpec(deck.theme);
    const rows = deck.slides.map((s, i) => `| ${i + 1} | ${(s.note || (SF.layouts[s.layout] || {}).name || s.layout).replace(/\|/g, '/')} | ${res[i].tone} | ${res[i].bg} |`).join('\n');
    z.file('README.md', `# 전체 장표 총괄

모든 레이아웃과 구성을 지금 테마로 한 덱에 모은 묶음이에요. 장 수: ${n}

## 들어 있는 것
| 파일 | 내용 |
| --- | --- |
| 전체-총괄.pptx | PowerPoint·Keynote에서 글자·도형·표·차트를 그대로 편집 |
| 웹-발표.html | 브라우저에서 바로 넘겨 보기 (F 키 전체 화면) |
| png/NNN.png | 1920×1080 이미지 |
| svg/NNN.svg | Figma·캔바·일러스트레이터용 벡터 |
| design.md | 컬러·타이포·구성 요소 규칙서 |
| theme.sftheme.json | 테마 파일. Slide Form 테마 탭 → 테마 파일 열기로 그대로 불러옴 |

## 테마 값
- 스타일: ${spec.style} · 색 조합: ${spec.palette}
- 색: ${spec.colors.map(([nm, hx]) => `${nm} ${String(hx).toUpperCase()}`).join(' · ')}
- 서체: 제목 ${spec.fonts.head} · 본문 ${spec.fonts.body}

## 장표 목록
| 번호 | 그룹 › 레이아웃 › 구성 | 톤 | 배경 |
| --- | --- | --- | --- |
${rows}
`);
    tick();
    return { name: '전체-총괄.zip', blob: await z.generateAsync({ type: 'blob' }) };
  };
})();
