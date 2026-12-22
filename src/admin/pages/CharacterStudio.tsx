import React, { useEffect, useState } from "react";
import { CHARACTER_LIST } from "../../core/characters";
import { CharacterAvatar } from "../../core/CharacterSVG";
import type { CharacterId, NexaConfig } from "../../core/types";
import type { NexaStore } from "../../intelligence/store";

const CONFIG_KEY = "config";

export function CharacterStudio({ store, tenantId }: { store: NexaStore; tenantId: string }) {
  const [character, setCharacter] = useState<CharacterId>("alex");
  const [assistantName, setAssistantName] = useState("");
  const [brandColor, setBrandColor] = useState("#1F3A5F");
  const [tone, setTone] = useState<NexaConfig["theme"]>("light");
  const [language, setLanguage] = useState("en");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(`nexa:${tenantId}:${CONFIG_KEY}`) : null;
    if (raw) {
      const cfg = JSON.parse(raw);
      setCharacter(cfg.character ?? "alex");
      setAssistantName(cfg.assistantName ?? "");
      setBrandColor(cfg.brandColor ?? "#1F3A5F");
      setTone(cfg.theme ?? "light");
      setLanguage(cfg.defaultLanguage ?? "en");
    }
  }, [tenantId]);

  function save() {
    const cfg: Partial<NexaConfig> = {
      tenantId,
      character,
      assistantName: assistantName || undefined,
      brandColor,
      theme: tone,
      defaultLanguage: language,
    };
    localStorage.setItem(`nexa:${tenantId}:${CONFIG_KEY}`, JSON.stringify(cfg));
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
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
        </div>
        <button className="admin-btn" onClick={save}>Save character configuration</button>
        {saved && <span style={{ marginLeft: 10, color: "#6FD89B", fontSize: 13 }}>Saved</span>}
      </div>

      <div className="admin-card">
        <div className="admin-label">Animation intensity &amp; voice</div>
        <p style={{ color: "var(--muted)", fontSize: 13 }}>
          Voice input/output uses the visitor's own browser (Web Speech API) — speech-to-text for typing by
          voice, and text-to-speech for spoken replies, muted by default with a widget mute toggle. There's no
          per-character voice selection; it uses whatever voice the visitor's browser and OS provide for the
          widget's language. Animation intensity presets are not wired yet — the animation engine currently runs
          at one tuned intensity per state. See IMPLEMENTATION.md.
        </p>
      </div>
    </div>
  );
}
