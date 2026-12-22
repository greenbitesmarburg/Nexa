import React, { useEffect, useState } from "react";
import type { NexaStore } from "../../intelligence/store";
import type { ConversationTurnRecord } from "../../intelligence/store";

export function ConversationManagement({ store }: { store: NexaStore }) {
  const [turns, setTurns] = useState<ConversationTurnRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    store.listConversationTurns().then((t) => {
      setTurns(t);
      setLoading(false);
    });
  }, [store]);

  const sessions = Object.values(
    turns.reduce<Record<string, { sessionId: string; turns: number; escalations: number; lastAt: string }>>((acc, t) => {
      const row = (acc[t.sessionId] ??= { sessionId: t.sessionId, turns: 0, escalations: 0, lastAt: t.createdAt });
      row.turns += 1;
      if (t.meta?.escalate) row.escalations += 1;
      if (t.createdAt > row.lastAt) row.lastAt = t.createdAt;
      return acc;
    }, {})
  ).sort((a, b) => (b.lastAt ?? "").localeCompare(a.lastAt ?? ""));

  // `turns` is newest-first, so the reply to a user turn at index i is at i-1.
  // Filtering first would renumber indices against the wrong (filtered)
  // array, so this checks the neighbour before filtering down to user turns.
  const unanswered = turns.filter((t, i) => {
    if (t.role !== "user") return false;
    const reply = turns[i - 1];
    return reply?.role === "assistant" && !!reply.meta?.escalate;
  });

  return (
    <div>
      <h2>Conversation Management</h2>
      {loading ? (
        <div className="admin-card">Loading…</div>
      ) : (
        <>
          <div className="admin-grid">
            <div className="admin-card">
              <div className="admin-stat">{sessions.length}</div>
              <div className="admin-label">Conversations</div>
            </div>
            <div className="admin-card">
              <div className="admin-stat">{turns.length}</div>
              <div className="admin-label">Messages logged</div>
            </div>
            <div className="admin-card">
              <div className="admin-stat">{unanswered.length}</div>
              <div className="admin-label">Escalated / unanswered</div>
            </div>
          </div>

          <div className="admin-card">
            <table className="admin-table">
              <thead><tr><th>Session</th><th>Turns</th><th>Escalations</th><th>Last activity</th></tr></thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.sessionId}>
                    <td>{s.sessionId}</td>
                    <td>{s.turns}</td>
                    <td>{s.escalations}</td>
                    <td>{s.lastAt ? new Date(s.lastAt).toLocaleString() : "—"}</td>
                  </tr>
                ))}
                {sessions.length === 0 && (
                  <tr><td colSpan={4} style={{ color: "var(--muted)" }}>No conversations yet — try the widget or Playground.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {unanswered.length > 0 && (
            <div className="admin-card">
              <div className="admin-label">Unanswered customer questions</div>
              <table className="admin-table">
                <thead><tr><th>Question</th><th>Session</th></tr></thead>
                <tbody>
                  {unanswered.slice(0, 20).map((t, i) => (
                    <tr key={i}><td>{t.text}</td><td>{t.sessionId}</td></tr>
                  ))}
                </tbody>
              </table>
              {unanswered.length > 20 && (
                <p style={{ color: "var(--muted)", fontSize: 13 }}>+{unanswered.length - 20} more — add these to the Knowledge Centre to close the gap.</p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
