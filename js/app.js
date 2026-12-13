/* Slide Form — builder UI */
{
  const SF = window.SF, $ = id => document.getElementById(id), W = SF.W;
  const esc = SF.esc;
  let deck, cur = 0, res = [], tab = 'content', hist = [], fut = [], lastSnap = { t: 0, k: '' }, sigs = {};
  const dirty = new Set();

  /* ---------------- storage ---------------- */
  const idb = {
    db: null,
    open() { return new Promise((ok, no) => { try { const r = indexedDB.open('slideform', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(this.db = r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }); },
    get(k) { return new Promise(ok => { try { const q = this.db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); } catch { ok(null); } }); },
    set(k, v) { return new Promise(ok => { try { const t = this.db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => ok(true); t.onerror = () => ok(false); } catch { ok(false); } }); }
  };
  function usedAssets() {
    const s = JSON.stringify(deck), out = {};
    for (const k of Object.keys(SF.assets)) if (s.includes('"' + k + '"')) out[k] = SF.assets[k];
    return out;
  }
  let saveT;
  function save() { clearTimeout(saveT); saveT = setTimeout(() => { if (idb.db) idb.set('current', { deck, assets: usedAssets(), cur }); }, 500); }

  /* ---------------- history ---------------- */
  function snap(key) {
    const now = Date.now();
    if (key && key === lastSnap.k && now - lastSnap.t < 1200) { lastSnap.t = now; return; }
    hist.push(JSON.stringify(deck)); if (hist.length > 120) hist.shift(); fut = []; lastSnap = { t: now, k: key || '' };
    syncUndo();
  }
  function undo() { if (!hist.length) return; fut.push(JSON.stringify(deck)); deck = JSON.parse(hist.pop()); cur = Math.min(cur, deck.slides.length - 1); lastSnap = { t: 0, k: '' }; full(); toast('실행 취소'); }
  function redo() { if (!fut.length) return; hist.push(JSON.stringify(deck)); deck = JSON.parse(fut.pop()); cur = Math.min(cur, deck.slides.length - 1); full(); }
  function syncUndo() { $('btnUndo').disabled = !hist.length; $('btnRedo').disabled = !fut.length; }

  /* ---------------- helpers ---------------- */
  const S = () => deck.slides[cur];
  function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2200); }
  function scaleInto(box) { const el = box.firstElementChild; if (el) el.style.transform = `scale(${box.clientWidth / W})`; }
  function mini(box, d, i, r) { box.innerHTML = SF.slideHTML(d, i, r || SF.resolveDeck(d)); scaleInto(box); }
  function download(name, data, mime) { const a = document.createElement('a'), u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: mime })); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3000); }
  const fname = () => (deck.title || 'Slide Form').replace(/[\\/:*?"<>|]/g, '').slice(0, 60);

  /* ---------------- render pipeline ---------------- */
  function full() { res = SF.resolveDeck(deck); buildThumbs(); drawStage(); buildPanels(); drawChecks(); syncUndo(); $('deckTitle').value = deck.title || ''; save(); }
  function changed(panels) {
    res = SF.resolveDeck(deck);
    markDirty(); drawStage(); drawChecks(); refreshThumbs();
    if (panels) buildPanels();
    syncUndo(); save();
  }
  function markDirty() {
    const tk = JSON.stringify(deck.theme);
    deck.slides.forEach((s, i) => { const k = tk + JSON.stringify(res[i]) + JSON.stringify(s) + deck.slides.length; if (sigs[s.id] !== k) { sigs[s.id] = k; dirty.add(s.id); } });
  }
  function drawStage() {
    const st = $('stage');
    st.innerHTML = SF.slideHTML(deck, cur, res, { editGraphics: tab === 'design' });
    if (showGrid) { const sl = st.querySelector('.sf-slide'); if (sl) sl.insertAdjacentHTML('beforeend', SF.gridSVG()); }
    scaleInto(st);
    $('pos').textContent = `${cur + 1} / ${deck.slides.length}`;
    $('count').textContent = `${deck.slides.length}장`;
    $('btnPrev').disabled = cur === 0; $('btnNext').disabled = cur === deck.slides.length - 1; $('btnDel').disabled = deck.slides.length < 2;
    markOverflow();
  }
  let showGrid = false;
  SF.gridSVG = function () {
    const g = SF.grid, W = SF.W, H = SF.H; let r = '';
    for (let i = 0; i < g.cols; i++) r += `<rect x="${g.colX(i)}" y="0" width="${g.colW}" height="${H}" fill="#FF3B6B" fill-opacity="0.07"/>`;
    for (let j = 0; j < g.rows; j++) r += `<line x1="${g.x0}" x2="${g.x1}" y1="${g.rowY(j)}" y2="${g.rowY(j)}" stroke="#2F7BEA" stroke-opacity="0.45" stroke-dasharray="4 4"/><line x1="${g.x0}" x2="${g.x1}" y1="${g.rowY(j) + g.rowH}" y2="${g.rowY(j) + g.rowH}" stroke="#2F7BEA" stroke-opacity="0.25" stroke-dasharray="2 6"/>`;
    for (let i = 0; i < g.cols; i++) r += `<text x="${g.colX(i) + g.colW / 2}" y="18" font-size="11" font-family="system-ui" font-weight="700" text-anchor="middle" fill="#FF3B6B" fill-opacity="0.75">${i + 1}</text>`;
    r += `<line x1="${g.x0}" x2="${g.x0}" y1="0" y2="${H}" stroke="#FF3B6B" stroke-opacity="0.6"/><line x1="${g.x1}" x2="${g.x1}" y1="0" y2="${H}" stroke="#FF3B6B" stroke-opacity="0.6"/>`;
    return `<svg class="sf-gridov" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="position:absolute;left:0;top:0;pointer-events:none;z-index:50">${r}</svg>`;
  };
  function markOverflow() {
    let n = 0;
    $('stage').querySelectorAll('.sf-t[data-field]').forEach(el => {
      const inner = el.firstElementChild;
      const over = inner && (inner.offsetHeight > el.offsetHeight + 3 || inner.scrollWidth > el.offsetWidth + 3);
      el.classList.toggle('over', !!over); if (over) n++;
    });
    $('stage').dataset.over = n;
    return n;
  }

  /* ---------------- thumbnails ---------------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) paintThumb(e.target); }), { root: null, rootMargin: '200px' });
  function buildThumbs() {
    const ol = $('thumbs'); ol.innerHTML = ''; dirty.clear(); sigs = {}; markDirty();
    deck.slides.forEach((s, i) => {
      const li = document.createElement('li'); li.dataset.id = s.id; li.draggable = true;
      li.innerHTML = '<div class="tb"></div>';
      li.onclick = () => go(i);
      li.ondragstart = e => { li.classList.add('drag'); e.dataTransfer.setData('text/plain', s.id); e.dataTransfer.effectAllowed = 'move'; };
      li.ondragend = () => li.classList.remove('drag');
      li.ondragover = e => { e.preventDefault(); li.classList.add('over'); };
      li.ondragleave = () => li.classList.remove('over');
      li.ondrop = e => { e.preventDefault(); li.classList.remove('over'); move(e.dataTransfer.getData('text/plain'), s.id); };
      ol.append(li); io.observe(li);
    });
    refreshThumbs();
  }
  function paintThumb(li) {
    const i = deck.slides.findIndex(s => s.id === li.dataset.id);
    if (i < 0 || !dirty.has(li.dataset.id)) return;
    const r = li.getBoundingClientRect(); if (r.bottom < -300 || r.top > innerHeight + 300) return;
    dirty.delete(li.dataset.id);
    const tb = li.querySelector('.tb'); tb.innerHTML = SF.slideHTML(deck, i, res); scaleInto(tb);
    const warns = SF.checkSlide(deck.slides[i], null).filter(x => x.lv === 'warn').length;
    let w = li.querySelector('.warn'); if (warns && !w) { w = document.createElement('i'); w.className = 'warn'; w.title = '확인할 항목이 있어요'; li.append(w); } else if (!warns && w) w.remove();
  }
  function refreshThumbs() {
    const ol = $('thumbs'), ids = deck.slides.map(s => s.id).join();
    if ([...ol.children].map(l => l.dataset.id).join() !== ids) return buildThumbs();
    [...ol.children].forEach((li, i) => { li.classList.toggle('on', i === cur); if (dirty.has(li.dataset.id)) paintThumb(li); });
    syncSections();
  }
  /* 왼쪽 목록 섹션 나눔: 간지 장표마다 머리글(번호·제목·장 수)을 달고 눌러서 접고 펼침 */
  const folded = new Set();
  function sectionGroups() {
    let g = '__start'; return deck.slides.map(s => (s.layout === 'section' ? (g = s.id) : g));
  }
  function syncSections() {
    const ol = $('thumbs'), lis = [...ol.children], grp = sectionGroups(), has = deck.slides.some(s => s.layout === 'section'), cnt = {};
    grp.forEach(g => { cnt[g] = (cnt[g] || 0) + 1; });
    let secN = 0;
    lis.forEach((li, i) => {
      const s = deck.slides[i], g = grp[i], head = has && (s.layout === 'section' || (i === 0 && g === '__start'));
      li.dataset.n = i + 1;
      let hd = li.querySelector('.sechd');
      if (head) {
        if (!hd) { hd = document.createElement('button'); hd.className = 'sechd'; hd.type = 'button'; li.prepend(hd); }
        if (s.layout === 'section') secN++;
        const name = s.layout === 'section' ? ((s.content && s.content.title) || '이름 없는 섹션') : '시작';
        const no = s.layout === 'section' ? ((s.content && s.content.number) || SF.pad2(secN)) : '';
        hd.innerHTML = `<i aria-hidden="true">${folded.has(g) ? '▸' : '▾'}</i>${no ? `<em>${esc(no)}</em>` : ''}<b>${esc(name)}</b><span>${cnt[g]}장</span>`;
        hd.setAttribute('aria-expanded', String(!folded.has(g))); hd.title = folded.has(g) ? '이 섹션 펼치기' : '이 섹션 접기';
        hd.onclick = e => { e.stopPropagation(); folded.has(g) ? folded.delete(g) : folded.add(g); syncSections(); };
      } else if (hd) hd.remove();
      li.classList.toggle('fold', folded.has(g) && !head && i !== cur);
    });
    const fb = $('btnFold'); if (fb) { fb.hidden = !has; const all = has && [...new Set(grp)].every(g => folded.has(g)); fb.textContent = all ? '모두 펼치기' : '모두 접기'; }
  }
  $('btnFold').onclick = () => { const gs = [...new Set(sectionGroups())], all = gs.every(g => folded.has(g)); gs.forEach(g => all ? folded.delete(g) : folded.add(g)); syncSections(); };
  function move(fromId, toId) {
    const a = deck.slides.findIndex(s => s.id === fromId), b = deck.slides.findIndex(s => s.id === toId);
    if (a < 0 || b < 0 || a === b) return;
    snap(); const [s] = deck.slides.splice(a, 1); deck.slides.splice(b, 0, s); cur = b; changed(true);
  }
  function go(i) {
    cur = Math.max(0, Math.min(deck.slides.length - 1, i));
    drawStage(); buildPanels(); drawChecks(); refreshThumbs();
    const li = $('thumbs').children[cur]; if (li) li.scrollIntoView({ block: 'nearest' });
  }

  /* ---------------- checks ---------------- */
  function drawChecks() {
    const n = +($('stage').dataset.over || 0), list = SF.checkSlide(S(), res[cur], { overflow: n });
    const box = $('checks');
    if (!list.length) { box.innerHTML = '<div class="chk ok"><b>통과</b><span>잘림·문장 부호·제목 길이 모두 괜찮아요</span></div>'; return; }
    const hasP = list.some(x => /마침표/.test(x.msg));
    box.innerHTML = list.slice(0, 4).map(x => `<div class="chk"><b class="${x.lv}">${x.lv === 'warn' ? '확인' : '제안'}</b><span>${esc(x.msg)}</span></div>`).join('') + (hasP ? '<div class="row end"><button class="sm" id="fixP">이 장표 문장 부호 정리</button></div>' : '');
    if (hasP) $('fixP').onclick = () => { snap(); fixPunctSlide(S()); changed(true); toast('문장 부호를 정리했어요'); };
  }
  function fixPunctSlide(s) {
    const c = s.content; ['title', 'kicker', 'subtitle', 'body'].forEach(k => { if (c[k]) c[k] = SF.fixPunct(c[k]); });
    (c.items || []).forEach(it => { it.title = SF.fixPunct(it.title); it.body = SF.fixPunct(it.body); });
  }

  /* ---------------- panels ---------------- */
  const LABEL = { kicker: '라벨 (작은 머리글)', title: '제목', subtitle: '부제', body: '본문', meta: '날짜 · 작성자', number: '섹션 번호', stat: '대표 숫자', quote: '인용문', author: '이름', role: '직함', cta: '버튼 문구' };
  const IL = { title: '제목', body: '설명', value: '값', value2: '두 번째 값', icon: '아이콘', image: '이미지' };
  const VAL_HINT = { stats: '수치 (예: 72%)', timeline: '연도 · 시점', roadmap: '단계 (예: Q1)', matrix: '머리글', funnel: '수치', dashboard: '수치', pricing: '가격', team: '직함', profile: '값' };
  const AREA = ['title', 'subtitle', 'body', 'quote'];
  function buildPanels() { buildContent(); buildDesign(); buildTheme(); buildSystem(); }

  function buildContent() {
    const s = S(), lay = SF.layouts[s.layout], c = s.content, p = $('p-content');
    let h = `<div class="sec"><h3>${esc(lay.name)}</h3><p class="d">내용만 쓰면 배치와 크기는 자동으로 맞춰져요.</p></div>`;
    for (const f of lay.fields) {
      if (f === 'items') h += itemsHTML(s, lay);
      else if (f === 'image') h += imgHTML('image', '이미지', c.image);
      else if (f === 'chart') h += chartHTML(c.chart);
      else if (f === 'table') h += `<label>표 (한 줄에 한 행, 칸은 | 또는 탭으로 구분)<textarea data-table rows="7">${esc((c.table || []).map(r => r.join(' | ')).join('\n'))}</textarea></label>`;
      else h += AREA.includes(f) ? `<label>${(lay.fieldLabels || {})[f] || LABEL[f]}<textarea data-path="${f}" rows="${f === 'body' ? 5 : 2}">${esc(c[f] || '')}</textarea></label>` : `<label>${(lay.fieldLabels || {})[f] || LABEL[f] || f}<input data-path="${f}" value="${esc(c[f] || '')}"></label>`;
    }
    h += `<label>출처 (위치는 테마 만들기 탭에서)<input data-path="source" value="${esc(c.source || '')}" placeholder="예: 통계청 2026 가계동향조사"></label>`;
    h += `<label>발표자 노트<textarea data-notes rows="3" placeholder="발표할 때 볼 메모 (PPTX 노트로 내보내져요)">${esc(s.notes || '')}</textarea></label>`;
    p.innerHTML = h;
    p.querySelectorAll('[data-path]').forEach(el => el.addEventListener('input', () => { snap('f:' + s.id + el.dataset.path); SF.setPath(s.content, el.dataset.path, el.value); changed(false); }));
    const nt = p.querySelector('[data-notes]'); nt.oninput = () => { snap('n:' + s.id); s.notes = nt.value; save(); };
    const tb = p.querySelector('[data-table]'); if (tb) tb.oninput = () => { snap('t:' + s.id); s.content.table = tb.value.split('\n').filter(l => l.trim()).map(l => l.split(l.includes('\t') ? '\t' : '|').map(x => x.trim())); changed(false); };
    wireChart(p, s); wireItems(p, s, lay); wireImgs(p, s);
  }
  function imgHTML(path, label, val) {
    const src = val && SF.assets[val];
    return `<div class="sec"><label style="margin:0">${label}</label><div class="imgf"><div class="pv" style="${src ? `background-image:url('${src}')` : ''}"></div><button class="sm" data-pick="${path}">${src ? '바꾸기' : '사진 넣기'}</button>${src ? `<button class="sm ghost" data-clear="${path}">빼기</button>` : ''}</div></div>`;
  }
  function itemsHTML(s, lay) {
    const its = s.content.items || [], max = lay.max || 6, min = lay.min || 0;
    let h = `<div class="sec"><h3>항목 <span style="font-weight:500;color:var(--mut)">${its.length} / 최대 ${max}</span></h3>`;
    its.forEach((it, i) => {
      h += `<div class="item"><div class="item-h"><span>${i + 1}</span><button class="ghost" data-up="${i}" aria-label="위로" ${i ? '' : 'disabled'}>↑</button><button class="ghost" data-dn="${i}" aria-label="아래로" ${i < its.length - 1 ? '' : 'disabled'}>↓</button><button class="ghost" data-rm="${i}" aria-label="삭제" ${its.length > min ? '' : 'disabled'}>✕</button></div>`;
      for (const f of lay.itemFields || ['title', 'body']) {
        const path = `items.${i}.${f}`, v = it[f] || '';
        if (f === 'icon') h += `<label>아이콘<select data-path="${path}"><option value="">없음</option>${Object.keys(window.SF_ICONS).map(k => `<option ${k === v ? 'selected' : ''}>${k}</option>`).join('')}</select></label>`;
        else if (f === 'image') h += imgHTML(path, '이미지', v);
        else if (f === 'body') h += `<label>${(lay.itemLabels && lay.itemLabels.body) || IL.body}<textarea data-path="${path}" rows="2">${esc(v)}</textarea></label>`;
        else h += `<label>${(lay.itemLabels && lay.itemLabels[f]) || (f === 'value' ? (VAL_HINT[s.layout] || IL.value) : IL[f] || f)}<input data-path="${path}" value="${esc(v)}"></label>`;
      }
      h += '</div>';
    });
    if (its.length < max) h += '<button class="sm" data-add>+ 항목 추가</button>';
    return h + '</div>';
  }
  function wireItems(p, s, lay) {
    const its = () => (s.content.items = s.content.items || []);
    p.querySelectorAll('.item [data-path]').forEach(el => el.addEventListener('change', () => { if (el.tagName === 'SELECT') { snap(); SF.setPath(s.content, el.dataset.path, el.value); changed(false); } }));
    p.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { snap(); its().splice(+b.dataset.rm, 1); changed(true); });
    p.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { snap(); const a = its(), i = +b.dataset.up;[a[i - 1], a[i]] = [a[i], a[i - 1]]; changed(true); });
    p.querySelectorAll('[data-dn]').forEach(b => b.onclick = () => { snap(); const a = its(), i = +b.dataset.dn;[a[i + 1], a[i]] = [a[i], a[i + 1]]; changed(true); });
    const ad = p.querySelector('[data-add]'); if (ad) ad.onclick = () => { snap(); const a = its(), proto = a[a.length - 1] || {}; a.push(Object.fromEntries(Object.keys(Object.assign({ title: '', body: '' }, proto)).map(k => [k, k === 'icon' ? (proto.icon || 'sparkles') : k === 'title' ? '새 항목' : '']))); changed(true); };
  }
  function wireImgs(p, s) {
    p.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => pickImage(b.dataset.pick));
    p.querySelectorAll('[data-clear]').forEach(b => b.onclick = () => { snap(); SF.setPath(s.content, b.dataset.clear, ''); changed(true); });
  }
  function chartHTML(ch) {
    ch = ch || { type: 'column', labels: [], series: [] };
    const types = { column: '세로 막대', bar: '가로 막대', line: '선', area: '영역', donut: '도넛', pie: '원' };
    const grid = ['구분' + (ch.series.length ? ' | ' + ch.series.map(s => s.name).join(' | ') : '')].concat((ch.labels || []).map((l, i) => [l, ...ch.series.map(s => s.values[i] ?? '')].join(' | '))).join('\n');
    return `<div class="sec"><h3>차트</h3><div class="two"><label>종류<select data-ctype>${Object.entries(types).map(([k, v]) => `<option value="${k}" ${k === ch.type ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label>단위<input data-cunit value="${esc(ch.unit || '')}" placeholder="예: 억 원"></label></div>
      <label>데이터 (첫 줄은 계열 이름, 엑셀에서 붙여넣기 가능)<textarea data-cdata rows="6" spellcheck="false">${esc(grid)}</textarea></label>
      <label data-chart-highlight ${ch.series.length !== 1 || !['column', 'bar'].includes(ch.type) ? 'hidden' : ''}>강조할 항목<input data-chighlight value="${esc(ch.highlightLabel || '')}" placeholder="표의 항목 이름"></label></div>`;
  }
  function wireChart(p, s) {
    const t = p.querySelector('[data-ctype]'); if (!t) return;
    const u = p.querySelector('[data-cunit]'), d = p.querySelector('[data-cdata]'), highlight = p.querySelector('[data-chighlight]');
    const apply = () => {
      const rows = d.value.split('\n').filter(l => l.trim()).map(l => l.split(l.includes('\t') ? '\t' : '|').map(x => x.trim()));
      const head = rows.shift() || [], names = head.slice(1);
      const nS = Math.max(1, names.length, ...rows.map(r => r.length - 1));
      const series = Array.from({ length: nS }, (_, k) => ({ name: names[k] || `계열 ${k + 1}`, values: rows.map(r => parseFloat(String(r[k + 1] || '').replace(/,/g, '')) || 0) }));
      s.content.chart = { type: t.value, unit: u.value, labels: rows.map(r => r[0]), series };
      if (highlight.value.trim()) s.content.chart.highlightLabel = highlight.value.trim();
      highlight.closest('label').hidden = nS !== 1 || !['column', 'bar'].includes(t.value);
      changed(false);
    };
    t.onchange = () => { snap(); apply(); }; u.oninput = () => { snap('cu' + s.id); apply(); }; d.oninput = () => { snap('cd' + s.id); apply(); }; highlight.oninput = () => { snap('ch' + s.id); apply(); };
  }

  function chips(items, val, attr) { return `<div class="chips">${items.map(([k, v]) => `<button data-${attr}="${k}" aria-pressed="${String(k) === String(val)}">${esc(v)}</button>`).join('')}</div>`; }
  let designTok = 0;
  function buildDesign() {
    const s = S(), lay = SF.layouts[s.layout], r = res[cur], p = $('p-design');
    const tok = ++designTok;
    // which layouts actually draw cards? compare two card styles
    const usesCard = (() => { try { const R1 = res.slice(), R2 = res.slice(); R1[cur] = Object.assign({}, r, { card: 'fill', frame: 'none' }); R2[cur] = Object.assign({}, r, { card: 'line', frame: 'none' }); return JSON.stringify(SF.buildSlide(deck, cur, R1).nodes) !== JSON.stringify(SF.buildSlide(deck, cur, R2).nodes); } catch (e) { return false; } })();
    const grid = (f, opts, val, cols, title, desc) => `<div class="sec"><h3>${title}</h3>${desc ? `<p class="d">${desc}</p>` : ''}<div class="picks c${cols}">${opts.map(([k, v]) => `<button class="pick" data-pf="${f}" data-pv="${esc(k)}" aria-pressed="${String(k) === String(val)}" title="${esc(v)}"><div class="mt" data-pm="${f}:${esc(k)}"></div><span>${esc(v)}</span></button>`).join('')}</div></div>`;
    const auto = (f, name) => [['auto', '자동 · ' + name]];
    let h = `<div class="guide"><b>장표 세부</b><p>지금 장표 한 장만 따로 바꿀 때 써요. 덱 전체 모양은 <b>테마</b>·<b>테마 만들기</b> 탭에서 바꾸는 편이 빠르고 일관돼요.</p></div>`;
    h += `<div class="sec"><h3>레이아웃</h3><div class="row"><b style="flex:1">${esc(lay.name)}</b><button class="sm" id="dLay">바꾸기</button></div></div>`;
    h += graphicsPanel(s);
    const ts = +s.ts || 1;
    h += `<div class="sec"><h3>글자 크기</h3><p class="d">이 장표의 제목·본문 크기예요. 상자를 넘치면 자동으로 맞춰 줄어요.</p><div class="tsz">${SF.textSizes.map(([v, n]) => `<button data-ts="${v}" aria-pressed="${v === ts}" title="${n}"><i style="font-size:${Math.round(13 * v * 1.15)}px">가</i><span>${Math.round(v * 100)}%</span></button>`).join('')}</div><button class="sm ghost" id="dTsAll">이 크기를 모든 장표에 적용</button></div>`;
    h += grid('variant', [...auto('variant', lay.variants[r.v]), ...lay.variants.map((v, i) => [i, v])], s.variant ?? 'auto', 2, '구성', '글과 그림을 어떻게 배치할지 고르세요');
    h += grid('frame', [...auto('frame', SF.frameKinds[r.frame]), ...Object.entries(SF.frameKinds)], s.frame || 'auto', 2, '화면 틀', '장표 전체를 감싸는 테두리·패널·컬러 띠');
    h += grid('tone', [...auto('tone', SF.tones[r.tone]), ...Object.entries(SF.tones).filter(([k]) => k !== 'auto')], s.tone || 'auto', 2, '톤', '바탕 밝기와 색의 세기');
    if (usesCard) h += grid('card', [...auto('card', SF.cardKinds[r.card] || r.card), ...Object.entries(SF.cardKinds)], s.card || 'auto', 3, '카드 모양', '항목을 담는 상자의 모양');
    h += grid('bg', [...auto('bg', SF.bgKinds[r.bg] || r.bg), ...Object.entries(SF.bgKinds)], s.bg || 'auto', 3, '배경', '그라데이션·질감·패턴');
    h += grid('decor', [...auto('decor', SF.decorKinds[r.decor] || r.decor), ...Object.entries(SF.decorKinds)], s.decor || 'auto', 3, '장식 도형', '배경 위에 얹는 선·도형·큰 숫자');
    if (lay.flip) h += grid('flip', [['0', '기본'], ['1', '좌우 반전']], s.flip ? '1' : '0', 2, '좌우 반전', '');
    h += `<div class="sec"><h3>이 장표 컬러</h3><div class="swatches"><button class="sw swd" data-dpal="" aria-pressed="${!s.palette}" title="덱 테마 따르기">테마</button>${Object.values(SF.palettes).map(pl => `<button class="sw" data-dpal="${pl.id}" title="${esc(pl.name)}" aria-label="${esc(pl.name)}" aria-pressed="${pl.id === s.palette}"><i style="background:${pl.accent}"></i><i style="background:${pl.accent2}"></i><i style="background:${pl.dark.bg}"></i></button>`).join('')}</div></div>`;
    if (!lay.noFooter) h += `<label class="toggle">이 장표 푸터 숨기기<input type="checkbox" id="dFoot" ${s.noFooter ? 'checked' : ''}></label>`;
    h += `<div class="row"><button class="accent" id="dRemix" style="flex:1">↻ 이 장표 리믹스</button><button id="dReset">자동으로 되돌리기</button></div>`;
    p.innerHTML = h;
    const set = (k, v) => { snap(); s[k] = v; changed(true); };
    $('dLay').onclick = () => openLayouts('change');
    wireGraphics(p, s);
    p.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => {
      const f = b.dataset.pf, v = b.dataset.pv;
      if (f === 'flip') return set('flip', v === '1');
      set(f, f === 'variant' && v !== 'auto' ? +v : v);
    });
    p.querySelectorAll('[data-ts]').forEach(b => b.onclick = () => set('ts', +b.dataset.ts));
    $('dTsAll').onclick = () => { snap(); deck.slides.forEach(x => { x.ts = ts; }); changed(true); toast(`모든 장표 글자 크기를 ${Math.round(ts * 100)}%로 맞췄어요`); };
    p.querySelectorAll('[data-dpal]').forEach(b => b.onclick = () => set('palette', b.dataset.dpal || undefined));
    if ($('dFoot')) $('dFoot').onchange = e => set('noFooter', e.target.checked);
    $('dRemix').onclick = remix;
    $('dReset').onclick = () => { snap(); Object.assign(s, { variant: 'auto', tone: 'auto', bg: 'auto', decor: 'auto', frame: 'auto', card: 'auto', flip: false }); delete s.palette; delete s.ts; changed(true); };
    if (tab === 'design') drawDesignThumbs(tok);
  }
  function graphicsPanel(slide) {
    const items = Array.isArray(slide.graphics) ? slide.graphics : [];
    return `<div class="sec"><h3>그래픽 추가</h3>
      <div class="chips">${Object.entries(SF.graphicKinds).map(([id, kind]) => `<button data-graphic-add="${id}">+ ${kind.name}</button>`).join('')}</div>
      ${items.length ? '<p class="d">장표 위에서 끌어 옮기거나 아래에서 위치를 입력하세요.</p>' : ''}
      ${items.map((item, i) => {
        const box = SF.graphicBox(item);
        if (!box) return '';
        const kind = SF.graphicKinds[item.kind];
        return `<div class="graphic-item"><div class="row"><b>${kind.name}</b><button class="ghost sm" data-graphic-remove="${i}" aria-label="${kind.name} 삭제">삭제</button></div>
          ${kind.text ? `<label>문구<input data-graphic-index="${i}" data-graphic-field="text" maxlength="${item.kind === 'label' ? 22 : 80}" value="${esc(item.text ?? kind.text)}"></label>` : ''}
          <div class="two">${['x', 'y'].map(axis => `<label>${axis === 'x' ? '가로' : '세로'} 위치<input type="number" min="8" max="${axis === 'x' ? SF.W - box.w - 8 : SF.H - box.h - 8}" value="${box[axis]}" data-graphic-index="${i}" data-graphic-field="${axis}"></label>`).join('')}</div></div>`;
      }).join('')}</div>`;
  }

  function wireGraphics(panel, slide) {
    panel.querySelectorAll('[data-graphic-add]').forEach(button => button.onclick = () => {
      const kind = button.dataset.graphicAdd;
      snap();
      if (!Array.isArray(slide.graphics)) slide.graphics = [];
      const offset = (slide.graphics.length % 6) * 32;
      slide.graphics.push({ kind, x: 824 + offset, y: 480 + offset, text: SF.graphicKinds[kind].text });
      changed(true);
    });
    panel.querySelectorAll('[data-graphic-remove]').forEach(button => button.onclick = () => {
      snap(); slide.graphics.splice(+button.dataset.graphicRemove, 1); changed(true);
    });
    panel.querySelectorAll('[data-graphic-field]').forEach(input => {
      const { graphicIndex: i, graphicField: field } = input.dataset;
      const item = slide.graphics[i];
      if (field === 'text') input.oninput = () => { snap(`graphic:${slide.id}:${i}`); item.text = input.value; changed(false); };
      else input.onchange = () => {
        const value = SF.graphicBox({ ...item, [field]: input.valueAsNumber })[field];
        if (Number.isFinite(input.valueAsNumber) && item[field] !== value) { snap(); item[field] = value; changed(false); }
        input.value = SF.graphicBox(item)[field];
      };
    });
  }

  function dragGraphic(event) {
    const grip = event.target.closest('[data-graphic-grip]');
    if (!grip || event.button !== 0) return;
    const item = S().graphics[+grip.dataset.graphicGrip], bounds = SF.graphicBox(item);
    const layer = grip.parentElement, scale = layer.closest('.sf-slide').getBoundingClientRect().width / W;
    const { clientX, clientY, pointerId } = event;
    let position = bounds;
    event.preventDefault();
    grip.setPointerCapture(pointerId);
    const move = e => {
      position = SF.graphicBox({ ...item, x: bounds.x + (e.clientX - clientX) / scale, y: bounds.y + (e.clientY - clientY) / scale });
      layer.style.transform = `translate(${position.x - bounds.x}px,${position.y - bounds.y}px)`;
    };
    const end = e => {
      grip.removeEventListener('pointermove', move);
      grip.removeEventListener('pointerup', end);
      grip.removeEventListener('lostpointercapture', end);
      layer.style.transform = '';
      if (e.type === 'pointerup' && (position.x !== bounds.x || position.y !== bounds.y)) {
        snap(); Object.assign(item, { x: position.x, y: position.y }); changed(true);
      }
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', end);
    grip.addEventListener('lostpointercapture', end);
  }

  // render each option as a real mini slide: current slide with only that one choice changed
  function drawDesignThumbs(tok) {
    const p = $('p-design'), boxes = [...p.querySelectorAll('[data-pm]')];
    const s = S(), r = res[cur];
    const autoRes = {};
    const resFor = (f, v) => {
      const s2 = Object.assign({}, s), r2 = Object.assign({}, r);
      if (v === 'auto') {
        if (!autoRes[f]) { const sl = deck.slides.slice(); sl[cur] = Object.assign({}, s, { [f]: 'auto' }); autoRes[f] = SF.resolveDeck(Object.assign({}, deck, { slides: sl }))[cur]; }
        return { s2: Object.assign(s2, { [f]: 'auto' }), r2: autoRes[f] };
      }
      if (f === 'variant') r2.v = +v;
      else if (f === 'tone') { r2.tone = v; const m = SF.moods[deck.theme.mood], L = (m && m[v]) || ['solid']; if (!s.bg || s.bg === 'auto') r2.bg = L[0]; }
      else if (f === 'flip') s2.flip = v === '1';
      else r2[f] = v;
      return { s2, r2 };
    };
    let i = 0;
    const step = () => {
      if (tok !== designTok) return;
      const t0 = performance.now();
      while (i < boxes.length && performance.now() - t0 < 12) {
        const box = boxes[i++], [f, v] = box.dataset.pm.split(':');
        const { s2, r2 } = resFor(f, v), sl = deck.slides.slice(), R = res.slice();
        sl[cur] = s2; R[cur] = r2;
        try { mini(box, Object.assign({}, deck, { slides: sl }), cur, R); } catch (e) { }
      }
      if (i < boxes.length) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const moodThumbCache = {};
  let imgSug = null;
  /* ---------------- 테마: 기본 테마 · 내 테마 · 테마 정보 ---------------- */
  let myThemes = [];
  const saveMyThemes = () => { if (idb.db) idb.set('myThemes', myThemes); };
  const themeModified = th => !!(th.themeSig && th.themeSig !== SF.themeSig(th));
  const themeName = th => th.themeName || ((SF.moods[th.mood] || {}).name || '테마');
  function saveMyTheme(name) {
    const th = deck.theme, nm = (name || '').trim() || themeName(th);
    const rec = SF.extractTheme(th, nm), same = myThemes.findIndex(t => t.name === rec.name);
    if (same >= 0 && !confirm(`‘${rec.name}’ 테마가 이미 있어요. 지금 설정으로 덮어쓸까요?`)) return false;
    if (same >= 0) { rec.id = myThemes[same].id; rec.created = myThemes[same].created; rec.updated = new Date().toISOString(); myThemes[same] = rec; } else myThemes.unshift(rec);
    th.themeName = rec.name; th.themeSig = SF.themeSig(th);
    saveMyThemes(); save(); buildTheme(); buildSystem();
    toast(`‘${rec.name}’을(를) 내 테마에 저장했어요`); return true;
  }
  function applyTheme(rec) { snap(); SF.applyThemeRecord(deck, rec); changed(true); toast(`‘${rec.name}’ 테마를 ${deck.slides.length}장에 적용했어요`); }
  // 기본 테마: 스타일(무드)과 용도별 스타일을 완성된 테마로 묶음. 푸터 문구는 덱 내용이라 유지
  function builtinRec(kind, id) {
    const t = SF.defaultTheme();
    if (kind === 'mood') { const m = SF.moods[id]; Object.assign(t, { mood: id }); if (m.pair) { t.palette = m.pair[0]; t.fonts = m.pair[1]; } }
    else Object.assign(t, SF.stylePresetTheme(id));
    t.footerText = deck.theme.footerText || '';
    return { format: 'slideform-theme', version: 1, id: kind + ':' + id, name: kind === 'mood' ? SF.moods[id].name : SF.stylePresets[id].name, theme: t, palettes: {} };
  }
  function specHTML(th) {
    const sp = SF.themeSpec(th), ok = r => r >= 4.5 ? '' : ' class="low"';
    return `<details class="spec"><summary>테마 정보 <small>색 코드 · 대비 · 서체 · 크기</small></summary>
      <div class="specg">${sp.colors.map(([n, c]) => `<div><i style="background:${c}"></i><span>${n}</span><b>${String(c).toUpperCase()}</b></div>`).join('')}</div>
      <table><tr><th>스타일</th><td>${esc(sp.style)} · 색 조합 ${esc(sp.palette)}</td></tr>
      <tr><th>제목 서체</th><td>${esc(sp.fonts.head)} · 굵기 ${sp.fonts.headWeight} · 자간 ${sp.fonts.track}em</td></tr>
      <tr><th>본문 서체</th><td>${esc(sp.fonts.body)}</td></tr>
      <tr><th>글자 크기</th><td>기본의 ${sp.textScale}% · 정보 밀도 ${esc(sp.density)}</td></tr>
      <tr><th>모서리</th><td>${sp.radius}</td></tr>
      ${sp.contrast.map(([n, r]) => `<tr><th>대비 ${n}</th><td${ok(r)}>${r}:1 ${r >= 4.5 ? '· 읽기 좋음' : '· 4.5:1 미만, 작은 글자는 읽기 어려움'}</td></tr>`).join('')}</table>
      <p class="d">PowerPoint·Keynote로 내보내도 같은 색 코드와 서체 이름을 써요. 서체가 없는 컴퓨터에서는 비슷한 서체로 바뀌어요.</p></details>`;
  }
  const themeCard = (key, name, sub, active) => `<button class="mood" data-th="${esc(key)}" aria-pressed="${active}"><div class="mt" data-thp="${esc(key)}"></div><b>${esc(name)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</button>`;
  function recFor(key) { const [k, id] = key.split(':'); return k === 'my' ? myThemes.find(t => t.id === id) : builtinRec(k, id); }
  function buildTheme() {
    const th = deck.theme, p = $('p-theme'), pal = SF.palettes[th.palette] || {}, fp = SF.effectiveFonts(th);
    const mod = themeModified(th), cur0 = th.themeSig && !mod ? th.themeName : null;
    let h = `<div class="guide"><b>테마 쓰는 법</b><ol><li><b>기본 테마</b>나 <b>내 테마</b>를 누르면 ${deck.slides.length}장이 한 번에 바뀌어요.</li><li>색·서체·글자 크기를 내 방식으로 바꾸려면 <b>테마 만들기</b> 탭에서 고친 뒤 <b>내 테마로 저장</b>하세요.</li><li>장표 한 장만 다르게 할 때만 <b>장표 세부</b> 탭을 쓰세요.</li></ol></div>`;
    h += `<div class="sec now"><h3>지금 테마</h3><div class="nowc"><div class="nows">${[pal.accent, pal.accent2, pal.accent3, (pal.light || {}).bg, (pal.dark || {}).bg].map(c => `<i style="background:${c}"></i>`).join('')}</div><div><b>${esc(themeName(th))}${mod ? ' <small class="modt">수정함</small>' : ''}</b><span>${esc(pal.name || '')} · ${esc(fp.name || '')}</span></div></div>
      <div class="row"><input id="tName" placeholder="테마 이름" value="${esc(th.themeName || '')}" aria-label="테마 이름"><button class="accent" id="tSave">내 테마로 저장</button></div>
      <button id="tEdit">테마 만들기에서 고치기 →</button>${specHTML(th)}</div>`;
    h += `<div class="sec"><h3>내 테마 <small>${myThemes.length}개 · 이 브라우저에 저장</small></h3>`;
    h += myThemes.length ? `<div class="moods">${myThemes.map(t => `<div class="myc">${themeCard('my:' + t.id, t.name, (t.updated || t.created) ? new Date(t.updated || t.created).toLocaleDateString('ko-KR') : '', cur0 === t.name)}<div class="myact"><button data-mren="${t.id}">이름</button><button data-mfile="${t.id}">파일</button><button data-mdel="${t.id}" aria-label="${esc(t.name)} 삭제">삭제</button></div></div>`).join('')}</div>` : `<p class="d">아직 없어요. 위에서 지금 테마를 저장하거나, 받은 테마 파일을 열어 보세요.</p>`;
    h += `<div class="two"><button id="tOpen">테마 파일 열기</button><button id="tAll" ${myThemes.length ? '' : 'disabled'}>내 테마 모두 파일로</button></div><input type="file" id="tFile" accept=".json,application/json" hidden></div>`;
    h += `<div class="sec"><h3>기본 테마 · 용도별</h3><p class="d">용도에 맞춰 스타일·정보 밀도·제목을 함께 정해 둔 테마예요.</p><div class="moods">${Object.entries(SF.stylePresets).map(([id, ps]) => themeCard('preset:' + id, ps.name, ps.use, cur0 === ps.name)).join('')}</div></div>`;
    const moods = Object.entries(SF.moods).sort((a, b) => (b[1].safe ? 1 : 0) - (a[1].safe ? 1 : 0));
    h += `<div class="sec"><h3>기본 테마 · 스타일</h3><p class="d">초록 ‘추천’은 비즈니스 자료에 무난한 스타일이에요.</p><div class="moods">${moods.map(([k, m]) => `<button class="mood" data-th="mood:${k}" aria-pressed="${cur0 === m.name}"><div class="mt" data-thp="mood:${k}"></div><b>${esc(m.name)}${m.safe ? '<span class="safe">추천</span>' : ''}</b><span>${esc(m.desc)}</span></button>`).join('')}</div></div>`;
    h += `<div class="sec"><h3>덱 전체</h3><div class="two"><button id="tRemix" class="accent">↻ 전체 리믹스</button><button id="tRandom">랜덤 테마</button><button id="tAuto">장표 설정 모두 자동</button><button id="tPunct">문장 부호 정리</button></div></div>`;
    p.innerHTML = h;
    $('tSave').onclick = () => saveMyTheme($('tName').value);
    $('tName').onkeydown = e => { if (e.key === 'Enter') saveMyTheme(e.target.value); };
    $('tEdit').onclick = () => setTab('system');
    p.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { const r = recFor(b.dataset.th); if (r) applyTheme(r); });
    p.querySelectorAll('[data-mren]').forEach(b => b.onclick = () => {
      const t = myThemes.find(x => x.id === b.dataset.mren), nm = prompt('테마 이름', t.name);
      if (!nm || !nm.trim()) return; const was = t.name; t.name = nm.trim().slice(0, 40);
      if (deck.theme.themeName === was) deck.theme.themeName = t.name;
      saveMyThemes(); save(); buildTheme(); buildSystem();
    });
    p.querySelectorAll('[data-mdel]').forEach(b => b.onclick = () => {
      const t = myThemes.find(x => x.id === b.dataset.mdel);
      if (!confirm(`‘${t.name}’ 테마를 지울까요? 이미 적용한 덱의 모양은 그대로예요.`)) return;
      myThemes = myThemes.filter(x => x !== t); saveMyThemes(); buildTheme(); toast('테마를 지웠어요');
    });
    const fileOf = list => new Blob([JSON.stringify(list.length === 1 ? list[0] : { format: 'slideform-themes', version: 1, themes: list }, null, 2)], { type: 'application/json' });
    p.querySelectorAll('[data-mfile]').forEach(b => b.onclick = () => { const t = myThemes.find(x => x.id === b.dataset.mfile); download(t.name.replace(/[\\/:*?"<>|]/g, '_') + '.sftheme.json', fileOf([t])); });
    $('tAll').onclick = () => download('slideform-내테마.sftheme.json', fileOf(myThemes));
    $('tOpen').onclick = () => $('tFile').click();
    $('tFile').onchange = async e => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      try {
        const o = JSON.parse(await f.text()), list = (SF.isThemeRecord(o) ? [o] : Array.isArray(o) ? o : (o && o.themes) || []).filter(SF.isThemeRecord);
        if (!list.length) { toast('Slide Form 테마 파일이 아니에요'); return; }
        list.forEach(t => { SF.registerPalettes(t.palettes); const i = myThemes.findIndex(x => x.id === t.id); if (i >= 0) myThemes[i] = t; else myThemes.unshift(t); });
        saveMyThemes(); buildTheme(); toast(`테마 ${list.length}개를 내 테마에 추가했어요. 눌러서 적용하세요`);
      } catch (err) { toast('파일을 읽지 못했어요. 테마 파일(.json)인지 확인해 주세요'); }
    };
    $('tRemix').onclick = () => { snap(); deck.slides.forEach(s => { s.mix = (s.mix || 0) + 1 + Math.floor(Math.random() * 5); }); changed(true); toast('전체 장표를 새로 조합했어요'); };
    $('tRandom').onclick = () => { snap(); const ks = Object.keys(SF.moods), m = ks[Math.floor(Math.random() * ks.length)], pk = Object.keys(SF.palettes).filter(k => !/^preview-/.test(k)), fk = Object.keys(SF.fontPairs); th.mood = m; th.palette = pk[Math.floor(Math.random() * pk.length)]; th.fonts = fk[Math.floor(Math.random() * fk.length)]; delete th.headFont; delete th.bodyFont; changed(true); toast(`${SF.moods[m].name} · ${SF.palettes[th.palette].name}`); };
    $('tAuto').onclick = () => { snap(); deck.slides.forEach(s => { Object.assign(s, { variant: 'auto', tone: 'auto', bg: 'auto', decor: 'auto', frame: 'auto', card: 'auto' }); delete s.palette; delete s.ts; }); changed(true); };
    $('tPunct').onclick = () => { snap(); deck.slides.forEach(fixPunctSlide); changed(true); toast('모든 장표의 문장 부호를 정리했어요'); };
    if (tab === 'theme') drawThemeThumbs();
  }
  let thTok = 0;
  function drawThemeThumbs() {
    const tok = ++thTok, boxes = [...$('p-theme').querySelectorAll('[data-thp]')];
    const sl = moodThumbCache.s || (moodThumbCache.s = Object.assign(SF.newSlide('stats'), { id: 'moodprev' }));
    let i = 0;
    const step = () => {
      if (tok !== thTok) return;
      const t0 = performance.now();
      while (i < boxes.length && performance.now() - t0 < 12) {
        const box = boxes[i++], r = recFor(box.dataset.thp); if (!r) continue;
        SF.registerPalettes(r.palettes);
        const t = Object.assign(SF.defaultTheme(), r.theme), key = JSON.stringify(t);
        if (box.dataset.k === key && box.firstElementChild) continue;
        box.dataset.k = key; try { mini(box, { theme: t, slides: [sl] }, 0); } catch (e) { }
      }
      if (i < boxes.length) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------------- 디자인 시스템 (덱 전체 규칙) ---------------- */
  const SAMPLES = {};
  const sampleSlide = (layout, extra) => SAMPLES[layout] || (SAMPLES[layout] = Object.assign(SF.newSlide(layout, extra), { id: 'sample-' + layout }));
  let sysTok = 0;
  function buildSystem() {
    const th = deck.theme, p = $('p-system'), b = th.brief || {}, sh = th.show || {}, tok = ++sysTok;
    const rec = SF.recommendBrief({ purpose: b.purpose || 'proposal', audience: b.audience || 'client', style: b.style });
    const grid = (f, opts, val, cols, title, desc) => `<div class="sec"><h3>${title}</h3>${desc ? `<p class="d">${desc}</p>` : ''}<div class="picks c${cols}">${opts.map(([k, v]) => `<button class="pick" data-tk="${f}" data-tv="${esc(k)}" aria-pressed="${String(k) === String(val)}" title="${esc(v)}"><div class="mt" data-tm="${f}:${esc(k)}"></div><span>${esc(v)}</span></button>`).join('')}</div></div>`;
    let h = `<div class="guide"><b>테마 만들기</b><ol><li>지금 테마에서 시작해 색·서체·글자 크기·모양 규칙을 바꿔요. 바꾸면 모든 장표가 함께 바뀌어요.</li><li>마음에 들면 맨 아래 <b>내 테마로 저장</b>을 눌러요. 테마 탭의 내 테마에 생기고 다른 덱에서도 쓸 수 있어요.</li></ol><p>지금: <b>${esc(themeName(th))}</b>${themeModified(th) ? ' · 저장하지 않은 수정 있음' : ''}</p></div>`;
    h += `<div class="sec"><h3><i class="stepn">1</i>브리프</h3><p class="d">용도와 청중을 고르면 어울리는 디자인과 문체를 추천해요.</p>
      <div class="lbl">용도</div>${chips(Object.entries(SF.briefPurposes), b.purpose || '', 'bp')}
      <div class="lbl">청중</div>${chips(Object.entries(SF.briefAudiences), b.audience || '', 'ba')}
      <div class="lbl">문체</div>${chips(Object.entries(SF.writeStyles), b.style || '', 'bs')}
      <p class="d">${b.style ? esc(SF.writeStyleDesc[b.style]) : '합니다체 “집중됩니다.” · 해요체 “집중돼요.” · 개조식 “집중됨”'}</p>
      <div class="rec">추천 · <b>${esc(SF.moods[rec.mood].name)}</b> 스타일 · 정보 밀도 <b>${esc(SF.densityKinds[rec.density].split(' ·')[0])}</b> · 글자 <b>${Math.round(rec.tsz * 100)}%</b> · 제목 <b>${esc(SF.titleStyles[rec.titleStyle])}</b> · 문체 <b>${esc(SF.writeStyles[rec.style])}</b><span>${esc(rec.why)}</span></div>
      <div class="row"><button class="accent" id="sRec" style="flex:1">추천대로 적용</button><button id="sStyle" ${b.style ? '' : 'disabled'}>문체만 바꾸기</button></div></div>`;
    const pal = SF.palettes[th.palette] || SF.palettes.federation;
    const sw = pl => `<button class="sw" data-pal="${pl.id}" title="${esc(pl.name)}" aria-label="${esc(pl.name)}" aria-pressed="${pl.id === th.palette}"><i style="background:${pl.accent}"></i><i style="background:${pl.accent2}"></i><i style="background:${pl.dark.bg}"></i></button>`;
    let ip = `<div class="imgpal">${imgSug ? `<img src="${imgSug.url}" alt="올린 이미지"><div class="ex">${imgSug.res.colors.slice(0, 7).map(c => `<i style="background:${c.hex};flex:${Math.max(0.6, c.share * 10)}" title="${c.hex} · ${Math.round(c.share * 100)}%"></i>`).join('')}</div>` : ''}<button id="tImgPal" class="drop"><b>${imgSug ? '다른 이미지로 다시 뽑기' : '이미지 한 장으로 색 뽑기'}</b><span>로고·제품 사진·무드보드 (JPG·PNG). 이미지는 저장하지 않고 색만 뽑아요</span></button><input type="file" id="tImgFile" accept="image/*" hidden></div>`;
    if (imgSug) {
      ip += `<div class="picks c3">${imgSug.res.options.map((o, i) => `<button class="pick" data-ipal="${i}" title="${esc(o.why)}"><div class="mt" data-ipt="${i}"></div><span><b>${esc(o.label)}</b></span></button>`).join('')}</div><p class="d">${esc(imgSug.res.options.map(o => o.label + ': ' + o.why).join(' / '))}</p>`;
      ip += `<div class="lbl">비슷한 기존 조합</div><div class="swatches">${imgSug.res.similar.map(id => sw(SF.palettes[id])).join('')}</div>`;
    }
    const CE = [['accent', '포인트', pal.accent], ['accent2', '보조', pal.accent2], ['accent3', '연한 색', pal.accent3], ['lbg', '밝은 바탕', pal.light.bg], ['link', '밝은 바탕 글자', pal.light.ink], ['dbg', '어두운 바탕', pal.dark.bg], ['dink', '어두운 바탕 글자', pal.dark.ink]];
    const cr = (a, b2) => Math.round(SF.contrast(a, b2) * 10) / 10, crL = cr(pal.light.bg, pal.light.ink), crD = cr(pal.dark.bg, pal.dark.ink);
    h += `<div class="sec"><h3><i class="stepn">2</i>색</h3><p class="d">지금: ${esc(pal.name)}${pal.custom ? ' (내 색)' : ''}</p>
      <div class="lbl">색 조합에서 고르기</div><div class="swatches">${Object.values(SF.palettes).filter(pl => !/^preview-/.test(pl.id) && (!pl.custom || pl.id === th.palette)).map(sw).join('')}</div>
      <div class="lbl">색 코드 직접 정하기 <small>바꾸면 ‘내 색’으로 저장돼요</small></div>
      <div class="cedit">${CE.map(([k, n, v]) => `<label class="cf"><input type="color" data-ce="${k}" value="${v}" aria-label="${n} 색"><span>${n}</span><input class="hex" data-ceh="${k}" value="${String(v).toUpperCase()}" maxlength="7" spellcheck="false" aria-label="${n} 색 코드"></label>`).join('')}</div>
      <p class="d${crL < 4.5 || crD < 4.5 ? ' warn' : ''}">글자 대비 · 밝은 바탕 ${crL}:1 · 어두운 바탕 ${crD}:1 ${crL < 4.5 || crD < 4.5 ? '— 4.5:1보다 낮아 작은 글자가 잘 안 읽혀요' : '— 둘 다 4.5:1 이상이라 읽기 좋아요'}</p>
      <div class="lbl">이미지에서 뽑기</div>${ip}</div>`;
    h += `<div class="sec"><h3><i class="stepn">3</i>서체</h3><div class="lbl">서체 조합</div><div class="fonts">${Object.entries(SF.fontPairs).map(([k, f]) => `<button class="fontc" data-font="${k}" aria-pressed="${k === th.fonts && !th.headFont && !th.bodyFont}"><i style="font-family:${f.head},'Pretendard';font-weight:${f.hw};letter-spacing:${f.track}em">가나다 Aa</i><span>${esc(f.name)}</span></button>`).join('')}</div>
      <div class="lbl">제목 서체만 바꾸기</div>${chips([['', '조합 따름'], ...Object.entries(SF.headFaces).map(([k, f]) => [k, f.name])], th.headFont || '', 'hf')}
      <div class="lbl">본문 서체만 바꾸기</div>${chips([['', '조합 따름'], ...Object.entries(SF.bodyFaces).map(([k, f]) => [k, f.name])], th.bodyFont || '', 'bf')}
      <p class="d">지금: 제목 ${esc(SF.effectiveFonts(th).pptHead)} · 본문 ${esc(SF.effectiveFonts(th).pptBody)}</p></div>`;
    h += `<div class="sec"><h3>기본 톤</h3>${chips([['light', '라이트'], ['dark', '다크']], th.baseTone || 'light', 'base')}</div>`;
    h += grid('density', Object.entries(SF.densityKinds), th.density || 'normal', 3, '<i class="stepn">4</i>정보 밀도', '낮음은 핵심만 크게, 높음은 설명까지 촘촘하게');
    const tsz = +th.tsz || 1;
    h += `<div class="sec"><h3>글자 크기 <small>덱 전체</small></h3><div class="tsz">${SF.textSizes.map(([v, n]) => `<button data-dtsz="${v}" aria-pressed="${v === tsz}" title="${n}"><i style="font-size:${Math.round(13 * v * 1.15)}px">가</i><span>${Math.round(v * 100)}%</span></button>`).join('')}</div></div>`;
    h += grid('titleStyle', Object.entries(SF.titleStyles), th.titleStyle || 'plain', 3, '<i class="stepn">5</i>제목 스타일', '제목만 바꾸고 싶을 때');
    h += grid('kicker', Object.entries(SF.kickerKinds), th.kicker || 'auto', 3, '라벨 스타일', '제목 위 작은 머리글');
    h += grid('card', [['auto', '스타일 따름'], ...Object.entries(SF.cardKinds)], th.card || 'auto', 3, '<i class="stepn">6</i>카드 모양', '카드만 바꾸고 싶을 때');
    h += grid('radius', Object.entries(SF.radiusKinds), th.radius || 'auto', 2, '모서리', '');
    h += grid('frame', [...Object.entries(SF.frameKinds), ['mix', '스타일 따라 섞기']], th.frame || 'none', 3, '화면 틀', '기본은 틀 없음');
    h += rolePanel(th);
    const tg = (k, on, label) => `<button data-tg="${k}" aria-pressed="${on}">${label}</button>`;
    h += `<div class="sec"><h3><i class="stepn">7</i>보이는 요소</h3><p class="d">끄면 모든 장표에서 숨겨요. 내용은 지워지지 않아요.</p><div class="chips">${tg('kicker', sh.kicker !== false, '라벨')}${tg('subtitle', sh.subtitle !== false, '부제·설명')}${tg('icons', sh.icons !== false, '아이콘')}${tg('bands', th.bands !== false, '배경 띠·선')}${tg('accentLines', !!th.accentLines, '라벨·제목 옆 강조 선')}${tg('decor', !!th.decor, '장식 도형')}${tg('footer', !!th.footer, '푸터')}${tg('rhythm', th.rhythm !== false, '리듬 변주')}</div>
      <label>푸터 문구<input id="sFootTxt" value="${esc(th.footerText || '')}" placeholder="회사명 · 프로젝트명"></label></div>`;
    h += grid('numPos', Object.entries(SF.numPosKinds), th.numbering === false ? 'none' : (th.numPos || 'br'), 3, '<i class="stepn">8</i>페이지 번호 위치', '');
    h += `<div class="sec"><div class="lbl">번호 형식</div>${chips([['nn', '05'], ['total', `5 / ${deck.slides.length}`]], th.numFmt || 'nn', 'nf')}</div>`;
    h += grid('srcPos', Object.entries(SF.srcPosKinds), th.srcPos || 'bl', 3, '출처 위치', '출처는 장표마다 내용 탭에서 적어요');
    h += `<div class="sec savebox"><h3><i class="stepn">9</i>내 테마로 저장 <small>다른 덱에서도 쓸 수 있어요</small></h3><div class="row"><input id="sThemeName" placeholder="예: 우리 회사 보고서" value="${esc(th.themeName || '')}" aria-label="테마 이름"><button class="accent" id="sSave">저장</button></div></div>`;
    h += `<div class="sec"><h3>디자인 MD</h3><p class="d">위 규칙과 컬러·타이포·장표 목록을 문서로 정리해요. AI나 Figma로 넘길 때 함께 주세요.</p><div class="row"><button id="sMD" class="accent" style="flex:1">디자인 MD 보기</button><button id="sCode">코드 내보내기</button></div></div>`;
    p.innerHTML = h;
    const setB = (k, v) => { th.brief = Object.assign({}, th.brief, { [k]: v }); save(); buildSystem(); };
    p.querySelectorAll('[data-bp]').forEach(x => x.onclick = () => setB('purpose', x.dataset.bp));
    p.querySelectorAll('[data-ba]').forEach(x => x.onclick = () => setB('audience', x.dataset.ba));
    p.querySelectorAll('[data-bs]').forEach(x => x.onclick = () => setB('style', x.dataset.bs));
    $('sRec').onclick = () => {
      snap(); const m = SF.moods[rec.mood];
      Object.assign(th, { mood: rec.mood, density: rec.density, tsz: rec.tsz, titleStyle: rec.titleStyle });
      if (m.pair) { th.palette = m.pair[0]; th.fonts = m.pair[1]; }
      SF.convertDeckStyle(deck, rec.style); changed(true); toast('브리프에 맞춰 디자인과 문체를 바꿨어요');
    };
    $('sStyle').onclick = () => { if (!b.style) return; snap(); SF.convertDeckStyle(deck, b.style); changed(true); toast(`모든 장표를 ${SF.writeStyles[b.style]}로 바꿨어요`); };
    p.querySelectorAll('[data-tk]').forEach(x => x.onclick = () => {
      snap(); const f = x.dataset.tk, v = x.dataset.tv;
      if (f === 'numPos') { th.numbering = v !== 'none'; if (v !== 'none') th.numPos = v; }
      else th[f] = v;
      changed(true);
    });
    p.querySelectorAll('[data-dtsz]').forEach(x => x.onclick = () => { snap(); th.tsz = +x.dataset.dtsz; changed(true); });
    p.querySelectorAll('[data-nf]').forEach(x => x.onclick = () => { snap(); th.numFmt = x.dataset.nf; changed(true); });
    p.querySelectorAll('[data-tg]').forEach(x => x.onclick = () => {
      snap(); const k = x.dataset.tg, on = x.getAttribute('aria-pressed') !== 'true';
      if (k === 'decor') th.decor = on ? 1 : 0; else if (k === 'bands') th.bands = on; else if (k === 'accentLines') th.accentLines = on; else if (k === 'footer') th.footer = on; else if (k === 'rhythm') th.rhythm = on;
      else th.show = Object.assign({}, th.show, { [k]: on });
      changed(true);
    });
    wireRoles(p);
    $('sFootTxt').oninput = e => { snap('foot'); th.footerText = e.target.value; changed(false); };
    $('sSave').onclick = () => saveMyTheme($('sThemeName').value);
    $('sThemeName').onkeydown = e => { if (e.key === 'Enter') saveMyTheme(e.target.value); };
    const set = (k, v) => { snap(); th[k] = v; changed(true); };
    p.querySelectorAll('[data-pal]').forEach(x => x.onclick = () => set('palette', x.dataset.pal));
    p.querySelectorAll('[data-font]').forEach(x => x.onclick = () => { snap(); th.fonts = x.dataset.font; delete th.headFont; delete th.bodyFont; changed(true); });
    p.querySelectorAll('[data-hf]').forEach(x => x.onclick = () => { snap(); if (x.dataset.hf) th.headFont = x.dataset.hf; else delete th.headFont; changed(true); });
    p.querySelectorAll('[data-bf]').forEach(x => x.onclick = () => { snap(); if (x.dataset.bf) th.bodyFont = x.dataset.bf; else delete th.bodyFont; changed(true); });
    p.querySelectorAll('[data-base]').forEach(x => x.onclick = () => set('baseTone', x.dataset.base));
    // 색 코드 직접 정하기: 기본 조합이면 복사해 ‘내 색’을 만들고, 내 색이면 그대로 고침
    const CEI = { lbg: 1, link: 2, dbg: 3, dink: 4, accent: 5, accent2: 6, accent3: 7 };
    const setColor = (k, v) => {
      if (!/^#[0-9a-f]{6}$/i.test(v)) { toast('색 코드는 #과 6자리로 적어요. 예: #2F9BD6'); buildSystem(); return; }
      snap('ce' + k);
      const cp = SF.palettes[th.palette] || SF.palettes.federation;
      let id = th.palette, arr = (th.customPalettes || {})[id];
      if (!cp.custom || !arr) { id = 'my-' + Date.now().toString(36); arr = [cp.name.replace(/ \(내 색\)$/, '') + ' (내 색)', cp.light.bg, cp.light.ink, cp.dark.bg, cp.dark.ink, cp.accent, cp.accent2, cp.accent3]; }
      arr = arr.slice(); arr[CEI[k]] = v.toUpperCase();
      const keep = {}; Object.entries(th.customPalettes || {}).forEach(([kk, vv]) => { if (kk !== id && Object.keys(keep).length < 5) keep[kk] = vv; });
      keep[id] = arr; th.customPalettes = keep; SF.registerPalettes(keep); th.palette = id;
      changed(true);
    };
    p.querySelectorAll('[data-ce]').forEach(x => x.onchange = () => setColor(x.dataset.ce, x.value));
    p.querySelectorAll('[data-ceh]').forEach(x => x.onchange = () => { let v = x.value.trim(); if (v && v[0] !== '#') v = '#' + v; setColor(x.dataset.ceh, v); });
    $('tImgPal').onclick = () => $('tImgFile').click();
    $('tImgFile').onchange = e => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const url = URL.createObjectURL(f), im = new Image();
      im.onload = () => {
        const cols = SF.extractColors(im), r2 = SF.palettesFromColors(cols);
        if (!r2.options.length) { toast('색을 읽지 못했어요. 다른 이미지를 써 보세요'); return; }
        const small = document.createElement('canvas'), k = 240 / Math.max(im.width, im.height); small.width = Math.round(im.width * k); small.height = Math.round(im.height * k);
        small.getContext('2d').drawImage(im, 0, 0, small.width, small.height); URL.revokeObjectURL(url);
        const pv = {}; r2.options.forEach((o, i) => { pv['preview-' + i] = o.pal; }); SF.registerPalettes(pv);
        imgSug = { url: small.toDataURL('image/jpeg', 0.85), res: r2 }; buildSystem(); toast('이미지에서 색 조합 3가지를 만들었어요');
      };
      im.onerror = () => toast('이미지를 열지 못했어요');
      im.src = url;
    };
    p.querySelectorAll('[data-ipal]').forEach(x => x.onclick = () => {
      const o = imgSug.res.options[+x.dataset.ipal], id = 'img-' + Date.now().toString(36);
      snap();
      const keep = {}; Object.entries(th.customPalettes || {}).forEach(([kk, vv]) => { if (kk === th.palette || Object.keys(keep).length < 5) keep[kk] = vv; });
      keep[id] = o.pal.slice(); th.customPalettes = keep; SF.registerPalettes(keep); th.palette = id;
      changed(true); toast(`‘${o.label}’ 색 조합을 ${deck.slides.length}장에 적용했어요`);
    });
    p.querySelectorAll('[data-ipt]').forEach(box => { const t = Object.assign({}, deck.theme, { palette: 'preview-' + box.dataset.ipt }); const d = { theme: t, slides: [moodThumbCache.s || (moodThumbCache.s = Object.assign(SF.newSlide('stats'), { id: 'moodprev' }))] }; mini(box, d, 0); });
    $('sMD').onclick = openMD;
    $('sCode').onclick = () => exportAs('code');
    if (tab === 'system') drawSystemThumbs(tok);
  }
  /* 장표 종류별 세부: 장표 세부 탭과 같은 선택지를 테마 규칙으로. 해당 종류의 모든 장표에 적용되고 내 테마에 함께 저장됨 */
  let sysRole = 'section';
  function rolePanel(th) {
    const rr = (th.roles && th.roles[sysRole]) || {}, set = Object.keys(th.roles || {}).filter(k => Object.values(th.roles[k] || {}).some(v => v && v !== 'auto'));
    const g = (f, opts, cols, title, desc) => { const val = rr[f] || 'auto'; return `<div class="lbl">${title}${desc ? ` <small>${desc}</small>` : ''}</div><div class="picks c${cols}">${opts.map(([k, v]) => `<button class="pick" data-rf="${f}" data-rv="${esc(k)}" aria-pressed="${String(k) === String(val)}" title="${esc(v)}"><div class="mt" data-rm="${sysRole}|${f}:${esc(k)}"></div><span>${esc(v)}</span></button>`).join('')}</div>`; };
    const A = [['auto', '스타일 따름']];
    let h = `<div class="sec roles"><h3>장표 종류별 세부 <small>장표 세부 탭의 선택지를 덱 전체 규칙으로</small></h3>
      <p class="d">종류를 고르고 톤·배경·장식·화면 틀을 정하면 그 종류의 모든 장표가 바뀌어요. 내 테마에 함께 저장돼요. 장표 세부 탭에서 한 장만 다르게 고른 값이 있으면 그 값이 먼저예요.</p>
      <div class="chips">${Object.entries(SF.slideRoles).map(([k, n]) => `<button data-role="${k}" aria-pressed="${k === sysRole}">${n}${set.includes(k) ? ' •' : ''}</button>`).join('')}</div>`;
    h += g('tone', [...A, ...Object.entries(SF.tones).filter(([k]) => k !== 'auto')], 3, '톤', '');
    h += g('bg', [...A, ...Object.entries(SF.bgKinds)], 3, '배경', '단색을 고르면 위 선·띠가 없어져요');
    h += g('decor', [...A, ...Object.entries(SF.decorKinds)], 3, '장식 도형', '보이는 요소에서 장식 도형이 켜져 있어야 보여요');
    if (sysRole === 'content' || sysRole === 'statement') h += g('frame', [...A, ...Object.entries(SF.frameKinds)], 3, '화면 틀', '');
    h += `<div class="row"><button class="sm" id="rAll">이 설정을 모든 종류에</button><button class="sm" id="rReset">이 종류 되돌리기</button></div></div>`;
    return h;
  }
  function wireRoles(p) {
    const th = deck.theme, put = (role, f, v) => { th.roles = Object.assign({}, th.roles); th.roles[role] = Object.assign({}, th.roles[role], { [f]: v }); if (v === 'auto') delete th.roles[role][f]; };
    p.querySelectorAll('[data-role]').forEach(x => x.onclick = () => { sysRole = x.dataset.role; buildSystem(); });
    p.querySelectorAll('[data-rf]').forEach(x => x.onclick = () => {
      snap(); const f = x.dataset.rf, v = x.dataset.rv; put(sysRole, f, v);
      if (f === 'decor' && v !== 'none' && v !== 'auto' && !th.decor) th.decor = 1;
      changed(true);
    });
    $('rAll').onclick = () => { snap(); const cur0 = Object.assign({}, (th.roles || {})[sysRole]); Object.keys(SF.slideRoles).forEach(k => { const c = Object.assign({}, cur0); if (k !== 'content' && k !== 'statement') delete c.frame; th.roles = Object.assign({}, th.roles, { [k]: c }); }); changed(true); toast('네 가지 장표 종류에 같은 설정을 적용했어요'); };
    $('rReset').onclick = () => { snap(); th.roles = Object.assign({}, th.roles); delete th.roles[sysRole]; changed(true); };
  }
  function drawRoleThumbs(tok) {
    const boxes = [...$('p-system').querySelectorAll('[data-rm]')];
    let i = 0;
    const step = () => {
      if (tok !== sysTok) return;
      const t0 = performance.now();
      while (i < boxes.length && performance.now() - t0 < 12) {
        const box = boxes[i++], [role, fv] = box.dataset.rm.split('|'), [f, v] = fv.split(':');
        const roles = Object.assign({}, deck.theme.roles); roles[role] = Object.assign({}, roles[role], { [f]: v });
        const over = { roles }; if (f === 'decor' && v !== 'none') over.decor = 1;
        const d = { theme: Object.assign({}, deck.theme, over), slides: [sampleSlide(SF.roleSamples[role])], title: deck.title };
        try { mini(box, d, 0); } catch (e) { }
      }
      if (i < boxes.length) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function drawSystemThumbs(tok) {
    drawRoleThumbs(tok);
    const p = $('p-system'), boxes = [...p.querySelectorAll('[data-tm]')];
    const s = S(), lay = SF.layouts[s.layout], r = res[cur];
    const pinned = Object.assign({}, s, { id: 'sys-prev', variant: r.v, tone: r.tone, bg: r.bg, decor: r.decor });
    const contentLike = lay.role === 'content' || lay.role === 'statement';
    const base = contentLike ? pinned : sampleSlide('cards');
    let i = 0;
    const step = () => {
      if (tok !== sysTok) return;
      const t0 = performance.now();
      while (i < boxes.length && performance.now() - t0 < 12) {
        const box = boxes[i++], [f, v] = box.dataset.tm.split(':');
        const over = f === 'numPos' ? (v === 'none' ? { numbering: false } : { numbering: true, numPos: v, footer: true }) : { [f]: v };
        let sl = (f === 'card' || f === 'radius') ? sampleSlide('cards') : base;
        if (f === 'srcPos') sl = Object.assign({}, sl, { content: Object.assign({}, sl.content, { source: sl.content.source || 'Slide Form 리서치 2026' }) });
        const d = { theme: Object.assign({}, deck.theme, over), slides: [sl], title: deck.title };
        try { mini(box, d, 0); } catch (e) { }
      }
      if (i < boxes.length) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------------- 디자인 MD ---------------- */
  function openMD() { $('mdText').value = SF.designMD(deck); openM('mMD'); }
  $('mdCopy').onclick = async () => { try { await navigator.clipboard.writeText($('mdText').value); toast('디자인 MD를 복사했어요'); } catch (e) { $('mdText').select(); document.execCommand('copy'); toast('디자인 MD를 복사했어요'); } };
  $('mdSave').onclick = () => download(fname() + '-design.md', $('mdText').value, 'text/markdown;charset=utf-8');
  $('mdApply').onclick = () => {
    const t = SF.parseDesignMD($('mdText').value);
    if (!t) { toast('맨 아래 ```json 설정값이 있는 디자인 MD인지 확인해 주세요'); return; }
    snap(); deck.theme = Object.assign(SF.defaultTheme(), t); closeM('mMD'); changed(true); toast('디자인 MD의 규칙을 불러왔어요');
  };

  /* ---------------- slide ops ---------------- */
  function remix() {
    const s = S(), before = JSON.stringify(res[cur]);
    snap(); Object.assign(s, { variant: 'auto', bg: 'auto', decor: 'auto' });
    for (let k = 0; k < 8; k++) { s.mix = (s.mix || 0) + 1; if (JSON.stringify(SF.resolveDeck(deck)[cur]) !== before) break; }
    changed(true);
  }
  function addSlide(layout, variant) {
    snap(); const s = SF.newSlide(layout); if (variant != null) s.variant = variant;
    deck.slides.splice(cur + 1, 0, s); cur++; changed(true);
  }
  function changeLayout(layout, variant) {
    snap(); const s = S(), old = s.content, nl = SF.layouts[layout], sm = SF.clone(nl.sample || {});
    for (const k of ['kicker', 'title', 'subtitle', 'body']) if (old[k] && nl.fields.includes(k)) sm[k] = old[k];
    if (nl.fields.includes('items') && old.items && old.items.length) sm.items = old.items.slice(0, nl.max).map((it, i) => Object.assign({}, (sm.items || [])[i] || {}, it));
    if (old.image && nl.fields.includes('image')) sm.image = old.image;
    if (s.layout !== layout) delete s.sampleRef;
    s.layout = layout; s.content = sm; s.variant = variant == null ? 'auto' : variant; s.flip = false;
    changed(true);
  }
  $('btnAdd').onclick = () => openLayouts('add');
  $('btnLayout').onclick = () => openLayouts('change');
  $('btnDup').onclick = () => { snap(); const c = SF.clone(S()); c.id = SF.uid(); deck.slides.splice(cur + 1, 0, c); cur++; changed(true); };
  $('btnDel').onclick = () => { if (deck.slides.length < 2) return; snap(); deck.slides.splice(cur, 1); cur = Math.min(cur, deck.slides.length - 1); changed(true); toast('삭제했어요 · ⌘Z로 되돌릴 수 있어요'); };
  $('btnPrev').onclick = () => go(cur - 1); $('btnNext').onclick = () => go(cur + 1);
  $('btnRemix').onclick = remix;
  const toggleGrid = () => { showGrid = !showGrid; $('btnGrid').setAttribute('aria-pressed', showGrid); drawStage(); };
  $('btnGrid').onclick = toggleGrid;
  $('btnUndo').onclick = undo; $('btnRedo').onclick = redo;
  $('deckTitle').oninput = e => { snap('title'); deck.title = e.target.value; save(); };

  /* ---------------- images ---------------- */
  let pickPath = null;
  function pickImage(path) { pickPath = path; $('fileImg').value = ''; $('fileImg').click(); }
  $('fileImg').onchange = async () => {
    const f = $('fileImg').files[0]; if (!f || !pickPath) return;
    if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type) || f.size > 25e6) return toast('25MB 이하 PNG·JPG·WEBP·GIF를 골라 주세요');
    const url = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(f); });
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; }).catch(() => null);
    if (!im) return toast('이미지를 읽지 못했어요');
    let data = url;
    const max = 2400, k = Math.min(1, max / Math.max(im.width, im.height));
    if (k < 1 || f.size > 1.5e6) { const cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); data = f.type === 'image/png' ? cv.toDataURL('image/png') : cv.toDataURL('image/jpeg', 0.9); }
    const id = 'img_' + SF.uid(); SF.assets[id] = data;
    snap(); SF.setPath(S().content, pickPath, id); changed(true); toast('사진을 넣었어요');
  };

  /* ---------------- stage interactions ---------------- */
  const stage = $('stage');
  stage.addEventListener('pointerdown', dragGraphic);
  stage.addEventListener('click', e => {
    const im = e.target.closest('[data-img]'); if (im) return pickImage(im.dataset.field);
    const el = e.target.closest('.sf-t[data-field], .sf-chart, .sf-table'); if (!el || el.classList.contains('editing')) return;
    setTab('content');
    const f = el.dataset.field, inp = $('p-content').querySelector(`[data-path="${f}"]`) || $('p-content').querySelector(f === 'chart' ? '[data-cdata]' : f === 'table' ? '[data-table]' : 'x');
    if (inp) { inp.scrollIntoView({ block: 'center', behavior: 'smooth' }); inp.focus({ preventScroll: true }); }
  });
  stage.addEventListener('dblclick', e => {
    const el = e.target.closest('.sf-t[data-field]'); if (!el) return;
    const f = el.dataset.field, s = S(), inner = el.firstElementChild, orig = SF.getPath(s.content, f) || '';
    if (f === 'chart' || f === 'table') return;
    el.classList.add('editing'); inner.style.textTransform = 'none'; el.style.textTransform = 'none';
    inner.textContent = orig; inner.contentEditable = 'plaintext-only'; if (inner.contentEditable !== 'plaintext-only') inner.contentEditable = 'true';
    inner.focus(); const rg = document.createRange(); rg.selectNodeContents(inner); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(rg);
    let done = false;
    const finish = ok => {
      if (done) return; done = true; inner.contentEditable = 'false';
      const v = inner.innerText.replace(/\n$/, '');
      if (ok && v !== orig) { snap(); SF.setPath(s.content, f, v); changed(true); } else drawStage();
    };
    inner.onblur = () => finish(true);
    inner.onkeydown = ev => { if (ev.key === 'Escape') { ev.preventDefault(); finish(false); } if (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); inner.blur(); } ev.stopPropagation(); };
  });
  new ResizeObserver(() => scaleInto(stage)).observe(stage);

  /* ---------------- tabs ---------------- */
  function setTab(t) { const was = tab; tab = t; if ((was === 'design') !== (t === 'design')) drawStage(); if (t === 'design' && was !== 'design') requestAnimationFrame(() => drawDesignThumbs(designTok)); if (t === 'system' && was !== 'system') requestAnimationFrame(() => drawSystemThumbs(sysTok)); if (t === 'theme' && was !== 'theme') drawThemeThumbs(); document.querySelectorAll('.tabs [data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t)); ['content', 'design', 'theme', 'system'].forEach(k => $('p-' + k).hidden = k !== t); }
  document.querySelectorAll('.tabs [data-tab]').forEach(b => b.onclick = () => setTab(b.dataset.tab));

  /* ---------------- modals ---------------- */
  function openM(id) { $(id).hidden = false; const f = $(id).querySelector('button,textarea,input'); if (f) f.focus(); }
  function closeM(id) { $(id).hidden = true; }
  document.querySelectorAll('.modal').forEach(m => { m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) closeM(m.id); }); });

  let layMode = 'add', layGroup = '전체';
  // 찾기에서 자주 쓰는 말 → 레이아웃 (이름·구성 이름·그룹과 함께 검색)
  const LAY_KW = {
    cover: '표지 타이틀 첫장', agenda: '목차 차례 순서', section: '간지 섹션 챕터 파트', closing: '감사 마무리 연락처 끝',
    chart: '차트 그래프 막대 선 도넛 매출 추이', table: '표 테이블 비교표', stats: '숫자 수치 지표 kpi', bigNumber: '큰 숫자 수치 강조', dashboard: '대시보드 kpi 지표 현황',
    timeline: '일정 연혁 타임라인 히스토리', roadmap: '로드맵 일정 계획 간트', process: '프로세스 단계 절차 순서', funnel: '퍼널 전환 깔때기 피라미드',
    quote: '인용 후기 말 인터뷰', team: '팀 사람 구성원 조직', profile: '프로필 사람 소개', pricing: '가격 요금 패키지', logos: '로고 고객사 파트너',
    map: '지도 지역 시도 한국 국내', worldmap: '세계 지도 해외 권역 글로벌', route: '동선 공간 경로 지도',
    radar: '레이더 거미줄 역량 경쟁 비교', scatter: '산점도 상관 버블 분포 관계', decision: '의사결정 트리 판단 순서도 플로우 예 아니오',
    usability: '사용성 테스트 ut 과업 성공률 이슈', mindmap: '마인드맵 브레인스토밍 아이디어 발산',
    swot: 'swot 강점 약점 기회 위협', bmc: '비즈니스 모델 캔버스 bm', persona: '페르소나 고객 사용자', journey: '여정 고객 여정 감정 곡선', empathy: '공감 지도',
    insight: '인사이트 발견 결론', problem: '문제 원인 피시본 5whys', hypothesis: '가설 검증 실험', scorecard: '평가 점수 비교 선정', positioning: '포지셔닝 매트릭스 2x2',
    storyboard: '스토리보드 시나리오 컷 장면', blueprint: '서비스 블루프린트', stakeholder: '이해관계자 영향력', brandsys: '브랜드 컬러 타이포 디자인 시스템', mockup: '목업 화면 모바일 노트북'
  };
  function openLayouts(mode) {
    layMode = mode; $('mLayT').textContent = mode === 'add' ? '장표 추가' : '레이아웃 바꾸기';
    $('lq').value = '';
    openM('mLayouts');
    renderLayouts();
    $('lq').focus();
  }
  let lqTimer = 0;
  $('lq').addEventListener('input', () => { clearTimeout(lqTimer); lqTimer = setTimeout(renderLayouts, 160); });
  $('lq').addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('lgrid').querySelector('.lcard'); if (b) b.click(); } });
  function renderLayouts() {
    const mode = layMode, q = $('lq').value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean);
    const groups = ['전체', ...SF.layoutGroups];
    $('lgroups').innerHTML = chips(groups.map(g => [g, g]), q ? '' : layGroup, 'lg');
    $('lgroups').querySelectorAll('[data-lg]').forEach(b => b.onclick = () => { layGroup = b.dataset.lg; $('lq').value = ''; renderLayouts(); });
    const guide = $('layoutGuide');
    guide.innerHTML = q ? '' : layGroup === '전체' ? `<details><summary>장표 사용 가이드</summary><dl>${Object.entries(SF.layoutGuide).map(([name, use]) => `<div><dt>${esc(name)}</dt><dd>${esc(use)}</dd></div>`).join('')}</dl></details>` : `<p>${esc(SF.layoutGuide[layGroup] || '')}</p>`;
    const grid = $('lgrid'); grid.innerHTML = '';
    const temp = { theme: deck.theme, slides: [] };
    const cells = [];
    for (const g of SF.layoutGroups) {
      if (!q && layGroup !== '전체' && g !== layGroup) continue;
      const ls = Object.values(SF.layouts).filter(l => l.group === g); if (!ls.length) continue;
      let h4 = null;
      for (const l of ls) l.variants.forEach((vn, vi) => {
        if (words.length) { const hay = `${l.name} ${vn} ${g} ${LAY_KW[l.id] || ''}`.toLowerCase(); if (!words.every(w => hay.includes(w))) return; }
        if (!h4) { h4 = document.createElement('h4'); h4.textContent = g; grid.append(h4); }
        const b = document.createElement('button'); b.className = 'lcard';
        b.innerHTML = `<div class="mt"></div><b>${esc(l.name)}</b><span>${esc(vn)}</span>`;
        b.onclick = () => { closeM('mLayouts'); mode === 'add' ? addSlide(l.id, vi) : changeLayout(l.id, vi); };
        grid.append(b);
        const s = SF.newSlide(l.id); s.variant = vi; s.tone = l.role === 'content' ? 'light' : 'auto';
        if (mode === 'change' && S().content.title && l.fields.includes('title')) s.content.title = S().content.title;
        temp.slides.push(s); cells.push(b.firstElementChild);
      });
    }
    if (!cells.length) grid.innerHTML = `<p class="lempty">‘${esc(q)}’에 맞는 장표가 없어요. 다른 말로 찾거나 위의 그룹을 눌러 보세요.</p>`;
    const r = SF.resolveDeck(temp);
    let i = 0; const step = () => { const end = Math.min(cells.length, i + 12); for (; i < end; i++) mini(cells[i], temp, i, r); if (i < cells.length) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  const OUTLINE_EX = `# 2027 고객 경험 개선 제안
고객 여정 전반을 연결하는 통합 전략
2026. 12 · 전략기획팀

## 결론부터 말씀드리면
첫 주 경험을 바꾸면 재구매율이 오릅니다.

## 현재 상황
- 64% | 7일 내 이탈
- 2.3회 | 첫 주 방문 횟수
- 41% | 설정 미완료

# 해법

## 세 가지 개편 방향
- 첫 화면 단순화 | 가입 후 할 일을 하나만 보여 줌
- 맞춤 추천 | 관심사 기반 첫 구매 제안
- 7일 리마인드 | 앱 푸시와 이메일 연동

## 실행 단계
- 탐색 | 현황 조사와 가설
- 제작 | 시안과 프로토타입
- 검증 | A/B 테스트
- 확산 | 전체 적용

> 좋은 첫 경험은 두 번째 방문을 만든다 — 고객 인터뷰 중

## 감사합니다
hello@slideform.kr`;
  function isUntouchedMaster(d) {
    if (d.overview || d.picked) return false;
    const strip = x => JSON.stringify(x.slides.map(s => { const o = Object.assign({}, s); delete o.id; return o; }));
    const m = SF.deckFromPreset('master');
    return d.slides.length === m.slides.length && d.title === m.title && strip(d) === strip(m);
  }
  function openNew() {
    $('ntNow').innerHTML = `지금 덱 <b>${esc(deck.title || '이름 없음')}</b> · ${deck.slides.length}장은 새로 시작하면 바뀌어요. 실행 취소(⌘Z)로 돌아갈 수 있고, 오래 보관하려면 먼저 저장해 두세요.`;
    const g = $('ntPreset'); g.innerHTML = '';
    const cells = [];
    for (const [k, p] of Object.entries(SF.presets)) {
      const b = document.createElement('button'); b.className = 'pcard';

      const details = k === 'decision' ? `<small>질문·조사 → 근거·해석 → 파일럿·승인</small>` : '';
      b.innerHTML = `<div class="mt"></div><b>${esc(p.name)}</b><span>${esc(p.desc)} · ${p.slides.length}장</span>${details}`;
      b.onclick = () => { snap(); deck = SF.deckFromPreset(k); deck.picked = true; cur = 0; closeM('mNew'); full(); toast(`${p.name} 덱을 만들었어요`); };
      g.append(b); cells.push([b.firstElementChild, k]);
    }
    { const b = document.createElement('button'); b.className = 'pcard pcard-featured'; b.innerHTML = `<div class="mt"></div><b>전체 장표 총괄 <small>추천</small></b><span>모든 레이아웃·구성을 지금 테마로 · ${Object.values(SF.layouts).reduce((n, l) => n + l.variants.length, 0)}가지</span>`; b.onclick = () => openOverview(true); g.prepend(b); const d = SF.overviewDeck(deck.theme); d.slides = d.slides.slice(0, 1); requestAnimationFrame(() => mini(b.firstElementChild, d, 0)); }
    $('outlineIn').value = $('outlineIn').value || OUTLINE_EX;
    $('outlineMood').innerHTML = Object.entries(SF.moods).map(([k, m]) => `<option value="${k}" ${k === deck.theme.mood ? 'selected' : ''}>${esc(m.name)} 스타일</option>`).join('');
    openM('mNew');
    requestAnimationFrame(() => cells.forEach(([box, k]) => { const d = SF.deckFromPreset(k); d.slides = d.slides.slice(0, 1); mini(box, d, 0); }));
  }
  function openOverview(asked) {
    if (!asked && !deck.overview && !confirm('지금 덱 대신 전체 총괄 덱을 열어요.\n지금 덱은 실행 취소(⌘Z)로 돌아갈 수 있어요. 오래 보관하려면 먼저 내보내기 → 편집본 저장을 해 두세요.')) return;
    snap(); const keepTitle = deck.overview ? null : deck.title;
    deck = SF.overviewDeck(deck.theme); cur = 0; closeM('mNew'); full();
    toast(`총괄 ${deck.slides.length}장을 열었어요${keepTitle ? ' · 원래 덱은 실행 취소(⌘Z)로 돌아가요' : ''}`);
  }
  $('btnNew').onclick = openNew;
  $('btnHelp').onclick = () => openM('mHelp');
  // 처음 쓰는 사람에게 한 번만 사용법을 보여 줌
  try { if (!localStorage.getItem('sf-help-seen')) { localStorage.setItem('sf-help-seen', '1'); setTimeout(() => openM('mHelp'), 600); } } catch (e) { }
  $('ntSave').onclick = () => exportAs('json');
  $('ntOpen').onclick = () => { closeM('mNew'); exportAs('open'); };
  document.querySelectorAll('[data-nt]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-nt]').forEach(x => x.setAttribute('aria-selected', x === b)); $('ntPreset').hidden = b.dataset.nt !== 'preset'; $('ntOutline').hidden = b.dataset.nt !== 'outline'; });
  $('btnOutline').onclick = () => {
    const slides = SF.parseOutline($('outlineIn').value);
    if (!slides.length) return toast('개요를 입력해 주세요');
    snap(); const mk = $('outlineMood').value, m = SF.moods[mk];
    const theme = Object.assign({}, deck.theme, { mood: mk }); if (m.pair) { theme.palette = m.pair[0]; theme.fonts = m.pair[1]; }
    deck = { version: 2, title: slides[0].content.title || '새 프레젠테이션', theme, slides }; cur = 0; closeM('mNew'); full(); toast(`${slides.length}장으로 구성했어요`);
  };

  /* ---------------- present ---------------- */
  let pi = 0;
  function present(i) {
    pi = i; const ps = $('pstage'); ps.innerHTML = SF.slideHTML(deck, pi, res);
    const k = Math.min(innerWidth / 1280, innerHeight / 720); ps.style.transform = `scale(${k})`;
    $('phud').textContent = `${pi + 1} / ${deck.slides.length} · Esc 종료`;
  }
  $('btnPresent').onclick = () => { $('present').hidden = false; present(cur); document.documentElement.requestFullscreen?.().catch(() => { }); };
  $('present').onclick = e => present(Math.max(0, Math.min(deck.slides.length - 1, pi + (e.clientX > innerWidth / 3 ? 1 : -1))));
  function endPresent() { $('present').hidden = true; if (document.fullscreenElement) document.exitFullscreen(); go(pi); }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && !$('present').hidden) endPresent(); });
  addEventListener('resize', () => { if (!$('present').hidden) present(pi); });

  /* ---------------- deck review ---------------- */
  const issueLabels = { layout: '잘림', content: '누락', sample: '예시', edit: '편집' };
  let reviewToken = 0;
  function reviewOverflow(surface, built) {
    const slide = surface.firstElementChild;
    const bounds = slide.getBoundingClientRect();
    const watermark = built.ctx.slide.layout === 'section' && built.ctx.v === 2;
    return [...slide.querySelectorAll('.sf-t:not(.sf-deco)')].filter(el => {
      const inner = el.firstElementChild;
      if (!inner.textContent.trim()) return false;
      if (watermark && !el.dataset.field && parseFloat(el.style.fontSize) > 300) return false;
      const box = el.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(inner);
      const lines = range.getBoundingClientRect(), slack = 3;
      return inner.offsetHeight > el.offsetHeight + slack ||
        lines.left < Math.max(box.left, bounds.left) - slack ||
        lines.right > Math.min(box.right, bounds.right) + slack ||
        lines.top < bounds.top - slack || lines.bottom > bounds.bottom + slack;
    }).length;
  }

  $('btnReview').onclick = async () => {
    const token = ++reviewToken, modal = $('mReview'), summary = $('reviewSummary'), list = $('reviewIssues');
    const exportButton = $('reviewExport');
    const checkedDeck = deck, checkedRes = res;
    const surface = document.createElement('div');
    surface.className = 'review-measure';
    surface.setAttribute('aria-hidden', 'true');
    document.body.append(surface);
    summary.textContent = '장표의 글자와 내용을 확인하는 중…';
    list.replaceChildren();
    exportButton.disabled = true;
    openM('mReview');
    try {
      await document.fonts.ready;
      const total = checkedDeck.slides.length, flagged = [];
      for (let index = 0; index < total; index++) {
        if (token !== reviewToken || modal.hidden) return;
        const slide = checkedDeck.slides[index], built = SF.buildSlide(checkedDeck, index, checkedRes);
        surface.innerHTML = SF.slideHTML(checkedDeck, index, checkedRes, { built });
        const issues = SF.deliveryChecks(slide, checkedRes[index], built, reviewOverflow(surface, built));
        if (issues.length) flagged.push({ index, slide, issues });
        if ((index + 1) % 4 === 0) {
          summary.textContent = `${index + 1} / ${total}장 확인 중…`;
          await new Promise(resolve => requestAnimationFrame(resolve));
        }
      }
      if (token !== reviewToken || modal.hidden) return;
      summary.textContent = flagged.length
        ? `${total}장 중 ${flagged.length}장에 확인할 항목이 있습니다. 장표를 누르면 편집 화면으로 이동합니다.`
        : `${total}장 점검을 마쳤습니다. 이 검사에서 발견한 항목이 없습니다.`;
      list.innerHTML = flagged.map(({ index, slide, issues }) => `
        <button class="review-entry" data-review-index="${index}">
          <span class="review-page">${SF.pad2(index + 1)}</span>
          <span class="review-copy"><strong>${esc(slide.content?.title?.trim() || SF.layouts[slide.layout].name)}</strong>
          ${issues.map(({ kind, msg }) => `<span><small data-issue="${kind}">${issueLabels[kind]}</small>${esc(msg)}</span>`).join('')}</span>
        </button>`).join('');
      exportButton.disabled = false;
    } catch (error) {
      console.error(error);
      summary.textContent = '전체 점검을 마치지 못했습니다. 창을 닫고 다시 시도하세요.';
    } finally {
      surface.remove();
    }
  };
  $('reviewIssues').onclick = e => {
    const entry = e.target.closest('[data-review-index]');
    if (!entry) return;
    closeM('mReview'); go(+entry.dataset.reviewIndex); setTab('content');
    const field = $('p-content').querySelector('[data-path="title"]');
    (field || $('btnReview')).focus();
  };
  $('reviewExport').onclick = e => {
    e.stopPropagation(); closeM('mReview'); $('btnExport').click(); $('btnExport').focus();
  };

  /* ---------------- export ---------------- */
  $('btnExport').onclick = e => { e.stopPropagation(); const m = $('exportMenu'); m.hidden = !m.hidden; $('btnExport').setAttribute('aria-expanded', !m.hidden); };
  document.addEventListener('click', e => { if (!e.target.closest('.menu')) { $('exportMenu').hidden = true; $('btnExport').setAttribute('aria-expanded', 'false'); } });
  const slideCSS = $('slideStyle').textContent;
  $('exportMenu').addEventListener('click', e => {
    const b = e.target.closest('[data-x]'); if (!b) return;
    $('exportMenu').hidden = true;
    $('btnExport').setAttribute('aria-expanded', 'false');
    exportAs(b.dataset.x);
  });
  async function exportAs(x) {
    try {
      if (x === 'png1' || x === 'pngall') {
        toast('이미지를 만드는 중…');
        const r = await SF.exportPNG(deck, x === 'png1' ? 'current' : 'all', cur, (i, n) => toast(`이미지 만드는 중 ${i} / ${n}`));
        if (r.many) { for (const [n, b] of r.many) { download(n, b); await new Promise(z => setTimeout(z, 250)); } }
        else download(r.name, r.blob);
        toast('이미지를 저장했어요');
      }
      if (x === 'code') { download(fname() + '-code.html', SF.exportCode(deck, slideCSS), 'text/html;charset=utf-8'); toast('코드를 저장했어요 · AI나 Figma에 이 파일을 넘기면 돼요'); }
      if (x === 'md') openMD();
      if (x === 'svg1' || x === 'svgall') {
        toast('SVG를 만드는 중…');
        const r = await SF.exportSVG(deck, x === 'svg1' ? 'current' : 'all', cur, (i, n) => toast(`SVG 만드는 중 ${i} / ${n}`));
        download(r.name, r.blob); toast('SVG를 저장했어요 · Figma에 끌어 놓으면 레이어로 열려요');
      }
      if (x === 'handoff') {
        toast('패키지를 만드는 중…');
        const r = await SF.exportHandoff(deck, slideCSS, (i, n) => toast(`패키지 만드는 중 ${i} / ${n}`));
        download(r.name, r.blob); toast('디자인 넘기기 패키지를 저장했어요');
      }
      if (x === 'pptx') { toast('PPTX를 만드는 중…'); await SF.exportPPTX(deck, (i, n) => toast(`PPTX 만드는 중 ${i} / ${n}`)); toast('PPTX를 저장했어요'); }
      if (x === 'ovzip') {
        const ov = deck.overview ? deck : SF.overviewDeck(deck.theme);
        toast(`총괄 ${ov.slides.length}장을 만드는 중…`);
        const r = await SF.exportOverview(ov, slideCSS, (i, n) => toast(`총괄 만드는 중 ${Math.round(i / n * 100)}%`));
        download(r.name, r.blob); toast(`총괄 ${ov.slides.length}장을 한 파일(.zip)로 저장했어요`);
      }
      if (x === 'ovopen') openOverview();
      if (x === 'canva') {
        toast('Canva용 PPTX를 만드는 중…'); await SF.exportPPTX(deck, (i, n) => toast(`PPTX 만드는 중 ${i} / ${n}`));
        const fp = SF.effectiveFonts(deck.theme);
        $('canvaFile').textContent = fname() + '.pptx'; $('canvaFonts').textContent = [...new Set([fp.pptHead, fp.pptBody])].join(' · ');
        $('canvaAgain').onclick = () => exportAs('pptx'); openM('mCanva');
      }
      if (x === 'html') { download(fname() + '.html', SF.exportHTML(deck, slideCSS), 'text/html;charset=utf-8'); toast('웹 발표 파일을 저장했어요 · F 키로 전체 화면'); }
      if (x === 'pdf') {
        const pr = $('print'); pr.innerHTML = deck.slides.map((s, i) => SF.slideHTML(deck, i, res)).join('');
        await document.fonts.ready; setTimeout(() => { print(); }, 300);
      }
      if (x === 'json') download(fname() + '.slideform.json', JSON.stringify({ app: 'slideform', version: 2, deck, assets: usedAssets() }), 'application/json');
      if (x === 'open') { $('fileOpen').value = ''; $('fileOpen').click(); }
    } catch (err) { console.error(err); toast('내보내기에 실패했어요: ' + (err.message || err)); }
  }
  $('fileOpen').onchange = async () => {
    const f = $('fileOpen').files[0]; if (!f) return;
    try {
      const o = JSON.parse(await f.text());
      let d;
      if (o.deck && Array.isArray(o.deck.slides)) { d = o.deck; Object.assign(SF.assets, o.assets || {}); }
      else if (Array.isArray(o.slides)) d = fromV1(o);
      else throw 0;
      d.slides = d.slides.filter(s => s && SF.layouts[s.layout]);
      if (!d.slides.length) throw 0;
      d.theme = Object.assign(SF.defaultTheme(), d.theme || {});
      snap(); deck = d; cur = 0; full(); toast('편집본을 열었어요');
    } catch { toast('Slide Form 편집본 JSON인지 확인해 주세요'); }
  };
  function fromV1(o) {
    const map = { cover: 'cover', split: 'textImage', statement: 'statement', grid: 'cards', compare: 'compare', timeline: 'process', metric: 'bigNumber', close: 'closing' };
    const pal = { paper: 'paper', ink: 'mono', navy: 'midnight', slate: 'research', sage: 'sage', sand: 'sand', lilac: 'lilac', tomato: 'tomato' };
    const slides = o.slides.map(a => {
      const lay = map[a.layout] || 'statement', s = SF.newSlide(lay);
      const items = String(a.extra || '').split('\n').filter(x => x.trim()).map(l => { const [t, b] = SF.splitPipe(l); return { title: t, body: b, icon: 'sparkles' }; });
      s.content = Object.assign(s.content, { kicker: a.kicker || '', title: a.title || '', body: a.body || '', subtitle: lay === 'cover' ? a.body || '' : '' });
      if (lay === 'bigNumber') s.content.stat = a.extra || '';
      else if (items.length) s.content.items = items;
      if (a.photo) { const id = 'img_' + SF.uid(); SF.assets[id] = a.photo; s.content.image = id; }
      return s;
    });
    const t = SF.defaultTheme(); t.palette = pal[(o.slides[0] || {}).palette] || t.palette;
    return { version: 2, title: (slides[0].content.title || 'Slide Form'), theme: t, slides };
  }

  /* ---------------- keyboard ---------------- */
  addEventListener('keydown', e => {
    if (!$('present').hidden) {
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) present(Math.min(deck.slides.length - 1, pi + 1));
      if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) present(Math.max(0, pi - 1));
      if (e.key === 'Escape') endPresent();
      return;
    }
    if (e.key === 'Escape') document.querySelectorAll('.modal').forEach(m => m.hidden = true);
    const typing = e.target.closest('input,textarea,select,[contenteditable=true],[contenteditable=plaintext-only]');
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (typing || document.querySelector('.modal:not([hidden])')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(cur + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(cur - 1); }
    if (e.key.toLowerCase() === 'r' && !mod) remix();
    if (e.key.toLowerCase() === 'g' && !mod) toggleGrid();
    if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); $('btnDup').click(); }
    if (e.key === 'Delete' || (e.key === 'Backspace' && mod)) $('btnDel').click();
  });

  /* ---------------- boot ---------------- */
  async function boot() {
    try { const late = new Promise(z => setTimeout(() => z(null), 1500)); const saved = await Promise.race([idb.open().then(() => idb.get('current')), late]); if (saved && saved.deck && saved.deck.slides && saved.deck.slides.length) { deck = saved.deck; Object.assign(SF.assets, saved.assets || {}); cur = Math.min(saved.cur || 0, deck.slides.length - 1); deck.theme = Object.assign(SF.defaultTheme(), deck.theme); } } catch (e) { }
    try { const mt = idb.db && await idb.get('myThemes'); if (Array.isArray(mt)) { myThemes = mt.filter(SF.isThemeRecord); myThemes.forEach(t => SF.registerPalettes(t.palettes)); } } catch (e) { }
    // 처음 열 때는 전체 총괄. 손대지 않은 옛 기본 예시(마스터 40장)도 총괄로 바꿈(테마는 유지)
    if (!deck) deck = SF.overviewDeck(SF.deckFromPreset('master').theme);
    else if (isUntouchedMaster(deck)) { deck = SF.overviewDeck(deck.theme); cur = 0; }
    const hm = /^#(content|design|theme|system)(?:-(\d+))?$/.exec(location.hash);
    if (hm && hm[2]) cur = Math.min(deck.slides.length - 1, Math.max(0, +hm[2] - 1));
    full();
    window.__sfReady = true;
    if (hm) setTab(hm[1]);
    // re-measure once web fonts arrive
    const refit = () => { sigs = {}; res = SF.resolveDeck(deck); markDirty(); drawStage(); refreshThumbs(); drawChecks(); };
    document.fonts.ready.then(refit);
    let ft; document.fonts.addEventListener?.('loadingdone', () => { clearTimeout(ft); ft = setTimeout(refit, 150); });
  }
  boot();
  window.SFApp = { get deck() { return deck; }, go, full };
}
