import React, { useEffect, useState } from "react";
import type { AnimationState, BehaviourRule } from "../../core/types";
import type { NexaStore } from "../../intelligence/store";

const ANIMATIONS: AnimationState[] = ["speaking", "happy", "empathy", "apologising", "success", "celebrating", "uncertain", "gesture", "recommending", "searching"];

function uid() {
  return `r_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Visual condition → action builder. "keyword" triggers fire from something
 * the user typed (matched in LocalIntelligenceEngine). "event" triggers fire
 * from the host application instead — call
 * window.NexaWidget.fireEvent(tenantId, "order_completed") (single-script) or
 * import { fireNexaEvent } from "@topintech/nexa-widget/react" (React) when
 * e.g. an order completes, and the matching rule's response + animation play
 * without the user having typed anything — Phase 2's event-bridge piece.
 */
export function BehaviourRules({ store, tenantId }: { store: NexaStore; tenantId: string }) {
  const [rules, setRules] = useState<BehaviourRule[]>([]);
  const [draft, setDraft] = useState({
    name: "",
    kind: "keyword" as "keyword" | "event",
    terms: "",
    eventName: "",
    responseText: "",
    animation: "speaking" as AnimationState,
  });

  async function refresh() {
    setRules(await store.listRules());
  }
  useEffect(() => {
    refresh();
  }, [store]);

  async function add() {
    if (!draft.name.trim()) return;
    if (draft.kind === "keyword" && !draft.terms.trim()) return;
    if (draft.kind === "event" && !draft.eventName.trim()) return;
    const rule: BehaviourRule = {
      id: uid(),
      tenantId,
      name: draft.name,
      trigger:
        draft.kind === "keyword"
          ? { kind: "keyword", terms: draft.terms.split(",").map((t) => t.trim()).filter(Boolean) }
          : { kind: "event", eventName: draft.eventName.trim() },
      responseText: draft.responseText,
      animation: draft.animation,
      enabled: true,
    };
    await store.upsertRule(rule);
    setDraft({ name: "", kind: "keyword", terms: "", eventName: "", responseText: "", animation: "speaking" });
    refresh();
  }

  async function toggle(rule: BehaviourRule) {
    await store.upsertRule({ ...rule, enabled: !rule.enabled });
    refresh();
  }

  return (
    <div>
      <h2>Behaviour Rules</h2>
      <div className="admin-card">
        <div className="admin-label" style={{ marginBottom: 8 }}>New rule</div>
        <div className="form-field">
          <label>Name</label>
          <input className="admin-input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Order completed → celebration" />
        </div>
        <div className="form-field" style={{ maxWidth: 220 }}>
          <label>Trigger type</label>
          <select className="admin-select" value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as "keyword" | "event" })}>
            <option value="keyword">Keyword (something the user typed)</option>
            <option value="event">Event (fired by your app)</option>
          </select>
        </div>
        {draft.kind === "keyword" ? (
          <div className="form-field">
            <label>Trigger keywords (comma-separated)</label>
            <input className="admin-input" value={draft.terms} onChange={(e) => setDraft({ ...draft, terms: e.target.value })} placeholder="refund, broken, angry" />
          </div>
        ) : (
          <div className="form-field">
            <label>Event name (fired via fireEvent/fireNexaEvent)</label>
            <input className="admin-input" value={draft.eventName} onChange={(e) => setDraft({ ...draft, eventName: e.target.value })} placeholder="order_completed" />
          </div>
        )}
        <div className="form-field">
          <label>Response text</label>
          <textarea className="admin-textarea" value={draft.responseText} onChange={(e) => setDraft({ ...draft, responseText: e.target.value })} placeholder="I'm sorry to hear that — let's get this fixed." />
        </div>
        <div className="form-field" style={{ maxWidth: 220 }}>
          <label>Animation</label>
          <select className="admin-select" value={draft.animation} onChange={(e) => setDraft({ ...draft, animation: e.target.value as AnimationState })}>
            {ANIMATIONS.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <button className="admin-btn" onClick={add}>Add rule</button>
      </div>

      <div className="admin-card">
        <table className="admin-table">
          <thead><tr><th>Name</th><th>Trigger</th><th>Animation</th><th>Status</th><th /></tr></thead>
          <tbody>
            {rules.map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td>
                  {r.trigger.kind === "keyword" && <span className="admin-badge">keyword: {r.trigger.terms.join(", ")}</span>}
                  {r.trigger.kind === "event" && <span className="admin-badge">event: {r.trigger.eventName}</span>}
                  {r.trigger.kind === "intent" && <span className="admin-badge">intent: {r.trigger.intentId}</span>}
                </td>
                <td><span className="admin-badge">{r.animation}</span></td>
                <td><span className={`admin-badge ${r.enabled ? "approved" : "rejected"}`}>{r.enabled ? "enabled" : "disabled"}</span></td>
                <td><button className="admin-btn secondary" onClick={() => toggle(r)}>{r.enabled ? "Disable" : "Enable"}</button></td>
              </tr>
            ))}
            {rules.length === 0 && <tr><td colSpan={5} style={{ color: "var(--muted)" }}>No rules yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
