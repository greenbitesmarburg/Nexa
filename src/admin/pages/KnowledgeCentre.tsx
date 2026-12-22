import React, { useEffect, useRef, useState } from "react";
import type { KnowledgeItem } from "../../core/types";
import type { NexaStore } from "../../intelligence/store";
import { draftKnowledgeItem, parseKnowledgeFile } from "../../intelligence/knowledge";

export function KnowledgeCentre({ store, tenantId }: { store: NexaStore; tenantId: string }) {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [a, setA] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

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
        const text = await file.text();
        const parsed = parseKnowledgeFile(tenantId, file.name, text);
        await store.upsertKnowledge(parsed);
      } catch (e: any) {
        setError(`${file.name}: ${e.message}`);
      }
    }
    refresh();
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
        <div>Drag &amp; drop .txt, .md, .json or .csv files here, or click to browse</div>
        <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 4 }}>
          PDF, DOCX, images, audio and video need a server-side extraction worker — not available in Phase 1.
        </div>
        <input ref={fileRef} type="file" multiple hidden accept=".txt,.md,.json,.csv" onChange={(e) => handleFiles(e.target.files)} />
      </div>
      {error && <div className="admin-card" style={{ color: "#E8637A" }}>{error}</div>}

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
