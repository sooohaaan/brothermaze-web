import { Fragment, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react"
import { COMPANY, LINKS } from "../content"
import { Container, SplitWords, cx, isPlainClick } from "../shared/ui"
import { GUIDE_HOME, LEGAL_DOCS, type GuideSlug, type LegalSlug } from "../sites"
import { DOCS, GROUPS, docBySlug, type GuideDoc } from "../guide/docs"
import { docHref, legalHref } from "../guide/blocks"
import { DocIcon } from "../guide/icons"
import logoBomyeon from "../assets/logo-bomyeon.png"
import artAbout from "../assets/3d/guide-about.webp"
import artSignup from "../assets/3d/guide-signup.webp"
import artCharge from "../assets/3d/guide-charge.webp"
import artRegister from "../assets/3d/guide-register.webp"
import artReview from "../assets/3d/guide-review.webp"
import artPerformance from "../assets/3d/guide-performance.webp"
import artPolicy from "../assets/3d/guide-policy.webp"
import artAsk from "../assets/3d/guide-ask.webp"
import artContact from "../assets/3d/guide-contact.webp"

/*
 * 광고해요 서비스 이용 가이드 — 노션 가이드를 광고해요 홈페이지와 같은
 * 토큰·타입 스케일로 옮긴 화면입니다.
 *   /adhaeyo/guide/         목차(노션 첫 화면의 세 묶음)
 *   /adhaeyo/guide/<slug>/  문서 — 왼쪽에 가이드 목록과 현재 문서 목차
 */

type Props = {
  slug?: GuideSlug
  /** 주소의 문서가 없을 때 — 목차 위에 안내를 띄웁니다. */
  missing?: boolean
  open: (slug?: GuideSlug, at?: string) => void
  openLegal: (slug: LegalSlug) => void
}

/* 가이드 링크(data-doc)와 약관 링크(data-legal)는 새로고침 없이 화면만 바꿉니다.
 * 약관 화면(LegalPage)도 같은 목록을 쓰므로 함께 씁니다. */
export function guideLinkClick(
  e: MouseEvent,
  { slug, open, openLegal }: Pick<Props, "slug" | "open" | "openLegal">,
) {
  const l = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-legal]")
  if (l && isPlainClick(e)) {
    e.preventDefault()
    openLegal(l.dataset.legal as LegalSlug)
    return
  }
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-doc]")
  if (!a || !isPlainClick(e)) return
  e.preventDefault()
  const to = (a.dataset.doc || undefined) as GuideSlug | undefined
  const at = a.dataset.at
  /* 같은 문서 안의 단락 링크는 주소의 #만 바꾸고 그 자리로 옮깁니다. */
  if (at && to === slug) {
    window.history.pushState(null, "", `#${at}`)
    document.getElementById(at)?.scrollIntoView({ block: "start" })
    return
  }
  open(to, at)
}

export default function GuidePage({ slug, missing, open, openLegal }: Props) {
  const onClick = (e: MouseEvent) => guideLinkClick(e, { slug, open, openLegal })

  return (
    <main id="main" onClick={onClick}>
      {slug ? <DocView doc={docBySlug(slug)} /> : <Hub missing={missing} />}
      {slug ? <ToTop /> : null}
      {slug ? <ContactSlim /> : <Contact />}
    </main>
  )
}

/* ── 목차 ─────────────────────────────────────────────── */
function Hub({ missing }: { missing?: boolean }) {
  return (
    <>
      <section aria-label="이용 가이드 소개" className="bg-ground pt-12 pb-12 md:pt-20 md:pb-16">
        <Container>
          {missing && (
            <p role="status" className="mb-8 rounded-2xl bg-fill-2 px-5 py-4 text-[15px] leading-[1.6] font-semibold text-ink-2 ring-1 ring-line">
              찾는 문서가 없어요. 주소가 바뀌었을 수 있어요. 아래 목록에서 문서를 골라 주세요.
            </p>
          )}
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_400px] xl:gap-20">
          <div>
          <p className="text-[15px] font-semibold text-ink-3">광고해요 이용 가이드</p>
          <h1 className="reveal-words mt-4 text-[32px] leading-[1.3] font-bold tracking-[-0.01em] text-ink-strong md:text-[48px] 2xl:text-[56px]">
            <SplitWords>
              처음이어도 쉽게
              <br />
              <span className="text-brand-600">광고해요</span> 사용법
            </SplitWords>
          </h1>
          <p className="mt-5 max-w-[560px] text-base leading-[1.6] text-ink-2 md:text-lg">
            {GUIDE_HOME.description} 가입부터 첫 광고 집행까지 필요한 내용을
            순서대로 담았어요.
          </p>
          </div>
          <Journey />
          </div>
        </Container>
      </section>

      <section aria-label="가이드 목록" className="bg-ground pb-20 md:pb-30">
        <Container className="reveal-children grid gap-14 md:gap-20">
          {GROUPS.map((g, gi) => {
            const docs = DOCS.filter((d) => d.group === g.id)
            /* 보면소득 카드까지 센 개수가 3의 배수일 때만 lg 부터 3열 — 그 밖에는 2열로 두어
             * 마지막 줄에 카드 하나만 남지 않게 합니다. 2열인 md 구간에서는 보면소득 카드가
             * 두 칸을 차지해 줄을 채웁니다. */
            const count = docs.length + (g.id === "start" ? 1 : 0)
            return (
              <div key={g.id}>
                <div className="flex items-baseline gap-3">
                  <span className="num text-[22px] font-extrabold text-brand-600 md:text-[26px]">
                    {String(gi + 1).padStart(2, "0")}
                  </span>
                  <h2 className="text-[24px] leading-[1.4] font-bold text-ink md:text-[32px]">
                    {g.title}
                  </h2>
                </div>
                <ul className={cx("mt-6 grid gap-4 md:mt-8 md:grid-cols-2 md:gap-5", count % 3 === 0 && "lg:grid-cols-3")}>
                  {docs.map((d) => (
                    <li key={d.slug}>
                      <HubCard
                        href={docHref(d.slug)}
                        slug={d.slug}
                        title={d.title}
                        lead={d.lead}
                        art={
                          <img
                            src={ART[d.slug]}
                            alt=""
                            width={96}
                            height={96}
                            loading="lazy"
                            decoding="async"
                            className="w-19 md:w-18 xl:w-24"
                          />
                        }
                      />
                    </li>
                  ))}
                  {g.id === "start" && (
                    <li className="md:max-lg:col-span-2">
                      <HubCard
                        href={import.meta.env.BASE_URL}
                        label="광고가 노출되는 곳"
                        title="보면소득 둘러보기"
                        lead="내 광고를 보게 될 사람들이 쓰는 앱이에요."
                        /* 문서 카드와 달리 보면소득 앱으로 가는 카드라 3D 그림 대신 앱 아이콘을 붙입니다. */
                        art={
                          <img
                            src={logoBomyeon}
                            alt=""
                            width={56}
                            height={56}
                            loading="lazy"
                            className="block size-12 rounded-[14px] md:size-14 md:rounded-2xl"
                          />
                        }
                      />
                    </li>
                  )}
                </ul>
                {/* 약관은 문서 카드가 아니라 따로 둔 페이지라, 정책 묶음 아래에 링크로 잇습니다. */}
                {g.id === "help" && (
                  <nav aria-label="약관" className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 md:mt-6">
                    <span className="mr-2 text-[15px] font-bold text-ink-3">약관</span>
                    {LEGAL_DOCS.map((m) => (
                      <a
                        key={m.slug}
                        href={legalHref(m.slug)}
                        data-legal={m.slug}
                        className="inline-flex min-h-11 items-center rounded-full bg-fill-2 px-4 text-[15px] font-semibold text-ink-2 ring-1 ring-line transition-colors hover:bg-brand-50 hover:text-brand-700"
                      >
                        {m.short}
                      </a>
                    ))}
                  </nav>
                )}
              </div>
            )
          })}
        </Container>
      </section>
    </>
  )
}

/* 첫 광고까지의 순서 — 넓은 화면에서 히어로 오른쪽을 채우고, 각 단계 문서로 바로 갑니다. */
const JOURNEY: { slug: GuideSlug; label: string }[] = [
  { slug: "signup", label: "가입하고 광고 계정 만들기" },
  { slug: "charge", label: "광고비 충전하기" },
  { slug: "register", label: "광고 등록하기" },
  { slug: "review", label: "소재 심사 받기" },
  { slug: "performance", label: "성과 확인하기" },
]

function Journey() {
  return (
    <nav aria-label="첫 광고까지 5단계" className="hidden rounded-[32px] bg-fill-2 p-6 ring-1 ring-line lg:block">
      <p className="px-2 text-[15px] font-bold text-ink">첫 광고까지 5단계</p>
      <ol className="mt-3 grid">
        {JOURNEY.map((j, i) => (
          <li key={j.slug} className="relative">
            {i < JOURNEY.length - 1 && (
              <span aria-hidden className="absolute top-[60px] bottom-[-4px] left-[31.5px] w-px bg-brand-100" />
            )}
            <a
              href={docHref(j.slug)}
              data-doc={j.slug}
              className="group flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-surface"
            >
              <DocIcon slug={j.slug} />
              <span className="min-w-0 flex-1">
                <span className="num block text-[13px] font-bold text-brand-700">STEP {i + 1}</span>
                <span className="block text-[16px] font-bold text-ink group-hover:text-brand-700">{j.label}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/* 문서 카드의 3D 그림 — 콘솔 첫 화면의 그림과 같은 재질·조명입니다. 원본 장면은 저장소 밖
 * 3d-scenes/adhaeyo 에 있습니다. 가입·충전·등록 카드는 콘솔 '시작하는 방법'의 단계 그림과 같은 물건입니다. */
const ART: Record<GuideSlug, string> = {
  about: artAbout,
  signup: artSignup,
  charge: artCharge,
  register: artRegister,
  review: artReview,
  performance: artPerformance,
  policy: artPolicy,
  faq: artAsk,
}

/* 가이드 홈 카드 — 콘솔 첫 화면의 '광고 상품' 카드와 같은 형식(번지는 바탕, 얇은 테두리,
 * 맨 위 제목, 오른쪽 아래 그림)입니다. 콘솔의 파랑·초록은 영상·배너 광고를
 * 뜻하는 색이라 문서 카드는 연파랑 한 가지만 쓰고, 문서가 아닌 카드(slug 없음)는 회색입니다. */
function HubCard({
  href,
  slug,
  label,
  title,
  lead,
  art,
}: {
  href: string
  slug?: GuideSlug
  label?: string
  title: string
  lead: string
  art: ReactNode
}) {
  return (
    <a
      href={href}
      data-doc={slug}
      className={cx(
        "relative flex h-full min-h-44 flex-col justify-between gap-4 rounded-3xl p-6 ring-1 ring-inset transition-[filter] hover:brightness-[.98] md:min-h-54 md:p-8",
        slug ? "bg-[linear-gradient(135deg,#f8fbff_20%,#dcebfd)] ring-[#d6e6fa]" : "bg-fill-2 ring-line",
      )}
    >
      <div>
        {label && <p className="mb-1 text-[14px] leading-[1.4] font-bold text-ink-3">{label}</p>}
        <h3 className="text-[20px] leading-[1.45] font-bold text-ink-strong md:text-[22px]">{title}</h3>
        {/* 좁은 화면에서는 그림이 설명 옆에 놓여서 그 자리를 비워 둡니다. */}
        <p className="mt-2 pr-16 text-[15px] leading-[1.6] text-ink-2 md:pr-0">{lead}</p>
      </div>
      <span
        className={
          slug
            ? "absolute right-3.5 bottom-3 md:right-5 md:bottom-4"
            : "absolute right-5 bottom-5 md:static md:-mr-2 md:-mb-2 md:self-end"
        }
      >
        {art}
      </span>
    </a>
  )
}

/* ── 문서 ─────────────────────────────────────────────── */
/* 스크롤 위치에 맞춰 목차의 현재 항목을 표시합니다. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    setActive(ids[0])
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el)
    const onScroll = () => {
      /* 모바일은 헤더 아래 현재 단락 막대만큼 기준선을 내립니다. */
      const line = window.innerWidth < 1024 ? 140 : 120
      let cur = ids[0]
      for (const el of els) {
        if (el.getBoundingClientRect().top - line <= 0) cur = el.id
      }
      /* 페이지 끝에 닿으면 마지막 항목을 켭니다. */
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4)
        cur = els[els.length - 1]?.id ?? cur
      setActive(cur)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [ids.join("|")])
  return active
}

/* 주소의 # 뒤에 붙은 단락 id. 풀 수 없는 글자(예: #%)면 단락이 없는 것으로 봅니다. */
function hashId() {
  try {
    return decodeURIComponent(window.location.hash.slice(1))
  } catch {
    return ""
  }
}

function DocView({ doc }: { doc: GuideDoc }) {
  const ids = doc.sections.flatMap((s) => [s.id, ...(s.subs ?? []).map((t) => t.id)])
  const active = useActiveSection(ids)

  /* /adhaeyo/guide/policy/#refund 같은 주소로 바로 들어오면 그 단락으로
   * 이동합니다. 본문이 스크립트로 그려지므로 브라우저 기본 이동은 놓칩니다. */
  useEffect(() => {
    const id = hashId()
    if (!id) return
    /* 부드러운 스크롤(html 의 scroll-behavior)은 첫 화면 렌더와 겹치면
     * 중간에 멈춰서, 즉시 이동하고 글꼴이 늦게 들어와 밀린 경우를 위해
     * 한 번 더 맞춥니다. */
    const jump = () => {
      document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" })
      /* 바로 이동하면 scroll 이벤트가 목차 표시보다 먼저 지나가 버리는 경우가 있어,
       * 현재 단락 표시(목차·모바일 막대)가 따라오도록 한 번 더 알립니다. */
      window.dispatchEvent(new Event("scroll"))
    }
    const raf = requestAnimationFrame(jump)
    const t = window.setTimeout(jump, 400)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(t)
    }
  }, [doc.slug])
  const idx = DOCS.findIndex((d) => d.slug === doc.slug)
  const prev = DOCS[idx - 1]
  const next = DOCS[idx + 1]
  const group = GROUPS.find((g) => g.id === doc.group)!

  return (
    <Container className="grid gap-10 pt-8 pb-20 md:pt-12 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-16 lg:pb-30">
      <Sidebar doc={doc} active={active} />

      <article className="min-w-0 max-w-[780px]">
        <nav aria-label="현재 위치" className="text-[14px] font-semibold text-ink-3">
          <a href={docHref()} data-doc="" className="inline-flex min-h-11 items-center hover:text-brand-700">
            이용 가이드
          </a>
          <span aria-hidden className="mx-2 text-line">/</span>
          <span>{group.title}</span>
        </nav>
        <div className="mt-4 flex items-center gap-3 md:gap-4">
          <DocIcon slug={doc.slug} size="sm" />
          <h1 className="text-[30px] leading-[1.3] font-bold tracking-[-0.01em] text-ink-strong md:text-[44px]">
            {doc.title}
          </h1>
        </div>
        <p className="mt-4 text-base leading-[1.6] text-ink-2 md:text-lg">{doc.description}</p>
        <p className="mt-3 flex flex-wrap gap-x-4 text-[14px] font-semibold text-ink-3">
          {doc.effective && <span>시행일 {doc.effective}</span>}
          <span>
            마지막 업데이트{" "}
            <time dateTime={doc.updated}>
              {doc.updated.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1년 $2월 $3일")}
            </time>
          </span>
        </p>

        {/* 모바일 — 문서 목차를 접어서 보여줍니다. 문서마다 새로 그려서(key), 다른 문서로
            옮기면 펼쳐 둔 목록이 접힌 상태로 돌아갑니다. */}
        <Fragment key={doc.slug}>
          <MobileToc doc={doc} />
          <MobileSectionBar doc={doc} active={active} />
          <MobileDocs doc={doc} />
        </Fragment>

        <div className="mt-12 grid gap-16 md:mt-16 md:gap-20">
          {doc.sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
              <h2
                id={`${s.id}-h`}
                className="text-[24px] leading-[1.4] font-bold tracking-[-0.01em] text-ink md:text-[30px]"
              >
                {s.title}
              </h2>
              <div className="mt-6 grid gap-6 md:mt-8">{s.body}</div>
            </section>
          ))}
        </div>

        <nav
          aria-label="이전·다음 가이드"
          className="mt-20 grid gap-4 border-t border-line pt-10 sm:grid-cols-2"
        >
          {prev ? <PagerCard doc={prev} dir="prev" /> : <span className="hidden sm:block" />}
          {next && <PagerCard doc={next} dir="next" />}
        </nav>
      </article>
    </Container>
  )
}

/* doc — 지금 보는 가이드 문서, legal — 지금 보는 약관(약관 화면에서 쓸 때) */
export function Sidebar({ doc, legal, active }: { doc?: GuideDoc; legal?: LegalSlug; active: string }) {
  /* 목록이 길어 스크롤될 때, 지금 읽는 항목이 늘 보이게 합니다. */
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>('[aria-current="location"]') ??
      box.current?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!el || !box.current) return
    const b = box.current.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    if (r.top < b.top || r.bottom > b.bottom)
      box.current.scrollTop += r.top - b.top - b.height / 3
  }, [active, doc?.slug, legal])
  return (
    <aside aria-label="가이드 목록" className="hidden lg:block">
      <div ref={box} className="sticky top-[96px] max-h-[calc(100vh-120px)] overflow-y-auto pr-2 pb-8">
        <a
          href={docHref()}
          data-doc=""
          className="inline-flex min-h-10 items-center gap-1.5 text-[14px] font-semibold text-ink-3 hover:text-brand-700"
        >
          <svg aria-hidden viewBox="0 0 20 20" className="size-4" fill="none">
            <path d="M12.5 4.5L7 10l5.5 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          이용 가이드 처음으로
        </a>
        {GROUPS.map((g) => (
          <div key={g.id} className="mt-6">
            <p className="px-3 text-[13px] font-bold text-ink-3">{g.title}</p>
            <ul className="mt-2 grid gap-0.5">
              {DOCS.filter((d) => d.group === g.id).map((d) => {
                const on = d.slug === doc?.slug
                return (
                  <li key={d.slug}>
                    <a
                      href={docHref(d.slug)}
                      data-doc={d.slug}
                      aria-current={on ? "page" : undefined}
                      className={cx(
                        "flex min-h-10 items-center rounded-xl px-3 text-[15px] font-semibold transition-colors",
                        on ? "bg-brand-50 text-brand-700" : "text-ink-2 hover:bg-fill-2 hover:text-ink",
                      )}
                    >
                      {d.title}
                    </a>
                    {on && (
                      <ul className="my-1.5 ml-3 grid gap-0.5 border-l border-line pl-3">
                        {d.sections.map((s) => {
                          const inSub = s.subs?.some((t) => t.id === active)
                          return (
                            <li key={s.id}>
                              <a
                                href={`#${s.id}`}
                                aria-current={active === s.id ? "location" : undefined}
                                className={cx(
                                  "-ml-[13px] flex min-h-8 items-center border-l-2 pl-3 text-[14px] leading-[1.45] transition-colors",
                                  active === s.id || inSub
                                    ? "border-brand-600 font-semibold text-ink"
                                    : "border-transparent text-ink-3 hover:text-ink",
                                )}
                              >
                                {s.title}
                              </a>
                              {/* 소제목은 그 단락을 읽는 동안에만 펼칩니다. */}
                              {s.subs && (active === s.id || inSub) && (
                                <ul className="mt-0.5 mb-1 grid gap-0.5 pl-3">
                                  {s.subs.map((t) => (
                                    <li key={t.id}>
                                      <a
                                        href={`#${t.id}`}
                                        aria-current={active === t.id ? "location" : undefined}
                                        className={cx(
                                          "flex min-h-7 items-center text-[13px] leading-[1.45] transition-colors",
                                          active === t.id ? "font-semibold text-brand-700" : "text-ink-3 hover:text-ink",
                                        )}
                                      >
                                        {t.title}
                                      </a>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </li>
                          )
                        })}
                      </ul>
                    )}
                    {/* 약관은 서비스 운영 정책 바로 아래에 둡니다. */}
                    {g.id === "help" && d.slug === "policy" &&
                      LEGAL_DOCS.map((m) => (
                        <a
                          key={m.slug}
                          href={legalHref(m.slug)}
                          data-legal={m.slug}
                          aria-current={m.slug === legal ? "page" : undefined}
                          className={cx(
                            "flex min-h-10 items-center rounded-xl px-3 text-[15px] font-semibold transition-colors",
                            m.slug === legal ? "bg-brand-50 text-brand-700" : "text-ink-2 hover:bg-fill-2 hover:text-ink",
                          )}
                        >
                          {m.short}
                        </a>
                      ))}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  )
}

function MobileToc({ doc }: { doc: GuideDoc }) {
  const ref = useRef<HTMLDetailsElement>(null)
  return (
    <details ref={ref} className="group mt-8 rounded-2xl bg-fill-2 ring-1 ring-line lg:hidden">
      <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between px-5 text-[15px] font-bold text-ink [&::-webkit-details-marker]:hidden">
        이 문서의 목차
        <svg aria-hidden viewBox="0 0 20 20" className="size-5 text-ink-3 transition-transform group-open:rotate-180" fill="none">
          <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <ol className="grid gap-1 px-5 pb-4">
        {doc.sections.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              onClick={() => ref.current && (ref.current.open = false)}
              className="flex min-h-11 items-center gap-3 text-[15px] text-ink-2 hover:text-brand-700"
            >
              <span className="num w-5 font-bold text-brand-700">{i + 1}</span>
              {s.title}
            </a>
          </li>
        ))}
      </ol>
    </details>
  )
}

/* 모바일 — 본문을 읽는 동안 헤더 아래에 붙어 지금 단락을 알려 주고,
 * 누르면 목차를 펼칩니다. 첫 단락에 닿기 전(위쪽 목차가 보일 때)은 숨깁니다. */
function MobileSectionBar({ doc, active }: { doc: GuideDoc; active: string }) {
  const [shown, setShown] = useState(false)
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const first = document.getElementById(doc.sections[0].id)
    const f = () => setShown(!!first && first.getBoundingClientRect().top < 120)
    f()
    window.addEventListener("scroll", f, { passive: true })
    return () => window.removeEventListener("scroll", f)
  }, [doc.slug])
  useEffect(() => {
    if (!shown) setOpen(false)
  }, [shown])
  /* 펼친 목록은 바깥을 누르거나 Esc 로도 닫습니다. 휴대폰에서는 글자만 있는 곳을 눌러도
   * 알 수 있게 mousedown 대신 pointerdown 을 씁니다. */
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setOpen(false)
      box.current?.querySelector("button")?.focus()
    }
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onDown)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onDown)
    }
  }, [open])
  /* 소제목 위치여도 막대에는 큰 단락 이름을 보여 줍니다. */
  const idx = Math.max(
    0,
    doc.sections.findIndex((s) => s.id === active || s.subs?.some((t) => t.id === active)),
  )
  return (
    <div
      ref={box}
      data-section-bar
      aria-hidden={!shown}
      className={cx(
        "fixed inset-x-0 top-16 z-30 border-b border-line bg-ground transition-[opacity,transform] duration-200 lg:hidden",
        shown ? "opacity-100" : "pointer-events-none -translate-y-2 opacity-0",
        open && "shadow-float",
      )}
    >
      <Container>
        <button
          type="button"
          tabIndex={shown ? 0 : -1}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-11 w-full items-center gap-3 text-left text-[15px] font-bold text-ink"
        >
          <span className="num shrink-0 text-[13px] font-bold text-brand-700">
            {idx + 1}/{doc.sections.length}
          </span>
          <span className="min-w-0 flex-1 truncate">{doc.sections[idx].title}</span>
          <svg aria-hidden viewBox="0 0 20 20" className={cx("size-5 shrink-0 text-ink-3 transition-transform", open && "rotate-180")} fill="none">
            <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {open && (
          <ol className="grid max-h-[60vh] gap-0.5 overflow-y-auto overscroll-contain border-t border-line pt-1 pb-3">
            {doc.sections.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={() => setOpen(false)}
                  aria-current={i === idx ? "location" : undefined}
                  className={cx(
                    "flex min-h-11 items-center gap-3 text-[15px]",
                    i === idx ? "font-bold text-brand-700" : "text-ink-2",
                  )}
                >
                  <span className="num w-5 font-bold text-brand-700">{i + 1}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        )}
      </Container>
    </div>
  )
}

/* 모바일 — 다른 가이드 문서로 가는 목록 (데스크톱은 왼쪽 목록) */
export function MobileDocs({ doc, legal }: { doc?: GuideDoc; legal?: LegalSlug }) {
  const ref = useRef<HTMLDetailsElement>(null)
  return (
    <details ref={ref} className="group mt-3 rounded-2xl bg-fill-2 ring-1 ring-line lg:hidden">
      <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between px-5 text-[15px] font-bold text-ink [&::-webkit-details-marker]:hidden">
        다른 가이드 보기
        <svg aria-hidden viewBox="0 0 20 20" className="size-5 text-ink-3 transition-transform group-open:rotate-180" fill="none">
          <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="grid gap-4 px-5 pb-4">
        {GROUPS.map((g) => (
          <div key={g.id}>
            <p className="text-[13px] font-bold text-ink-3">{g.title}</p>
            <ul className="mt-1 grid gap-0.5">
              {DOCS.filter((d) => d.group === g.id).map((d) => (
                <li key={d.slug}>
                  <a
                    href={docHref(d.slug)}
                    data-doc={d.slug}
                    aria-current={d.slug === doc?.slug ? "page" : undefined}
                    /* 지금 보는 문서를 다시 골라도 접습니다. */
                    onClick={() => ref.current && (ref.current.open = false)}
                    className={cx(
                      "flex min-h-11 items-center text-[15px]",
                      d.slug === doc?.slug ? "font-bold text-brand-700" : "text-ink-2 hover:text-brand-700",
                    )}
                  >
                    {d.title}
                  </a>
                  {g.id === "help" && d.slug === "policy" &&
                    LEGAL_DOCS.map((m) => (
                      <a
                        key={m.slug}
                        href={legalHref(m.slug)}
                        data-legal={m.slug}
                        aria-current={m.slug === legal ? "page" : undefined}
                        onClick={() => ref.current && (ref.current.open = false)}
                        className={cx(
                          "flex min-h-11 items-center text-[15px]",
                          m.slug === legal ? "font-bold text-brand-700" : "text-ink-2 hover:text-brand-700",
                        )}
                      >
                        {m.short}
                      </a>
                    ))}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <a href={docHref()} data-doc="" className="flex min-h-11 items-center text-[15px] font-semibold text-ink-3 hover:text-brand-700">
          이용 가이드 처음으로
        </a>
      </div>
    </details>
  )
}

/* 모바일 — 길게 내려 읽은 뒤 맨 위로 */
function ToTop() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    /* 내려 읽는 동안에는 본문을 가리지 않게 숨기고, 위로 올릴 때와 문서 끝에서만 보입니다. */
    let last = window.scrollY
    const f = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 8) return
      const end = window.innerHeight + y >= document.documentElement.scrollHeight - 200
      setOn(y > 900 && (y < last || end))
      last = y
    }
    window.addEventListener("scroll", f, { passive: true })
    return () => window.removeEventListener("scroll", f)
  }, [])
  return (
    <button
      type="button"
      aria-label="맨 위로"
      tabIndex={on ? 0 : -1}
      aria-hidden={!on}
      onClick={() => window.scrollTo({ top: 0 })}
      className={cx(
        "fixed right-4 z-30 grid size-12 place-items-center rounded-full bg-surface text-ink shadow-float ring-1 ring-line transition-opacity lg:hidden",
        on ? "opacity-100" : "pointer-events-none opacity-0",
      )}
      style={{ bottom: "max(16px, env(safe-area-inset-bottom))" }}
    >
      <svg aria-hidden viewBox="0 0 20 20" className="size-5" fill="none">
        <path d="M5 12.5l5-5 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

function PagerCard({ doc, dir }: { doc: GuideDoc; dir: "prev" | "next" }) {
  return (
    <a
      href={docHref(doc.slug)}
      data-doc={doc.slug}
      className={cx(
        "group flex flex-col gap-1 rounded-2xl p-5 ring-1 ring-line transition-colors hover:bg-fill-2 md:p-6",
        dir === "next" && "sm:items-end sm:text-right",
      )}
    >
      <span className="text-[13px] font-semibold text-ink-3">
        {dir === "prev" ? "← 이전 가이드" : "다음 가이드 →"}
      </span>
      <span className="text-[17px] font-bold text-ink group-hover:text-brand-700">{doc.title}</span>
    </a>
  )
}

/* ── 문의 — 노션 첫 화면의 💡 안내 ─────────────────────── */
/* 광고주 콘솔 첫 화면의 신규회원 지원 배너와 같은 모양이에요. 두 버튼은 폭이 같고, 순서도 콘솔처럼 테두리 버튼이 먼저예요.
   파란 바탕에서는 기본 파란 초점 테두리가 안 보여서 흰색으로 그려요. */
const CONTACT_BTN =
  "inline-flex h-12 w-full items-center justify-center rounded-full text-base font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-white md:h-11 md:w-[150px] md:text-[15px] lg:h-[51px] lg:w-[198px] lg:text-base"

function Contact() {
  return (
    <section aria-label="문의하기" className="bg-ground pb-20 md:pb-30">
      <Container>
        {/* 휴대폰에서는 그림이 맨 위에 놓여요. 넓은 화면에서는 가로 3 : 세로 1이고(글이 길면 높이가 늘어요), 그림은 오른쪽 아래에 붙고,
            글은 그림을 뺀 왼쪽 칸의 가운데에 놓여요. 콘솔 배너(본문 1200px)의 글 칸 644px·그림 580px·오른쪽 여백 20px을 비율로 옮겼어요. */}
        <div className="relative flex flex-col items-center rounded-[20px] bg-[linear-gradient(180deg,#5aa5f5,#1568cc_48%,#0a55b5)] px-6 pb-6 text-center text-white md:aspect-[3/1] md:items-start md:justify-center md:rounded-3xl md:bg-[linear-gradient(100deg,#0a55b5,#0f62c6_45%,#5aa5f5)] md:px-0 md:py-8">
          <img
            src={artContact}
            alt=""
            width={1200}
            height={828}
            loading="lazy"
            decoding="async"
            className="w-[min(330px,calc(100%+16px))] max-w-none md:absolute md:right-[1.67%] md:bottom-0 md:w-[48.33%]"
          />
          <div className="relative flex w-full flex-col items-center md:w-[53.67%] md:px-6">
            <h2 className="text-[24px] leading-8 font-bold lg:text-[32px] lg:leading-10">
              광고 소재 만들기가 어렵거나
              <br className="hidden sm:block" /> 궁금한 점이 있으신가요?
            </h2>
            <p className="mt-3 text-base leading-[1.6] text-balance text-white md:text-[15px] lg:text-[17px]">
              {COMPANY.email}으로 메일을 보내 주시면 광고해요가 도와드릴게요.
            </p>
            <div className="mt-5 flex w-[min(100%,300px)] flex-col gap-2 md:mt-6 md:w-auto md:flex-row lg:mt-8">
              <a
                href={LINKS.console}
                className={cx(CONTACT_BTN, "text-white ring-1 ring-white/40 ring-inset hover:bg-white/10")}
              >
                광고해요 로그인
              </a>
              <a
                href={`mailto:${COMPANY.email}`}
                className={cx(CONTACT_BTN, "bg-white text-brand-700 hover:bg-brand-50")}
              >
                메일 보내기
              </a>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

/* 문서 끝 — 긴 본문 뒤에 큰 배너 대신 한 줄짜리 문의 안내를 둡니다. */
function ContactSlim() {
  return (
    <section aria-label="문의하기" className="bg-ground pb-20 md:pb-24">
      <Container>
        <div className="flex flex-col gap-4 rounded-3xl bg-brand-50 px-6 py-5 sm:flex-row sm:items-center sm:justify-between md:px-8">
          <p className="text-[15px] leading-[1.6] text-ink md:text-base">
            <b className="font-bold">궁금한 점이 남았나요?</b>{" "}
            <span className="text-ink-2">{COMPANY.email}으로 메일을 보내 주시면 도와드릴게요.</span>
          </p>
          <a
            href={`mailto:${COMPANY.email}`}
            className="inline-flex h-11 shrink-0 items-center justify-center self-start rounded-full bg-brand-700 px-5 text-[15px] font-bold text-white transition-colors hover:bg-brand-800 sm:self-auto"
          >
            메일 보내기
          </a>
        </div>
      </Container>
    </section>
  )
}
