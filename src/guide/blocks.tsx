import type { ReactNode } from "react"
import { AD_DIFFERENCES, AD_LENGTHS, AD_PRICE, BANNER_CPC, REWARD } from "../content"
import { Check, cx } from "../shared/ui"
import { guidePath, legalMeta, type GuideSlug, type LegalSlug } from "../sites"
import artVideo from "../assets/3d/guide-video.webp"
import artBanner from "../assets/3d/guide-banner.webp"
import artApp from "../assets/3d/guide-app.webp"

export const docHref = (slug?: GuideSlug, at?: string) =>
  import.meta.env.BASE_URL + guidePath(slug) + (at ? `#${at}` : "")

/* 약관 페이지 주소 — 이용 가이드 목록에서 약관으로 갈 때 */
export const legalHref = (slug: LegalSlug) => import.meta.env.BASE_URL + legalMeta(slug).path

/*
 * 가이드 본문용 블록 — 노션의 번호 목록·글머리표·콜아웃·표·이미지를
 * 랜딩 페이지와 같은 토큰(ink·brand·fill·line)으로 다시 그립니다.
 */

/* 가이드 안의 다른 문서로 가는 링크 — GuidePage 가 클릭을 가로채 화면만 바꿉니다.
 * at 을 주면 그 문서의 해당 단락(section id)으로 바로 갑니다. */
export function DocLink({
  to,
  at,
  children,
}: {
  to: GuideSlug
  at?: string
  children: ReactNode
}) {
  return (
    <a
      href={docHref(to, at)}
      data-doc={to}
      data-at={at}
      className="font-semibold text-brand-700 underline decoration-brand-100 decoration-2 underline-offset-4 hover:decoration-brand-600"
    >
      {children}
    </a>
  )
}

export function Ext({ href, children }: { href: string; children: ReactNode }) {
  const mail = href.startsWith("mailto:")
  return (
    <a
      href={href}
      {...(mail ? {} : { target: "_blank", rel: "noreferrer" })}
      className="font-semibold text-brand-700 underline decoration-brand-100 decoration-2 underline-offset-4 hover:decoration-brand-600"
    >
      {children}
    </a>
  )
}

export function P({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx("text-base leading-[1.75] text-ink-2 md:text-[17px]", className)}>
      {children}
    </p>
  )
}

/* 글머리표 — 중첩은 items 안에 [문장, [하위...]] 형태로 */
export type BulletItem = ReactNode | [ReactNode, BulletItem[]]

export function Bullets({
  items,
  className,
  level = 0,
}: {
  items: BulletItem[]
  className?: string
  level?: number
}) {
  return (
    <ul className={cx("grid gap-2", level > 0 && "mt-2", className)}>
      {items.map((it, i) => {
        const nested = Array.isArray(it) && it.length === 2 && Array.isArray(it[1])
        const head = nested ? (it as [ReactNode, BulletItem[]])[0] : (it as ReactNode)
        return (
          <li
            key={i}
            className="relative pl-5 text-base leading-[1.7] text-ink-2 md:text-[17px]"
          >
            <span
              aria-hidden
              className={cx(
                "absolute top-[0.72em] left-0.5 size-1.5 rounded-full",
                level === 0 ? "bg-brand-600" : "bg-ink-3/60",
              )}
            />
            {head}
            {nested && (
              <Bullets items={(it as [ReactNode, BulletItem[]])[1]} level={level + 1} />
            )}
          </li>
        )
      })}
    </ul>
  )
}

/* 번호 단계 — 왼쪽에 번호 원, 오른쪽에 제목과 내용 */
export function Steps({ children }: { children: ReactNode }) {
  return <ol className="grid gap-10 md:gap-12">{children}</ol>
}

export function Step({
  no,
  title,
  children,
}: {
  no: number
  title: ReactNode
  children?: ReactNode
}) {
  return (
    <li className="grid grid-cols-[32px_1fr] gap-x-4 md:grid-cols-[40px_1fr] md:gap-x-5">
      <span className="num grid size-8 place-items-center rounded-full bg-brand-50 text-[14px] font-bold text-brand-700 md:size-10 md:text-[15px]">
        {no}
      </span>
      <div className="min-w-0 pt-0.5 md:pt-1.5">
        <h3 className="text-[18px] leading-[1.5] font-bold text-ink md:text-[20px]">
          {title}
        </h3>
        {children && <div className="mt-3 grid gap-4">{children}</div>}
      </div>
    </li>
  )
}

/* 콘솔·앱 화면 캡처 — 옅은 회색 면 위에 올립니다. */
export function Shot({
  src,
  alt,
  width,
  height,
  max = 560,
  caption,
}: {
  src: string
  alt: string
  width: number
  height: number
  max?: number
  caption?: ReactNode
}) {
  return (
    <figure className="mt-1">
      <div className="rounded-[24px] bg-fill-2 p-4 ring-1 ring-line md:p-6">
        {/* 휴대폰에서는 캡처가 작아 읽기 어려워서, 눌러서 원본 크기로 볼 수 있게 합니다. */}
        <a href={src} target="_blank" rel="noopener" className="block" aria-label={`${alt} — 크게 보기 (새 탭)`}>
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            className="mx-auto block h-auto w-full rounded-xl bg-white shadow-card"
            style={{ maxWidth: max }}
          />
        </a>
        <p className="mt-2 text-center text-[13px] font-semibold text-ink-3 md:hidden">눌러서 크게 보기</p>
      </div>
      {caption && (
        <figcaption className="mt-3 text-center text-[14px] leading-[1.6] text-ink-3">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

/* 광고 상태 이름 — 콘솔의 광고 카드와 같은 색입니다. 뜻은 글자가 전하고, 색은 빨리 찾도록 돕습니다. */
const STATUS_COLOR = {
  "작성 중": "text-ink-3",
  "심사 중": "text-[#9a5b00]",
  "심사 보류": "text-[#9a5b00]",
  "심사 반려": "text-[#c9283a]",
  심사취소: "text-ink-3",
  "승인 완료": "text-[#14803f]",
  "집행 전": "text-brand-700",
  "집행 중": "text-[#14803f]",
  "집행 완료": "text-ink-3",
  "집행 중단": "text-ink-3",
  "광고 중단": "text-[#c9283a]",
}
type AdStatus = keyof typeof STATUS_COLOR

export function Status({ name, note }: { name: AdStatus; note?: string }) {
  return (
    <span className={cx("font-bold whitespace-nowrap", STATUS_COLOR[name])}>
      {name}
      {note && ` · ${note}`}
    </span>
  )
}

/* 광고 카드 그림 — 콘솔의 광고 카드와 같은 구성으로 그린 예시입니다. 화면 캡처와 달리
 * 휴대폰에서도 글자가 작아지지 않습니다. 콘솔에서 항목이나 버튼 이름이 바뀌면 함께 고쳐 주세요. */
type AdCardSample = {
  status: AdStatus
  note?: string
  date?: string
  name: string
  /* 끝까지 시청 수 — 지출은 여기에 15초 광고 단가를 곱해 보여 줍니다. */
  views: number
  target: string
  reason?: string
  actions: { name: string; main?: boolean }[]
}
const AD_CARDS = {
  running: {
    status: "집행 중",
    date: "11.01 ~ 11.15",
    name: "신메뉴 영상",
    views: 4120,
    target: "20대 · 서울",
    actions: [{ name: "중단하기" }, { name: "광고 내용 보기" }],
  },
  reviewing: {
    status: "심사 중",
    date: "승인 후 즉시",
    name: "겨울 메뉴 예고",
    views: 0,
    target: "전체",
    actions: [{ name: "신청 취소" }, { name: "광고 내용 보기" }],
  },
  rejected: {
    status: "심사 반려",
    note: "수정 필요",
    name: "리뷰 이벤트 영상",
    views: 0,
    target: "전체",
    reason: "광고 문구 끝에 마침표(.)를 쓸 수 없어요.",
    actions: [{ name: "삭제하기" }, { name: "이어서 작성하기", main: true }],
  },
} satisfies Record<string, AdCardSample>
const AD_CARD_BUDGET = 100_000

/* marks 에 적은 부분에만 차례대로 ⓐⓑⓒ…를 붙이고, caption 이 그 글자를 설명합니다. */
export function AdCardFigure({
  show,
  marks,
  label,
  caption,
}: {
  show: (keyof typeof AD_CARDS)[]
  marks: ("status" | "result" | "reason" | "actions")[]
  label: string
  caption: ReactNode
}) {
  const mark = (part: (typeof marks)[number]) =>
    marks.includes(part) && (
      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-ink text-[11px] leading-none font-bold text-white">
        {"abcd"[marks.indexOf(part)]}
      </span>
    )
  return (
    <figure className="mt-1">
      <div
        role="img"
        aria-label={label}
        className={cx(
          "grid gap-3 rounded-[24px] bg-fill-2 p-2 ring-1 ring-line sm:p-3 xl:gap-4 xl:p-4",
          show.length > 1 ? "md:grid-cols-2" : "md:grid-cols-[minmax(0,380px)] md:justify-center",
        )}
      >
        {show.map((key) => {
          const ad: AdCardSample = AD_CARDS[key]
          const rows = [
            ["끝까지 시청 수", ad.views ? ad.views.toLocaleString("ko-KR") : "-"],
            [
              "지출 / 예산",
              `${(ad.views * AD_PRICE[15]).toLocaleString("ko-KR")} / ${AD_CARD_BUDGET.toLocaleString("ko-KR")}원`,
            ],
            ["광고 단가", `${AD_PRICE[15]}원`],
            ["타겟", ad.target],
          ]
          return (
            <div key={key} className="flex flex-col gap-3 rounded-2xl bg-surface p-3.5 ring-1 ring-line sm:p-4 xl:p-5">
              <div className="flex items-center gap-2 text-[14px] leading-[1.5]">
                {mark("status")}
                <Status name={ad.status} note={ad.note} />
                {ad.date && <span className="num text-[13px] text-ink-3">{ad.date}</span>}
              </div>
              <div className="flex gap-2.5 sm:gap-3">
                {/* 아주 좁은 휴대폰에서는 소재 자리를 빼서 숫자가 한 줄에 들어가게 합니다. */}
                <div className="hidden h-[72px] w-[54px] shrink-0 place-items-center rounded-lg bg-fill text-ink-3 min-[375px]:grid xl:h-[84px] xl:w-[63px]">
                  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
                    <path d="M8 5.5v13L18.5 12 8 5.5z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-[15px] leading-[1.4] font-bold text-ink">
                    {mark("result")}
                    {ad.name}
                  </p>
                  <dl className="mt-1.5 grid gap-0.5 text-[13px] leading-[1.5]">
                    {rows.map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-2">
                        <dt className="whitespace-nowrap text-ink">{k}</dt>
                        <dd className="num text-right text-ink-3">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  {!ad.reason && <p className="mt-1 text-[13px] leading-[1.5] font-semibold text-brand-700">성과 보기</p>}
                </div>
              </div>
              {ad.reason && (
                <div className="flex gap-2 rounded-lg bg-[#fdecee] px-3 py-2.5 text-[13px] leading-[1.55] text-ink">
                  {mark("reason")}
                  <p>
                    <span className="font-bold text-[#c9283a]">반려 사유</span> · {ad.reason}
                  </p>
                </div>
              )}
              <div className="mt-auto flex items-center gap-2">
                {mark("actions")}
                {ad.actions.map((a) => (
                  <span
                    key={a.name}
                    className={cx(
                      "grid min-h-9 flex-1 place-items-center rounded-lg px-1 text-[12px] font-bold whitespace-nowrap min-[375px]:text-[13px]",
                      a.main ? "bg-brand-700 text-white" : "bg-fill text-ink",
                    )}
                  >
                    {a.name}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <figcaption className="mt-3 text-center text-[14px] leading-[1.6] text-balance text-ink-3">{caption}</figcaption>
    </figure>
  )
}

/* 콜아웃 — 노션의 💡 박스. tone=warn 은 불이익·주의 안내에 */
export function Callout({
  children,
  tone = "info",
  title,
}: {
  children: ReactNode
  tone?: "info" | "warn"
  title?: ReactNode
}) {
  return (
    <div
      className={cx(
        "flex gap-3 rounded-2xl px-5 py-4 md:px-6 md:py-5",
        tone === "info" ? "bg-brand-50" : "bg-[#fff6e5]",
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 20 20"
        className={cx(
          "mt-[3px] size-5 shrink-0",
          tone === "info" ? "text-brand-700" : "text-[#b45309]",
        )}
        fill="none"
      >
        <circle cx="10" cy="10" r="8.25" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M10 9v5M10 6.2v.1"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      <div className="min-w-0 text-[15px] leading-[1.7] text-ink md:text-base">
        {title && <p className="font-bold">{title}</p>}
        {children}
      </div>
    </div>
  )
}

/* 다른 문서 바로가기 카드 */
export function GoDoc({
  to,
  at,
  children,
}: {
  to: GuideSlug
  at?: string
  children: ReactNode
}) {
  return (
    <a
      href={docHref(to, at)}
      data-doc={to}
      data-at={at}
      className="group flex items-center justify-between gap-4 rounded-2xl bg-surface px-5 py-4 ring-1 ring-line transition-colors hover:bg-fill-2 md:px-6"
    >
      <span className="text-[15px] font-semibold text-ink md:text-base">
        <span className="text-ink-3">바로가기 · </span>
        {children}
      </span>
      <svg
        aria-hidden
        viewBox="0 0 20 20"
        className="size-5 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-700"
        fill="none"
      >
        <path
          d="M7.5 4.5L13 10l-5.5 5.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  )
}

/* 표 — 넓은 화면에서는 표, 좁은 화면(md 미만)에서는 행마다 카드로 쌓아
 * 옆으로 밀지 않고 읽게 합니다. 표가 넓어 가로 스크롤이 생기면 키보드로도
 * 밀 수 있도록 영역에 초점을 줍니다.
 * 첫 칸이 "⋮" 인 행은 중간을 줄였다는 표시라 카드로 만들지 않고 점만 두며,
 * 값이 빈 칸("")은 카드에서 이름표만 남지 않게 뺍니다. */
export function DataTable({
  head,
  rows,
  caption,
  emphasizeLast,
}: {
  head: ReactNode[]
  rows: ReactNode[][]
  caption?: string
  emphasizeLast?: boolean
}) {
  const last = (i: number) => emphasizeLast && i === rows.length - 1
  return (
    <>
      <div
        role="region"
        aria-label={caption}
        tabIndex={0}
        className="hidden overflow-x-auto rounded-2xl ring-1 ring-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 md:block"
      >
        <table className="w-full min-w-[520px] border-collapse text-left text-[15px] leading-[1.6]">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="bg-fill-2">
            <tr>
              {head.map((h, i) => (
                <th
                  key={i}
                  scope="col"
                  className="px-4 py-3 font-bold whitespace-nowrap text-ink md:px-5"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={i}
                className={cx(
                  "border-t border-line",
                  last(i) && "bg-brand-50/60 font-bold text-ink",
                )}
              >
                {r.map((c, j) => (
                  <td
                    key={j}
                    className={cx(
                      "num px-4 py-3 align-top md:px-5",
                      j === 0 || last(i) ? "text-ink" : "text-ink-2",
                    )}
                  >
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 좁은 화면 — 첫 칸을 제목으로, 나머지는 머리글과 값 */}
      <ul aria-label={caption} className="grid gap-3 md:hidden">
        {rows.map((r, i) =>
          r[0] === "⋮" ? (
            <li key={i} className="text-center leading-none font-bold text-ink-3">
              <span aria-hidden>⋮</span>
              <span className="sr-only">중간 구간 생략</span>
            </li>
          ) : (
            <li
              key={i}
              className={cx(
                "rounded-2xl px-4 py-4 ring-1 ring-line",
                last(i) ? "bg-brand-50/60" : "bg-surface",
              )}
            >
              <p className="num text-[15px] leading-[1.5] font-bold text-ink">
                {r[0]}
              </p>
              {r.length > 1 && (
                <dl className="mt-2 grid gap-1.5">
                  {r.slice(1).map(
                    (c, j) =>
                      c !== "" && (
                        <div key={j} className="grid grid-cols-[minmax(72px,auto)_1fr] gap-3 text-[15px] leading-[1.6]">
                          <dt className="text-ink-3">{head[j + 1]}</dt>
                          <dd className={cx("num", last(i) ? "font-bold text-ink" : "text-ink-2")}>{c}</dd>
                        </div>
                      ),
                  )}
                </dl>
              )}
            </li>
          ),
        )}
      </ul>
    </>
  )
}

/* 큰 단락 안의 소제목 */
export function H3({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-[18px] leading-[1.5] font-bold text-ink md:text-[20px]">
      {children}
    </h3>
  )
}

/* 번호 목록(제목 없는 짧은 조항) */
export function Ordered({ items }: { items: ReactNode[] }) {
  return (
    <ol className="grid gap-3">
      {items.map((it, i) => (
        <li
          key={i}
          className="grid grid-cols-[24px_1fr] gap-2 text-base leading-[1.7] text-ink-2 md:text-[17px]"
        >
          <span className="num pt-px font-bold text-brand-700">{i + 1}.</span>
          <div className="min-w-0">{it}</div>
        </li>
      ))}
    </ol>
  )
}

export const B = ({ children }: { children: ReactNode }) => (
  <strong className="font-bold text-ink">{children}</strong>
)

/* 자주 묻는 질문 — 질문마다 관련 문서로 가는 링크를 붙일 수 있습니다. */
export function FaqList({
  items,
}: {
  items: { q: string; a: string; more?: { to: GuideSlug; at?: string; label: string } }[]
}) {
  return (
    <dl className="grid gap-4">
      {items.map((it) => (
        <div key={it.q} className="rounded-2xl bg-surface p-5 ring-1 ring-line md:p-6">
          <dt className="text-[17px] leading-[1.5] font-bold text-ink">
            <span className="num mr-2 text-brand-700">Q.</span>
            {it.q}
          </dt>
          <dd className="mt-2 text-[15px] leading-[1.7] text-ink-2 md:text-base">
            {it.a}
            {it.more && (
              <span className="mt-2 block">
                <DocLink to={it.more.to} at={it.more.at}>
                  {it.more.label} 자세히 보기
                </DocLink>
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/* 용어 사전 */
export function Glossary({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-line overflow-hidden rounded-2xl ring-1 ring-line">
      {items.map(([term, desc]) => (
        <div key={term} className="grid gap-1 px-5 py-4 md:grid-cols-[180px_1fr] md:gap-6 md:px-6">
          <dt className="text-[15px] font-bold text-ink md:text-base">{term}</dt>
          <dd className="text-[15px] leading-[1.7] text-ink-2 md:text-base">{desc}</dd>
        </div>
      ))}
    </dl>
  )
}

/* 광고 상품 카드 — 콘솔 첫 화면(로그인 전)의 상품 카드 세 장과 같은 색·문구·그림·HOT 꼬리표입니다.
 * 영상·배너 카드를 누르면 그 상품의 단락으로 갑니다. 보면소득 카드는 갈 단락이 없어 누를 수 없습니다.
 * 색이 곧 상품을 뜻하므로 다른 곳에는 쓰지 않습니다. 그림은 글 아래 줄에 놓여 글과 겹치지 않습니다. */
const PRODUCTS: Array<{
  id: string
  href?: string
  name: string
  title: string
  desc: string
  from: string
  to: string
  ink: string
  art: string
  tag?: string
}> = [
  {
    id: "app",
    name: "보면소득",
    title: "광고해요에 광고를 등록하면,",
    desc: "광고를 즐겨 보는 '보면소득' 앱 이용자들에게 내 광고가 보여져요.",
    from: "#fbf7ec",
    to: "#f6e3b4",
    ink: "#8a5a00",
    art: artApp,
    tag: "HOT",
  },
  {
    id: "video",
    href: "#video",
    name: "영상 광고",
    title: "썸네일 노출은 무제한 무료!",
    desc: "영상 광고를 끝까지 시청한 경우에만 광고비가 차감돼요.",
    from: "#f1f4fb",
    to: "#c9d8f3",
    ink: "#1a4fb0",
    art: artVideo,
    tag: "HOT",
  },
  {
    id: "banner",
    href: "#banner",
    name: "배너 광고",
    title: "썸네일 노출은 무제한 무료!",
    desc: `${BANNER_CPC}원부터 누구나 쉽고 부담 없이 배너광고를 시작할 수 있어요.`,
    from: "#f0f7f3",
    to: "#c4ead6",
    ink: "#086337",
    art: artBanner,
    tag: "HOT",
  },
]

export function ProductCards() {
  return (
    <ul aria-label="광고 상품" className="grid gap-x-3 gap-y-5 pt-3 md:grid-cols-3">
      {PRODUCTS.map((p) => {
        const Box = p.href ? "a" : "div"
        return (
          <li key={p.id}>
            <Box
              href={p.href}
              className={`relative flex h-full flex-col rounded-2xl p-5 md:min-h-[236px] ${
                p.href ? "transition-[filter] hover:brightness-[.98]" : ""
              }`}
              style={{
                background: `linear-gradient(135deg, ${p.from} 20%, ${p.to})`,
                boxShadow: `inset 0 0 0 1px ${p.to}`,
              }}
            >
              {p.tag && (
                <span
                  className="absolute -top-3 right-3 rounded-full px-3 py-1 text-[13px] leading-[1.4] font-bold text-white"
                  style={{ background: "linear-gradient(90deg, #d4420c, #d92f5e)" }}
                >
                  {p.tag}
                </span>
              )}
              <span className="text-[14px] leading-[1.4] font-bold" style={{ color: p.ink }}>
                {p.name}
              </span>
              <span className="mt-1.5 text-[19px] leading-[1.4] font-bold break-keep text-ink-strong md:text-[17px] xl:text-[18px]">
                {p.title}
              </span>
              <span className="mt-1.5 text-[14px] leading-[1.5] break-keep text-ink-2">{p.desc}</span>
              <img
                src={p.art}
                alt=""
                width={96}
                height={96}
                loading="lazy"
                decoding="async"
                className="mt-auto w-16 self-end pt-2 md:w-[72px]"
              />
            </Box>
          </li>
        )
      })}
    </ul>
  )
}

/* 과금 구조 — 광고해요 홈 02 섹션의 체크 목록을 가이드 본문 폭에 맞춰 옮겼습니다. */
export function Differences() {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-fill-2 ring-1 ring-line">
      {AD_DIFFERENCES.map((d) => (
        <li key={d.title} className="flex gap-3 px-5 py-4 md:gap-4 md:px-6 md:py-5">
          <Check className="mt-0.5 size-6 text-brand-600" />
          <div className="min-w-0">
            <p className="text-[17px] leading-[1.5] font-bold text-ink">{d.title}</p>
            <p className="mt-1 text-[15px] leading-[1.7] text-ink-2 md:text-base">{d.desc}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

/* 영상 광고 과금 그림 — 광고해요 홈 03 섹션의 두 그림(광고비 나눔 막대, 끝까지
 * 가는 재생 막대)입니다. reveal-children 안에 두어 화면에 들어오면 막대가 차오릅니다. */
const VIEWER_SHARE = Math.round((REWARD[15] / AD_PRICE[15]) * 100)

export function VideoBilling() {
  return (
    <div className="reveal-children grid gap-4 md:grid-cols-2">
      <div className="flex flex-col rounded-2xl bg-fill-2 p-5 ring-1 ring-line md:p-6">
        <p className="text-[17px] leading-[1.5] font-bold text-ink">끝까지 본 시청만 과금돼요</p>
        <p className="mt-1 text-[15px] leading-[1.7] text-ink-2">
          재생 막대가 끝에 닿아야 광고비가 나가요. 중간에 넘기면 0원이에요.
        </p>
        <div className="mt-auto pt-6" aria-hidden>
          <div className="relative h-2 rounded-full bg-line">
            <div className="seek absolute inset-y-0 left-0 rounded-full bg-brand-600">
              <span className="absolute top-1/2 right-0 size-4 translate-x-1/2 -translate-y-1/2 rounded-full bg-surface ring-2 ring-brand-600" />
            </div>
          </div>
          <div className="mt-3 flex justify-between text-[13px] text-ink-2">
            <span className="num">0:00</span>
            <span className="font-semibold text-brand-700">끝까지 봄</span>
            <span className="num">0:{String(AD_LENGTHS[0]).padStart(2, "0")}</span>
          </div>
        </div>
      </div>
      <div className="flex flex-col rounded-2xl bg-fill-2 p-5 ring-1 ring-line md:p-6">
        <p className="text-[17px] leading-[1.5] font-bold text-ink">광고비가 시청자에게 돌아가요</p>
        <p className="mt-1 text-[15px] leading-[1.7] text-ink-2">
          15초 광고 기준 끝까지 본 1건 {AD_PRICE[15]}원 중 {REWARD[15]}원이 광고를 본
          사람의 소득이 돼요.
        </p>
        <div className="mt-auto pt-6" aria-hidden>
          <div className="h-2 overflow-hidden rounded-full bg-line">
            <div className="fill h-full rounded-full bg-brand-600" style={{ width: `${VIEWER_SHARE}%` }} />
          </div>
          <div className="mt-3 flex justify-between text-[13px] text-ink-2">
            <span>
              시청자에게 <b className="num text-ink">{REWARD[15]}원</b>
            </span>
            <span>
              운영·노출 <b className="num text-ink">{AD_PRICE[15] - REWARD[15]}원</b>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* 흐름도 — 단계 카드를 화살표로 잇습니다. 넓은 화면은 가로, 좁은 화면은 세로로
 * 쌓습니다. tone=muted 단계는 조건이 맞을 때만 생기는 갈래(환급·환불 등)예요. */
export type FlowStep = { title: ReactNode; desc: ReactNode; tone?: "main" | "muted" }

export function Flow({ steps, label }: { steps: FlowStep[]; label: string }) {
  /* 단계가 5개 이상이면 본문 폭(최대 780px)에서 가로로 놓기엔 카드가 너무 좁아져,
   * 늘 세로로 쌓고 md 부터는 한 줄에 제목과 설명을 나란히 둡니다. */
  const wide = steps.length >= 5
  return (
    <ol
      aria-label={label}
      className={cx("grid", wide ? "gap-1.5" : "gap-2 md:flex md:items-stretch md:gap-0")}
    >
      {steps.map((s, i) => (
        <li key={i} className="contents">
          <div
            className={cx(
              "flex-1 rounded-2xl px-4 py-4 ring-1",
              wide ? "md:flex md:items-center md:gap-4 md:py-3.5" : "md:py-5",
              s.tone === "muted" ? "bg-surface ring-line" : "bg-brand-50 ring-brand-100",
            )}
          >
            <p
              className={cx(
                "flex items-center gap-2 text-[15px] leading-[1.45] font-bold text-ink",
                wide && "md:w-32 md:shrink-0",
              )}
            >
              <span
                className={cx(
                  "num grid size-6 shrink-0 place-items-center rounded-full text-[13px]",
                  s.tone === "muted" ? "bg-fill text-ink-2" : "bg-brand-700 text-white",
                )}
              >
                {i + 1}
              </span>
              {s.title}
            </p>
            <p className={cx("mt-1.5 text-[14px] leading-[1.6] text-ink-2", wide && "md:mt-0 md:text-[15px]")}>
              {s.desc}
            </p>
          </div>
          {i < steps.length - 1 && (
            <span
              aria-hidden
              className={cx("grid place-items-center text-ink-3", !wide && "md:w-7 md:shrink-0")}
            >
              <svg viewBox="0 0 20 20" className={cx("rotate-90", wide ? "size-4" : "size-5 md:rotate-0")} fill="none">
                <path d="M4 10h11M11 5.5L15.5 10 11 14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}

/* 계산 예시 카드 — 영수증처럼 더하고 빼서 마지막 줄에 결과를 보여 줍니다. */
export function CalcCard({
  title,
  rows,
  total,
  note,
}: {
  title: ReactNode
  rows: [ReactNode, string][]
  total: [ReactNode, string]
  note?: ReactNode
}) {
  return (
    <div className="rounded-2xl bg-fill-2 p-5 ring-1 ring-line md:p-6">
      <p className="text-[15px] font-bold text-ink md:text-base">{title}</p>
      <dl className="mt-4 grid gap-2.5">
        {rows.map(([k, v], i) => (
          <div key={i} className="flex items-baseline justify-between gap-4 text-[15px] leading-[1.5]">
            <dt className="text-ink-2">{k}</dt>
            <dd className={cx("num shrink-0 font-semibold", v.startsWith("−") ? "text-[#b45309]" : "text-ink")}>
              {v}
            </dd>
          </div>
        ))}
        <div className="mt-1.5 flex items-baseline justify-between gap-4 border-t border-dashed border-ink-3/40 pt-3.5">
          <dt className="text-[15px] font-bold text-ink">{total[0]}</dt>
          <dd className="num shrink-0 text-[22px] font-extrabold text-brand-700">{total[1]}</dd>
        </div>
      </dl>
      {note && <p className="mt-3 text-[14px] leading-[1.6] text-ink-3">{note}</p>}
    </div>
  )
}

/* 소재 비율 도식 — 실제 가로:세로 비율대로 틀을 그려 크기 차이를 한눈에 보여 줍니다. */
export function RatioFrames({
  items,
  label,
}: {
  items: { name: string; ratio: [number, number]; size: string; tone?: "main" | "muted" }[]
  label: string
}) {
  return (
    <ul aria-label={label} className="grid grid-cols-2 items-end gap-4 rounded-2xl bg-fill-2 p-5 ring-1 ring-line sm:flex sm:flex-wrap sm:gap-6 md:p-6">
      {items.map((it) => {
        const [w, h] = it.ratio
        /* 가장 긴 변을 기준 상자(가로 152px, 세로 120px)에 맞춥니다. */
        const scale = Math.min(152 / w, 120 / h)
        return (
          <li key={it.name} className="flex min-w-0 flex-col">
            <div
              aria-hidden
              className={cx(
                "grid place-items-center rounded-lg border-2 border-dashed text-[13px] font-bold",
                it.tone === "muted" ? "border-ink-3/50 bg-surface text-ink-2" : "border-brand-600/60 bg-brand-50 text-brand-700",
              )}
              /* 좁은 칸에서는 폭만 줄고 비율(aspect-ratio)은 그대로 둡니다. */
              style={{ width: Math.round(w * scale), maxWidth: "100%", aspectRatio: `${w} / ${h}` }}
            >
              <span className="num">{w} : {h}</span>
            </div>
            <p className="mt-2.5 text-[14px] leading-[1.4] font-bold text-ink">{it.name}</p>
            <p className="num text-[13px] leading-[1.5] text-ink-3">{it.size}</p>
          </li>
        )
      })}
    </ul>
  )
}

/* 카테고리 목차 카드 — 긴 규정 목록 앞에 두어 바로 해당 항목으로 갑니다. */
export function IndexCards({ items }: { items: { id: string; title: string; count: number }[] }) {
  return (
    <ol className="grid grid-cols-2 gap-2">
      {items.map((it, i) => (
        <li key={it.id}>
          <a
            href={`#${it.id}`}
            className="group flex h-full min-h-12 items-center gap-2 rounded-xl bg-surface px-3 py-2.5 ring-1 ring-line transition-colors hover:bg-fill-2 sm:min-h-13 sm:gap-3 sm:px-4 sm:py-3"
          >
            <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-[12px] font-bold text-brand-700 sm:size-7 sm:text-[13px]">
              {i + 1}
            </span>
            <span className="min-w-0 flex-1 text-[14px] leading-[1.4] font-semibold text-ink sm:text-[15px]">{it.title}</span>
            {/* 좁은 화면 2열에서는 개수를 빼서 제목 자리를 넓힙니다. */}
            <span className="num hidden shrink-0 text-[13px] font-semibold text-ink-3 sm:inline">{it.count}개</span>
          </a>
        </li>
      ))}
    </ol>
  )
}
