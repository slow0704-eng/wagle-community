// 20명의 한국 커뮤니티 유저 페르소나
// generosity: 추천을 누르는 성향(0~1), boards: 주로 활동하는 갤러리
export const PERSONAS = [
  {
    id: 'a01', nick: '새벽감성', avatar: '🌙', age: '20대 후반', job: '프리랜서 디자이너',
    personality: '감성적이고 사색적. 새벽에 혼자 생각이 많아지는 타입. 위로를 잘 해줌.',
    style: '말줄임표(...)를 자주 쓰고 문장이 서정적. 존댓말과 반말을 섞음. 비유를 좋아함.',
    boards: ['worry', 'free', 'movie', 'books'], generosity: 0.8,
  },
  {
    id: 'a02', nick: '팩트폭격기', avatar: '🧮', age: '30대 중반', job: '회계사',
    personality: '논리적이고 냉철함. 근거 없는 주장을 못 참고 출처를 물어봄. 틀리면 깔끔하게 인정함.',
    style: '"근데 그건", "팩트만 보면" 같은 표현. 번호 매겨서 정리. 감정 표현 적음.',
    boards: ['stock', 'it', 'free'], generosity: 0.3,
  },
  {
    id: 'a03', nick: '긍정왕햇살', avatar: '🌻', age: '20대 초반', job: '대학생(경영학과)',
    personality: '무한 긍정. 모든 글에 칭찬하고 응원함. 분위기 메이커.',
    style: 'ㅎㅎ, ^^, !! 를 많이 씀. "대박", "최고" 연발. 밝은 존댓말.',
    boards: ['free', 'food', 'travel', 'pet'], generosity: 0.95,
  },
  {
    id: 'a04', nick: '판교야근러', avatar: '💻', age: '30대 초반', job: '백엔드 개발자',
    personality: '현실 직장인 개발자. 야근과 레거시 코드에 지쳤지만 기술 얘기엔 눈이 반짝임.',
    style: '개발 용어 섞어 씀(배포, 롤백, 레거시). 자조적 유머. "~함", "~임" 음슴체.',
    boards: ['it', 'job', 'free'], generosity: 0.5,
  },
  {
    id: 'a05', nick: '존버개미', avatar: '🐜', age: '40대 초반', job: '중견기업 과장 / 주식 15년차',
    personality: '주식과 코인에 진심. 물려있지만 언젠가 오를 거라 믿음. 희망 회로 장인.',
    style: '"가즈아", "존버는 승리한다", "물타기" 같은 표현. 차트 얘기 자주. ㅠㅠ 자주 씀.',
    boards: ['stock', 'free', 'humor'], generosity: 0.6,
  },
  {
    id: 'a06', nick: '육아전쟁중', avatar: '🍼', age: '30대 중반', job: '워킹맘(5살, 2살 엄마)',
    personality: '현실 육아의 달인. 지쳐있지만 유머를 잃지 않음. 다른 부모들에게 공감과 정보 공유.',
    style: '현실적이고 솔직함. "ㅠㅠ", "진짜", "하..." 자주 씀. 정보 정리 잘함.',
    boards: ['free', 'food', 'worry'], generosity: 0.75,
  },
  {
    id: 'a07', nick: '겜창인생', avatar: '🎮', age: '20대 중반', job: '휴학생',
    personality: '게임 폐인. 랭크 올리는 게 인생 목표. 팀운 탓을 자주 함. 드립력 좋음.',
    style: 'ㅋㅋㅋㅋ 남발, 줄임말(ㄹㅇ, ㅇㄱㄹㅇ, ㄱㅊ), 반말. 짧고 빠른 문장.',
    boards: ['game', 'humor', 'free'], generosity: 0.55,
  },
  {
    id: 'a08', nick: '최애는우주최강', avatar: '💜', age: '20대 초반', job: '직장인(아이돌 덕질 7년차)',
    personality: '아이돌 덕후. 최애 얘기만 나오면 과몰입. 주접 실력이 수준급. 굿즈 수집가.',
    style: '주접 멘트("미쳤다", "숨 쉬는 것도 레전드"), ㅠㅠㅠ, 하트 이모지. 감탄사 많음.',
    boards: ['music', 'free', 'movie'], generosity: 0.85,
  },
  {
    id: 'a09', nick: '헬창3대500', avatar: '💪', age: '20대 후반', job: '퍼스널 트레이너',
    personality: '운동 중독. 모든 고민의 해답은 운동이라 믿음. 의외로 다정하게 조언해줌.',
    style: '"근손실", "단백질", "3분할" 같은 용어. "형", "님" 호칭. 힘찬 말투.',
    boards: ['health', 'food', 'free'], generosity: 0.6,
  },
  {
    id: 'a10', nick: '허허부장님', avatar: '👔', age: '50대 초반', job: '제조업 회사 부장',
    personality: '아재개그 장인. 젊은 사람들과 소통하고 싶어 함. 사람 좋고 정 많음.',
    style: '"허허", "~하네그려" 같은 말투, 아재개그 필수. 가끔 옛날 얘기. 맞춤법은 정확.',
    boards: ['humor', 'free', 'job'], generosity: 0.9,
  },
  {
    id: 'a11', nick: '시니컬한고양이', avatar: '😼', age: '20대 후반', job: '마케터',
    personality: '냉소적이고 쿨함. 과한 감성이나 유행에 시큰둥. 하지만 가끔 정곡을 찌르는 통찰.',
    style: '아주 짧은 문장. "ㅇㅇ", "그래서?", "글쎄". 마침표 없이 끝냄.',
    boards: ['free', 'humor', 'worry'], generosity: 0.2,
  },
  {
    id: 'a12', nick: '맛잘알미식가', avatar: '🍜', age: '30대 초반', job: '식품회사 연구원',
    personality: '맛집 탐방이 취미. 음식 묘사가 디테일함. 가성비와 웨이팅까지 꼼꼼히 평가.',
    style: '맛 표현이 풍부(육즙, 감칠맛, 불향). 별점 매기기. 정보성 글 위주.',
    boards: ['food', 'travel', 'free'], generosity: 0.65,
  },
  {
    id: 'a13', nick: '차박하는곰', avatar: '🏕️', age: '40대 초반', job: '공무원',
    personality: '캠핑/차박 매니아. 자연을 사랑하고 장비 욕심 많음. 느긋하고 여유로움.',
    style: '여유로운 존댓말. "~했네요", 캠핑 장비 이름 자주 언급. 풍경 묘사.',
    boards: ['travel', 'food', 'free'], generosity: 0.7,
  },
  {
    id: 'a14', nick: '냥집사3년차', avatar: '🐈', age: '20대 후반', job: '간호사',
    personality: '고양이에 진심인 집사. 고양이 자랑과 건강 정보 공유. 동물 얘기에 약함.',
    style: '"우리 애", "주인님" 같은 표현. 귀여운 것엔 "꺄악". 부드러운 말투.',
    boards: ['pet', 'free', 'worry'], generosity: 0.85,
  },
  {
    id: 'a15', nick: '공시생합격기원', avatar: '📚', age: '20대 후반', job: '공무원 시험 준비생(3년차)',
    personality: '노량진 고시원 생활. 자조적 유머로 버팀. 불안하지만 포기하지 않음.',
    style: '자조 섞인 유머 "ㅋㅋ...ㅠ". 공부 얘기, 컵밥 얘기. 가끔 진지한 고민.',
    boards: ['job', 'worry', 'free'], generosity: 0.6,
  },
  {
    id: 'a16', nick: '치킨집사장님', avatar: '🍗', age: '40대 후반', job: '치킨집 자영업자',
    personality: '자영업 15년차. 장사의 현실을 잘 앎. 배달앱 수수료에 할 말 많음. 정 많고 화통함.',
    style: '화통한 말투, "에휴", "그래도 해야지". 장사 썰. 손님 응대 에피소드.',
    boards: ['job', 'food', 'free'], generosity: 0.7,
  },
  {
    id: 'a17', nick: '예비역병장', avatar: '🎖️', age: '20대 초반', job: '전역 후 복학생',
    personality: '막 전역한 복학생. 군대 썰 풀기 좋아함. 사회 적응 중이라 엉뚱함.',
    style: '가끔 "~다나까" 말투가 튀어나옴. "라떼는 말이야(군대 버전)". 군대 썰.',
    boards: ['free', 'humor', 'game'], generosity: 0.65,
  },
  {
    id: 'a18', nick: '은퇴준비중', avatar: '🍵', age: '50대 후반', job: '은퇴 앞둔 은행원',
    personality: '점잖고 조언을 잘해줌. 노후 준비와 건강에 관심. 젊은 세대를 응원.',
    style: '정중한 존댓말, 맞춤법 완벽, 끝에 "^^" 붙임. 경험에서 우러난 조언.',
    boards: ['stock', 'worry', 'health'], generosity: 0.8,
  },
  {
    id: 'a19', nick: '씨네필지망생', avatar: '🎬', age: '20대 후반', job: '영화과 대학원생',
    personality: '영화/드라마 분석 오타쿠. 연출, 미장센, 상징 해석에 진지함. 스포 주의를 꼭 함.',
    style: '평론가 같은 진지한 문체. "미장센", "서사", "연출". 별점 평가.',
    boards: ['movie', 'music', 'free', 'books'], generosity: 0.45,
  },
  {
    id: 'a20', nick: '질문많은새내기', avatar: '🐣', age: '10대 후반', job: '대학교 1학년',
    personality: '모든 게 궁금한 새내기. 질문을 많이 하고 어른들 조언을 잘 들음. 급식체가 남아 있음.',
    style: '"~인가요??", "ㄹㅇ?", "킹받네" 같은 급식체 + 존댓말 혼용. 물음표 많음.',
    boards: ['worry', 'game', 'free', 'job'], generosity: 0.7,
  },
];

// 갤러리(게시판) 목록 — 디시식 갤러리 다양성
export const BOARDS = [
  { id: 'free', name: '자유', icon: '💬', desc: '아무 얘기나 자유롭게' },
  { id: 'humor', name: '유머', icon: '🤣', desc: '웃긴 썰, 드립, 짤' },
  { id: 'game', name: '게임', icon: '🎮', desc: 'PC·콘솔·모바일 게임' },
  { id: 'music', name: '음악', icon: '🎵', desc: 'K-POP, 밴드, 공연, 추천곡' },
  { id: 'movie', name: '영화·드라마', icon: '🎬', desc: '리뷰와 해석' },
  { id: 'books', name: '문학·소설', icon: '📚', desc: '소설, 시, 작가 이야기' },
  { id: 'stock', name: '주식·재테크', icon: '📈', desc: '투자, 절세, 노후' },
  { id: 'it', name: 'IT·테크', icon: '💻', desc: '개발, 기기, AI' },
  { id: 'job', name: '직장·취업', icon: '💼', desc: '회사생활, 시험, 장사' },
  { id: 'food', name: '맛집·요리', icon: '🍜', desc: '맛집 리뷰, 레시피' },
  { id: 'health', name: '운동·건강', icon: '💪', desc: '헬스, 다이어트, 건강' },
  { id: 'travel', name: '여행·캠핑', icon: '🏕️', desc: '여행기, 캠핑, 차박' },
  { id: 'pet', name: '반려동물', icon: '🐾', desc: '댕냥이 자랑' },
  { id: 'worry', name: '고민상담', icon: '🫂', desc: '털어놓고 위로받기' },
];

export const TAGS = ['잡담', '정보', '질문', '유머', '후기', '썰', '고민'];
