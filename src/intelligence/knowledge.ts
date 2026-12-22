import type { KnowledgeItem, KnowledgeSourceType } from "../core/types";

function uid(): string {
  return `k_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

function extractKeywords(question: string, answer: string): string[] {
  const text = `${question} ${answer}`.toLowerCase().replace(/[^\w\säöüß]/g, " ");
  const stop = new Set(["the", "a", "an", "is", "are", "to", "of", "and", "or", "for", "in", "on", "der", "die", "das", "und", "ist", "ein", "eine"]);
  const words = text.split(/\s+/).filter((w) => w.length > 2 && !stop.has(w));
  return Array.from(new Set(words)).slice(0, 12);
}

export function draftKnowledgeItem(
  tenantId: string,
  question: string,
  answer: string,
  sourceType: KnowledgeSourceType,
  sourceRef?: string,
  category?: string
): KnowledgeItem {
  const now = new Date().toISOString();
  return {
    id: uid(),
    tenantId,
    question: question.trim(),
    answer: answer.trim(),
    keywords: extractKeywords(question, answer),
    category,
    sourceType,
    sourceRef,
    status: "pending", // administrator must approve before it's indexed — per the review pipeline
    version: 1,
    createdAt: now,
    updatedAt: now,
  };
}

/** Plain text / Markdown: splits on blank-line-separated blocks of
 * "Q: ...\nA: ..." (or "## question\nanswer"). Falls back to treating
 * each paragraph as a single answer with the first line as its question. */
export function parseTextOrMarkdown(tenantId: string, raw: string, sourceType: "text" | "markdown" | "pdf" | "docx" | "website", sourceRef?: string): KnowledgeItem[] {
  const blocks = raw.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const items: KnowledgeItem[] = [];
  for (const block of blocks) {
    const qMatch = block.match(/^(?:Q:|##?\s*)(.+)/i);
    const aMatch = block.match(/\bA:\s*([\s\S]+)/i);
    if (qMatch && aMatch) {
      items.push(draftKnowledgeItem(tenantId, qMatch[1], aMatch[1], sourceType, sourceRef));
    } else {
      const lines = block.split("\n");
      const question = lines[0].replace(/^#+\s*/, "");
      const answer = lines.slice(1).join(" ").trim() || question;
      items.push(draftKnowledgeItem(tenantId, question, answer, sourceType, sourceRef));
    }
  }
  return items;
}

/** JSON: expects an array of { question, answer, category? } — the format the
 * admin dashboard exports, and the simplest for a developer to hand-author. */
export function parseJson(tenantId: string, raw: string, sourceRef?: string): KnowledgeItem[] {
  const data = JSON.parse(raw);
  const rows = Array.isArray(data) ? data : data.items ?? [];
  return rows
    .filter((r: any) => r && r.question && r.answer)
    .map((r: any) => draftKnowledgeItem(tenantId, String(r.question), String(r.answer), "json", sourceRef, r.category));
}

/** CSV: expects headers question,answer[,category]. Minimal RFC-4180 parser
 * (handles quoted fields with embedded commas) — no external dependency. */
export function parseCsv(tenantId: string, raw: string, sourceRef?: string): KnowledgeItem[] {
  const rows = splitCsvRows(raw);
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const qIdx = header.indexOf("question");
  const aIdx = header.indexOf("answer");
  const cIdx = header.indexOf("category");
  if (qIdx === -1 || aIdx === -1) {
    throw new Error("CSV must have 'question' and 'answer' columns.");
  }
  const items: KnowledgeItem[] = [];
  for (const row of rows.slice(1)) {
    if (!row[qIdx] || !row[aIdx]) continue;
    items.push(draftKnowledgeItem(tenantId, row[qIdx], row[aIdx], "csv", sourceRef, cIdx > -1 ? row[cIdx] : undefined));
  }
  return items;
}

/** Excel (.xlsx/.xls): same column convention as CSV — a header row naming
 * question/answer[/category] columns — but reading already-parsed rows
 * (from read-excel-file) rather than a raw string, since a spreadsheet's
 * row/column structure is read directly rather than text-parsed. */
export function parseXlsxRows(tenantId: string, rows: unknown[][], sourceRef?: string): KnowledgeItem[] {
  if (rows.length < 2) return [];
  const cell = (v: unknown) => (v == null ? "" : String(v)).trim();
  const header = rows[0].map((h) => cell(h).toLowerCase());
  const qIdx = header.indexOf("question");
  const aIdx = header.indexOf("answer");
  const cIdx = header.indexOf("category");
  if (qIdx === -1 || aIdx === -1) {
    throw new Error("Spreadsheet must have 'question' and 'answer' columns (first sheet, first row).");
  }
  const items: KnowledgeItem[] = [];
  for (const row of rows.slice(1)) {
    const q = cell(row[qIdx]);
    const a = cell(row[aIdx]);
    if (!q || !a) continue;
    items.push(draftKnowledgeItem(tenantId, q, a, "xlsx", sourceRef, cIdx > -1 ? cell(row[cIdx]) || undefined : undefined));
  }
  return items;
}

function splitCsvRows(raw: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (inQuotes) {
      if (c === '"' && raw[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && raw[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((f) => f.trim() !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const MAX_DOCUMENT_ANSWER_CHARS = 4000;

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
export function draftKnowledgeItemFromDocument(
  tenantId: string,
  filename: string,
  text: string,
  sourceType: "pdf" | "docx" | "website" | "image-ocr" | "audio-transcript" | "video-transcript"
): KnowledgeItem[] {
  const trimmed = text.trim();
  const truncated = trimmed.length > MAX_DOCUMENT_ANSWER_CHARS;
  const answer = truncated
    ? `${trimmed.slice(0, MAX_DOCUMENT_ANSWER_CHARS)}\n\n[...truncated — split this into separate items or shorten it before approving]`
    : trimmed;
  const question = filename.replace(/\.[^.]+$/, "");
  return [draftKnowledgeItem(tenantId, question, answer, sourceType, filename)];
}

/**
 * Dispatches already-extracted text by original file extension to the right
 * parser. PDF/DOCX don't come through here — see
 * draftKnowledgeItemFromDocument above for why they're handled separately.
 * Image OCR and audio/video transcription also don't come through here —
 * they land via draftKnowledgeItemFromDocument too, same one-item reasoning
 * (a transcript is free text with no reliable Q&A boundaries either).
 */
export function parseKnowledgeFile(tenantId: string, filename: string, raw: string): KnowledgeItem[] {
  const ext = filename.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "txt":
      return parseTextOrMarkdown(tenantId, raw, "text", filename);
    case "md":
    case "markdown":
      return parseTextOrMarkdown(tenantId, raw, "markdown", filename);
    case "json":
      return parseJson(tenantId, raw, filename);
    case "csv":
      return parseCsv(tenantId, raw, filename);
    default:
      throw new Error(`Unsupported file type: .${ext}`);
  }
}
