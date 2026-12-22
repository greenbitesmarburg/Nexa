import React, { useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Administrator sign-in, using the project's own Supabase Auth users. */
export function Login({ client, tenantId }: { client: SupabaseClient; tenantId: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    setBusy(false);
  }

  return (
    <div className="admin-shell admin-shell--centred">
      <form className="admin-card" onSubmit={submit}>
        <h2>NEXA · {tenantId}</h2>
        <div className="form-field">
          <label htmlFor="nexa-email">Email</label>
          <input id="nexa-email" className="admin-input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="nexa-password">Password</label>
          <input id="nexa-password" className="admin-input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button className="admin-btn" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        {error && <p role="alert" style={{ color: "#E8637A", fontSize: 13 }}>{error}</p>}
      </form>
    </div>
  );
}
