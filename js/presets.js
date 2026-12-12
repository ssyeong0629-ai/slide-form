/* Slide Form — purpose presets, outline → deck, delivery checks */
(function () {
  const SF = window.SF;
  const sample = id => SF.clone((SF.layouts[id] || {}).sample || {});
  SF.newSlide = function (layout, content) {
    return { id: SF.uid(), layout, variant: 'auto', tone: 'auto', bg: 'auto', decor: 'auto', mix: 0, content: Object.assign(sample(layout), SF.clone(content || {})) };
  };

  // [layout, content overrides]
  SF.presets = {
    proposal: { name: '사업 제안서', desc: '문제 → 해법 → 실행 → 결정', mood: 'report', palette: 'federation', fonts: 'outfit', slides: [
      ['cover', { kicker: '사업 제안', title: '고객 이탈을 30% 줄이는 온보딩 개편 제안', subtitle: '첫 30일 경험을 다시 설계하는 3개월 프로젝트', meta: '2026. 12  ·  전략기획팀' }],
      ['statement', { kicker: '결론', title: '첫 주 경험을 바꾸면 재구매율이 오릅니다.', body: '이탈 고객의 64%가 가입 후 7일 안에 떠났습니다.' }],
      ['agenda'], ['section', { number: '01', kicker: '문제', title: '왜 고객은 첫 주에 떠나는가', body: '데이터와 인터뷰로 확인한 이탈 원인' }],
      ['stats', { kicker: '현황', source: '내부 이용 로그(2026. 1~9), 신규 가입자 n=48,210', title: '이탈은 가입 직후에 집중됩니다.', items: [{ value: '64%', title: '7일 내 이탈', body: '전체 이탈 고객 기준' }, { value: '2.3회', title: '첫 주 방문', body: '유지 고객은 6.1회' }, { value: '41%', title: '설정 미완료', body: '프로필 입력 단계' }] }],
      ['chart'], ['section', { number: '02', kicker: '해법', title: '첫 30일을 안내하는 온보딩', body: '세 가지 개편 방향' }],
      ['cards'], ['process'], ['compare'], ['roadmap'], ['table'], ['closing', { kicker: '다음 단계', title: '파일럿 범위를 함께 정해 주세요', body: '1월 둘째 주까지 결정하면 3월에 첫 결과를 공유합니다.' }]
    ] },
    ir: { name: 'IR 피치덱', desc: '투자자용 10~14장 표준 흐름', mood: 'swiss', palette: 'signal', fonts: 'archivo', slides: [
      ['cover', { kicker: 'Series A', title: '중소기업의 디자인 업무를 자동화하는 플랫폼', subtitle: '누구나 브랜드에 맞는 자료를 10분 안에', meta: '2026 투자 설명 자료' }],
      ['statement', { kicker: '문제', title: '중소기업 마케터는 자료 제작에 주 11시간을 씁니다.', body: '전문 디자이너가 없는 팀은 같은 작업을 매번 처음부터 반복합니다.' }],
      ['textImage', { kicker: '해법', title: '브랜드 키트 한 번으로 모든 자료를 일관되게', body: '로고와 색, 서체를 등록하면 문서·발표·SNS 이미지가 자동으로 맞춰집니다.' }],
      ['bigNumber', { kicker: '시장', stat: '4.2조 원', title: '국내 B2B 디자인 툴 시장 규모', body: '2030년까지 연평균 14% 성장 전망(업계 추정)' }],
      ['dashboard'], ['features'], ['compare', { title: '기존 방식과의 차이', items: [{ title: '외주 디자인', body: '건당 2~5일 소요\n수정마다 추가 비용\n브랜드 일관성 낮음' }, { title: '우리 플랫폼', body: '10분 안에 완성\n월 구독으로 무제한\n브랜드 키트 자동 적용' }] }],
      ['pricing'], ['timeline'], ['team'], ['funnel', { kicker: '투자금 사용', title: '투자금 30억 원 사용 계획', items: [{ value: '45%', title: '제품 개발', body: 'AI 편집 기능' }, { value: '30%', title: '마케팅', body: '중소기업 채널 확대' }, { value: '15%', title: '해외 진출', body: '일본 시장' }, { value: '10%', title: '운영', body: '보안 인증' }] }],
      ['closing', { variant: 2 }]
    ] },
    company: { name: '회사 소개서', desc: '비전 · 사업 · 연혁 · 고객', mood: 'office', palette: 'stone', fonts: 'schibsted', slides: [
      ['cover', { kicker: '회사 소개', title: '가치를 만들고 미래를 잇는 디자인 파트너', subtitle: '브랜드 전략부터 공간 경험까지', meta: 'SLIDE FORM STUDIO  ·  2026' }],
      ['profile', { kicker: '대표 인사', title: '김미리', subtitle: '대표이사', body: '좋은 디자인은 고객의 다음 행동을 바꿉니다. 저희는 그 변화를 숫자로 증명합니다.' }],
      ['statement', { kicker: '비전', title: '모든 브랜드가 자기 언어로 말하도록 돕습니다.' }],
      ['cards', { kicker: '사업 영역', title: '세 가지 핵심 사업' }], ['timeline'], ['stats'], ['gallery'], ['logos'], ['team'], ['closing']
    ] },
    research: { name: '리서치 발표', desc: '질문 → 방법 → 발견 → 제안', mood: 'report', palette: 'teal', fonts: 'outfit', slides: [
      ['cover', { kicker: '디자인 리서치', title: '1인 가구는 왜 장보기 앱을 지우는가', subtitle: '사용자 18명 인터뷰와 설문 420건 분석', meta: '2026. 12  ·  UX 리서치팀' }],
      ['statement', { kicker: '핵심 발견', title: '문제는 가격이 아니라 소분 단위였습니다.' }],
      ['process', { kicker: '조사 설계', title: '세 단계로 조사했습니다.', items: [{ title: '관찰', body: '마트 동행 관찰 6회' }, { title: '인터뷰', body: '심층 인터뷰 18명' }, { title: '설문', body: '온라인 설문 420건' }] }],
      ['bigNumber'], ['chart', { variant: 2, kicker: '설문 결과', title: '삭제 이유의 절반은 소분 단위', chart: { type: 'donut', labels: ['소분 단위', '배송비', '가격', '기타'], series: [{ name: '응답', values: [48, 22, 18, 12] }] }, items: [{ title: '소분 단위 48%', body: '한 번에 먹기 어려운 양' }, { title: '배송비 22%', body: '최소 주문 금액 부담' }] }],
      ['quote'], ['compare', { kicker: '인사이트', title: '관찰과 해석 구분', items: [{ title: '관찰한 사실', body: '장바구니에 담았다가 삭제하는 행동 반복\n1인분 상품 검색 후 이탈' }, { title: '해석', body: '양이 많아 버리는 경험이 구매를 막음\n소분 선택권이 곧 신뢰' }] }],
      ['matrix', { variant: 1, kicker: '기회 영역', title: '어디에 먼저 집중할까', items: [{ value: '빠른 실행', title: '소분 옵션', body: '기존 상품에 1인분 선택 추가' }, { value: '우선 과제', title: '공동 구매', body: '이웃과 나눠 사는 기능' }, { value: '장기 과제', title: '구독 소분', body: '주간 맞춤 꾸러미' }, { value: '보류', title: '가격 할인', body: '효과 대비 비용 큼' }] }],
      ['closing', { kicker: '다음 단계', title: '소분 옵션 A/B 테스트를 제안합니다.', variant: 1 }]
    ] },
    portfolio: { name: '디자이너 포트폴리오', desc: '소개 · 대표작 · 과정 · 연락처', mood: 'whitespace', palette: 'gallery', fonts: 'serifLight', slides: [
      ['cover', { variant: 4, kicker: 'Portfolio 2026', title: 'Brand Experience Designer', subtitle: '공간과 화면을 잇는 브랜드 경험을 설계합니다.', meta: '김미리' }],
      ['profile'], ['agenda', { variant: 2, title: '대표 프로젝트', items: [{ title: '서울 라운지', body: '리테일' }, { title: '부산 쇼룸', body: '전시' }, { title: '제주 스테이', body: '호스피탈리티' }] }],
      ['section', { number: '01', title: '서울 라운지', body: '리테일 공간 브랜딩 · 2026' }], ['imageFull'], ['textImage'], ['process'], ['gallery'],
      ['section', { number: '02', title: '부산 쇼룸', body: '전시 공간 디자인 · 2025' }], ['gallery', { variant: 1 }], ['stats', { variant: 0, title: '프로젝트 성과' }],
      ['closing', { variant: 0, title: 'Thank you' }]
    ] },
    lecture: { name: '강의 · 교육', desc: '목표 → 개념 → 활동 → 정리', mood: 'playful', palette: 'coral', fonts: 'modern', slides: [
      ['cover', { kicker: '3주차 수업', title: '데이터로 토론하는 인포그래픽', subtitle: '표와 차트로 주장을 증명하는 방법', meta: '디지털 미디어 수업' }],
      ['bullets', { variant: 1, kicker: '오늘의 목표', title: '수업이 끝나면 할 수 있는 것', items: [{ title: '좋은 차트 고르기', body: '데이터 유형에 맞는 차트를 선택합니다.' }, { title: '근거 있는 주장', body: '숫자로 의견을 뒷받침합니다.' }, { title: '모둠 협업', body: '역할을 나눠 한 장을 완성합니다.' }] }],
      ['section', { number: '01', title: '차트의 기본', body: '무엇을 비교하는지 먼저 정하기' }],
      ['cards', { variant: 1, title: '세 가지 기본 차트', items: [{ title: '막대', body: '항목끼리 크기 비교', icon: 'chart-column' }, { title: '선', body: '시간에 따른 변화', icon: 'chart-line' }, { title: '원', body: '전체 중 비율', icon: 'chart-pie' }] }],
      ['chart', { variant: 1 }], ['process', { kicker: '모둠 활동', title: '활동 순서' }], ['faq'],
      ['statement', { title: '좋은 차트는 질문 하나에 답합니다.' }], ['closing', { title: '다음 시간까지', body: '모둠별 인포그래픽 초안을 공유 폴더에 올려 주세요.', variant: 1 }]
    ] },
    marketing: { name: '마케팅 플랜', desc: '목표 · 타깃 · 채널 · 일정 · KPI', mood: 'bold', palette: 'orange', fonts: 'impact', slides: [
      ['cover', { kicker: 'Marketing Plan', title: '2027 브랜드 캠페인 계획', subtitle: '20대 신규 고객 15만 명 확보', meta: '마케팅팀' }],
      ['bigNumber', { kicker: '목표', stat: '15만', title: '신규 가입자 목표', body: '2027년 상반기 기준' }],
      ['profile', { variant: 1, kicker: '타깃', title: '퇴근 후의 지수', subtitle: '27세 · 직장인 2년 차', body: '퇴근 후 1시간을 나를 위해 쓰고 싶지만 무엇부터 할지 모릅니다.' }],
      ['features'], ['funnel'], ['roadmap', { variant: 1 }], ['dashboard'], ['closing', { variant: 2, cta: '캠페인 승인 요청' }]
    ] },
    report: { name: '성과 보고서', desc: '요약 → 지표 → 분석 → 다음 분기', mood: 'swiss', palette: 'signal', fonts: 'archivo', slides: [
      ['cover', { kicker: '4분기 보고', title: '4분기 매출이 목표를 12% 넘었습니다.', subtitle: '신규 구독 상품이 성장을 이끌었습니다.', meta: '2026. 12  ·  경영지원팀' }],
      ['bullets', { kicker: '요약', title: '세 줄 요약' }], ['dashboard'], ['chart'], ['stats', { variant: 2, kicker: '목표 달성률', title: '부문별 달성률', items: [{ value: '112%', title: '매출', body: '목표 64억 원' }, { value: '96%', title: '신규 고객', body: '목표 1만 명' }, { value: '81%', title: '비용 절감', body: '목표 3억 원' }] }],
      ['table'], ['matrix'], ['roadmap'], ['closing', { title: '다음 분기 결정 사항', body: '구독 상품 가격 정책을 1월 회의에서 확정합니다.', variant: 1 }]
    ] },
    editorial: { name: '브랜드 · 에디토리얼', desc: '무드 · 장면 · 디테일', mood: 'editorial', palette: 'sand', fonts: 'editorial', slides: [
      ['cover', { variant: 2, kicker: 'Editorial 01', title: '브랜드와 장소', subtitle: '공간의 디테일로 브랜드를 읽는 화보', meta: '기획 · 촬영 · 편집' }],
      ['statement', { variant: 1, title: '장소가 먼저 말하게 둡니다.' }], ['imageFull'], ['textImage', { variant: 1 }], ['quote', { variant: 1 }], ['gallery', { variant: 2 }],
      ['text', { variant: 1 }], ['closing', { variant: 1, title: 'Credits', body: '기획 김미리  ·  촬영 박하늘  ·  편집 이도윤' }]
    ] },
    kickoff: { name: '프로젝트 킥오프', desc: '목표 · 범위 · 역할 · 일정', mood: 'corporate', palette: 'research', fonts: 'report', slides: [
      ['cover', { kicker: 'Kick-off', title: '웹사이트 리뉴얼 프로젝트', subtitle: '목표와 역할, 일정을 함께 맞추는 자리', meta: '2026. 12. 15' }],
      ['statement', { kicker: '목표', title: '3월까지 문의 전환율을 두 배로 높입니다.' }],
      ['compare', { variant: 0, kicker: '범위', title: '이번에 하는 일과 하지 않는 일', items: [{ title: '포함', body: '메인·서비스 페이지 개편\n문의 폼 개선\n디자인 시스템 정리' }, { title: '제외', body: '회원 기능\n다국어 지원\n결제 연동' }] }],
      ['team', { variant: 1 }], ['roadmap'], ['table'], ['faq', { title: '함께 정할 것' }], ['closing', { variant: 1, title: '시작합니다.' }]
    ] }
  };

  /* 마스터 템플릿 40장: 장표 추가의 18개 그룹을 한 번씩 이상 담음.
     같은 레이아웃이 다시 나오면 리듬 엔진이 다른 구성을 고름. */
  SF.presets = Object.assign({
    decision: { name: '리서치 기반 실행 제안', desc: '조사 근거에서 파일럿 승인까지', mood: 'swiss', palette: 'inkViolet', fonts: 'archivo', slides: [
      ['cover', { variant: '중심 제목과 하단 정보', tone: 'dark', bg: 'solid', kicker: '운영 개선 제안', title: '공유 작업실\n첫 예약 안내', subtitle: '이용 조건을 미리 안내하는 2주 파일럿', meta: '가상 사례 · 공유 작업실 운영팀' }],
      ['statement', { variant: '중심 메시지', tone: 'light', bg: 'solid', kicker: '핵심 제안', title: '첫 방문 조건을\n예약 첫 화면에 보여 줍니다.', body: '이용 조건을 미리 안내해 초행 이용자가 한 번에 예약을 마칠 수 있는지 확인합니다.' }],
      ['bullets', { variant: '중심 3열 요점', tone: 'light', bg: 'solid', kicker: '연구 질문', title: '첫 예약에서 어디서 멈추는가', items: [
        { title: '탐색', body: '이용 조건과 준비물을 어디서 찾는지 관찰' },
        { title: '판단', body: '예약 가능한지 이용자가 스스로 판단하는지 확인' },
        { title: '완료', body: '운영진의 도움 없이 예약을 마치는지 기록' }
      ] }],
      ['process', { variant: '중심 분할 단계', tone: 'light', bg: 'solid', kicker: '조사 설계', title: '신규 이용자 18명의\n첫 예약 과정을 관찰했습니다.', items: [
        { title: '과제', body: '모바일에서 첫 이용을 위한 예약 신청' },
        { title: '관찰', body: '화면 이동, 문의, 중단 여부를 기록' },
        { title: '분류', body: '예약 완료와 운영진 도움 여부를 별도로 집계' }
      ] }],
      ['stats', { variant: '중심 대표 지표', tone: 'light', bg: 'solid', kicker: '관찰 결과', title: '첫 예약 18건의 결과', source: '가상 관찰 데이터 · 신규 이용자 18명 · 중복 없는 결과 분류', items: [
        { value: '8명', title: '도움 없이 완료', body: '조건을 확인하고 예약까지 완료' },
        { value: '4명', title: '도움 받고 완료', body: '운영진 확인 후 예약 완료' },
        { value: '6명', title: '예약 중단', body: '관찰 중 신청을 마치지 않음' }
      ] }],
      ['chart', { variant: 1, tone: 'light', bg: 'solid', kicker: '문의·중단 사유', title: '10명 중 6명이 이용 조건 확인에 어려움을 겪었습니다.', source: '가상 관찰 데이터 · 도움 후 완료 4명과 중단 6명 · 주된 사유 1개', chart: {
        type: 'bar', unit: '명', highlightLabel: '이용 조건', labels: ['이용 조건', '예약 시간대', '기타'], series: [{ name: '이용자', values: [6, 3, 1] }]
      }, items: [] }],
      ['compare', { variant: '중심 2열 비교', tone: 'light', bg: 'solid', kicker: '관찰과 해석', title: '예약 전에 필요한 정보가 여러 화면에 흩어져 있습니다.', items: [
        { title: '관찰', body: '이용 조건을 확인하려고 예약 화면과 안내 페이지를 오갔습니다.' },
        { title: '해석', body: '첫 화면에서 이용 가능 여부를 판단할 수 있으면 왕복 탐색이 줄어들 수 있습니다.' }
      ] }],
      ['bullets', { variant: '중심 분할 목록', tone: 'brand', bg: 'solid', kicker: '개선 제안', title: '예약 첫 화면에서 확인할 세 가지', items: [
        { title: '누가 이용할 수 있는가', body: '이용 대상과 사전 교육 조건' },
        { title: '무엇을 가져와야 하는가', body: '신분 확인과 개인 준비물' },
        { title: '언제 이용할 수 있는가', body: '첫 이용자 예약 가능 시간' }
      ] }],
      ['process', { variant: '가운데 연결 단계', tone: 'light', bg: 'solid', kicker: '변경 후 흐름', title: '조건 확인부터 예약 신청까지 한 경로로 이어집니다.', items: [
        { title: '조건 읽기', body: '첫 화면에서 이용 요건을 확인' },
        { title: '시간 선택', body: '첫 이용 가능 시간을 선택' },
        { title: '신청 완료', body: '확정된 시간과 준비물을 다시 확인' }
      ] }],
      ['timeline', { variant: '중심 분할 일정', tone: 'light', bg: 'solid', kicker: '파일럿 일정', title: '한 시설에서\n2주간 운영합니다.', items: [
        { title: '안내 초안', body: '운영팀이 이용 조건과 문구 확인', value: '준비' },
        { title: '파일럿 운영', body: '신규 이용자에게 안내 화면 적용', value: '1~2주 차' },
        { title: '결과 검토', body: '완료율과 문의 내용 비교', value: '종료 후' }
      ] }],
      ['bigNumber', { variant: 1, tone: 'light', bg: 'solid', kicker: '파일럿 성공 기준', stat: '70%', title: '도움 없는 예약 완료율 목표', body: '사전 관찰에서는 18명 중 8명(44%)이 완료했습니다. 같은 과제로 확인하고 실제 인원과 분모를 함께 보고합니다.' }],
      ['closing', { variant: '중심 결정 요청', tone: 'dark', bg: 'solid', kicker: '결정 요청', title: '한 시설에서\n2주간 먼저 운영해 볼까요?', items: [], body: '운영 담당자 1명을 지정하고, 종료 후 예약 완료율과 문의 기록을 함께 검토합니다.' }]
    ] },
    master: { name: '기본 예시 40장', desc: '자주 쓰는 구성을 예시 내용과 함께 · 필요한 장만 골라 쓰기', mood: 'report', palette: 'federation', fonts: 'outfit', slides: [
      ['cover', { kicker: '프로젝트 제안', title: '브랜드 경험을 다시 설계하는 새로운 방법', subtitle: '고객 여정 전반을 연결하는 통합 디자인 전략', meta: '2026. 12  ·  전략기획팀' }],
      ['agenda'],
      ['section', { number: '01', kicker: 'Part 01', title: '현황과 핵심 메시지', body: '지금 무엇이 문제이고 왜 바꿔야 하는가' }],
      ['summary', { variant: 0 }],
      ['stats', { kicker: '현황', title: '이탈은 가입 직후에 집중됩니다.', items: [{ value: '64%', title: '7일 내 이탈', body: '전체 이탈 고객 기준' }, { value: '2.3회', title: '첫 주 방문', body: '유지 고객은 6.1회' }, { value: '41%', title: '설정 미완료', body: '프로필 입력 단계' }] }],
      ['chart'],
      ['quote'],
      ['insight'],
      ['mindmap', { variant: 0 }],
      ['section', { number: '02', kicker: 'Part 02', title: '제안 내용', body: '무엇을 어떻게 바꿀 것인가' }],
      ['bullets'],
      ['editorial', { variant: 2 }],
      ['textImage'],
      ['cards'],
      ['diagram', { variant: 4 }],
      ['storyboard', { variant: 1 }],
      ['decision', { variant: 0 }],
      ['section', { number: '03', kicker: 'Part 03', title: '실행 계획', body: '단계별 일정과 운영 방식' }],
      ['process'],
      ['timeline'],
      ['roadmap'],
      ['columns'],
      ['change'],
      ['scatter', { variant: 0 }],
      ['table'],
      ['dashboard'],
      ['radar'],
      ['section', { number: '04', kicker: 'Part 04', title: '사례와 팀', body: '함께 만든 결과와 사람들' }],
      ['imageFull'],
      ['archive', { variant: 1 }],
      ['persona'],
      ['team'],
      ['logos'],
      ['pricing'],
      ['brandsys'],
      ['hypothesis'],
      ['usability', { variant: 0 }],
      ['scorecard', { variant: 0 }],
      ['statement', { kicker: '마무리', title: '좋은 첫 경험이 두 번째 방문을 만듭니다.', body: '이번 제안의 모든 실행은 이 한 문장에서 출발합니다.' }],
      ['closing']
    ] }
  }, SF.presets);

  SF.deckFromPreset = function (key) {
    const p = SF.presets[key];
    const slides = p.slides.map(([lay, c], index) => {
      c = Object.assign({}, c || {});
      const { variant, tone, bg, ...content } = c;
      const s = SF.newSlide(lay, content);
      if (typeof variant === 'string') {
        const index = SF.layouts[lay].variants.indexOf(variant);
        if (index >= 0) s.variant = index;
      } else if (variant != null) s.variant = variant;
      if (tone != null) s.tone = tone;
      if (bg != null) s.bg = bg;
      s.sampleRef = { key, index };
      return s;
    });
    const theme = Object.assign(SF.defaultTheme(), { mood: p.mood, palette: p.palette, fonts: p.fonts });
    return { version: 2, title: slides[0].content.title.replace(/\s+/g, ' ').trim(), theme, slides };
  };

  /* ---------- Outline → deck ----------
     # 제목         → 표지 (첫 번째), 이후 # 는 섹션
     ## 슬라이드 제목
     - 항목 | 설명    (값이 숫자면 지표, 연도면 타임라인)
     > 인용 — 출처
     일반 문장       → 본문                                      */
  SF.parseOutline = function (txt) {
    const lines = String(txt).replace(/\r/g, '').split('\n');
    const blocks = []; let cur = null;
    const push = () => { if (cur) blocks.push(cur); };
    for (const raw of lines) {
      const l = raw.trim();
      if (!l) continue;
      let m;
      if ((m = l.match(/^#\s+(.+)/))) { push(); cur = { kind: 'h1', title: m[1], body: [], items: [], quote: '' }; continue; }
      if ((m = l.match(/^#{2,3}\s+(.+)/))) { push(); cur = { kind: 'h2', title: m[1], body: [], items: [], quote: '' }; continue; }
      if (!cur) cur = { kind: 'h2', title: '', body: [], items: [], quote: '' };
      if ((m = l.match(/^[-*•]\s+(.+)/)) || (m = l.match(/^\d+[.)]\s+(.+)/))) {
        let t = m[1], b = '', v = '';
        const p = t.search(/\s[|:–—-]\s|\|/);
        if (p >= 0) { b = t.slice(p).replace(/^\s*[|:–—-]\s*/, '').trim(); t = t.slice(0, p).trim(); }
        if (/^[-+]?[\d.,]+\s*(%|배|명|원|억|만|천|건|개|점|x|K|M|B)?(\s*[\w가-힣/]*)?$/i.test(t) && /\d/.test(t) && t.length <= 12) { v = t; t = b; b = ''; const q = t.search(/\s[|:–—-]\s/); if (q >= 0) { b = t.slice(q + 3).trim(); t = t.slice(0, q).trim(); } }
        cur.items.push({ title: t, body: b, value: v });
        continue;
      }
      if ((m = l.match(/^>\s*(.+)/))) {
        if (cur.items.length || cur.body.length || cur.kind === 'h1') { push(); cur = { kind: 'h2', title: '', body: [], items: [], quote: '' }; }
        cur.quote = m[1]; continue;
      }
      cur.body.push(l);
    }
    push();
    const slides = [];
    let sec = 0;
    blocks.forEach((b, bi) => {
      const body = b.body.join('\n'), n = b.items.length;
      if (b.kind === 'h1') {
        if (!slides.length) slides.push(SF.newSlide('cover', { kicker: '', title: b.title, subtitle: b.body[0] || '', meta: b.body[1] || '' }));
        else { sec++; slides.push(SF.newSlide('section', { number: SF.pad2(sec), kicker: '', title: b.title, body })); }
        return;
      }
      const c = { kicker: '', title: b.title, subtitle: '', body };
      if (b.quote) {
        const [q, a] = b.quote.split(/\s+[—–-]{1,2}\s+/);
        slides.push(SF.newSlide('quote', { quote: q, author: a || '', role: '' })); return;
      }
      const vals = b.items.filter(i => i.value).length;
      const years = b.items.filter(i => /^(19|20)\d{2}|^Q[1-4]|^\d+월|^\d+분기/.test(i.title)).length;
      let lay = 'statement';
      if (/감사|마무리|thank|끝/i.test(b.title) && n <= 4) {
        slides.push(SF.newSlide('closing', { kicker: '', title: b.title, body: n ? '' : body, cta: '', items: b.items.map(i => ({ title: i.title, body: i.body })) }));
        if (!n) slides[slides.length - 1].content.items = body ? [] : [];
        return;
      }
      if (n === 0) lay = body.length > 160 ? 'text' : 'statement';
      else if (vals >= 2 && vals === n) lay = n <= 4 ? 'stats' : 'cards';
      else if (vals === 1 && n === 1) { slides.push(SF.newSlide('bigNumber', { kicker: '', stat: b.items[0].value, title: b.title, body: b.items[0].title + (b.items[0].body ? ' ' + b.items[0].body : '') || body })); return; }
      else if (years >= 3 && years === n) { lay = 'timeline'; b.items.forEach(i => { i.value = i.title; i.title = i.body; i.body = ''; }); }
      else if (/vs|비교|대비/i.test(b.title) && n === 2) lay = 'compare';
      else if (/단계|프로세스|절차|순서|방법/.test(b.title) && n >= 3 && n <= 6) lay = 'process';
      else if (/목차|contents|agenda/i.test(b.title)) lay = 'agenda';
      else if (/질문|Q&A|FAQ/i.test(b.title)) lay = 'faq';
      else if (/팀|구성원|멤버/.test(b.title) && n <= 4) lay = 'team';
      else if (/로드맵|일정|계획/.test(b.title) && n >= 3 && n <= 5) lay = 'roadmap';
      else if (/감사|마무리|thank|Q&A/i.test(b.title)) lay = 'closing';
      else if (n === 4 && /swot|분석/i.test(b.title)) lay = 'matrix';
      else if (n <= 3 && b.items.every(i => i.body)) lay = 'cards';
      else if (n <= 6) lay = b.items.some(i => i.body) ? 'bullets' : 'features';
      else lay = 'bullets';
      c.items = b.items.slice(0, (SF.layouts[lay].max || 6)).map(i => ({ title: i.title, body: i.body, value: i.value, icon: '' }));
      if (lay === 'features') c.items.forEach((it, k) => (it.icon = ['target', 'zap', 'users', 'shield-check', 'chart-line', 'globe'][k % 6]));
      if (lay === 'statement' && !body) c.body = '';
      if (lay === 'statement' && body && body.length < 60 && !c.title) { c.title = body; c.body = ''; }
      const s = SF.newSlide(lay, {});
      // replace sample content entirely with parsed content
      s.content = Object.assign({ kicker: '', title: '', subtitle: '', body: '' }, c);
      if (lay === 'stats' || lay === 'cards') s.content.items = c.items;
      slides.push(s);
      if (b.items.length > (SF.layouts[lay].max || 6) && lay !== 'bullets') {
        const extra = SF.newSlide('bullets', {}); extra.content = { kicker: '', title: b.title + ' (계속)', items: b.items.slice(SF.layouts[lay].max).slice(0, 6) }; slides.push(extra);
      }
    });
    return slides;
  };

  /* ---------- delivery checks (전달력 검사) ---------- */
  const NOUN_END = /(함|됨|임|음|기|성|화|률|율|표|안|점|법|자|용|도|력|간|축|제|계획|전략|분석|요약|목표|결과|개요|소개|현황|방향)$/;
  /* ---------- 문체 변환: 합니다체 · 해요체 · 개조식 ----------
     문장 끝 어미만 바꿈. 모르는 어미는 그대로 둠. 인용문은 바꾸지 않음. */
  const HB = 0xAC00;
  const isH = ch => !!ch && ch.charCodeAt(0) >= HB && ch.charCodeAt(0) <= 0xD7A3;
  const jong = ch => (ch.charCodeAt(0) - HB) % 28;
  const jung = ch => Math.floor(((ch.charCodeAt(0) - HB) % 588) / 28);
  const setJong = (ch, j) => String.fromCharCode(ch.charCodeAt(0) - jong(ch) + j);
  const setJung = (ch, v) => { const c = ch.charCodeAt(0) - HB; return String.fromCharCode(HB + Math.floor(c / 588) * 588 + v * 28 + c % 28); };
  function toFormal(w) {
    if (/습니다$/.test(w)) return w;
    if (/니다$/.test(w) && w.length > 2 && isH(w[w.length - 3]) && jong(w[w.length - 3]) === 17) return w;
    if (/해요$/.test(w)) return w.slice(0, -2) + '합니다';
    if (/돼요$/.test(w)) return w.slice(0, -2) + '됩니다';
    if (/이에요$/.test(w)) return w.slice(0, -3) + '입니다';
    if (/예요$/.test(w)) return w.slice(0, -2) + '입니다';
    if (/[어아]요$/.test(w) && w.length > 2 && isH(w[w.length - 3]) && jong(w[w.length - 3])) return w.slice(0, -2) + '습니다';
    if (/함$/.test(w)) return w.slice(0, -1) + '합니다';
    if (/됨$/.test(w)) return w.slice(0, -1) + '됩니다';
    if (/임$/.test(w) && w.length > 1) return w.slice(0, -1) + '입니다';
    if (/음$/.test(w) && w.length > 1 && isH(w[w.length - 2]) && jong(w[w.length - 2])) return w.slice(0, -1) + '습니다';
    return null;
  }
  function fromFormal(w, to) {
    if (to === 'formal') return w + '.';
    if (/습니다$/.test(w)) {
      const st = w.slice(0, -3);
      if (to === 'gaejo') return st + '음';
      const l = st[st.length - 1], v = jung(l);
      return st + (jong(l) !== 20 && (v === 0 || v === 8) ? '아요.' : '어요.');
    }
    const ch = w[w.length - 3], pre = w.slice(0, -3);
    if (to === 'gaejo') return pre + setJong(ch, 16);
    if (/합니다$/.test(w)) return pre + '해요.';
    if (/됩니다$/.test(w)) return pre + '돼요.';
    if (/입니다$/.test(w)) { const p = pre[pre.length - 1]; return pre + (p && isH(p) && jong(p) ? '이에요.' : '예요.'); }
    const stem = setJong(ch, 0), v = jung(stem);
    if (stem === '르' && pre.length) { const p = pre[pre.length - 1], pv = jung(p); return pre.slice(0, -1) + setJong(p, 8) + (pv === 0 || pv === 8 ? '라요.' : '러요.'); }
    const map = { 8: 9, 13: 14, 20: 6, 18: 4 };
    return pre + (map[v] != null ? setJung(stem, map[v]) : stem) + '요.';
  }
  SF.convertStyle = function (text, to) {
    if (!text) return text;
    const out = String(text).replace(/([가-힣]+)(\.?)(?=\s|$)/g, (m, word, dot, off, str) => {
      const next = str[off + m.length];
      if (!dot && next !== undefined && next !== '\n') return m; // 문장 끝만
      const f = toFormal(word);
      if (!f) return m;
      const r = fromFormal(f, to);
      return to === 'gaejo' && dot && next === ' ' ? r + '\u0001' : r; // 개조식은 문장마다 줄을 나눔
    });
    return out.replace(/\u0001 /g, '\n');
  };
  SF.writeStyles = { formal: '합니다체', haeyo: '해요체', gaejo: '개조식' };
  SF.writeStyleDesc = { formal: '“집중됩니다.” 정중한 서술형', haeyo: '“집중돼요.” 친근한 말투', gaejo: '“집중됨” 짧은 요약형' };
  // 처음 문장을 기억해 두고 거기서 다시 바꿔서, 문체를 오가도 말이 닳지 않게 함
  SF.convertDeckStyle = function (deck, to) {
    deck.slides.forEach(s => {
      const c = s.content || {}, mem = s.styleSrc || (s.styleSrc = {});
      const conv = (key, cur) => {
        if (!cur) return cur;
        const m = mem[key], src = m && m[1] === cur ? m[0] : cur;
        const out = SF.convertStyle(src, to); mem[key] = [src, out]; return out;
      };
      ['title', 'subtitle', 'body'].forEach(k => { if (c[k]) c[k] = conv(k, c[k]); });
      (c.items || []).forEach((it, i) => { if (it.title) it.title = conv(`i${i}t`, it.title); if (it.body) it.body = conv(`i${i}b`, it.body); });
    });
    deck.theme.brief = Object.assign({}, deck.theme.brief, { style: to });
  };

  /* ---------- 브리프: 용도 · 청중 → 추천 디자인 ---------- */
  SF.briefPurposes = { report: '보고', proposal: '제안', education: '교육·강의', ir: 'IR·투자', marketing: '마케팅·홍보', share: '사내 공유', portfolio: '포트폴리오' };
  SF.briefAudiences = { exec: '임원·의사결정자', client: '고객·파트너', team: '팀·실무자', student: '학생·일반 청중', investor: '투자자' };
  const PURPOSE_MOOD = { report: 'report', proposal: 'office', education: 'playful', ir: 'swiss', marketing: 'bold', share: 'nordic', portfolio: 'whitespace' };
  const AUD = {
    exec: { density: 'low', tsz: 1.1, titleStyle: 'bar', style: 'gaejo', why: '결론만 크게, 짧은 요약형' },
    client: { density: 'normal', tsz: 1, titleStyle: 'plain', style: 'formal', why: '정중한 서술형, 보통 밀도' },
    team: { density: 'high', tsz: 0.9, titleStyle: 'plain', style: 'gaejo', why: '정보를 많이 담는 요약형' },
    student: { density: 'low', tsz: 1.2, titleStyle: 'color', style: 'haeyo', why: '큰 글자, 친근한 말투' },
    investor: { density: 'normal', tsz: 1, titleStyle: 'bar', style: 'formal', why: '수치 중심, 정중한 서술형' }
  };
  SF.recommendBrief = function (b) {
    const a = AUD[b.audience] || AUD.client, mood = PURPOSE_MOOD[b.purpose] || 'report';
    return { mood, density: a.density, tsz: a.tsz, titleStyle: a.titleStyle, style: b.style || a.style, why: a.why };
  };

  SF.checkSlide = function (s, res, opts) {
    const out = [], c = s.content || {}, lay = SF.layouts[s.layout];
    const t = (c.title || '').trim();
    if (lay && lay.role === 'content' && t) {
      if (t.length > 46) out.push({ lv: 'warn', msg: '제목이 깁니다. 한눈에 읽히도록 30자 안팎으로 줄여 보세요' });
      if (t.length <= 8 && !/[다요]\.?$/.test(t) && !['agenda', 'team', 'logos', 'faq'].includes(s.layout)) out.push({ lv: 'tip', msg: '주제형 제목입니다. 결론을 담은 문장형 제목이 전달력이 좋아요' });
    }
    const n = (c.items || []).length;
    if (lay && lay.max && n > lay.max) out.push({ lv: 'warn', msg: `항목 ${n}개 중 ${lay.max}개만 보입니다. 장을 나누세요` });
    // punctuation rule
    const check = (txt, where) => {
      if (!txt) return;
      for (const line of String(txt).split('\n')) {
        const l = line.trim(); if (!l) continue;
        if (/[가-힣]\.$/.test(l) && NOUN_END.test(l.slice(0, -1)) && !/[다요]\.$/.test(l)) out.push({ lv: 'warn', msg: `${where}: 명사형으로 끝나는 문구에는 마침표를 붙이지 않아요 — “${l.slice(-14)}”` });
        if (/(습니다|합니다|입니다|됩니다|있다|한다|된다|이다|했다|였다)$/.test(l)) out.push({ lv: 'warn', msg: `${where}: 완결된 서술문에는 마침표를 붙여요 — “${l.slice(-14)}”` });
      }
    };
    check(c.title, '제목'); check(c.kicker, '라벨'); check(c.subtitle, '부제'); check(c.body, '본문');
    (c.items || []).forEach((it, i) => { check(it.title, `항목 ${i + 1} 제목`); check(it.body, `항목 ${i + 1} 설명`); });
    if (opts && opts.overflow) out.push({ lv: 'warn', msg: `잘리는 텍스트 ${opts.overflow}곳 · 문장을 줄이거나 다른 레이아웃을 고르세요` });
    if (res) { const col = SF.colors(res.palette, res.tone); if (SF.contrast(col.muted, col.bg) < 4.5) out.push({ lv: 'tip', msg: '보조 텍스트 대비가 낮습니다' }); }
    return out;
  };
  const evidenceFields = new Set(['title', 'subtitle', 'body', 'meta', 'stat', 'quote', 'author', 'source', 'cta']);
  const sameSample = (value, candidate) => typeof value === 'string' && typeof candidate === 'string' &&
    value.trim().length > 0 && SF.fixPunct(value).trim() === SF.fixPunct(candidate).trim();
  const sampleLayout = s => {
    const ref = s.sampleRef;
    const entry = ref && SF.presets[ref.key]?.slides?.[ref.index];
    return { ...SF.layouts[s.layout]?.sample, ...(entry?.[0] === s.layout ? entry[1] : undefined) };
  };

  SF.deliveryChecks = function (slide, resolved, built, overflow) {
    const issues = [];
    const { ctx, nodes } = built;
    const { layout, d } = ctx;
    const fields = new Set(nodes.map(node => node.field).filter(Boolean));
    const add = (kind, msg) => issues.push({ kind, msg });

    if (overflow) add('layout', `잘리거나 넘치는 텍스트 ${overflow}곳`);
    if (layout.fields.includes('title') && !d.title?.trim() && ['cover', 'section', 'statement'].includes(layout.role)) {
      add('content', '제목을 입력하세요');
    }

    const missing = new Set(nodes.filter(n => n.t === 'image' && (!n.src || !SF.assets[n.src])).map(n => n.field || 'image'));
    if (missing.size) add('content', `자리표시 이미지 ${missing.size}곳을 확인하세요`);

    const baseline = sampleLayout(slide);
    const sampleData = nodes.some(n => {
      if (n.t === 'chart') {
        return Boolean(baseline.chart?.series?.length) &&
          Array.isArray(n.chart?.series) && n.chart.series.length === baseline.chart.series.length &&
          n.chart.series.every((s, i) => JSON.stringify(s.values) === JSON.stringify(baseline.chart.series[i].values));
      }
      if (n.t === 'table') {
        return !!baseline.table?.length && JSON.stringify(d.table) === JSON.stringify(baseline.table);
      }
      if (n.t !== 'text' || !/\d/.test(n.text)) return false;
      const path = n.field || '';
      return /^(stat|items\.\d+\.(value|value2))$/.test(path) && sameSample(SF.getPath(d, path), SF.getPath(baseline, path));
    });
    if (sampleData) add('sample', '예시와 같은 수치 또는 표 데이터가 표시됩니다');

    const sampleText = [...fields].some(path => {
      const value = SF.getPath(d, path);
      const meaningful = evidenceFields.has(path) || /^items\.\d+\.body$/.test(path);
      return meaningful && typeof value === 'string' && value.trim().length >= 14 &&
        sameSample(value, SF.getPath(baseline, path));
    });
    if (sampleText) add('sample', '예시와 같은 제목·본문·출처 등의 문구가 표시됩니다');

    const showSource = nodes.some(n => n.field === 'source');
    if (nodes.some(n => n.t === 'chart') && !showSource) add('content', '차트의 자료 출처와 집계 범위를 입력하세요');

    SF.checkSlide(slide, resolved).filter(issue => issue.lv === 'warn').forEach(({ msg }) => add('edit', msg));
    return issues;
  };

  // fix punctuation automatically
  SF.fixPunct = function (txt) {
    if (!txt) return txt;
    return String(txt).split('\n').map(line => {
      const l = line.replace(/\s+$/, '');
      if (/[가-힣]\.$/.test(l) && NOUN_END.test(l.slice(0, -1)) && !/[다요]\.$/.test(l)) return l.slice(0, -1);
      if (/(습니다|합니다|입니다|됩니다|있다|한다|된다|이다|했다|였다)$/.test(l)) return l + '.';
      return l;
    }).join('\n');
  };
})();
