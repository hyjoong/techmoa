/**
 * RSS 피드 목록 (크롤러/검증 공용 단일 소스)
 *
 * 새로운 블로그를 추가하려면:
 * 1. RSS_FEEDS 배열에 다음 형식으로 추가:
 *    { name: "블로그명", url: "RSS_URL", type: "company" | "personal" }
 * 2. RSS 피드가 정상 작동하는지 확인
 * 3. 블로그 타입을 올바르게 설정 (company: 기업, personal: 개인)
 * 4. 중복되지 않는 블로그명 사용
 */

// RSS 피드 목록 (기업/개인 구분)
export const RSS_FEEDS = [
  { name: "토스", url: "https://toss.tech/rss.xml", type: "company" },
  {
    name: "당근",
    url: "https://medium.com/feed/daangn",
    type: "company",
  },
  {
    name: "카카오",
    url: "https://tech.kakao.com/feed/",
    type: "company",
    // 2026-12-22 일부 GitHub 호스팅 러너에서만 카카오 계열 접속이 시간 초과되는 것을 확인.
    // 재시도로도 풀리지 않아 이 환경의 시간 초과만 수집 불가로 보고한다.
    githubActionsTimeoutBlocked: true,
  },
  {
    name: "카카오페이",
    url: "https://tech.kakaopay.com/rss",
    type: "company",
  },
  {
    name: "무신사",
    url: "https://medium.com/feed/musinsa-tech",
    type: "company",
  },
  { name: "29CM", url: "https://medium.com/feed/29cm", type: "company" },
  {
    name: "올리브영",
    url: "https://oliveyoung.tech/rss.xml",
    type: "company",
  },
  {
    name: "우아한형제들",
    url: "https://techblog.woowahan.com/feed/",
    type: "company",
    // 2026-10-11 GitHub 호스팅 러너에서 사이트의 접근 차단 응답 확인.
    // 요청은 계속 시도하며 이 환경의 403만 명시적인 수집 불가로 보고한다.
    githubActionsBlockedStatuses: [403],
  },
  { name: "네이버", url: "https://d2.naver.com/d2.atom", type: "company" },
  {
    name: "라인",
    url: "https://techblog.lycorp.co.jp/ko/feed/index.xml",
    type: "company",
  },
  {
    name: "마켓컬리",
    url: "https://helloworld.kurly.com/rss.xml",
    type: "company",
  },
  {
    name: "에잇퍼센트",
    url: "https://8percent.github.io/feed.xml",
    type: "company",
  },
  {
    name: "쏘카",
    url: "https://tech.socar.kr/rss.xml",
    type: "company",
  },
  {
    name: "하이퍼커넥트",
    url: "https://hyperconnect.github.io/feed.xml",
    type: "company",
  },
  {
    name: "데브시스터즈",
    url: "https://tech.devsisters.com/rss.xml",
    type: "company",
  },
  {
    name: "뱅크샐러드",
    url: "https://blog.banksalad.com/rss.xml",
    type: "company",
  },
  { name: "왓챠", url: "https://medium.com/feed/watcha", type: "company" },
  {
    name: "다나와",
    url: "https://danawalab.github.io/feed.xml",
    type: "company",
  },
  {
    name: "레브잇",
    url: "https://medium.com/feed/%EB%A0%88%EB%B8%8C%EC%9E%87-%ED%85%8C%ED%81%AC%EB%B8%94%EB%A1%9C%EA%B7%B8",
    type: "company",
  },
  {
    name: "요기요",
    url: "https://medium.com/feed/deliverytechkorea",
    type: "company",
  },
  {
    name: "쿠팡",
    url: "https://medium.com/feed/coupang-tech",
    type: "company",
  },
  {
    name: "원티드",
    url: "https://medium.com/feed/wantedjobs",
    type: "company",
  },
  {
    name: "데이블",
    url: "https://teamdable.github.io/techblog/feed.xml",
    type: "company",
  },
  {
    name: "사람인",
    url: "https://saramin.github.io/feed.xml",
    type: "company",
  },
  { name: "직방", url: "https://medium.com/feed/zigbang", type: "company" },
  {
    name: "콴다",
    url: "https://medium.com/feed/mathpresso/tagged/frontend",
    type: "company",
  },
  {
    name: "AB180",
    url: "https://raw.githubusercontent.com/ab180/engineering-blog-rss-scheduler/main/rss.xml",
    type: "company",
  },

  {
    name: "인프랩",
    url: "https://tech.inflab.com/rss.xml",
    type: "company",
  },
  {
    name: "NHN Cloud",
    url: "https://meetup.nhncloud.com/rss",
    type: "company",
  },
  {
    name: "하이퍼엑셀",
    url: "https://hyper-accel.github.io/index.xml",
    type: "company",
  },
  {
    name: "한글과컴퓨터",
    url: "https://tech.hancom.com/feed/",
    type: "company",
  },
  {
    name: "삼성전자",
    url: "https://techblog.samsung.com/rss",
    type: "company",
  },
  {
    name: "flex",
    url: "https://flex.team/blog/category/tech/rss.xml",
    type: "company",
  },
  {
    name: "버즈빌",
    url: "https://tech.buzzvil.com/feed.xml",
    type: "company",
  },
  {
    name: "카카오뱅크",
    url: "https://tech.kakaobank.com/index.xml",
    type: "company",
  },
  {
    name: "여기어때",
    url: "https://techblog.gccompany.co.kr/feed",
    type: "company",
  },

  // 개인 블로그
  // FE
  {
    name: "문동욱",
    url: "https://evan-moon.github.io/feed.xml",
    type: "personal",
    category: "FE",
  },
  {
    name: "손수림",
    url: "https://v3.velog.io/rss/@surim014",
    type: "personal",
    category: "FE",
  },
  {
    name: "스벨트전도사",
    url: "https://v3.velog.io/rss/@k-svelte-master",
    type: "personal",
    category: "FE",
  },
  {
    name: "우혁",
    url: "https://v3.velog.io/rss/@woogur29",
    type: "personal",
    category: "FE",
  },
  {
    name: "정현수",
    url: "https://junghyeonsu.com/rss.xml",
    type: "personal",
    category: "FE",
  },
  {
    name: "테오",
    url: "https://v3.velog.io/rss/@teo",
    type: "personal",
    category: "FE",
  },
  {
    name: "황준일",
    url: "https://junilhwang.github.io/TIL/rss.xml",
    type: "personal",
    category: "FE",
  },
  {
    name: "김용찬",
    url: "https://yceffort.kr/feed.xml",
    type: "personal",
    category: "FE",
  },
  {
    name: "민은영",
    url: "https://danbom425.tistory.com/rss",
    type: "personal",
    category: "FE",
    // 카카오가 운영하는 티스토리. 위 카카오 피드와 같은 러너에서 함께 시간 초과된다.
    githubActionsTimeoutBlocked: true,
  },
  {
    name: "김찬희",
    url: "https://v3.velog.io/rss/@superlipbalm",
    type: "personal",
    category: "FE",
  },
  // BE
  // 2026-10-29부터 티스토리가 약관 위반으로 블로그 접근 제한(HTTP 451). 해제되면 복구.
  // {
  //   name: "향로",
  //   url: "https://jojoldu.tistory.com/rss",
  //   type: "personal",
  //   category: "BE",
  // },
  // {
  //   name: "망나니개발자",
  //   url: "https://mangkyu.tistory.com/rss",
  //   type: "personal",
  //   category: "BE",
  // },
  {
    name: "서대영",
    url: "https://www.daleseo.com/rss.xml",
    type: "personal",
    category: "BE",
  },
  {
    name: "김남윤",
    url: "https://cheese10yun.github.io/rss2.xml",
    type: "personal",
    category: "BE",
  },
  {
    name: "변정훈",
    url: "https://feeds.feedburner.com/rss_outsider_dev?format=xml",
    type: "personal",
    category: "BE",
  },
  // AI
  {
    name: "멍개",
    url: "https://rss.blog.naver.com/pjt3591oo.xml",
    type: "personal",
    category: "AI",
  },
  // APP
  {
    name: "심야",
    url: "https://v3.velog.io/rss/@ximya_hf",
    type: "personal",
    category: "APP",
  },
];
