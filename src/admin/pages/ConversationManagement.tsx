import React, { useEffect, useState } from "react";
import type { NexaStore } from "../../intelligence/store";

/**
 * Phase 1: reads locally-logged conversation turns (demo/local-storage mode
 * only). Listing conversations from Supabase needs a tenant-scoped list
 * endpoint with pagination, which is a small follow-up, not implemented here
 * yet — see IMPLEMENTATION.md.
 */
export function ConversationManagement({ store }: { store: NexaStore }) {
  const [sessions, setSessions] = useState<{ sessionId: string; turns: number }[]>([]);

  useEffect(() => {
    if (store.isRemote || typeof localStorage === "undefined") return;
    const found: Record<string, number> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)!;
      const m = key.match(/^nexa:.*:conversation:(.+)$/);
      if (m) {
        const turns = JSON.parse(localStorage.getItem(key) || "[]").length;
        found[m[1]] = turns;
      }
    }
    setSessions(Object.entries(found).map(([sessionId, turns]) => ({ sessionId, turns })));
  }, [store]);

  return (
    <div>
      <h2>Conversation Management</h2>
      {store.isRemote ? (
        <div className="admin-card">
          Conversations are being logged to Supabase (<code>nexa_conversation_messages</code>). A tenant-scoped
          review list over that table is a Phase 2 follow-up — query it directly in Supabase Studio for now.
        </div>
      ) : (
        <div className="admin-card">
          <table className="admin-table">
            <thead><tr><th>Session</th><th>Turns</th></tr></thead>
            <tbody>
              {sessions.map((s) => <tr key={s.sessionId}><td>{s.sessionId}</td><td>{s.turns}</td></tr>)}
              {sessions.length === 0 && <tr><td colSpan={2} style={{ color: "var(--muted)" }}>No local conversations yet — try the widget or Playground.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
