/*
 * 약관 본문의 모양. 문단, 조 제목, 번호·점 목록, 알림 상자, 표만 씁니다.
 */
/* 글 조각: 보통 글은 문자열, 굵은 글이나 링크는 객체 */
export type LegalSeg = string | { t: string; b?: true; href?: string }

export type LegalItem = { s: LegalSeg[]; c?: LegalBlock[] }

export type LegalBlock =
  | { h: string }
  | { p: LegalSeg[]; c?: LegalBlock[] }
  /* start — 원문이 번호를 1이 아닌 수부터 세는 목록(앞 문단에서 이어지는 번호) */
  | { ol: LegalItem[]; start?: number }
  | { ul: LegalItem[] }
  | { note: LegalSeg[] }
  | { table: { head: LegalSeg[][]; rows: LegalSeg[][][] } }
