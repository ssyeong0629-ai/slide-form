/* Slide Form — style combinations, free-positioned graphics and layout guidance */
(function () {
  const SF = window.SF;
  SF.stylePresets = {
    presentation: { name: 'Presentation', use: '발표에서 핵심 메시지를 빠르게 전달', mood: 'swiss', density: 'low', titleStyle: 'color', sample: 'statement' },
    research: { name: 'Research', use: '인터뷰·관찰·조사 결과를 근거와 함께 정리', mood: 'clean', density: 'normal', titleStyle: 'bar', sample: 'journey' },
    academic: { name: 'Academic', use: '연구 방법·논의·출처를 담는 학술 발표', mood: 'office', density: 'high', titleStyle: 'serif', sample: 'table' },
    report: { name: 'Report', use: '지표·성과·실행 계획을 비교하는 보고서', mood: 'report', density: 'high', titleStyle: 'plain', sample: 'stats' },
    editorial: { name: 'Editorial', use: '긴 글과 사진을 읽기 흐름에 맞춰 편집', mood: 'editorial', density: 'high', titleStyle: 'serif', sample: 'editorial' },
    infographic: { name: 'Infographic', use: '수치와 관계를 시각적으로 설명', mood: 'bold', density: 'normal', titleStyle: 'plain', sample: 'chart' },
    archive: { name: 'Visual Archive', use: '사진과 기록물을 같은 틀에 배열', mood: 'atelier', density: 'high', titleStyle: 'light', sample: 'archive' },
    concept: { name: 'Concept', use: '아이디어와 시각 방향을 큰 화면으로 제안', mood: 'magazine', density: 'low', titleStyle: 'color', sample: 'statement' },
    showcase: { name: 'Showcase', use: '포트폴리오에서 결과물과 이미지를 강조', mood: 'whitespace', density: 'low', titleStyle: 'serif', sample: 'mockup' }
  };

  SF.stylePresetTheme = function (key) {
    const preset = SF.stylePresets[key];
    const [palette, fonts] = SF.moods[preset.mood].pair;
    return { mood: preset.mood, palette, fonts, density: preset.density, titleStyle: preset.titleStyle };
  };

  SF.layoutGuide = {
    오프닝: '표지에서 주제와 발표자를 알리고, 목차에서 발표의 순서를 보여 줍니다.',
    메시지: '청중이 기억해야 할 결론이나 대표 수치를 한 장에 담습니다.',
    텍스트: '설명이나 인용을 충분히 읽어야 할 때 선택합니다.',
    그리드: '동급 항목을 같은 크기로 나란히 놓아 비교합니다.',
    구조: '포함 관계, 위계, 연결의 방향을 보여 줍니다.',
    흐름: '단계의 순서나 시간에 따른 변화를 보여 줍니다.',
    데이터: '수치의 차이는 막대, 시간에 따른 변화는 선, 전체에서 차지하는 몫은 구성비로 표현합니다.',
    리서치: '관찰 자료를 사람·상황·이용 단계로 정리합니다.',
    인사이트: '관찰이 어떤 해석과 문제 정의로 이어졌는지 보여 줍니다.',
    전략: '대안의 차이, 평가 기준, 우선순위를 정리합니다.',
    스토리텔링: '장면의 전환, 사용 상황, 경험의 변화를 보여 줍니다.',
    이미지: '작업물의 형태나 디테일이 중요할 때 사진을 크게 배치합니다.',
    에디토리얼: '기사·인터뷰·이미지 기록을 읽는 속도에 맞춰 배열합니다.',
    사람: '참여자의 역할과 담당 범위를 소개합니다.',
    비즈니스: '제안의 조건, 비용, 기대 효과를 검토할 때 사용합니다.',
    '디자인 시스템': '색, 글꼴, 그리드, 아이콘의 적용 규칙을 보여 줍니다.',
    '결과·검증': '최종 산출물, 검증 결과, 참고한 자료를 정리합니다.',
    클로징: '결론을 짚고 청중에게 필요한 다음 행동을 안내합니다.'
  };

  SF.graphicKinds = {
    arrow: { name: '화살표', w: 104, h: 28 },
    label: { name: '라벨', w: 220, h: 32, text: '라벨' },
    bubble: { name: '말풍선', w: 248, h: 88, text: '말풍선' },
    note: { name: '주석', w: 280, h: 68, text: '관찰 또는 보충 설명' },
    divider: { name: '구분선', w: 180, h: 20 }
  };

  SF.graphicBox = function (item) {
    const kind = Object.hasOwn(SF.graphicKinds, item?.kind) && SF.graphicKinds[item.kind];
    if (!kind) return null;
    const clamp = (value, fallback, max) => Math.round(SF.clamp(Number.isFinite(value) ? value : fallback, 8, max - 8));
    return { x: clamp(item.x, 72, SF.W - kind.w), y: clamp(item.y, 80, SF.H - kind.h), w: kind.w, h: kind.h };
  };

  function wrapGraphicText(text, family, size, width) {
    const lines = SF.wrapLines(text, family, size, 600, width);
    return lines.flatMap(line => {
      if (SF.measure(line, family, size, 600) <= width) return [line];
      const chunks = [];
      let current = '';
      for (const char of line) {
        if (current && SF.measure(current + char, family, size, 600) > width) {
          chunks.push(current.trimEnd());
          current = '';
        }
        current += char;
      }
      return [...chunks, current.trim()];
    }).join('\n');
  }

  SF.graphicNodes = function (item, ctx) {
    const box = SF.graphicBox(item);
    if (!box) return [];
    const { x, y, w, h } = box, { c, fp } = ctx;
    const line = (offset, head) => ({ t: 'line', x, y: y + offset, w, h: 0, c: head ? c.ink : c.muted, sw: head ? 2.5 : 1.5, head });
    if (item.kind === 'arrow') return [line(h / 2, true)];
    if (item.kind === 'divider') return [line(h / 2, false)];
    const kind = SF.graphicKinds[item.kind];
    const text = typeof item.text === 'string' ? item.text.replace(/[\s\x00-\x1F]+/g, ' ').trim().slice(0, item.kind === 'label' ? 22 : 80) : kind.text;
    const label = item.kind === 'label', bubble = item.kind === 'bubble';
    const fill = label ? c.ink : c.surface;
    const color = label ? SF.ensure(c.bg, fill, 4.5) : SF.ensure(c.ink, fill, 4.5);
    const tx = x + 12, ty = y + 4, tw = w - 24, th = h - (bubble ? 24 : 8);
    const family = fp.body + ",'Pretendard','Apple SD Gothic Neo',sans-serif";
    let size = label ? 15 : 17, wrapped = wrapGraphicText(text, family, size, tw * 0.96);
    while (size > 9 && wrapped.split('\n').length * size * 1.2 > th) {
      size--;
      wrapped = wrapGraphicText(text, family, size, tw * 0.96);
    }
    const nodes = [{ t: 'shape', k: 'round', x, y, w, h: bubble ? h - 13 : h, r: label ? 15 : 8, fill, stroke: bubble ? c.muted : undefined, sw: 1 }];
    if (bubble) {
      nodes.push({ t: 'line', x: x + 23, y: y + h - 15, w: 14, h: 11, dir: 'up', c: c.muted, sw: 1.5 });
    }
    if (!label && !bubble) nodes.push({ t: 'shape', k: 'rect', x, y: y + 6, w: 3, h: h - 12, fill: c.hi });
    if (text) nodes.push({ t: 'text', f: 'body', x: tx, y: ty, w: tw, h: th, text: wrapped, s: size, wt: 600, lh: 1.2, c: color, al: label ? 'center' : 'left', va: 'middle' });
    return nodes;
  };
})();
