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
export function parseTextOrMarkdown(tenantId: string, raw: string, sourceType: "text" | "markdown", sourceRef?: string): KnowledgeItem[] {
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

/**
 * Dispatches a file by extension to the right parser. PDF, DOCX, image-OCR,
 * audio/video transcription and website extraction are Phase 1 unfinished —
 * they need a server-side extraction step (see IMPLEMENTATION.md) and throw
 * here rather than silently producing nothing.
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
    case "pdf":
    case "docx":
    case "png":
    case "jpg":
    case "jpeg":
    case "mp3":
    case "wav":
    case "mp4":
    case "mov":
      throw new Error(
        `.${ext} ingestion needs a server-side extraction worker (OCR / transcription) that is not part of Phase 1. ` +
          `See IMPLEMENTATION.md → "Knowledge sources not yet implemented".`
      );
    default:
      throw new Error(`Unsupported file type: .${ext}`);
  }
}
