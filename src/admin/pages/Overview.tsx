import React, { useEffect, useMemo, useState } from "react";
import type { NexaStore, ConversationTurnRecord } from "../../intelligence/store";
import type { KnowledgeItem, BehaviourRule } from "../../core/types";

export function Overview({ store }: { store: NexaStore }) {
  const [knowledge, setKnowledge] = useState<KnowledgeItem[]>([]);
  const [rules, setRules] = useState<BehaviourRule[]>([]);
  const [turns, setTurns] = useState<ConversationTurnRecord[]>([]);

  useEffect(() => {
    store.listKnowledge().then(setKnowledge);
    store.listRules().then(setRules);
    store.listConversationTurns().then(setTurns);
  }, [store]);

  const approved = knowledge.filter((k) => k.status === "approved").length;
  const pending = knowledge.filter((k) => k.status === "pending").length;

  const userTurns = useMemo(() => turns.filter((t) => t.role === "user"), [turns]);
  const assistantTurns = useMemo(() => turns.filter((t) => t.role === "assistant"), [turns]);
  const sessionCount = useMemo(() => new Set(turns.map((t) => t.sessionId)).size, [turns]);
  const escalations = useMemo(() => assistantTurns.filter((t) => t.meta?.escalate).length, [assistantTurns]);
  const resolutionRate = assistantTurns.length > 0 ? Math.round(((assistantTurns.length - escalations) / assistantTurns.length) * 100) : null;

  // Top questions by normalised frequency — a simple count, not clustering or
  // semantic grouping, so near-duplicate phrasings still show as separate rows.
  const topQuestions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of userTurns) {
      const key = t.text.trim().toLowerCase();
      if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [userTurns]);

  return (
    <div>
      <h2>Overview</h2>
      <div className="admin-grid">
        <Stat label="Approved knowledge items" value={approved} />
        <Stat label="Pending review" value={pending} />
        <Stat label="Active behaviour rules" value={rules.filter((r) => r.enabled).length} />
        <Stat label="Data store" value={store.isRemote ? "Supabase" : "Local (demo)"} />
      </div>

      {pending > 0 && (
        <div className="admin-card">
          <strong>{pending} knowledge item(s) waiting for approval</strong> in the Knowledge Centre before they can answer customers.
        </div>
      )}

      <div className="admin-grid">
        <Stat label="Conversations" value={sessionCount} />
        <Stat label="Customer messages" value={userTurns.length} />
        <Stat label="Escalated / unanswered" value={escalations} />
        <Stat label="Answered without escalation" value={resolutionRate === null ? "—" : `${resolutionRate}%`} />
      </div>

      <div className="admin-card">
        <div className="admin-label">Most-asked questions</div>
        {topQuestions.length === 0 ? (
          <p style={{ color: "var(--muted)", fontSize: 13 }}>No conversations logged yet.</p>
        ) : (
          <table className="admin-table">
            <thead><tr><th>Question</th><th>Times asked</th></tr></thead>
            <tbody>
              {topQuestions.map(([q, count]) => (
                <tr key={q}><td>{q}</td><td>{count}</td></tr>
              ))}
            </tbody>
          </table>
        )}
        <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 8 }}>
          Grouped by exact text match, not semantic clustering — two differently-worded versions of the same
          question are counted separately. Satisfaction scoring (thumbs up/down on replies) isn't implemented
          yet; this reads only "escalated" vs "answered" from the confidence threshold.
        </p>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="admin-card">
      <div className="admin-stat">{value}</div>
      <div className="admin-label">{label}</div>
    </div>
  );
}
