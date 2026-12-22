import React, { useEffect, useState } from "react";
import type { ActionDefinition } from "../../core/types";
import type { NexaStore } from "../../intelligence/store";

const KINDS: ActionDefinition["kind"][] = ["navigate", "link", "webhook", "form", "custom"];

function uid() {
  return `a_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Configures the actions offered as quick-action chips in the widget.
 * "navigate"/"link"/"webhook" are implemented (see src/intelligence/actions.ts);
 * "form" and "custom" are accepted here for forward-compat with a future
 * per-client adapter but will show a clear "not implemented" message if used.
 */
export function ActionBuilder({ store, tenantId }: { store: NexaStore; tenantId: string }) {
  const [actions, setActions] = useState<ActionDefinition[]>([]);
  const [draft, setDraft] = useState({ name: "", kind: "link" as ActionDefinition["kind"], url: "", requiresConfirmation: true });

  async function refresh() {
    setActions(await store.listActions());
  }
  useEffect(() => {
    refresh();
  }, [store]);

  async function add() {
    if (!draft.name.trim()) return;
    const action: ActionDefinition = {
      id: uid(),
      tenantId,
      name: draft.name,
      kind: draft.kind,
      requiresConfirmation: draft.requiresConfirmation,
      config: { url: draft.url },
    };
    await store.upsertAction(action);
    setDraft({ name: "", kind: "link", url: "", requiresConfirmation: true });
    refresh();
  }

  return (
    <div>
      <h2>Action Builder</h2>
      <div className="admin-card">
        <div className="admin-label" style={{ marginBottom: 8 }}>New action</div>
        <div className="form-field">
          <label>Button label</label>
          <input className="admin-input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="View our menu" />
        </div>
        <div className="admin-row">
          <div className="form-field" style={{ flex: 1 }}>
            <label>Kind</label>
            <select className="admin-select" value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as ActionDefinition["kind"] })}>
              {KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>
          <div className="form-field" style={{ flex: 2 }}>
            <label>URL (navigate / link / webhook)</label>
            <input className="admin-input" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} placeholder="https://..." />
          </div>
        </div>
        <label style={{ fontSize: 13, display: "flex", gap: 6, alignItems: "center", marginBottom: 10 }}>
          <input type="checkbox" checked={draft.requiresConfirmation} onChange={(e) => setDraft({ ...draft, requiresConfirmation: e.target.checked })} />
          Require confirmation before running
        </label>
        <button className="admin-btn" onClick={add}>Add action</button>
      </div>

      <div className="admin-card">
        <table className="admin-table">
          <thead><tr><th>Name</th><th>Kind</th><th>Confirmation</th></tr></thead>
          <tbody>
            {actions.map((a) => (
              <tr key={a.id}>
                <td>{a.name}</td>
                <td><span className="admin-badge">{a.kind}</span></td>
                <td>{a.requiresConfirmation ? "required" : "not required"}</td>
              </tr>
            ))}
            {actions.length === 0 && <tr><td colSpan={3} style={{ color: "var(--muted)" }}>No actions configured yet.</td></tr>}
          </tbody>
        </table>
      </div>

      {(["form", "custom"] as const).some((k) => actions.some((a) => a.kind === k)) && (
        <div className="admin-card">
          <div className="admin-label">Note</div>
          <p style={{ color: "var(--muted)", fontSize: 13 }}>
            "form" and "custom" actions are accepted here but have no execution adapter yet — the widget will show
            the user a clear "not implemented" message rather than pretend to do something. See IMPLEMENTATION.md.
          </p>
        </div>
      )}
    </div>
  );
}
