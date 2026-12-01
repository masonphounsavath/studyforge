import "server-only";

import { extractText } from "unpdf";

/** Separator between pages in extracted text; generateCards chunks on it. */
export const PAGE_BREAK = "\f";

/** Pages with less text than this are treated as empty (title slides, images). */
const MIN_PAGE_CHARS = 20;

export type ExtractedPdf = {
  totalPages: number;
  emptyPages: number;
  /** Non-empty pages joined with PAGE_BREAK. */
  text: string;
};

export async function extractPdfText(data: Uint8Array): Promise<ExtractedPdf> {
  const { totalPages, text } = await extractText(data, { mergePages: false });

  const pages = text.map((page) =>
    page
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim(),
  );
  const nonEmpty = pages.filter((p) => p.length >= MIN_PAGE_CHARS);

  return {
    totalPages,
    emptyPages: pages.length - nonEmpty.length,
    text: nonEmpty.join(PAGE_BREAK),
  };
}
