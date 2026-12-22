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

/**
 * A spreadsheet has real row/column structure, unlike a PDF or DOCX's free
 * text — so unlike those, auto-splitting each row into its own knowledge
 * item is reliable here (same as the existing CSV parser). Returns the raw
 * 2D array; `parseXlsxRows` in knowledge.ts turns it into items.
 */
export async function extractXlsxRows(file: File): Promise<unknown[][]> {
  const { readSheet } = await import("read-excel-file/browser");
  return readSheet(file);
}

/**
 * OCR for a scanned document or image, via Tesseract.js (WASM, runs
 * entirely in the browser — no paid vision API). This only transcribes
 * visible text; it does not understand the image's content, layout or
 * meaning — see the brief's own distinction between OCR and true visual
 * understanding. All assets (worker script, WASM core, English + German
 * trained-data files) are bundled with the admin build and served from its
 * own origin, specifically so no request goes to Tesseract.js's default
 * CDN (cdn.jsdelivr.net), which is outside this project's allowed hosts —
 * and outside many production deployments' CSP/allowlists too. The
 * trained-data files add ~5.6MB to the admin build; that's a one-time
 * download for an admin who uses OCR, not something that reaches the
 * public-facing widget.
 */
export async function extractImageOcrText(file: File, locale: "en" | "de" = "en"): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  const lang = locale === "de" ? "deu" : "eng";
  const worker = await createWorker(lang, 1, {
    workerPath: "/tesseract/worker.min.js",
    corePath: "/tesseract/tesseract-core-simd-lstm.wasm.js",
    langPath: "/tessdata",
    gzip: false,
  });
  try {
    const { data } = await worker.recognize(file);
    const text = data.text.trim();
    if (!text) {
      throw new Error("No text recognised in this image — OCR works best on clear, high-contrast scans.");
    }
    return text;
  } finally {
    await worker.terminate();
  }
}

/**
 * Decodes an audio or video file's audio track to mono 16kHz PCM, the input
 * format Whisper expects. The browser's own Web Audio API does the
 * decoding, which is why this works for common video containers too (an
 * mp4/mov's audio track), not just audio files — decodeAudioData decodes
 * whatever codec the browser itself supports, same as `<video>`/`<audio>`.
 */
async function decodeToMono16kPcm(file: File): Promise<Float32Array> {
  const buffer = await file.arrayBuffer();
  const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
  const probeCtx = new AudioContextCtor();
  let decoded: AudioBuffer;
  try {
    decoded = await probeCtx.decodeAudioData(buffer);
  } catch {
    throw new Error("Could not decode this file's audio — the format or codec may not be supported by this browser.");
  } finally {
    probeCtx.close();
  }
  const targetRate = 16000;
  const offline = new OfflineAudioContext(1, Math.ceil(decoded.duration * targetRate), targetRate);
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start();
  const rendered = await offline.startRendering();
  return rendered.getChannelData(0);
}

/**
 * Audio/video transcription via a local Whisper model (whisper-tiny,
 * multilingual, quantized), running entirely in the browser through
 * onnxruntime-web (WASM) — no paid transcription API, nothing leaves the
 * admin's own tab. Model weights (~44MB) and the ONNX Runtime WASM engine
 * (~14MB) are bundled with the admin build and served from its own origin,
 * same reasoning as the OCR module: Hugging Face's default CDN is outside
 * this project's allowed hosts, and most production deployments wouldn't
 * want a third-party model host on their CSP either. ~58MB is a real
 * one-time cost for an admin who uses this — notably bigger than OCR's
 * ~5.6MB because a speech model is simply larger than OCR trained data; a
 * smaller distilled Whisper variant could reduce this if that trade-off
 * matters more than accuracy.
 */
export async function extractAudioVideoText(file: File, locale: "en" | "de" = "en"): Promise<string> {
  const { pipeline, env } = await import("@huggingface/transformers");
  env.allowRemoteModels = false;
  env.allowLocalModels = true;
  env.localModelPath = "/";
  (env.backends.onnx as any).wasm.wasmPaths = "/onnxruntime/";
  (env.backends.onnx as any).wasm.numThreads = 1;

  const audio = await decodeToMono16kPcm(file);
  const transcriber = await pipeline("automatic-speech-recognition", "whisper-tiny", { dtype: "q8" });
  const output = await transcriber(audio, {
    language: locale === "de" ? "german" : "english",
    task: "transcribe",
  });
  const result = Array.isArray(output) ? output[0] : output;
  const text = (result && "text" in result ? (result as any).text : "").trim();
  if (!text) {
    throw new Error("No speech recognised in this file.");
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
export async function extractTextFromFile(file: File, locale: "en" | "de" = "en"): Promise<string> {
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
      return extractImageOcrText(file, locale);
    case "mp3":
    case "wav":
    case "mp4":
    case "mov":
      return extractAudioVideoText(file, locale);
    default:
      throw new Error(`Unsupported file type: .${ext}`);
  }
}
