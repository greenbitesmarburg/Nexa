import React, { useEffect, useState } from "react";
import type { NexaStore, ResponseConfig } from "../../intelligence/store";
import { DEFAULT_RESPONSE_CONFIG } from "../../intelligence/store";

export function ResponseBuilder({ store }: { store: NexaStore; tenantId: string }) {
  const [cfg, setCfg] = useState<ResponseConfig>(DEFAULT_RESPONSE_CONFIG);
  const [topicInput, setTopicInput] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    store.getResponseConfig().then(setCfg);
  }, [store]);

  async function save() {
    await store.setResponseConfig(cfg);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  function addTopic() {
    if (!topicInput.trim()) return;
    setCfg({ ...cfg, prohibitedTopics: [...cfg.prohibitedTopics, topicInput.trim()] });
    setTopicInput("");
  }

  return (
    <div>
      <h2>Response Builder</h2>

      <div className="admin-card">
        <div className="admin-label" style={{ marginBottom: 8 }}>Greeting (plays the "greeting" animation + wave)</div>
        {(["en", "de"] as const).map((loc) => (
          <div className="form-field" key={loc}>
            <label>{loc.toUpperCase()}</label>
            <input
              className="admin-input"
              value={cfg.greetings[loc] ?? ""}
              onChange={(e) => setCfg({ ...cfg, greetings: { ...cfg.greetings, [loc]: e.target.value } })}
            />
          </div>
        ))}
      </div>

      <div className="admin-card">
        <div className="admin-label" style={{ marginBottom: 8 }}>Fallback response (used when confidence is below threshold)</div>
        {(["en", "de"] as const).map((loc) => (
          <div className="form-field" key={loc}>
            <label>{loc.toUpperCase()}</label>
            <textarea
              className="admin-textarea"
              value={cfg.fallback[loc] ?? ""}
              onChange={(e) => setCfg({ ...cfg, fallback: { ...cfg.fallback, [loc]: e.target.value } })}
            />
          </div>
        ))}
      </div>

      <div className="admin-card">
        <div className="admin-label" style={{ marginBottom: 8 }}>Prohibited topics</div>
        <p style={{ color: "var(--muted)", fontSize: 13 }}>
          Any user message containing one of these terms gets the refusal reply below instead of a knowledge-base
          match, whatever the confidence score.
        </p>
        <div className="admin-row" style={{ marginBottom: 10 }}>
          <input className="admin-input" value={topicInput} onChange={(e) => setTopicInput(e.target.value)} placeholder="e.g. medical diagnosis" />
          <button className="admin-btn secondary" onClick={addTopic}>Add</button>
        </div>
        <div className="admin-row" style={{ flexWrap: "wrap" }}>
          {cfg.prohibitedTopics.map((topic, i) => (
            <span key={topic} className="admin-badge">
              {topic}{" "}
              <button
                style={{ background: "none", border: "none", color: "inherit", cursor: "pointer" }}
                onClick={() => setCfg({ ...cfg, prohibitedTopics: cfg.prohibitedTopics.filter((_, idx) => idx !== i) })}
              >
                ✕
              </button>
            </span>
          ))}
        </div>
        {(["en", "de"] as const).map((loc) => (
          <div className="form-field" key={loc} style={{ marginTop: 10 }}>
            <label>Refusal reply ({loc.toUpperCase()})</label>
            <input
              className="admin-input"
              value={cfg.prohibitedReply[loc] ?? ""}
              onChange={(e) => setCfg({ ...cfg, prohibitedReply: { ...cfg.prohibitedReply, [loc]: e.target.value } })}
            />
          </div>
        ))}
      </div>

      <button className="admin-btn" onClick={save}>Save response configuration</button>
      {saved && <span style={{ marginLeft: 10, color: "#6FD89B", fontSize: 13 }}>Saved</span>}

      <div className="admin-card" style={{ marginTop: 16 }}>
        <div className="admin-label">Exact answers</div>
        <p style={{ color: "var(--muted)", fontSize: 13 }}>
          Exact-match Q&amp;A pairs are managed in the Knowledge Centre (manual entries) rather than duplicated
          here, so there is one place that owns what the assistant is allowed to say.
        </p>
      </div>
    </div>
  );
}
