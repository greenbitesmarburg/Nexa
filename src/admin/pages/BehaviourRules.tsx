import React, { useEffect, useState } from "react";
import type { AnimationState, BehaviourRule } from "../../core/types";
import type { NexaStore } from "../../intelligence/store";

const ANIMATIONS: AnimationState[] = ["speaking", "happy", "empathy", "apologising", "celebrating", "uncertain", "gesture"];

function uid() {
  return `r_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Visual condition → action builder for Phase 1: a keyword trigger maps to a
 * fixed response + animation. Intent-based and event-based triggers (order
 * completed, etc.) use the same BehaviourRule shape but need the intent
 * classifier / app event bridge from Phase 2 to fire automatically.
 */
export function BehaviourRules({ store, tenantId }: { store: NexaStore; tenantId: string }) {
  const [rules, setRules] = useState<BehaviourRule[]>([]);
  const [draft, setDraft] = useState({ name: "", terms: "", responseText: "", animation: "speaking" as AnimationState });

  async function refresh() {
    setRules(await store.listRules());
  }
  useEffect(() => {
    refresh();
  }, [store]);

  async function add() {
    if (!draft.name.trim() || !draft.terms.trim()) return;
    const rule: BehaviourRule = {
      id: uid(),
      tenantId,
      name: draft.name,
      trigger: { kind: "keyword", terms: draft.terms.split(",").map((t) => t.trim()).filter(Boolean) },
      responseText: draft.responseText,
      animation: draft.animation,
      enabled: true,
    };
    await store.upsertRule(rule);
    setDraft({ name: "", terms: "", responseText: "", animation: "speaking" });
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
          <input className="admin-input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Complaint → empathetic apology" />
        </div>
        <div className="form-field">
          <label>Trigger keywords (comma-separated)</label>
          <input className="admin-input" value={draft.terms} onChange={(e) => setDraft({ ...draft, terms: e.target.value })} placeholder="refund, broken, angry" />
        </div>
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
                <td>{r.trigger.kind === "keyword" ? r.trigger.terms.join(", ") : r.trigger.kind}</td>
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
