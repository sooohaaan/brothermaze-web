import type { ReactNode } from "react"
import { Container, cx } from "../shared/ui"
import { Ext } from "../guide/blocks"
import { legalMeta, type LegalSlug } from "../sites"
import type { LegalBlock, LegalItem, LegalSeg } from "../legal/types"
import { TERMS } from "../legal/terms"
import { PRIVACY } from "../legal/privacy"
import { MARKETING } from "../legal/marketing"

/*
 * 광고해요 약관 화면 — /adhaeyo/terms/ (이용약관), /adhaeyo/privacy/ (개인정보 처리방침),
 * /adhaeyo/marketing/ (신규 서비스 및 마케팅 수신 동의).
 * 본문은 src/legal/ 의 원문을 그대로 그립니다. 가이드처럼 목차나 그림을 두지 않고
 * 읽기 좋은 폭의 글 한 단으로만 보여 줍니다.
 */
const BODY: Record<LegalSlug, LegalBlock[]> = { terms: TERMS, privacy: PRIVACY, marketing: MARKETING }

function Segs({ segs }: { segs: LegalSeg[] }) {
  return (
    <>
      {segs.map((s, i) => {
        if (typeof s === "string") return s
        const inner: ReactNode = s.b ? <strong className="font-bold text-ink">{s.t}</strong> : s.t
        return s.href ? (
          <Ext key={i} href={s.href}>
            {inner}
          </Ext>
        ) : (
          <span key={i}>{inner}</span>
        )
      })}
    </>
  )
}

/* 원문의 줄바꿈을 그대로 보여 주려고 whitespace-pre-line 을 씁니다. */
const TEXT = "text-base leading-[1.8] whitespace-pre-line break-words text-ink-2"

function Items({
  items,
  ordered,
  depth,
  start,
}: {
  items: LegalItem[]
  ordered: boolean
  depth: number
  start?: number
}) {
  const List = ordered ? "ol" : "ul"
  return (
    <List
      {...(ordered && start ? { start } : {})}
      className={cx(
        "grid gap-2 pl-6",
        TEXT,
        /* 원문(노션)과 같이 안쪽 번호 목록은 a, b, c 로 셉니다. */
        ordered ? (depth ? "list-[lower-alpha]" : "list-decimal") : "list-disc",
      )}
    >
      {items.map((it, i) => (
        <li key={i} className="min-w-0 pl-1 marker:text-ink-3">
          <Segs segs={it.s} />
          {it.c && (
            <div className="mt-2 grid gap-2 [&>*]:min-w-0">
              <Blocks blocks={it.c} depth={depth + 1} />
            </div>
          )}
        </li>
      ))}
    </List>
  )
}

function Blocks({ blocks, depth = 0 }: { blocks: LegalBlock[]; depth?: number }) {
  return (
    <>
      {blocks.map((b, i) => {
        if ("h" in b)
          return (
            <h2
              key={i}
              className="mt-10 text-[20px] leading-[1.4] font-bold text-ink-strong first:mt-0 md:mt-12 md:text-[22px]"
            >
              {b.h}
            </h2>
          )
        if ("p" in b)
          return (
            <div key={i} className="grid gap-2 [&>*]:min-w-0">
              {b.p.length > 0 && (
                <p className={TEXT}>
                  <Segs segs={b.p} />
                </p>
              )}
              {b.c && (
                <div className="grid gap-2 pl-4 [&>*]:min-w-0">
                  <Blocks blocks={b.c} depth={depth + 1} />
                </div>
              )}
            </div>
          )
        if ("ol" in b) return <Items key={i} items={b.ol} ordered depth={depth} start={b.start} />
        if ("ul" in b) return <Items key={i} items={b.ul} ordered={false} depth={depth} />
        if ("note" in b)
          return (
            <p key={i} className={cx("rounded-2xl bg-fill-2 px-5 py-4", TEXT)}>
              <Segs segs={b.note} />
            </p>
          )
        return (
          /* 좁은 화면에서는 표만 옆으로 밀어 봅니다. */
          <div
            key={i}
            tabIndex={0}
            role="region"
            aria-label="표"
            className="overflow-x-auto rounded-2xl ring-1 ring-line"
          >
            <table className="w-full min-w-[560px] table-fixed border-collapse text-left text-[15px] leading-[1.7] text-ink-2">
              <thead>
                <tr className="bg-fill-2">
                  {b.table.head.map((c, j) => (
                    <th key={j} scope="col" className="px-4 py-3 font-bold text-ink">
                      <Segs segs={c} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.table.rows.map((r, j) => (
                  <tr key={j} className="border-t border-line align-top">
                    {r.map((c, k) => (
                      <td key={k} className="px-4 py-3 whitespace-pre-line">
                        <Segs segs={c} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      })}
    </>
  )
}

export default function LegalPage({ slug }: { slug: LegalSlug }) {
  const meta = legalMeta(slug)
  return (
    <main id="main">
      <Container className="pt-10 pb-20 md:pt-16 md:pb-28">
        <article className="mx-auto max-w-[780px]">
          <h1 className="text-[30px] leading-[1.3] font-bold tracking-[-0.01em] text-ink-strong md:text-[40px]">
            {meta.heading ?? meta.title}
          </h1>
          <p className="mt-3 text-[15px] font-semibold text-ink-3">시행일 {meta.effective}</p>
          <div className="mt-10 grid gap-4 md:mt-12 [&>*]:min-w-0">
            <Blocks blocks={BODY[slug]} />
          </div>
        </article>
      </Container>
    </main>
  )
}
