// Client-side text extraction for file formats whose content isn't already
// plain text. Both libraries run entirely in the browser — no server round
// trip, no paid API, nothing leaves the admin's own tab. This is extraction
// only: it gets the text layer of a PDF or the text of a DOCX out so the
// existing paragraph-based parser (parseTextOrMarkdown) can turn it into
// knowledge items. A PDF with no text layer (a scan) still needs OCR, which
// is not implemented — see parseKnowledgeFile's dispatch below.
import * as pdfjsLib from "pdfjs-dist";
// Vite bundles the worker file itself and gives back its final served URL.
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export async function extractPdfText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const doc = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    // pdf.js gives text runs, not paragraphs — item.hasEOL marks the end of
    // a visual line, which is the closest signal available to reconstruct
    // line/paragraph breaks instead of collapsing a whole page to one line.
    let text = "";
    for (const item of content.items as any[]) {
      text += ("str" in item ? item.str : "") + ("hasEOL" in item && item.hasEOL ? "\n" : " ");
    }
    pages.push(text.trim());
  }
  const text = pages.filter(Boolean).join("\n\n");
  if (!text.trim()) {
    throw new Error(
      "No extractable text found — this PDF is likely a scanned image. OCR for scanned documents is not implemented."
    );
  }
  return text;
}

export async function extractDocxText(file: File): Promise<string> {
  // Vite resolves mammoth's package.json "browser" field automatically, so
  // this pulls in the browser-safe build (no Node fs/zlib) rather than the
  // Node-only entry point.
  const mammoth = await import("mammoth");
  const buffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  if (!result.value.trim()) {
    throw new Error("No text found in this DOCX file.");
  }
  return result.value;
}

/**
 * Gets plain text out of an uploaded file, whatever its format, so the
 * existing text/markdown parser can turn it into draft knowledge items.
 * Throws a clear, specific error for formats this doesn't support yet
 * (images needing OCR, audio/video needing transcription) rather than
 * silently producing nothing.
 */
export async function extractTextFromFile(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "txt":
    case "md":
    case "markdown":
    case "json":
    case "csv":
      return file.text();
    case "pdf":
      return extractPdfText(file);
    case "docx":
      return extractDocxText(file);
    case "png":
    case "jpg":
    case "jpeg":
      throw new Error(
        "Image OCR is not implemented — this would need either a paid vision API or a local OCR model " +
          "(e.g. Tesseract.js, which downloads a multi-megabyte language model at runtime). Out of scope for now."
      );
    case "mp3":
    case "wav":
    case "mp4":
    case "mov":
      throw new Error(
        "Audio/video transcription is not implemented — there is no local, dependency-free speech-to-text " +
          "model available in this environment, and a paid transcription API would need its own API key and cost."
      );
    default:
      throw new Error(`Unsupported file type: .${ext}`);
  }
}
