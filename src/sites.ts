/*
 * 두 사이트의 문서 메타 — App 과 빌드 스크립트(vite.config.ts)가 함께 씁니다.
 * 여기 값이 바뀌면 화면 전환 시의 메타와 정적 HTML 이 같이 갱신됩니다.
 */
export type SiteId = "bomyeon" | "adhaeyo"

export type SiteMeta = {
  id: SiteId
  label: string
  /* 경로 — 보면소득이 기본, 광고해요는 /adhaeyo/ */
  path: string
  title: string
  description: string
  ogImage: string
}

export const SITES: SiteMeta[] = [
  {
    id: "bomyeon",
    label: "보면소득",
    path: "",
    title: "보면소득 — 원하는 콘텐츠를 보기만 해도 소득받는 전국민 보면소득",
    description:
      "15초 광고 하나에 7원. 보기만 하면 소득이 쌓이고, 소득 1원은 현금 1원처럼 쓰거나 내 계좌로 출금할 수 있어요.",
    ogImage: "og-image.png",
  },
  {
    id: "adhaeyo",
    label: "광고해요",
    path: "adhaeyo/",
    title: "광고해요 — 전국민 누구나 보면소득에서 광고해요",
    description:
      "보면소득에 광고를 올리는 광고 관리 서비스. 노출은 무료, 끝까지 본 사람에게만 15원. 광고비의 절반은 광고를 본 사람에게 돌아갑니다.",
    ogImage: "og-adhaeyo.png",
  },
]

export const siteMeta = (id: SiteId) => SITES.find((s) => s.id === id)!

/*
 * 광고해요 서비스 이용 가이드 — 노션에 있던 가이드를 웹으로 옮긴 화면.
 * /adhaeyo/guide/ 가 목차, /adhaeyo/guide/<slug>/ 가 각 문서입니다.
 * 본문은 src/guide/docs.tsx, 여기는 주소와 문서 메타만 둡니다.
 */
export type GuideSlug =
  | "about"
  | "signup"
  | "register"
  | "review"
  | "charge"
  | "performance"
  | "policy"
  | "faq"

export type GuideMeta = {
  slug: GuideSlug
  title: string
  description: string
}

export const GUIDE_HOME = {
  path: "adhaeyo/guide/",
  title: "광고해요 서비스 이용 가이드",
  description:
    "광고해요 소개부터 가입, 광고 등록과 심사, 충전과 성과 확인, 운영 정책까지 한곳에서 확인하세요.",
  ogImage: "og-adhaeyo.png",
}

export const GUIDE_DOCS: GuideMeta[] = [
  {
    slug: "about",
    title: "광고해요 소개와 광고 상품",
    description: "광고해요가 어떤 서비스인지, 영상 광고와 배너 광고는 어떻게 다른지 알려드려요.",
  },
  {
    slug: "signup",
    title: "이용자 가입 및 광고 계정 만들기",
    description: "광고해요 이용자 가입부터 개인·사업자 광고 계정 생성과 심사까지 차례로 안내합니다.",
  },
  {
    slug: "charge",
    title: "광고비 충전과 결제",
    description: "광고비를 충전하는 방법, 결제 수단, 광고비가 쓰이는 순서와 환불을 안내합니다.",
  },
  {
    slug: "register",
    title: "광고 등록 가이드",
    description: "광고 등록 절차와 소재 규격, 광고 운영 설정(기간·예산·단가·타겟), 연결 페이지 URL 규칙을 확인하세요.",
  },
  {
    slug: "review",
    title: "광고 소재 심사 가이드",
    description: "광고 소재 심사 기준, 광고 금지 사항, 심의필 번호, 심사 프로세스를 안내합니다.",
  },
  {
    slug: "performance",
    title: "광고 성과 확인하기",
    description: "광고 소재 및 성과 화면에서 광고 상태와 성과 지표를 확인하고 내려받는 방법을 알려드려요.",
  },
  {
    slug: "policy",
    title: "서비스 운영 정책",
    description: "광고 계정, 광고 등록·심사, 이용 요금, 위약금, 환불, 세금계산서 규정을 담았습니다.",
  },
  {
    slug: "faq",
    title: "자주 묻는 질문",
    description: "가입, 단가, 심사, 중단, 환불, 성과, 세금계산서까지 광고주가 자주 묻는 질문을 모았어요.",
  },
]

export const guidePath = (slug?: GuideSlug) =>
  GUIDE_HOME.path + (slug ? `${slug}/` : "")

/*
 * 광고해요 약관 — 이용약관, 개인정보 처리방침, 마케팅 수신 동의. 이용 가이드와 따로 둔 고정 주소입니다.
 * 푸터와 광고주 콘솔의 가입 화면, 이용 가이드 목록(정책 옆)이 이 주소로 연결됩니다.
 * 본문은 src/legal/ 에 있습니다.
 */
export type LegalSlug = "terms" | "privacy" | "marketing"

export type LegalMeta = {
  slug: LegalSlug
  path: string
  title: string
  /* 이용 가이드 목록에 쓰는 짧은 이름 */
  short: string
  /* 화면 제목이 브라우저 제목과 다를 때만(원문 제목 그대로) */
  heading?: string
  description: string
  ogImage: string
  /* 시행일 */
  effective: string
}

export const LEGAL_DOCS: LegalMeta[] = [
  {
    slug: "terms",
    path: "adhaeyo/terms/",
    title: "광고해요 이용약관",
    short: "이용약관",
    description: "광고해요 서비스 이용 조건과 절차, 회사와 이용자의 권리·의무를 정한 약관입니다.",
    ogImage: "og-adhaeyo.png",
    effective: "2024년 5월 1일",
  },
  {
    slug: "privacy",
    path: "adhaeyo/privacy/",
    title: "광고해요 개인정보 처리방침",
    short: "개인정보 처리방침",
    description: "광고해요가 수집하는 개인정보 항목과 이용 목적, 보유 기간, 이용자의 권리를 안내합니다.",
    ogImage: "og-adhaeyo.png",
    effective: "2024년 5월 1일",
  },
  {
    slug: "marketing",
    path: "adhaeyo/marketing/",
    title: "광고해요 신규 서비스 및 마케팅 수신 동의",
    short: "마케팅 수신 동의",
    heading: "신규 서비스 및 마케팅 수신 동의",
    description: "광고해요의 신규 서비스·마케팅 정보 수신 동의(선택) 내용을 안내합니다.",
    ogImage: "og-adhaeyo.png",
    effective: "2024년 5월 1일",
  },
]

export const legalMeta = (slug: LegalSlug) => LEGAL_DOCS.find((d) => d.slug === slug)!
