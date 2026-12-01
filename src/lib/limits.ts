/** Upload / generation limits shared by the browser and the server. */
export const DOCUMENTS_BUCKET = "documents";
export const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB (also enforced by the bucket)
export const MAX_PDF_PAGES = 300;
export const MAX_SOURCE_TEXT_CHARS = 1_000_000;
