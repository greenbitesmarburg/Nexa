export declare function extractPdfText(file: File): Promise<string>;
/**
 * A spreadsheet has real row/column structure, unlike a PDF or DOCX's free
 * text — so unlike those, auto-splitting each row into its own knowledge
 * item is reliable here (same as the existing CSV parser). Returns the raw
 * 2D array; `parseXlsxRows` in knowledge.ts turns it into items.
 */
export declare function extractXlsxRows(file: File): Promise<unknown[][]>;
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
export declare function extractImageOcrText(file: File, locale?: "en" | "de"): Promise<string>;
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
export declare function extractAudioVideoText(file: File, locale?: "en" | "de"): Promise<string>;
export declare function extractDocxText(file: File): Promise<string>;
/**
 * Gets plain text out of an uploaded file, whatever its format, so the
 * existing text/markdown parser can turn it into draft knowledge items.
 * Throws a clear, specific error for formats this doesn't support yet
 * (images needing OCR, audio/video needing transcription) rather than
 * silently producing nothing.
 */
export declare function extractTextFromFile(file: File, locale?: "en" | "de"): Promise<string>;
