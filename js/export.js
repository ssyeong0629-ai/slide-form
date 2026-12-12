/* Slide Form — exports: editable PPTX, standalone HTML presenter, PDF (print), JSON project */
(function () {
  const SF = window.SF, W = SF.W, H = SF.H;
  const IN = v => v / 96, PT = v => Math.round(v * 0.75 * 10) / 10, HX = h => SF.hexNoHash(h || '#000000');

  function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
  function clipMask(x, n, w, h) {
    x.beginPath();
    if (n.mask === 'circle') x.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7);
    else if (n.mask === 'arch') { x.moveTo(0, h); x.lineTo(0, w / 2); x.arc(w / 2, w / 2, w / 2, Math.PI, 0); x.lineTo(w, h); x.closePath(); }
    else if (n.mask === 'round') { const r = Math.min(n.r || 16, w / 2, h / 2); x.roundRect ? x.roundRect(0, 0, w, h, r) : x.rect(0, 0, w, h); }
    else x.rect(0, 0, w, h);
    x.clip();
  }
  async function raster(n) {
    const sc = 2, cv = document.createElement('canvas');
    cv.width = Math.max(2, Math.round(n.w * sc)); cv.height = Math.max(2, Math.round(n.h * sc));
    const x = cv.getContext('2d'); x.scale(sc, sc);
    if (n.t === 'glow') {
      const m = Math.min(n.w, n.h); x.save(); x.translate(n.w / 2, n.h / 2); x.scale(n.w / m, n.h / m);
      const g = x.createRadialGradient(0, 0, 0, 0, 0, m / 2); g.addColorStop(0, SF.rgba(n.c, n.a)); g.addColorStop(1, SF.rgba(n.c, 0));
      x.fillStyle = g; x.fillRect(-m / 2, -m / 2, m, m); x.restore();
    } else if (n.t === 'grad') {
      const a = (n.angle - 90) * Math.PI / 180, cx = n.w / 2, cy = n.h / 2, len = Math.abs(n.w * Math.cos(a)) / 2 + Math.abs(n.h * Math.sin(a)) / 2;
      const g = x.createLinearGradient(cx - Math.cos(a) * len, cy - Math.sin(a) * len, cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      n.stops.forEach(s => g.addColorStop(s[2], SF.rgba(s[0], s[1]))); x.fillStyle = g; x.fillRect(0, 0, n.w, n.h);
    } else if (n.t === 'image') {
      clipMask(x, n, n.w, n.h);
      const src = n.src && SF.assets[n.src];
      if (src) {
        const im = await loadImg(src), s = Math.max(n.w / im.width, n.h / im.height), dw = im.width * s, dh = im.height * s;
        x.drawImage(im, (n.w - dw) / 2, (n.h - dh) / 2, dw, dh);
      } else {
        const tmp = SF.bgCanvas(SF.phLayers(n.pal, n.seed, n.w, n.h).filter(l => l.t !== 'noise'), 1, n.w, n.h);
        x.drawImage(tmp, 0, 0, n.w, n.h);
      }
    } else if (n.t === 'icon') {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${n.w * 4}" height="${n.h * 4}" fill="none" stroke="${n.c}" stroke-width="${n.sw || 1.8}" stroke-linecap="round" stroke-linejoin="round">${(window.SF_ICONS || {})[n.name] || ''}</svg>`;
      const im = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
      x.drawImage(im, 0, 0, n.w, n.h);
    }
    if (n.t === 'image' && (!n.mask || n.mask === 'rect')) return cv.toDataURL('image/jpeg', 0.9);
    return cv.toDataURL('image/png');
  }

  SF._raster = raster; SF._loadImg = loadImg;
  function fontFor(n, fp) { return n.f === 'head' ? fp.pptHead : n.f === 'mono' ? 'IBM Plex Mono' : fp.pptBody; }

  function famCSS(n, fp) { return n.f === 'head' ? fp.head : n.f === 'mono' ? SF.monoFont : fp.body; }
  function addText(sl, n, fp) {
    let txt = n.up ? String(n.text).toUpperCase() : String(n.text);
    // pre-wrap at word boundaries with the editor's own measurement, then widen the box a little
    const fam = famCSS(n, fp) + ",'Pretendard'";
    if (!n.bullets) txt = SF.wrapLines(txt, fam, n.s, n.wt, n.w, n.ls).join('\n');
    const slack = Math.max(8, n.w * 0.06);
    const bx = n.al === 'center' ? n.x - slack / 2 : n.al === 'right' ? n.x - slack : n.x;
    const base = {
      x: IN(bx), y: IN(n.y), w: IN(Math.max(n.w + slack, 4)), h: IN(Math.max(n.h, 4)), margin: 0, fontFace: fontFor(n, fp), fontSize: PT(n.s),
      color: HX(n.c), bold: n.wt >= 600, italic: !!n.it, align: n.al || 'left', valign: n.va === 'middle' ? 'middle' : n.va === 'bottom' ? 'bottom' : 'top',
      lineSpacingMultiple: Math.max(0.7, (n.lh || 1.3) / 1.2), charSpacing: n.ls ? Math.round(n.ls * PT(n.s) * 10) / 10 : 0, fit: 'none', wrap: true, isTextBox: true
    };
    if (n.bullets) {
      // One native bullet paragraph per item. PowerPoint wraps each paragraph within its text box.
      const runs = txt.split('\n').filter(l => l.trim()).map(l => ({
        text: l.replace(/^[-•·]\s*/, ''),
        options: { bullet: { indent: PT(n.s) * 1.1 }, breakLine: true }
      }));
      sl.addText(runs, base);
    } else sl.addText(txt, base);
  }
  function addShape(pptx, sl, n) {
    const map = { rect: 'rect', round: 'roundRect', ellipse: 'ellipse', arch: 'round2SameRect', chevron: 'chevron', homePlate: 'homePlate', star4: 'star4', tri: 'triangle' };
    const o = { x: IN(n.x), y: IN(n.y), w: IN(Math.max(n.w, 0.5)), h: IN(Math.max(n.h, 0.5)) };
    o.fill = n.fill ? { color: HX(n.fill), transparency: Math.round((1 - (n.a == null ? 1 : n.a)) * 100) } : { color: 'FFFFFF', transparency: 100 };
    o.line = n.stroke ? { color: HX(n.stroke), width: (n.sw || 1) * 0.75, transparency: Math.round((1 - (n.sa == null ? 1 : n.sa)) * 100) } : { type: 'none' };
    if (n.k === 'round') o.rectRadius = IN(Math.min(n.r || 12, n.w / 2, n.h / 2));
    if (n.k === 'arch') o.rectRadius = IN(n.w / 2);
    sl.addShape(map[n.k] || 'rect', o);
  }
  function addChart(pptx, sl, n, fp) {
    const ch = n.chart || {}, c = n.c, labels = ch.labels || [], series = (ch.series || []).filter(s => s && s.values);
    if (!series.length) return;
    const data = series.map(s => ({ name: s.name || '', labels, values: s.values.map(v => +v || 0) }));
    const cols = c.series.map(HX);
    const common = { x: IN(n.x), y: IN(n.y), w: IN(n.w), h: IN(n.h), chartColors: cols, legendFontFace: fp.pptBody, legendFontSize: 11, legendColor: HX(c.ink), catAxisLabelFontFace: fp.pptBody, valAxisLabelFontFace: fp.pptBody, catAxisLabelColor: HX(c.muted), valAxisLabelColor: HX(c.muted), catAxisLabelFontSize: 11, valAxisLabelFontSize: 10, dataLabelFontFace: fp.pptBody, dataLabelColor: HX(c.ink), dataLabelFontSize: 11 };
    if (ch.type === 'donut' || ch.type === 'pie') {
      sl.addChart(ch.type === 'pie' ? 'pie' : 'doughnut', [data[0]], Object.assign(common, { holeSize: 62, showLegend: true, legendPos: 'b', showPercent: true, showValue: false, dataLabelColor: 'FFFFFF', dataBorder: { pt: 1.5, color: HX(c.bg) } }));
      return;
    }
    const grid = { valGridLine: { color: HX(c.line), size: 0.75 }, catGridLine: { style: 'none' }, valAxisLineShow: false, catAxisLineShow: true, catAxisLineColor: HX(c.line), showLegend: series.length > 1, legendPos: 't' };
    if (ch.type === 'line' || ch.type === 'area') {
      const all = data.flatMap(d => d.values), mn = Math.min(...all), mx = Math.max(...all);
      const lo = ch.type === 'line' && mn > 0 && mn > mx * 0.4 ? { valAxisMinVal: Math.floor(mn * 0.8) } : {};
      sl.addChart(ch.type, data, Object.assign(common, grid, lo, { lineSize: 3, lineDataSymbol: 'circle', lineDataSymbolSize: 8 }));
    } else {
      const single = series.length === 1;
      const o = Object.assign(common, grid, { barDir: ch.type === 'bar' ? 'bar' : 'col', barGapWidthPct: 60, showValue: single, dataLabelPosition: 'outEnd' });
      if (single) o.chartColors = labels.map((_, i) => HX(SF.barPointColor(ch, c, i, labels.length)));
      const countScale = SF.barCountScale(ch, data.flatMap(d => d.values));
      if (countScale) Object.assign(o, { valAxisMinVal: 0, valAxisMaxVal: countScale.max, valAxisMajorUnit: countScale.major });
      sl.addChart('bar', data, o);
    }
  }
  function addTable(sl, n, fp) {
    const g = SF.tableGeom(n), c = n.c;
    const rows = g.rows.map((r, i) => Array.from({ length: g.cols }, (_, j) => {
      const head = i === 0, v = r[j] == null ? '' : String(r[j]);
      return { text: v, options: { fontFace: fp.pptBody, fontSize: PT(g.fs), color: HX(head ? c.onHi : j === 0 ? c.ink : c.muted), bold: head || j === 0, fill: head ? { color: HX(c.hi) } : (i % 2 === 0 ? { color: HX(SF.mix(c.bg, c.surface, 0.55)) } : { color: HX(c.bg), transparency: 100 }), border: [{ type: 'none' }, { type: 'none' }, { pt: 0.75, color: HX(c.line) }, { type: 'none' }], margin: [0, 12, 0, 12], valign: 'middle' } };
    }));
    sl.addTable(rows, { x: IN(n.x), y: IN(n.y), w: IN(n.w), rowH: IN(g.rh), colW: Array(g.cols).fill(IN(n.w) / g.cols) });
  }

  SF.exportPPTX = async function (deck, onProgress) {
    if (!window.PptxGenJS) throw new Error('PPTX 라이브러리를 불러오지 못했어요');
    await document.fonts.ready;
    const pptx = new window.PptxGenJS();
    pptx.defineLayout({ name: 'SF169', width: 13.333, height: 7.5 });
    pptx.layout = 'SF169';
    pptx.title = deck.title || 'Slide Form'; pptx.company = 'Slide Form';
    const res = SF.resolveDeck(deck), bgCache = {};
    for (let i = 0; i < deck.slides.length; i++) {
      const b = SF.buildSlide(deck, i, res), fp = b.ctx.fp, sl = pptx.addSlide();
      const key = JSON.stringify(b.layers);
      if (!bgCache[key]) {
        const simple = b.layers.length === 1;
        bgCache[key] = simple ? { color: HX(b.layers[0].c) } : { data: SF.bgCanvas(b.layers, 1.5).toDataURL('image/jpeg', 0.92) };
      }
      sl.background = bgCache[key];
      for (const n of b.nodes) {
        if (n.t === 'text') { if (String(n.text).trim()) addText(sl, n, fp); }
        else if (n.t === 'shape') addShape(pptx, sl, n);
        else if (n.t === 'line') sl.addShape('line', { x: IN(n.x), y: IN(n.y), w: IN(Math.max(n.w, 0.01)), h: IN(Math.max(n.h, 0.01)), flipV: n.dir === 'up', line: Object.assign({ color: HX(n.c), width: (n.sw || 1.5) * 0.75, transparency: Math.round((1 - (n.a == null ? 1 : n.a)) * 100) }, n.dash ? { dashType: 'dash' } : {}, n.head ? (n.rev ? { beginArrowType: 'triangle' } : { endArrowType: 'triangle' }) : {}) });
        else if (n.t === 'chart') addChart(pptx, sl, n, fp);
        else if (n.t === 'table') addTable(sl, n, fp);
        else if (['glow', 'grad', 'image', 'icon'].includes(n.t)) {
          const data = await raster(n);
          sl.addImage({ data, x: IN(n.x), y: IN(n.y), w: IN(n.w), h: IN(n.h), altText: n.t === 'image' ? (n.src ? '이미지' : '이미지 자리') : '' });
        }
      }
      if (deck.slides[i].notes) sl.addNotes(deck.slides[i].notes);
      if (onProgress) onProgress(i + 1, deck.slides.length);
    }
    if (deck._blob) return pptx.write({ outputType: 'base64' });
    await pptx.writeFile({ fileName: (deck.title || 'Slide Form').replace(/[\\/:*?"<>|]/g, '').slice(0, 60) + '.pptx' });
  };

  SF.fontLinks = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;700;800&family=Bebas+Neue&family=Black+Han+Sans&family=Do+Hyeon&family=Gowun+Batang:wght@400;700&family=Gowun+Dodum&family=Hahmlet:wght@400;700&family=IBM+Plex+Mono:wght@500&family=IBM+Plex+Sans+KR:wght@400;700&family=Jua&family=Noto+Serif+KR:wght@400;700&family=Outfit:wght@400;600;700&family=Playfair+Display:wght@600;700&family=Schibsted+Grotesk:wght@400;700&family=Space+Grotesk:wght@500;700&display=swap">';

  SF.exportHTML = function (deck, slideCSS) {
    const res = SF.resolveDeck(deck);
    const body = deck.slides.map((s, i) => SF.slideHTML(deck, i, res)).join('\n');
    const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${SF.esc(deck.title || 'Slide Form')}</title>${SF.fontLinks}<style>${slideCSS}
html,body{margin:0;background:#1b1b1d;height:100%}body{display:grid;place-items:center;overflow:hidden}
.deck{position:relative;width:100vw;height:100vh}.sf-slide{position:absolute;left:50%;top:50%;transform-origin:center;display:none}.sf-slide.on{display:block}
.hud{position:fixed;bottom:14px;right:18px;color:#fff9;font:12px/1 system-ui;letter-spacing:.05em}
@media print{@page{size:1280px 720px;margin:0}html,body{background:none;height:auto;overflow:visible;display:block}.deck{width:auto;height:auto}.sf-slide{display:block!important;position:relative;left:0;top:0;transform:none!important;break-after:page;print-color-adjust:exact;-webkit-print-color-adjust:exact}.hud{display:none}}
</style></head><body><div class="deck">${body}</div><div class="hud" id="hud"></div><script>
{const s=[...document.querySelectorAll('.sf-slide')];let i=0;const fit=()=>{const k=Math.min(innerWidth/1280,innerHeight/720);s.forEach(e=>e.style.transform='translate(-50%,-50%) scale('+k+')')};
const go=n=>{i=Math.max(0,Math.min(s.length-1,n));s.forEach((e,j)=>e.classList.toggle('on',j===i));document.getElementById('hud').textContent=(i+1)+' / '+s.length;location.hash=i+1};
addEventListener('keydown',e=>{if(['ArrowRight','PageDown',' ','Enter'].includes(e.key))go(i+1);if(['ArrowLeft','PageUp','Backspace'].includes(e.key))go(i-1);if(e.key==='Home')go(0);if(e.key==='End')go(s.length-1);if(e.key==='f')document.documentElement.requestFullscreen?.()});
addEventListener('click',e=>go(e.clientX>innerWidth/3?i+1:i-1));addEventListener('resize',fit);fit();go((parseInt(location.hash.slice(1))||1)-1)}
</script></body></html>`;
    return html;
  };
})();
