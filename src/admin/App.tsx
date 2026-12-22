import React, { useMemo, useState } from "react";
import { NexaStore } from "../intelligence/store";
import { Overview } from "./pages/Overview";
import { CharacterStudio } from "./pages/CharacterStudio";
import { KnowledgeCentre } from "./pages/KnowledgeCentre";
import { ResponseBuilder } from "./pages/ResponseBuilder";
import { BehaviourRules } from "./pages/BehaviourRules";
import { Playground } from "./pages/Playground";
import { IntegrationCentre } from "./pages/IntegrationCentre";
import { ConversationManagement } from "./pages/ConversationManagement";

const TABS = [
  "Overview",
  "Character Studio",
  "Knowledge Centre",
  "Response Builder",
  "Behaviour Rules",
  "Conversations",
  "Playground",
  "Integration Centre",
] as const;
type Tab = (typeof TABS)[number];

/**
 * Standalone admin dashboard. Also designed to be embedded as a route inside
 * an existing app: render <AdminApp tenantId={...} /> inside any layout and
 * it brings only this component tree — no routing, global CSS reset beyond
 * this file, or app-level state of its own.
 */
export function AdminApp({ tenantId }: { tenantId: string }) {
  const [tab, setTab] = useState<Tab>("Overview");
  const store = useMemo(
    () =>
      new NexaStore({
        tenantId,
        supabaseUrl: (import.meta as any).env?.VITE_SUPABASE_URL,
        supabaseAnonKey: (import.meta as any).env?.VITE_SUPABASE_ANON_KEY,
      }),
    [tenantId]
  );

  return (
    <div className="admin-shell">
      <nav className="admin-nav">
        <h1>NEXA · {tenantId}</h1>
        {TABS.map((tabName) => (
          <button key={tabName} className={tab === tabName ? "active" : ""} onClick={() => setTab(tabName)}>
            {tabName}
          </button>
        ))}
      </nav>
      <main className="admin-main">
        {tab === "Overview" && <Overview store={store} />}
        {tab === "Character Studio" && <CharacterStudio store={store} tenantId={tenantId} />}
        {tab === "Knowledge Centre" && <KnowledgeCentre store={store} tenantId={tenantId} />}
        {tab === "Response Builder" && <ResponseBuilder store={store} tenantId={tenantId} />}
        {tab === "Behaviour Rules" && <BehaviourRules store={store} tenantId={tenantId} />}
        {tab === "Conversations" && <ConversationManagement store={store} />}
        {tab === "Playground" && <Playground store={store} tenantId={tenantId} />}
        {tab === "Integration Centre" && <IntegrationCentre tenantId={tenantId} />}
      </main>
    </div>
  );
}
