import React, { useEffect, useMemo, useState } from "react";
import { CHARACTERS } from "../../core/characters";
import { CharacterSVG } from "../../core/CharacterSVG";
import { holdForText } from "../../core/animationEngine";
import type { AnimationState, CharacterId, ConversationMessage } from "../../core/types";
import { LocalIntelligenceEngine } from "../../intelligence/localEngine";
import type { NexaStore } from "../../intelligence/store";

/** Lets an administrator try the live knowledge base, rules and response
 * config before publishing — the same LocalIntelligenceEngine the widget uses. */
export function Playground({ store, tenantId }: { store: NexaStore; tenantId: string }) {
  const [character, setCharacter] = useState<CharacterId>("alex");
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [input, setInput] = useState("");
  const [animState, setAnimState] = useState<AnimationState>("idle");
  const [engine, setEngine] = useState<LocalIntelligenceEngine | null>(null);

  async function loadEngine() {
    const [knowledge, rules, respCfg] = await Promise.all([store.listKnowledge(), store.listRules(), store.getResponseConfig()]);
    setEngine(
      new LocalIntelligenceEngine(knowledge, rules, {
        greetingText: respCfg.greetings,
        fallbackText: respCfg.fallback,
        prohibitedTopics: respCfg.prohibitedTopics,
        prohibitedReply: respCfg.prohibitedReply,
      })
    );
  }
  useEffect(() => {
    loadEngine();
  }, [store]);

  // Same behaviour as the live widget: play the reaction, then settle back to idle.
  useEffect(() => {
    if (animState === "idle") return;
    const text = messages[messages.length - 1]?.text ?? "";
    const id = setTimeout(() => setAnimState("idle"), holdForText(text));
    return () => clearTimeout(id);
  }, [animState, messages]);

  function send() {
    if (!input.trim() || !engine) return;
    const reply = engine.respond(input, "en");
    setMessages((m) => [
      ...m,
      { id: `${Date.now()}u`, role: "user", text: input, createdAt: new Date().toISOString() },
      { id: `${Date.now()}a`, role: "assistant", text: reply.text, createdAt: new Date().toISOString(), reply },
    ]);
    setAnimState(reply.animation);
    setInput("");
  }

  const def = CHARACTERS[character];

  return (
    <div>
      <h2>Assistant Playground</h2>
      <div className="admin-card admin-row" style={{ alignItems: "flex-start", gap: 24 }}>
        <div style={{ textAlign: "center" }}>
          <CharacterSVG character={def} state={animState} size={200} />
          <select className="admin-select" value={character} onChange={(e) => setCharacter(e.target.value as CharacterId)} style={{ marginTop: 10 }}>
            {Object.values(CHARACTERS).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button className="admin-btn secondary" style={{ marginTop: 10 }} onClick={loadEngine}>Reload knowledge</button>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ maxHeight: 320, overflowY: "auto", marginBottom: 10 }}>
            {messages.map((m) => (
              <div key={m.id} style={{ marginBottom: 8 }}>
                <strong>{m.role === "user" ? "You" : def.name}:</strong> {m.text}
                {m.reply && (
                  <div style={{ color: "var(--muted)", fontSize: 12 }}>
                    animation: {m.reply.animation} · confidence: {m.reply.confidence.toFixed(2)}
                    {m.reply.escalate && " · would escalate to a human"}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="admin-row">
            <input className="admin-input" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Test a question..." />
            <button className="admin-btn" onClick={send}>Send</button>
          </div>
        </div>
      </div>
    </div>
  );
}
