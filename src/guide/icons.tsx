import type { ReactNode } from "react"
import { cx } from "../shared/ui"
import type { GuideSlug } from "../sites"

/*
 * 가이드 문서 아이콘 — 홈페이지의 체크·화살표 아이콘과 같은 선 아이콘
 * (24 격자, 선 굵기 2, 둥근 끝)입니다. 목차 카드와 문서 제목에만 씁니다.
 */
const paths: Record<GuideSlug, ReactNode> = {
  /* 광고해요 소개와 광고 상품 — 재생 버튼 */
  about: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M10.5 9.5v5l4-2.5-4-2.5z" />
    </>
  ),
  /* 이용자 가입 및 광고 계정 만들기 — 사람 + */
  signup: (
    <>
      <circle cx="10" cy="8" r="3.5" />
      <path d="M3.5 19.5c.8-3.3 3.4-5 6.5-5s5.7 1.7 6.5 5" />
      <path d="M19 8v6M16 11h6" />
    </>
  ),
  /* 광고비 충전과 결제 — 카드 */
  charge: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="M3 10h18M7 15h4" />
    </>
  ),
  /* 광고 등록 가이드 — 올리기 */
  register: (
    <>
      <path d="M12 15V4M7.5 8.5L12 4l4.5 4.5" />
      <path d="M4 14.5v3a2.5 2.5 0 002.5 2.5h11a2.5 2.5 0 002.5-2.5v-3" />
    </>
  ),
  /* 광고 소재 심사 가이드 — 체크가 있는 방패 */
  review: (
    <>
      <path d="M12 3l7 2.8v5.4c0 4.4-3 8-7 9.8-4-1.8-7-5.4-7-9.8V5.8L12 3z" />
      <path d="M8.8 12l2.2 2.2 4.2-4.4" />
    </>
  ),
  /* 광고 성과 확인하기 — 막대그래프 */
  performance: (
    <>
      <path d="M4 20h16" />
      <path d="M7 16v-4M12 16V7M17 16v-7" />
    </>
  ),
  /* 서비스 운영 정책 — 문서 */
  policy: (
    <>
      <path d="M14 3H7.5A2.5 2.5 0 005 5.5v13A2.5 2.5 0 007.5 21h9a2.5 2.5 0 002.5-2.5V8l-5-5z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </>
  ),
  /* 자주 묻는 질문 — 물음표 말풍선 */
  faq: (
    <>
      <path d="M6.5 17A2.5 2.5 0 014 14.5v-8A2.5 2.5 0 016.5 4h11A2.5 2.5 0 0120 6.5v8a2.5 2.5 0 01-2.5 2.5H11l-4 3.5V17h-.5z" />
      <path d="M10 8.8a2.1 2.1 0 014 .7c0 1.5-2 1.8-2 3" />
      <path d="M12 14.6v.1" />
    </>
  ),
}

/* card 는 가이드 홈 카드용 — 색이 번지는 바탕 위라 칸을 반투명한 흰색으로 둡니다. */
const tile = {
  sm: "size-10 rounded-xl bg-brand-50 text-brand-600 md:size-12 md:rounded-[14px]",
  md: "size-12 rounded-[14px] bg-brand-50 text-brand-600",
  card: "size-12 rounded-[14px] bg-white/70 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white md:size-14 md:rounded-2xl",
}
const glyph = { sm: "size-5 md:size-6", md: "size-6", card: "size-6 md:size-7" }

export function DocIcon({
  slug,
  size = "md",
  className,
}: {
  slug: GuideSlug
  size?: keyof typeof tile
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cx("grid shrink-0 place-items-center", tile[size], className)}
    >
      <svg
        viewBox="0 0 24 24"
        className={glyph[size]}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {paths[slug]}
      </svg>
    </span>
  )
}
