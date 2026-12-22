import React, { useEffect, useState } from "react";
import { CHARACTER_LIST } from "../../core/characters";
import { CharacterAvatar } from "../../core/CharacterSVG";
import type { CharacterId, NexaConfig } from "../../core/types";
import type { NexaStore, ResponseConfig } from "../../intelligence/store";

export function CharacterStudio({ store, tenantId }: { store: NexaStore; tenantId: string }) {
  const [character, setCharacter] = useState<CharacterId>("alex");
  const [assistantName, setAssistantName] = useState("");
  const [brandColor, setBrandColor] = useState("#1F3A5F");
  const [tone, setTone] = useState<NexaConfig["theme"]>("light");
  const [language, setLanguage] = useState("en");
  const [position, setPosition] = useState<NexaConfig["position"]>("bottom-right");
  const [allowRemoteVoice, setAllowRemoteVoice] = useState(false);
  const [loaded, setLoaded] = useState<ResponseConfig | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    store.getResponseConfig().then((cfg) => {
      if (cancelled) return;
      setLoaded(cfg);
      setCharacter(cfg.character ?? "alex");
      setAssistantName(cfg.assistantName ?? "");
      setBrandColor(cfg.brandColor ?? "#1F3A5F");
      setTone(cfg.theme ?? "light");
      setLanguage(cfg.defaultLanguage ?? "en");
      setPosition(cfg.position ?? "bottom-right");
      setAllowRemoteVoice(cfg.allowRemoteVoice ?? false);
    });
    return () => {
      cancelled = true;
    };
  }, [store, tenantId]);

  async function save() {
    setSaving(true);
    setStatus("idle");
    setErrorDetail(null);
    try {
      // Read-modify-write on the shared nexa_response_config row: Response
      // Builder owns greetings/fallback/prohibited-topics in the same row,
      // so only the fields this page owns are changed here.
      const current = loaded ?? (await store.getResponseConfig());
      const next: ResponseConfig = {
        ...current,
        character,
        assistantName: assistantName || undefined,
        brandColor,
        theme: tone,
        defaultLanguage: language,
        position,
        allowRemoteVoice,
      };
      await store.setResponseConfig(next);
      setLoaded(next);
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 1800);
    } catch (e) {
      setStatus("error");
      setErrorDetail(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }

  const def = CHARACTER_LIST.find((c) => c.id === character)!;

  return (
    <div>
      <h2>Character Studio</h2>
      <div className="admin-card">
        <div className="admin-label" style={{ marginBottom: 10 }}>Choose a character</div>
        <div className="admin-row" style={{ flexWrap: "wrap", gap: 14 }}>
          {CHARACTER_LIST.map((c) => (
            <div key={c.id} style={{ textAlign: "center" }}>
              <div
                className={`char-swatch${character === c.id ? " selected" : ""}`}
                onClick={() => setCharacter(c.id)}
              >
                <CharacterAvatar character={c} state="idle" size={60} />
              </div>
              <div style={{ fontSize: 11, marginTop: 4 }}>{c.name}</div>
            </div>
          ))}
        </div>
        <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 10 }}>{def.role} — {def.personality}</p>
      </div>

      <div className="admin-card">
        <div className="form-field">
          <label>Assistant display name (optional override)</label>
          <input className="admin-input" value={assistantName} onChange={(e) => setAssistantName(e.target.value)} placeholder={def.name} />
        </div>
        <div className="admin-row">
          <div className="form-field" style={{ flex: 1 }}>
            <label>Brand colour</label>
            <input className="admin-input" type="color" value={brandColor} onChange={(e) => setBrandColor(e.target.value)} />
          </div>
          <div className="form-field" style={{ flex: 1 }}>
            <label>Theme</label>
            <select className="admin-select" value={tone} onChange={(e) => setTone(e.target.value as any)}>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="auto">Auto (match visitor's OS)</option>
            </select>
          </div>
          <div className="form-field" style={{ flex: 1 }}>
            <label>Default language</label>
            <select className="admin-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="en">English</option>
              <option value="de">Deutsch</option>
            </select>
          </div>
          <div className="form-field" style={{ flex: 1 }}>
            <label>Launcher position</label>
            <select className="admin-select" value={position} onChange={(e) => setPosition(e.target.value as NexaConfig["position"])}>
              <option value="bottom-right">Bottom right</option>
              <option value="bottom-left">Bottom left</option>
            </select>
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-label" style={{ marginBottom: 8 }}>Animation intensity &amp; voice</div>
        <p style={{ color: "var(--muted)", fontSize: 13 }}>
          Voice input/output uses the visitor's own browser (Web Speech API) — speech-to-text for typing by
          voice, and text-to-speech for spoken replies, muted by default with a widget mute toggle. There's no
          per-character voice selection; it uses whatever voice the visitor's browser and OS provide for the
          widget's language. Animation intensity presets are not wired yet — the animation engine currently runs
          at one tuned intensity per state. See IMPLEMENTATION.md.
        </p>
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, marginTop: 10 }}>
          <input type="checkbox" checked={allowRemoteVoice} onChange={(e) => setAllowRemoteVoice(e.target.checked)} />
          Allow network-backed voices (e.g. Chrome's "Google ..." voices) for spoken replies
        </label>
        <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 4 }}>
          Off by default: a visitor's spoken-reply text otherwise never leaves their browser. Turning this on lets
          the widget pick a more natural-sounding network voice when it's the best match for the language, at the
          cost of sending that reply text to that voice provider's servers to synthesise it.
        </p>
        <button className="admin-btn" onClick={save} disabled={saving} style={{ marginTop: 10 }}>
          {saving ? "Saving…" : "Save character configuration"}
        </button>
        {status === "saved" && <span style={{ marginLeft: 10, color: "#6FD89B", fontSize: 13 }}>Saved — live on the assistant</span>}
        {status === "error" && (
          <span role="alert" style={{ marginLeft: 10, color: "#E8637A", fontSize: 13 }}>
            Could not save{errorDetail ? `: ${errorDetail}` : ""}
          </span>
        )}
      </div>
    </div>
  );
}
