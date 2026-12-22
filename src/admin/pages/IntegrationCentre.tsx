import React, { useState } from "react";
import { CHARACTERS } from "../../core/characters";
import type { CharacterId } from "../../core/types";

export function IntegrationCentre({ tenantId }: { tenantId: string }) {
  const [character, setCharacter] = useState<CharacterId>("alex");

  const scriptSnippet = `<script src="https://cdn.yourdomain.com/nexa-widget.js"
  data-tenant="${tenantId}"
  data-character="${character}"
  data-theme="light"
  data-position="bottom-right"
  data-supabase-url="https://YOUR-PROJECT.supabase.co"
  data-supabase-anon-key="YOUR_ANON_KEY"
  data-widget-key="YOUR_TENANT_WIDGET_KEY"
></script>`;

  const reactSnippet = `import { NexaAssistant } from "@topintech/nexa-widget/react";

export default function Layout({ children }) {
  return (
    <>
      {children}
      <NexaAssistant
        config={{
          tenantId: "${tenantId}",
          character: "${character}",
          languages: ["en", "de"],
          defaultLanguage: "en",
          theme: "light",
          position: "bottom-right",
          supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
          supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
          widgetKey: process.env.NEXT_PUBLIC_NEXA_WIDGET_KEY,
          intelligenceMode: "local",
        }}
      />
    </>
  );
}`;

  return (
    <div>
      <h2>Integration Centre</h2>
      <div className="admin-card">
        <div className="form-field" style={{ maxWidth: 240 }}>
          <label>Character</label>
          <select className="admin-select" value={character} onChange={(e) => setCharacter(e.target.value as CharacterId)}>
            {Object.values(CHARACTERS).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-label">Plain HTML / JS / TypeScript site — single script</div>
        <pre className="code-block">{scriptSnippet}</pre>
        <button className="admin-btn secondary" onClick={() => navigator.clipboard.writeText(scriptSnippet)}>Copy</button>
      </div>

      <div className="admin-card">
        <div className="admin-label">React / Next.js</div>
        <pre className="code-block">{reactSnippet}</pre>
        <button className="admin-btn secondary" onClick={() => navigator.clipboard.writeText(reactSnippet)}>Copy</button>
      </div>

      <div className="admin-card">
        <div className="admin-label">Existing Supabase app</div>
        <p style={{ color: "var(--muted)", fontSize: 13 }}>
          Run <code>supabase/migrations/0001_init.sql</code> against your project (or a dedicated NEXA schema if
          you'd rather not touch your app's tables), then use either snippet above with your project's URL and
          anon key. Row-level security scopes every table to <code>tenant_id</code>, so this is safe to run
          against a database your app already uses.
        </p>
      </div>
    </div>
  );
}
