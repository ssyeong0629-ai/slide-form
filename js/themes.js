/* Slide Form — design tokens: palettes, font pairings, moods, tones */
(function () {
  const SF = window.SF;

  // id: [name, lightBg, lightInk, darkBg, darkInk, accent, accent2, accent3]
  const P = {
    federation:['리포트 스카이', '#FFFFFF', '#10223A', '#0B1726', '#F2F7FB', '#2F9BD6', '#FF7A1A', '#DCEFFA'],
    signal:   ['시그널 레드', '#FFFFFF', '#111111', '#0E0E0E', '#F4F4F4', '#E4002B', '#6B6B6B', '#EDEDED'],
    stone:    ['스톤 & 브릭', '#E7E4DF', '#1A1816', '#171513', '#EFECE7', '#C8371E', '#3A3632', '#FFFFFF'],
    teal:     ['딥 틸', '#FFFFFF', '#0E2A2E', '#0C2427', '#EAF5F4', '#0F7C74', '#F2A541', '#D7EEEB'],
    paper:    ['잉크 & 페이퍼', '#FFFEF4', '#1A1615', '#1A1615', '#FFFEF4', '#C20306', '#7E0002', '#E9E1D4'],
    research: ['리서치 블루', '#F3F6FB', '#142745', '#0E1D36', '#F3F6FB', '#3662A5', '#FD9F28', '#9DB8E0'],
    midnight: ['미드나잇', '#F4F5FF', '#111433', '#111433', '#FFFFFF', '#6F79EE', '#2B2DA9', '#C7CBFF'],
    sage:     ['세이지', '#ECF1E8', '#223228', '#1C2A21', '#ECF1E8', '#385E45', '#B6A36A', '#9DBB97'],
    sand:     ['샌드 & 클레이', '#F5EFE4', '#392F1F', '#2D2522', '#F7F2E8', '#B15F36', '#805C3A', '#E2CDAE'],
    lilac:    ['라일락', '#EEE9FA', '#28223D', '#221B38', '#F3EFFC', '#6B4FC4', '#E58BB8', '#C6B6F0'],
    tomato:   ['토마토', '#FCFAF4', '#26201C', '#201A17', '#FCFAF4', '#DB4A2B', '#F2B544', '#E9E3DC'],
    forest:   ['포레스트', '#F3F8F4', '#0B2E25', '#074537', '#EAF7EF', '#0D876B', '#54F09F', '#D8E8DF'],
    lime:     ['일렉트릭 라임', '#F5F5F0', '#1E1E1E', '#1E1E1E', '#F5F5F0', '#3D3D3D', '#DAF018', '#C2C2C2'],
    ocean:    ['오션 & 골드', '#F6F8FB', '#0F2C5D', '#0F2C5D', '#FCFCFC', '#2C5BA8', '#D6A051', '#7688A9'],
    coral:    ['코랄 선셋', '#FBF4E8', '#111433', '#111433', '#FBF4E8', '#E46944', '#FAD14F', '#8FD1BE'],
    violet:   ['바이올렛 나이트', '#F5F2FF', '#1F1235', '#1B0F33', '#FFFFFF', '#7B5CF5', '#CB6CE6', '#504AA8'],
    wine:     ['와인 & 라임', '#FBF7F2', '#2A1020', '#1F111C', '#FFF7EE', '#8A2457', '#D8E264', '#E8C9D6'],
    mono:     ['모노크롬', '#F8F8F8', '#171717', '#111111', '#F5F5F5', '#171717', '#8A8A8A', '#E1E1E1'],
    sky:      ['스카이 블루', '#F4F9FF', '#0B1B33', '#071A33', '#F4F9FF', '#2E7BFF', '#38B6FF', '#BFE3FF'],
    burgundy: ['버건디 포스터', '#F7F7F7', '#181718', '#181718', '#F7F7F7', '#81191A', '#C9A227', '#D9D9D9'],
    terra:    ['테라코타', '#FDFBF6', '#1F1A17', '#2A1F18', '#FDF6EA', '#DC6C2E', '#EED9A6', '#F1E3D3'],
    mint:     ['민트 테크', '#F5FAFA', '#0E2A2E', '#0B1F22', '#EFFAFA', '#1D95A2', '#25C7D9', '#AFDCE2'],
    pink:     ['핑크 팝', '#FFF7FB', '#2B1222', '#2B1222', '#FFF2F9', '#FF4FA8', '#FFD5EE', '#9B7BFF'],
    gold:     ['블랙 골드', '#FAF7F2', '#1F1B1C', '#141213', '#F4EDE2', '#B88A4E', '#E4CFA5', '#5A4A3A'],
    steel:    ['스틸 블루', '#F8F8F8', '#0F4662', '#0F3448', '#F2F7FA', '#0F4662', '#7994A0', '#DBE5EA'],
    orange:   ['오렌지 블록', '#FAFAFA', '#0B1425', '#0B1425', '#FFFFFF', '#F97F1A', '#F4F0E5', '#2C3E64'],
    olive:    ['올리브', '#F4F2EA', '#2E2B1F', '#2B2A20', '#EFEDE4', '#6B6440', '#B5A97C', '#DFDDD5'],
    vibe:     ['바이브 그라데이션', '#F7F6FF', '#12112A', '#0D0C22', '#FFFFFF', '#5170FF', '#FF66C4', '#38E1D0'],
    peach:    ['피치', '#FFF8F3', '#3A2418', '#33201A', '#FFF5EE', '#FF8A5B', '#FFC9A8', '#6C4ED9'],
    lemon:    ['레몬 블랙', '#FFFDF2', '#111111', '#111111', '#FFFBD6', '#111111', '#FFE94A', '#EDECEB'],
    cobalt:   ['코발트', '#F7F9FC', '#0C1730', '#071233', '#FFFFFF', '#004AAD', '#FF5A36', '#A7C2EC'],
    inkViolet:['잉크 & 바이올렛', '#F6F3ED', '#231F29', '#211B2A', '#FAF6EF', '#6849AD', '#91829C', '#E9E0F2'],
    gallery:  ['갤러리 화이트', '#FAFAF7', '#1C1C1A', '#1C1C1A', '#F4F3EE', '#1C1C1A', '#A39E93', '#E8E6DF'],
    emerald:  ['에메랄드 & 핑크', '#FAF6EF', '#1B4A26', '#163C20', '#FFF8EE', '#1B7A3E', '#D63580', '#E8D3B5'],
    navySand: ['네이비 & 샌드', '#FBFAF7', '#13213A', '#101B30', '#F4F1EA', '#1F3A68', '#C8A86B', '#E7E1D4'],
    aqua:     ['아쿠아 & 옐로', '#F7FBFC', '#0D2530', '#0A1E27', '#F2FAFC', '#0B8F9C', '#FFC93C', '#CDEFF2'],
    cobaltNight:['코발트 나이트', '#F5F8FF', '#0A1633', '#060F26', '#EAF0FF', '#3D6BFF', '#22D3EE', '#C9D6FF'],
    plum:     ['플럼 & 피치', '#FCF8F6', '#2B1630', '#24122A', '#FBF3F0', '#7A2E8E', '#FF9C7A', '#EFDDF2'],
    graphite: ['그래파이트 & 라임', '#F6F7F5', '#1B1E1C', '#141615', '#EEF1EC', '#2F3A33', '#B7E34A', '#DCE2D8']
  };
  SF.palettes = {};
  for (const [id, a] of Object.entries(P)) {
    SF.palettes[id] = { id, name: a[0], light: { bg: a[1], ink: a[2] }, dark: { bg: a[3], ink: a[4] }, accent: a[5], accent2: a[6], accent3: a[7] };
  }

  // Font pairings — all free for commercial use (SIL OFL) and web-loadable
  SF.fontPairs = {
    outfit:   { name: '리포트 산세리프', head: "'Outfit','Pretendard'", body: "'Pretendard'", hw: 700, bw: 400, track: -0.03, pptHead: 'Pretendard', pptBody: 'Pretendard' },
    archivo:  { name: '스위스 그로테스크', head: "'Archivo','Pretendard'", body: "'Pretendard'", hw: 800, bw: 400, track: -0.03, pptHead: 'Pretendard', pptBody: 'Pretendard' },
    schibsted:{ name: '오피스 그로테스크', head: "'Schibsted Grotesk','Pretendard'", body: "'Pretendard'", hw: 700, bw: 400, track: -0.03, pptHead: 'Pretendard', pptBody: 'Pretendard' },
    modern:   { name: '모던 고딕', head: "'Pretendard'", body: "'Pretendard'", hw: 800, bw: 400, track: -0.04, pptHead: 'Pretendard', pptBody: 'Pretendard' },
    editorial:{ name: '에디토리얼 명조', head: "'Noto Serif KR'", body: "'Pretendard'", hw: 700, bw: 400, track: -0.035, pptHead: 'Noto Serif KR', pptBody: 'Pretendard', sz: 0.94 },
    report:   { name: '테크 리포트', head: "'IBM Plex Sans KR'", body: "'IBM Plex Sans KR'", hw: 700, bw: 400, track: -0.03, pptHead: 'IBM Plex Sans KR', pptBody: 'IBM Plex Sans KR' },
    grotesk:  { name: '그로테스크', head: "'Space Grotesk','Pretendard'", body: "'Pretendard'", hw: 700, bw: 400, track: -0.045, pptHead: 'Space Grotesk', pptBody: 'Pretendard' },
    luxe:     { name: '럭셔리 세리프', head: "'Playfair Display','Noto Serif KR'", body: "'Pretendard'", hw: 600, bw: 400, track: -0.02, pptHead: 'Playfair Display', pptBody: 'Pretendard', sz: 0.95 },
    impact:   { name: '임팩트 포스터', head: "'Black Han Sans','Pretendard'", body: "'Pretendard'", hw: 400, bw: 400, track: -0.02, pptHead: 'Black Han Sans', pptBody: 'Pretendard' },
    condensed:{ name: '컨덴스드', head: "'Bebas Neue','Black Han Sans'", body: "'Pretendard'", hw: 400, bw: 400, track: 0.01, upper: true, pptHead: 'Bebas Neue', pptBody: 'Pretendard' },
    soft:     { name: '부드러운 명조', head: "'Gowun Batang'", body: "'Gowun Dodum'", hw: 700, bw: 400, track: -0.03, pptHead: 'Gowun Batang', pptBody: 'Gowun Dodum', sz: 0.94 },
    classic:  { name: '클래식 명조', head: "'Hahmlet'", body: "'Pretendard'", hw: 700, bw: 400, track: -0.04, pptHead: 'Hahmlet', pptBody: 'Pretendard', sz: 0.94 },
    playful:  { name: '플레이풀', head: "'Jua'", body: "'Gowun Dodum'", hw: 400, bw: 400, track: -0.01, pptHead: 'Jua', pptBody: 'Gowun Dodum' },
    poster:   { name: '두께감 고딕', head: "'Do Hyeon'", body: "'Pretendard'", hw: 400, bw: 400, track: -0.01, pptHead: 'Do Hyeon', pptBody: 'Pretendard' },
    serifLight:{ name: '가는 명조', head: "'Noto Serif KR'", body: "'Pretendard'", hw: 400, bw: 400, track: -0.03, pptHead: 'Noto Serif KR', pptBody: 'Pretendard', sz: 0.94 },
    light:    { name: '고딕 라이트', head: "'Pretendard'", body: "'Pretendard'", hw: 300, bw: 400, track: -0.05, pptHead: 'Pretendard Light', pptBody: 'Pretendard' }
  };

  /* Moods = whole visual systems. bg lists reference SF.bgKinds; decor lists reference SF.decorKinds. */
  SF.moods = {
    report:    { name: '리포트', desc: '흰 바탕·컬러 밴드·큰 수치 (기본 추천)', safe: true, radius: 6, card: 'fill', kicker: 'plain', light: ['solid', 'solid', 'bandTop'], dark: ['solid'], brand: ['solid'], soft: ['solid'], decor: ['none'], cover: 'brand', section: 'brand', pair: ['federation', 'outfit'] },
    swiss:     { name: '스위스', desc: '엄격한 왼쪽 정렬·굵은 룰·시그널 컬러', safe: true, radius: 0, card: 'rule', kicker: 'plain', light: ['solid', 'ruleTop'], dark: ['solid'], brand: ['solid'], soft: ['solid'], decor: ['none'], cover: 'light', section: 'dark', pair: ['signal', 'archivo'] },
    office:    { name: '오피스', desc: '스톤 바탕·흰 패널·정돈된 표', safe: true, radius: 4, card: 'panel', kicker: 'plain', light: ['solid'], dark: ['solid'], brand: ['solid'], soft: ['solid'], decor: ['none'], cover: 'light', section: 'dark', pair: ['stone', 'schibsted'] },
    minimal:   { name: '미니멀', desc: '여백·헤어라인 중심', radius: 0, card: 'line', kicker: 'text', light: ['solid', 'solid', 'grain'], dark: ['solid', 'vignette'], brand: ['solid'], soft: ['solid'], decor: ['rule', 'corner', 'none'], cover: 'light', section: 'dark', pair: ['mono', 'modern'] },
    editorial: { name: '에디토리얼', desc: '종이 질감·명조·굵은 숫자', radius: 0, card: 'rule', kicker: 'index', light: ['grain', 'grain', 'paperband'], dark: ['grain', 'vignette'], brand: ['grain'], soft: ['grain'], decor: ['rule', 'numeral', 'frame'], cover: 'light', section: 'brand', pair: ['sand', 'editorial'] },
    bold:      { name: '볼드 블록', desc: '컬러 블록·큰 타이포', radius: 0, card: 'fill', kicker: 'pill', light: ['solid', 'blockR', 'blockB'], dark: ['solid', 'blockR'], brand: ['solid', 'stripes'], soft: ['solid'], decor: ['blocks', 'circleBig', 'bar'], cover: 'brand', section: 'brand', pair: ['orange', 'impact'] },
    gradient:  { name: '그라데이션', desc: '오로라·메시 그라데이션', radius: 22, card: 'glass', kicker: 'pill', light: ['aurora', 'mesh', 'softLinear', 'glowCorner'], dark: ['aurora', 'mesh', 'glowCorner'], brand: ['duo', 'mesh'], soft: ['aurora', 'softLinear'], decor: ['rings', 'none', 'orbs'], cover: 'dark', section: 'brand', pair: ['vibe', 'modern'] },
    tech:      { name: '테크 다크', desc: '그리드·글로우·모노 라벨', radius: 10, card: 'outline', kicker: 'mono', light: ['grid', 'dots', 'solid'], dark: ['gridDark', 'glowCorner', 'dotsDark'], brand: ['duo', 'gridDark'], soft: ['grid'], decor: ['plus', 'brackets', 'none'], cover: 'dark', section: 'dark', pair: ['mint', 'grotesk'] },
    soft:      { name: '소프트 파스텔', desc: '파스텔·둥근 모서리·블롭', radius: 26, card: 'fill', kicker: 'pill', light: ['blobs', 'softLinear', 'solid'], dark: ['blobs', 'solid'], brand: ['blobs', 'duo'], soft: ['blobs', 'solid'], decor: ['blobsShape', 'dotsCluster', 'none'], cover: 'soft', section: 'brand', pair: ['peach', 'soft'] },
    corporate: { name: '코퍼레이트', desc: '신뢰감 있는 정돈된 구성', radius: 8, card: 'fill', kicker: 'line', light: ['solid', 'topband', 'sidebar'], dark: ['solid', 'softLinearDark'], brand: ['solid', 'duo'], soft: ['solid'], decor: ['bar', 'corner', 'none'], cover: 'dark', section: 'brand', pair: ['research', 'report'] },
    playful:   { name: '플레이풀', desc: '도트·원형·스티커', radius: 30, card: 'fill', kicker: 'pill', light: ['dots', 'solid', 'blobs'], dark: ['dotsDark', 'solid'], brand: ['dots', 'solid'], soft: ['dots', 'solid'], decor: ['circles', 'dotsCluster', 'sparkle'], cover: 'brand', section: 'soft', pair: ['coral', 'playful'] },
    luxe:      { name: '럭스', desc: '딥톤·골드 라인·세리프', radius: 0, card: 'outline', kicker: 'line', light: ['grain', 'solid'], dark: ['vignette', 'grain'], brand: ['vignette'], soft: ['grain'], decor: ['frame', 'rule', 'arch'], cover: 'dark', section: 'dark', pair: ['gold', 'luxe'] },
    magazine:  { name: '매거진', desc: '대비 큰 헤드라인·분할 화면', radius: 0, card: 'rule', kicker: 'index', light: ['solid', 'splitV', 'grain'], dark: ['solid', 'splitV'], brand: ['solid'], soft: ['solid'], decor: ['numeral', 'rule', 'bar'], cover: 'brand', section: 'dark', pair: ['mono', 'grotesk'] },
    nordic:    { name: '노르딕', desc: '밝은 회색·둥근 카드·차분한 그린', safe: true, radius: 14, card: 'fill', kicker: 'plain', light: ['solid', 'softLinear'], dark: ['solid'], brand: ['solid'], soft: ['solid'], decor: ['none', 'dotsCluster'], cover: 'soft', section: 'brand', pair: ['sage', 'modern'] },
    clean:     { name: '클린 블루', desc: '흰 바탕·하늘색 포인트·가는 선', safe: true, radius: 10, card: 'outline', kicker: 'line', light: ['solid', 'softLinear'], dark: ['solid'], brand: ['solid'], soft: ['solid'], decor: ['none', 'corner'], cover: 'light', section: 'brand', pair: ['sky', 'modern'] },
    paperNote: { name: '페이퍼 노트', desc: '종이 질감·명조·번호 라벨', radius: 0, card: 'line', kicker: 'index', light: ['grain', 'paperband'], dark: ['grain'], brand: ['grain'], soft: ['grain'], decor: ['rule', 'corner'], cover: 'light', section: 'soft', pair: ['paper', 'classic'] },
    heritage:  { name: '헤리티지', desc: '버건디·세리프·액자 라인', radius: 0, card: 'outline', kicker: 'line', light: ['grain', 'solid'], dark: ['vignette', 'grain'], brand: ['grain'], soft: ['grain'], decor: ['frame', 'rule'], cover: 'brand', section: 'dark', pair: ['burgundy', 'classic'] },
    earth:     { name: '어스 톤', desc: '테라코타·아치·부드러운 블롭', radius: 20, card: 'fill', kicker: 'text', light: ['solid', 'blobs', 'grain'], dark: ['grain', 'solid'], brand: ['solid'], soft: ['blobs', 'solid'], decor: ['arch', 'blobsShape', 'none'], cover: 'soft', section: 'brand', pair: ['terra', 'modern'] },
    pop:       { name: '팝 컬러', desc: '선명한 핑크·큰 원·스파클', radius: 18, card: 'fill', kicker: 'pill', light: ['solid', 'blockR', 'dots'], dark: ['solid', 'dotsDark'], brand: ['solid', 'stripes'], soft: ['solid', 'dots'], decor: ['circleBig', 'sparkle', 'circles'], cover: 'brand', section: 'brand', pair: ['pink', 'poster'] },
    neon:      { name: '네온 나이트', desc: '다크 그리드·보라 글로우·모노 라벨', radius: 12, card: 'outline', kicker: 'mono', light: ['grid', 'solid'], dark: ['gridDark', 'glowCorner'], brand: ['duo', 'gridDark'], soft: ['grid'], decor: ['plus', 'rings', 'none'], cover: 'dark', section: 'dark', pair: ['violet', 'grotesk'] },
    blueprint: { name: '블루프린트', desc: '코발트 그리드·도면 브래킷', radius: 0, card: 'outline', kicker: 'mono', light: ['grid', 'solid'], dark: ['gridDark', 'solid'], brand: ['gridDark', 'solid'], soft: ['grid'], decor: ['brackets', 'plus'], cover: 'brand', section: 'brand', pair: ['cobalt', 'archivo'] },
    dawn:      { name: '새벽 그라데이션', desc: '피치·바이올렛 그라데이션·유리 카드', radius: 18, card: 'glass', kicker: 'pill', light: ['softLinear', 'aurora'], dark: ['softLinearDark', 'aurora'], brand: ['duo'], soft: ['softLinear', 'aurora'], decor: ['orbs', 'none'], cover: 'dark', section: 'brand', pair: ['peach', 'outfit'] },
    poster:    { name: '포스터', desc: '레몬·블랙 대비·두꺼운 헤드라인', radius: 0, card: 'fill', kicker: 'pill', light: ['solid', 'blockB'], dark: ['solid'], brand: ['solid', 'stripes'], soft: ['solid'], decor: ['bar', 'blocks', 'numeral'], cover: 'brand', section: 'dark', pair: ['lemon', 'impact'] },
    whitespace:{ name: '여백 에디토리얼', desc: '넓은 여백·가는 명조·헤어라인 (포트폴리오)', radius: 0, card: 'line', kicker: 'index', light: ['solid', 'grain'], dark: ['solid'], brand: ['solid'], soft: ['solid'], decor: ['none', 'rule'], cover: 'light', section: 'light', space: 0.84, tsz: 0.92, pair: ['gallery', 'serifLight'] },
    consult:   { name: '컨설팅 네이비', desc: '네이비·샌드·흰 패널, 차분한 보고', safe: true, radius: 8, card: 'panel', kicker: 'plain', light: ['solid', 'softLinear'], dark: ['solid'], brand: ['solid'], soft: ['solid'], decor: ['none'], cover: 'dark', section: 'brand', pair: ['navySand', 'modern'] },
    fresh:     { name: '프레시 스타트업', desc: '아쿠아·옐로·둥근 카드, 밝은 피치', radius: 20, card: 'fill', kicker: 'pill', light: ['solid', 'glowCorner', 'blobs'], dark: ['solid', 'glowCorner'], brand: ['solid'], soft: ['solid', 'blobs'], decor: ['none', 'circleBig'], cover: 'brand', section: 'soft', pair: ['aqua', 'outfit'] },
    inkMono:   { name: '잉크 모노', desc: '흑백 고대비·그리드·모노 라벨', radius: 0, card: 'outline', kicker: 'mono', light: ['solid', 'grid'], dark: ['solid', 'gridDark'], brand: ['solid'], soft: ['solid'], decor: ['none', 'plus'], cover: 'dark', section: 'dark', pair: ['mono', 'grotesk'] },
    warmPaper: { name: '따뜻한 종이', desc: '종이 질감·부드러운 명조·아치', radius: 12, card: 'fill', kicker: 'plain', light: ['grain', 'solid'], dark: ['solid', 'grain'], brand: ['solid'], soft: ['grain', 'solid'], decor: ['none', 'arch'], cover: 'soft', section: 'soft', pair: ['sand', 'soft'] },
    dataNight: { name: '데이터 나이트', desc: '딥 블루·시안 글로우·숫자 강조', radius: 10, card: 'outline', kicker: 'mono', light: ['solid', 'dots'], dark: ['solid', 'glowCorner', 'gridDark'], brand: ['solid'], soft: ['solid'], decor: ['none', 'orbs'], cover: 'dark', section: 'dark', pair: ['cobaltNight', 'report'] },
    plumPop:   { name: '플럼 팝', desc: '플럼·피치·둥근 블롭, 발랄한 브랜드', radius: 22, card: 'fill', kicker: 'pill', light: ['softLinear', 'solid', 'blobs'], dark: ['solid', 'aurora'], brand: ['solid'], soft: ['solid', 'softLinear'], decor: ['none', 'blobsShape'], cover: 'brand', section: 'brand', pair: ['plum', 'modern'] },
    graphite:  { name: '그래파이트', desc: '짙은 회색·라임 포인트·단단한 그리드', safe: true, radius: 4, card: 'fill', kicker: 'text', light: ['solid'], dark: ['solid', 'softLinearDark'], brand: ['solid'], soft: ['solid'], decor: ['none', 'corner'], cover: 'dark', section: 'dark', pair: ['graphite', 'schibsted'] },
    atelier:   { name: '아틀리에', desc: '흰 여백·작은 산세리프·사진 중심', radius: 0, card: 'line', kicker: 'text', light: ['solid'], dark: ['solid'], brand: ['solid'], soft: ['solid'], decor: ['none', 'corner'], cover: 'light', section: 'dark', space: 0.86, tsz: 0.9, pair: ['mono', 'light'] }
  };

  SF.tones = { auto: '자동', light: '라이트', soft: '소프트', dark: '다크', brand: '브랜드' };

  /* Resolve color roles for a tone. Every role is a hex string so PPTX export can use it. */
  SF.colors = function (palette, tone) {
    const p = (typeof palette === 'string' ? SF.palettes[palette] : palette) || SF.palettes.federation;
    let bg, ink;
    if (tone === 'dark') { bg = p.dark.bg; ink = p.dark.ink; }
    else if (tone === 'brand') { bg = p.accent; ink = SF.isDark(p.accent) ? '#FFFFFF' : SF.mix(p.light.ink, '#000000', 0.3); if (SF.contrast(ink, bg) < 4.5) ink = SF.ensure(ink, bg, 4.5); }
    else if (tone === 'soft') { bg = SF.mix(p.light.bg, p.accent3 || p.accent, 0.28); ink = p.light.ink; }
    else { bg = p.light.bg; ink = p.light.ink; }
    const darkBg = SF.isDark(bg);
    const muted = SF.ensure(SF.mix(ink, bg, 0.36), bg, 4.5);
    const line = SF.mix(ink, bg, 0.82);
    const surface = tone === 'brand' ? SF.mix(bg, darkBg ? '#FFFFFF' : '#000000', 0.1) : SF.mix(bg, darkBg ? '#FFFFFF' : (tone === 'soft' ? '#FFFFFF' : p.accent3 || ink), darkBg ? 0.07 : (tone === 'soft' ? 0.6 : 0.16));
    const surface2 = SF.mix(bg, darkBg ? '#FFFFFF' : ink, darkBg ? 0.13 : 0.06);
    // accent that reads on this bg
    let hi = tone === 'brand' ? (SF.contrast(p.accent2, bg) > 2.6 ? p.accent2 : ink) : p.accent;
    hi = SF.ensure(hi, bg, 2.4);
    let hi2 = SF.ensure(tone === 'brand' ? ink : p.accent2, bg, 1.6);
    if (SF.contrast(hi2, bg) < 1.6 || hi2 === hi) hi2 = SF.mix(hi, ink, 0.45);
    const onHi = SF.contrast('#FFFFFF', hi) >= 3 ? '#FFFFFF' : SF.mix(ink, '#000000', 0.4);
    const series = [hi, hi2, SF.ensure(p.accent3, bg, 1.5), SF.mix(hi, bg, 0.45), muted, SF.mix(hi2, bg, 0.5)];
    return { tone, bg, ink, muted, line, surface, surface2, hi, hi2, onHi, a1: p.accent, a2: p.accent2, a3: p.accent3, series, darkBg };
  };


  /* ---------- 이미지에서 색 조합 만들기 ---------- */
  const toHsl = hex => {
    const [r, g, b] = SF.hex2rgb(hex).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) return [0, 0, l];
    const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
  };
  const fromHsl = (h, s, l) => {
    const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return SF.rgb2hex(f(0) * 255, f(8) * 255, f(4) * 255);
  };
  const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
  SF.toHsl = toHsl; SF.fromHsl = fromHsl;

  // 이미지 → 대표 색 (k-평균, 비중 순)
  SF.extractColors = function (imgEl, k) {
    k = k || 7;
    const S = 80, sc = Math.min(1, S / Math.max(imgEl.naturalWidth || imgEl.width, imgEl.naturalHeight || imgEl.height));
    const w = Math.max(1, Math.round((imgEl.naturalWidth || imgEl.width) * sc)), h = Math.max(1, Math.round((imgEl.naturalHeight || imgEl.height) * sc));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(imgEl, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, px = [];
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) px.push([d[i], d[i + 1], d[i + 2]]);
    if (!px.length) return [];
    // 초기 중심: 밝기 순으로 고르게
    const sorted = px.slice().sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
    let cen = Array.from({ length: k }, (_, i) => sorted[Math.floor((i + 0.5) / k * sorted.length)].slice());
    let lab = new Array(px.length).fill(0);
    for (let it = 0; it < 12; it++) {
      const sum = cen.map(() => [0, 0, 0, 0]);
      px.forEach((p, i) => {
        let best = 0, bd = 1e9;
        cen.forEach((c, j) => { const dd = (p[0] - c[0]) ** 2 * 0.3 + (p[1] - c[1]) ** 2 * 0.59 + (p[2] - c[2]) ** 2 * 0.11; if (dd < bd) { bd = dd; best = j; } });
        lab[i] = best; const s = sum[best]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++;
      });
      cen = sum.map((s, j) => s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : cen[j]);
    }
    const cnt = cen.map(() => 0); lab.forEach(j => cnt[j]++);
    return cen.map((c, j) => { const hex = SF.rgb2hex(c[0], c[1], c[2]), [hh, ss, ll] = toHsl(hex); return { hex, share: cnt[j] / px.length, h: hh, s: ss, l: ll }; })
      .filter(c => c.share > 0.004).sort((a, b) => b.share - a.share);
  };

  // 대표 색 → 색 조합 3안 + 비슷한 기존 조합
  SF.palettesFromColors = function (cols) {
    if (!cols.length) return { options: [], similar: [] };
    const vivid = cols.filter(c => c.s > 0.28 && c.l > 0.18 && c.l < 0.82).sort((a, b) => (b.s * Math.sqrt(b.share)) - (a.s * Math.sqrt(a.share)));
    const darkest = cols.slice().sort((a, b) => a.l - b.l)[0], lightest = cols.slice().sort((a, b) => b.l - a.l)[0];
    const dom = cols[0];
    const acc = vivid[0] || { hex: fromHsl(dom.h, Math.max(0.45, dom.s), 0.45), h: dom.h, s: Math.max(0.45, dom.s), l: 0.45 };
    // 두 번째 포인트: 이미지 안의 다른 색(채도 있는 어두운 색 포함)을 먼저, 없을 때만 보색
    const cand = cols.filter(c => c.s > 0.18 && c.l > 0.1 && c.l < 0.86 && c.hex !== acc.hex).sort((a, b) => (b.s * Math.sqrt(b.share)) - (a.s * Math.sqrt(a.share)));
    const acc2c = cand.find(c => hueGap(c.h, acc.h) > 60) || cand.find(c => hueGap(c.h, acc.h) > 20 || Math.abs(c.l - acc.l) > 0.25) || null;
    const acc2 = acc2c ? acc2c.hex : fromHsl((acc.h + 150) % 360, Math.min(0.75, acc.s + 0.1), 0.52);
    const normAcc = h => { const [hh, ss, ll] = toHsl(h); return fromHsl(hh, Math.min(0.9, ss), Math.max(0.3, Math.min(0.58, ll))); };
    const inkBase = darkest.l < 0.3 ? darkest.hex : fromHsl(acc.h, 0.35, 0.14);
    const ink = SF.mix(inkBase, '#000000', 0.35), darkBg = SF.mix(inkBase, '#000000', 0.5);
    const paper = SF.mix(lightest.l > 0.75 ? lightest.hex : '#FFFFFF', '#FFFFFF', 0.82);
    const mk = (name, lb, li, db, di, a1, a2, a3) => [name, lb, SF.ensure(li, lb, 9), db, SF.ensure(di, db, 9), a1, a2, a3];
    const A = normAcc(acc.hex), A2 = normAcc(acc2);
    const [ah, as] = toHsl(A);
    const options = [
      { id: 'img-pure', label: '이미지 그대로', why: '사진에서 가장 눈에 띄는 색을 포인트로 씀', pal: mk('이미지 · 그대로', '#FFFFFF', ink, darkBg, '#F5F5F3', A, A2, SF.mix(A, '#FFFFFF', 0.86)) },
      { id: 'img-calm', label: '차분하게', why: '채도를 낮추고 사진의 밝은 색을 바탕으로 씀. 보고·제안서에 무난함', pal: mk('이미지 · 차분하게', paper, ink, darkBg, SF.mix(paper, '#FFFFFF', 0.5), fromHsl(ah, Math.min(0.5, as * 0.7), 0.4), SF.mix(A2, '#808080', 0.35), SF.mix(paper, A, 0.12)) },
      { id: 'img-bold', label: '대비 강하게', why: '어두운 색을 바탕으로, 포인트 두 색의 대비를 키움. 발표·마케팅용', pal: mk('이미지 · 대비 강하게', '#FFFFFF', SF.mix(darkBg, '#000000', 0.2), SF.mix(darkBg, '#000000', 0.25), '#FFFFFF', A2, A, SF.mix(A2, '#FFFFFF', 0.8)) }
    ];
    // 비슷한 기존 조합: 포인트 색 거리 + 바탕 밝기
    const dist = (h1, h2) => { const a = SF.hex2rgb(h1), b = SF.hex2rgb(h2); return Math.sqrt((a[0] - b[0]) ** 2 * 0.3 + (a[1] - b[1]) ** 2 * 0.59 + (a[2] - b[2]) ** 2 * 0.11); };
    const similar = Object.values(SF.palettes).filter(p => !p.custom).map(p => ({ id: p.id, d: Math.min(dist(p.accent, A), dist(p.accent2, A) + 12) + dist(p.accent2, A2) * 0.35 })).sort((a, b) => a.d - b.d).slice(0, 4).map(x => x.id);
    return { options, similar, colors: cols };
  };
  // 덱에 저장된 사용자 색 조합 등록
  SF.registerPalettes = function (map) {
    for (const [id, a] of Object.entries(map || {})) {
      if (!Array.isArray(a) || a.length < 8) continue;
      SF.palettes[id] = { id, name: a[0], light: { bg: a[1], ink: a[2] }, dark: { bg: a[3], ink: a[4] }, accent: a[5], accent2: a[6], accent3: a[7], custom: true };
    }
  };

  SF.defaultTheme = function () {
    return { mood: 'report', palette: 'federation', fonts: 'outfit', decor: 1, footer: true, footerText: '', density: 'normal', numbering: true, rhythm: true };
  };

  /* ---------------- 테마: 서체 따로 고르기 · 내 테마 추출 · 테마 정보 ---------------- */
  // 제목·본문 서체를 따로 고를 때 쓰는 목록 (모두 웹에서 불러오는 무료 서체)
  SF.headFaces = {
    pretendard: { name: '프리텐다드', css: "'Pretendard'", ppt: 'Pretendard', hw: 800, track: -0.04 },
    outfit: { name: 'Outfit + 프리텐다드', css: "'Outfit','Pretendard'", ppt: 'Pretendard', hw: 700, track: -0.03 },
    archivo: { name: 'Archivo + 프리텐다드', css: "'Archivo','Pretendard'", ppt: 'Pretendard', hw: 800, track: -0.03 },
    plex: { name: 'IBM Plex Sans KR', css: "'IBM Plex Sans KR'", ppt: 'IBM Plex Sans KR', hw: 700, track: -0.03, sz: 0.92 },
    notoSerif: { name: '노토 세리프', css: "'Noto Serif KR'", ppt: 'Noto Serif KR', hw: 700, track: -0.035, sz: 0.94 },
    hahmlet: { name: '함렛', css: "'Hahmlet'", ppt: 'Hahmlet', hw: 700, track: -0.04, sz: 0.94 },
    gowunBatang: { name: '고운바탕', css: "'Gowun Batang'", ppt: 'Gowun Batang', hw: 700, track: -0.03, sz: 0.94 },
    blackHan: { name: '검은고딕', css: "'Black Han Sans','Pretendard'", ppt: 'Black Han Sans', hw: 400, track: -0.02 },
    doHyeon: { name: '도현', css: "'Do Hyeon'", ppt: 'Do Hyeon', hw: 400, track: -0.01 },
    jua: { name: '주아', css: "'Jua'", ppt: 'Jua', hw: 400, track: -0.01 }
  };
  SF.bodyFaces = {
    pretendard: { name: '프리텐다드', css: "'Pretendard'", ppt: 'Pretendard' },
    plex: { name: 'IBM Plex Sans KR', css: "'IBM Plex Sans KR'", ppt: 'IBM Plex Sans KR' },
    gowunDodum: { name: '고운돋움', css: "'Gowun Dodum'", ppt: 'Gowun Dodum' },
    notoSerif: { name: '노토 세리프', css: "'Noto Serif KR'", ppt: 'Noto Serif KR' }
  };
  // 서체 조합 + (있으면) 제목·본문 서체 지정을 합친 실제 서체
  SF.effectiveFonts = function (th, slideFonts) {
    const fp = Object.assign({}, SF.fontPairs[slideFonts || th.fonts] || SF.fontPairs.modern);
    const h = th.headFont && SF.headFaces[th.headFont], b = th.bodyFont && SF.bodyFaces[th.bodyFont];
    if (h) Object.assign(fp, { head: h.css, pptHead: h.ppt, hw: h.hw, track: h.track, upper: false, sz: h.sz || 1 });
    if (b) Object.assign(fp, { body: b.css, pptBody: b.ppt });
    if (h || b) fp.name = (h ? h.name : fp.pptHead) + ' · ' + (b ? b.name : fp.pptBody);
    return fp;
  };

  // 내 테마로 저장되는 덱 전체 규칙 (내용·장표별 설정은 제외)
  SF.themeKeys = ['mood', 'palette', 'fonts', 'headFont', 'bodyFont', 'baseTone', 'density', 'tsz', 'titleStyle', 'kicker', 'card', 'radius', 'frame', 'show', 'decor', 'footer', 'footerText', 'rhythm', 'numbering', 'numPos', 'numFmt', 'srcPos', 'roles', 'bands', 'accentLines'];
  SF.extractTheme = function (th, name) {
    const t = {};
    SF.themeKeys.forEach(k => { if (th[k] !== undefined) t[k] = JSON.parse(JSON.stringify(th[k])); });
    const pal = SF.palettes[th.palette], palettes = {};
    if (pal && pal.custom) palettes[pal.id] = [pal.name, pal.light.bg, pal.light.ink, pal.dark.bg, pal.dark.ink, pal.accent, pal.accent2, pal.accent3];
    return { format: 'slideform-theme', version: 1, id: 'th-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: (name || '내 테마').trim().slice(0, 40), created: new Date().toISOString(), theme: t, palettes };
  };
  SF.isThemeRecord = o => !!(o && o.format === 'slideform-theme' && o.theme && typeof o.theme === 'object');
  // 저장한 테마를 덱에 적용: 테마 규칙만 바꾸고 내용·장표별 설정·브리프는 그대로 둠
  SF.applyThemeRecord = function (deck, rec) {
    const th = deck.theme;
    SF.themeKeys.forEach(k => { delete th[k]; });
    Object.assign(th, SF.defaultTheme(), JSON.parse(JSON.stringify(rec.theme)));
    if (!SF.moods[th.mood]) th.mood = 'report';
    if (!SF.fontPairs[th.fonts]) th.fonts = 'outfit';
    if (rec.palettes && Object.keys(rec.palettes).length) {
      th.customPalettes = Object.assign({}, th.customPalettes, rec.palettes);
      SF.registerPalettes(rec.palettes);
    }
    if (!SF.palettes[th.palette]) th.palette = 'federation';
    th.themeName = rec.name; th.themeSig = SF.themeSig(th);
  };
  SF.themeSig = th => JSON.stringify(SF.themeKeys.map(k => th[k] === undefined ? null : th[k]));

  // 테마 정보: 실제로 쓰이는 값(색 코드·대비·서체·크기 규칙)을 한 번에 보여 줌
  SF.themeSpec = function (th) {
    const fp = SF.effectiveFonts(th), mood = SF.moods[th.mood] || {}, pal = SF.palettes[th.palette] || {};
    const tone = t => SF.colors(th.palette, t);
    const L = tone('light'), D = tone('dark');
    const ratio = (a, b) => Math.round(SF.contrast(a, b) * 10) / 10;
    const radius = th.radius && th.radius !== 'auto' ? ({ square: 0, round: 12, pill: 26 }[th.radius]) : mood.radius;
    return {
      style: mood.name || th.mood, palette: pal.name || th.palette,
      colors: [
        ['밝은 바탕', L.bg], ['밝은 바탕 글자', L.ink], ['어두운 바탕', D.bg], ['어두운 바탕 글자', D.ink],
        ['포인트', pal.accent], ['보조', pal.accent2], ['연한 색', pal.accent3]
      ],
      contrast: [
        ['밝은 바탕 · 글자', ratio(L.bg, L.ink)], ['어두운 바탕 · 글자', ratio(D.bg, D.ink)], ['밝은 바탕 · 포인트', ratio(L.bg, pal.accent || L.hi)]
      ],
      fonts: { head: fp.pptHead, headWeight: fp.hw, body: fp.pptBody, track: fp.track },
      textScale: Math.round((+th.tsz || 1) * 100), density: SF.densityKinds ? (SF.densityKinds[th.density || 'normal'] || '').split(' ·')[0] : th.density,
      radius: radius == null ? '-' : radius + 'px'
    };
  };
})();
