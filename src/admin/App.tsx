import React, { useEffect, useMemo, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { NexaStore, type AdminRole } from "../intelligence/store";
import { Login } from "./Login";
import { Overview } from "./pages/Overview";
import { CharacterStudio } from "./pages/CharacterStudio";
import { KnowledgeCentre } from "./pages/KnowledgeCentre";
import { ResponseBuilder } from "./pages/ResponseBuilder";
import { BehaviourRules } from "./pages/BehaviourRules";
import { Playground } from "./pages/Playground";
import { IntegrationCentre } from "./pages/IntegrationCentre";
import { ConversationManagement } from "./pages/ConversationManagement";
import { ActionBuilder } from "./pages/ActionBuilder";

const TABS = [
  "Overview",
  "Character Studio",
  "Knowledge Centre",
  "Response Builder",
  "Behaviour Rules",
  "Action Builder",
  "Conversations",
  "Playground",
  "Integration Centre",
] as const;
type Tab = (typeof TABS)[number];

// What each role can use. This only tidies the menu; the database enforces it.
const VIEWER_TABS: Tab[] = ["Overview", "Conversations", "Playground"];
const tabsFor = (role: AdminRole) =>
  TABS.filter((t) => role === "admin" || (role === "editor" ? t !== "Action Builder" : VIEWER_TABS.includes(t)));

/**
 * Standalone admin dashboard. Also designed to be embedded as a route inside
 * an existing app: render <AdminApp tenantId={...} supabase={yourClient} />
 * inside any layout and it uses that app's own sign-in. Without `supabase` it
 * shows its own sign-in form. Either way the user must be listed in
 * nexa_admins for this tenant.
 */
export function AdminApp({ tenantId, supabase }: { tenantId: string; supabase?: SupabaseClient }) {
  const store = useMemo(
    () =>
      new NexaStore({
        tenantId,
        client: supabase,
        supabaseUrl: (import.meta as any).env?.VITE_SUPABASE_URL,
        supabaseAnonKey: (import.meta as any).env?.VITE_SUPABASE_ANON_KEY,
      }),
    [tenantId, supabase]
  );
  // undefined: still checking. null: signed out.
  const [userId, setUserId] = useState<string | null | undefined>(store.client ? undefined : "local");
  const [role, setRole] = useState<AdminRole | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!store.client) {
      setUserId("local");
      return;
    }
    const { data } = store.client.auth.onAuthStateChange((_event, session) => setUserId(session?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, [store]);

  useEffect(() => {
    setRole(undefined);
    setError(null);
    if (!userId) return;
    let cancelled = false;
    store.getRole().then(
      (r) => !cancelled && setRole(r),
      (e) => !cancelled && setError(e.message)
    );
    return () => {
      cancelled = true;
    };
  }, [store, userId]);

  const signOut = store.client && !supabase ? () => store.client!.auth.signOut({ scope: "local" }) : undefined;

  if (userId === null && store.client) {
    return supabase ? <Notice text="Please sign in to use the assistant dashboard." /> : <Login client={store.client} tenantId={tenantId} />;
  }
  if (error) return <Notice text={`Could not check your access: ${error}`} onSignOut={signOut} />;
  if (role === null) return <Notice text={`Your account has no access to "${tenantId}".`} onSignOut={signOut} />;
  if (!role) return <Notice text="Loading…" />;
  return <Dashboard key={userId} store={store} tenantId={tenantId} role={role} onSignOut={signOut} />;
}

function Notice({ text, onSignOut }: { text: string; onSignOut?: () => void }) {
  return (
    <div className="admin-shell admin-shell--centred">
      <div className="admin-card" role="status">
        <p>{text}</p>
        {onSignOut && <button className="admin-btn secondary" onClick={onSignOut}>Sign out</button>}
      </div>
    </div>
  );
}

function Dashboard({ store, tenantId, role, onSignOut }: { store: NexaStore; tenantId: string; role: AdminRole; onSignOut?: () => void }) {
  const [tab, setTab] = useState<Tab>("Overview");

  return (
    <div className="admin-shell">
      <nav className="admin-nav">
        <h1>NEXA · {tenantId}</h1>
        {tabsFor(role).map((tabName) => (
          <button key={tabName} className={tab === tabName ? "active" : ""} onClick={() => setTab(tabName)}>
            {tabName}
          </button>
        ))}
        {onSignOut && <button onClick={onSignOut}>Sign out</button>}
      </nav>
      <main className="admin-main">
        {tab === "Overview" && <Overview store={store} />}
        {tab === "Character Studio" && <CharacterStudio store={store} tenantId={tenantId} />}
        {tab === "Knowledge Centre" && <KnowledgeCentre store={store} tenantId={tenantId} />}
        {tab === "Response Builder" && <ResponseBuilder store={store} tenantId={tenantId} />}
        {tab === "Behaviour Rules" && <BehaviourRules store={store} tenantId={tenantId} />}
        {tab === "Action Builder" && <ActionBuilder store={store} tenantId={tenantId} />}
        {tab === "Conversations" && <ConversationManagement store={store} />}
        {tab === "Playground" && <Playground store={store} tenantId={tenantId} />}
        {tab === "Integration Centre" && <IntegrationCentre tenantId={tenantId} />}
      </main>
    </div>
  );
}
