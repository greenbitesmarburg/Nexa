import React, { useEffect, useRef, useState } from "react";
import type { KnowledgeItem } from "../../core/types";
import type { NexaStore } from "../../intelligence/store";
import { draftKnowledgeItem, draftKnowledgeItemFromDocument, parseKnowledgeFile, parseXlsxRows } from "../../intelligence/knowledge";
import { extractTextFromFile, extractXlsxRows } from "../../intelligence/fileExtract";

export function KnowledgeCentre({ store, tenantId }: { store: NexaStore; tenantId: string }) {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [a, setA] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [extractLocale, setExtractLocale] = useState<"en" | "de">("en");

  async function refresh() {
    setItems(await store.listKnowledge());
  }
  useEffect(() => {
    refresh();
  }, [store]);

  async function handleFiles(files: FileList | null) {
    if (!files || !files.length) return;
    setError(null);
    for (const file of Array.from(files)) {
      try {
        const ext = file.name.split(".").pop()?.toLowerCase();
        let parsed: KnowledgeItem[];
        if (ext === "xlsx" || ext === "xls") {
          const rows = await extractXlsxRows(file);
          parsed = parseXlsxRows(tenantId, rows, file.name);
        } else {
          const text = await extractTextFromFile(file, extractLocale);
          parsed =
            ext === "pdf" || ext === "docx"
              ? draftKnowledgeItemFromDocument(tenantId, file.name, text, ext)
              : ext === "png" || ext === "jpg" || ext === "jpeg"
                ? draftKnowledgeItemFromDocument(tenantId, file.name, text, "image-ocr")
                : ext === "mp3" || ext === "wav"
                  ? draftKnowledgeItemFromDocument(tenantId, file.name, text, "audio-transcript")
                  : ext === "mp4" || ext === "mov"
                    ? draftKnowledgeItemFromDocument(tenantId, file.name, text, "video-transcript")
                    : parseKnowledgeFile(tenantId, file.name, text);
        }
        await store.upsertKnowledge(parsed);
      } catch (e: any) {
        setError(`${file.name}: ${e.message}`);
      }
    }
    refresh();
  }

  const [websiteUrl, setWebsiteUrl] = useState("");
  const [websiteBusy, setWebsiteBusy] = useState(false);

  async function handleWebsite() {
    if (!websiteUrl.trim()) return;
    setError(null);
    setWebsiteBusy(true);
    try {
      const { text } = await store.callEdgeFunction<{ text: string }>("nexa-website-ingest", { url: websiteUrl.trim() });
      const parsed = draftKnowledgeItemFromDocument(tenantId, websiteUrl.trim(), text, "website");
      await store.upsertKnowledge(parsed);
      setWebsiteUrl("");
      refresh();
    } catch (e: any) {
      setError(`${websiteUrl}: ${e.message}`);
    } finally {
      setWebsiteBusy(false);
    }
  }

  async function addManual() {
    if (!q.trim() || !a.trim()) return;
    const item = draftKnowledgeItem(tenantId, q, a, "manual");
    await store.upsertKnowledge([item]);
    setQ("");
    setA("");
    refresh();
  }

  async function setStatus(item: KnowledgeItem, status: KnowledgeItem["status"]) {
    await store.upsertKnowledge([{ ...item, status, version: item.version + 1, updatedAt: new Date().toISOString() }]);
    refresh();
  }

  async function remove(id: string) {
    await store.deleteKnowledge(id);
    refresh();
  }

  return (
    <div>
      <h2>Knowledge Centre</h2>

      <div
        className="admin-card"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        style={{ borderStyle: "dashed", textAlign: "center", cursor: "pointer" }}
        onClick={() => fileRef.current?.click()}
      >
        <div>
          Drag &amp; drop .txt, .md, .json, .csv, .xlsx, .pdf, .docx, .png, .jpg, .mp3, .wav, .mp4 or .mov files
          here, or click to browse
        </div>
        <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 4 }}>
          .xlsx needs a "question" and "answer" column (first sheet, first row), same convention as CSV — each
          row becomes its own item. PDF, DOCX, image (OCR) and audio/video (speech-to-text) all run their
          extraction in your browser and land as one item per file for you to split or edit below —
          automatically re-splitting into separate Q&amp;A pairs isn't reliable, so this doesn't pretend to. OCR
          reads the text in an image; it does not understand what the image shows. Audio/video transcription
          (a local Whisper model) writes down the words spoken; it does not understand tone, speakers or
          meaning beyond the text. The first use of either downloads its model files (~5.6MB for OCR, ~58MB
          for speech-to-text) — a one-time cost per browser, not something that reaches the public widget.
        </div>
        <div className="form-field" style={{ marginTop: 8 }} onClick={(e) => e.stopPropagation()}>
          <label>Language (for image OCR and audio/video transcription)</label>
          <select
            className="admin-input"
            value={extractLocale}
            onChange={(e) => setExtractLocale(e.target.value as "en" | "de")}
          >
            <option value="en">English</option>
            <option value="de">Deutsch</option>
          </select>
        </div>
        <input
          ref={fileRef}
          type="file"
          multiple
          hidden
          accept=".txt,.md,.json,.csv,.xlsx,.xls,.pdf,.docx,.png,.jpg,.jpeg,.mp3,.wav,.mp4,.mov"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
      {error && <div className="admin-card" style={{ color: "#E8637A" }}>{error}</div>}

      <div className="admin-card">
        <div className="admin-label" style={{ marginBottom: 8 }}>Add from a website page</div>
        <div className="form-field">
          <label>Page URL</label>
          <input
            className="admin-input"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="https://example.com/faq"
          />
        </div>
        <button className="admin-btn" disabled={websiteBusy || !websiteUrl.trim()} onClick={handleWebsite}>
          {websiteBusy ? "Fetching…" : "Fetch & add for review"}
        </button>
        <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 8 }}>
          Fetched server-side (see nexa-website-ingest) to avoid the browser's cross-origin restrictions. Lands
          as one item for the whole page, same as a PDF/DOCX upload — splitting it into separate Q&amp;A pairs
          automatically isn't reliable (a question and its answer are often in separate HTML elements), so this
          doesn't pretend to; split or edit it below before approving.
        </p>
      </div>

      <div className="admin-card">
        <div className="admin-label" style={{ marginBottom: 8 }}>Add manually</div>
        <div className="form-field">
          <label>Question / topic</label>
          <input className="admin-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="What are your opening hours?" />
        </div>
        <div className="form-field">
          <label>Answer</label>
          <textarea className="admin-textarea" value={a} onChange={(e) => setA(e.target.value)} placeholder="We're open Mon–Fri, 9am–6pm CET." />
        </div>
        <button className="admin-btn" onClick={addManual}>Add for review</button>
      </div>

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr><th>Question</th><th>Answer</th><th>Source</th><th>Status</th><th /></tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.question}</td>
                <td style={{ maxWidth: 280 }}>{item.answer}</td>
                <td><span className="admin-badge">{item.sourceType}</span></td>
                <td><span className={`admin-badge ${item.status}`}>{item.status}</span></td>
                <td>
                  <div className="admin-row">
                    {item.status !== "approved" && <button className="admin-btn" onClick={() => setStatus(item, "approved")}>Approve</button>}
                    {item.status !== "rejected" && <button className="admin-btn secondary" onClick={() => setStatus(item, "rejected")}>Reject</button>}
                    <button className="admin-btn danger" onClick={() => remove(item.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={5} style={{ color: "var(--muted)" }}>No knowledge yet — add an item above or upload a file.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
