import { KnowledgeItem, KnowledgeSourceType } from '../core/types';
export declare function draftKnowledgeItem(tenantId: string, question: string, answer: string, sourceType: KnowledgeSourceType, sourceRef?: string, category?: string): KnowledgeItem;
/** Plain text / Markdown: splits on blank-line-separated blocks of
 * "Q: ...\nA: ..." (or "## question\nanswer"). Falls back to treating
 * each paragraph as a single answer with the first line as its question. */
export declare function parseTextOrMarkdown(tenantId: string, raw: string, sourceType: "text" | "markdown" | "pdf" | "docx" | "website", sourceRef?: string): KnowledgeItem[];
/** JSON: expects an array of { question, answer, category? } — the format the
 * admin dashboard exports, and the simplest for a developer to hand-author. */
export declare function parseJson(tenantId: string, raw: string, sourceRef?: string): KnowledgeItem[];
/** CSV: expects headers question,answer[,category]. Minimal RFC-4180 parser
 * (handles quoted fields with embedded commas) — no external dependency. */
export declare function parseCsv(tenantId: string, raw: string, sourceRef?: string): KnowledgeItem[];
/** Excel (.xlsx/.xls): same column convention as CSV — a header row naming
 * question/answer[/category] columns — but reading already-parsed rows
 * (from read-excel-file) rather than a raw string, since a spreadsheet's
 * row/column structure is read directly rather than text-parsed. */
export declare function parseXlsxRows(tenantId: string, rows: unknown[][], sourceRef?: string): KnowledgeItem[];
/**
 * PDF and DOCX text extraction (fileExtract.ts) gets the document's text out
 * reliably, but NOT its paragraph structure: a PDF has no "blank line"
 * concept at the text-run level (pdf.js only marks line endings, not blank
 * ones), and a DOCX's paragraph breaks don't reliably distinguish "this line
 * continues the previous answer" from "this starts a new Q&A pair" either —
 * confirmed by testing both against a real converted FAQ document, where the
 * blank-line-based splitter (used for .txt/.md) either merged unrelated
 * answers together or split a single answer across rows. Rather than chase
 * a fragile heuristic for an inherently hard problem (this is what document-
 * understanding AI exists for), a PDF or DOCX upload lands as ONE pending
 * item per file with the raw extracted text as its answer — matching the
 * brief's own "Upload → Extract → Structure → Review → Approve" pipeline,
 * where structuring a document into distinct Q&A items is the admin's step,
 * not something auto-split that might silently merge or sever answers.
 *
 * The same reasoning applies to a fetched website page (sourceType
 * "website"): tested against real HTML where a question and its answer sit
 * in separate <p>/<div> tags (a common FAQ markup pattern) — the blank-line
 * splitter treated each as its own item, producing a page full of
 * one-line, duplicated-as-both-question-and-answer rows instead of paired
 * Q&A. One reviewable item per page avoids that.
 */
export declare function draftKnowledgeItemFromDocument(tenantId: string, filename: string, text: string, sourceType: "pdf" | "docx" | "website" | "image-ocr" | "audio-transcript" | "video-transcript"): KnowledgeItem[];
/**
 * Dispatches already-extracted text by original file extension to the right
 * parser. PDF/DOCX don't come through here — see
 * draftKnowledgeItemFromDocument above for why they're handled separately.
 * Image OCR and audio/video transcription also don't come through here —
 * they land via draftKnowledgeItemFromDocument too, same one-item reasoning
 * (a transcript is free text with no reliable Q&A boundaries either).
 */
export declare function parseKnowledgeFile(tenantId: string, filename: string, raw: string): KnowledgeItem[];
