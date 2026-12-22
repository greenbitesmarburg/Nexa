import React, { useEffect, useState } from "react";
import type { NexaStore } from "../../intelligence/store";
import type { KnowledgeItem, BehaviourRule } from "../../core/types";

export function Overview({ store }: { store: NexaStore }) {
  const [knowledge, setKnowledge] = useState<KnowledgeItem[]>([]);
  const [rules, setRules] = useState<BehaviourRule[]>([]);

  useEffect(() => {
    store.listKnowledge().then(setKnowledge);
    store.listRules().then(setRules);
  }, [store]);

  const approved = knowledge.filter((k) => k.status === "approved").length;
  const pending = knowledge.filter((k) => k.status === "pending").length;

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

      <div className="admin-card">
        <div className="admin-label">Phase 1 scope</div>
        <p style={{ color: "var(--muted)", fontSize: 13 }}>
          Conversation volume, satisfaction scores and completed-action metrics need a conversation analytics
          pipeline over Supabase data and are planned for Phase 2. Today this page reflects knowledge base and
          behaviour-rule configuration only, which is what the local intelligence engine actually uses to answer.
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
