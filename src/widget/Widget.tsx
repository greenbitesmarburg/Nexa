import React, { useEffect, useMemo, useRef, useState } from "react";
import { CHARACTERS } from "../core/characters";
import { CharacterSVG } from "../core/CharacterSVG";
import { AnimationEngine } from "../core/animationEngine";
import type { AnimationState, AssistantReply, ConversationMessage, Locale, NexaConfig, QuickAction } from "../core/types";
import { LocalIntelligenceEngine } from "../intelligence/localEngine";
import { NexaStore } from "../intelligence/store";
import { t } from "./i18n";

export interface WidgetProps {
  config: NexaConfig;
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);
  return reduced;
}

export function Widget({ config }: WidgetProps) {
  const character = CHARACTERS[config.character] ?? CHARACTERS.alex;
  const [open, setOpen] = useState(false);
  const [locale, setLocale] = useState<Locale>(config.defaultLanguage ?? "en");
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [animState, setAnimState] = useState<AnimationState>("entering");
  const sessionId = useRef(uid());
  const osReducedMotion = usePrefersReducedMotion();
  const reducedMotion = config.reducedMotion === "always" || (config.reducedMotion !== "never" && osReducedMotion);

  const store = useMemo(() => new NexaStore(config), [config.tenantId, config.supabaseUrl]);
  const engine = useMemo(() => new AnimationEngine({ reducedMotion }), [reducedMotion]);
  const [intelligence, setIntelligence] = useState<LocalIntelligenceEngine | null>(null);

  useEffect(() => {
    const unsub = engine.subscribe(setAnimState);
    return unsub;
  }, [engine]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [knowledge, rules] = await Promise.all([store.listKnowledge(), store.listRules()]);
      if (!cancelled) setIntelligence(new LocalIntelligenceEngine(knowledge, rules));
    })();
    return () => {
      cancelled = true;
    };
  }, [store]);

  useEffect(() => {
    engine.transition("idle");
  }, [engine]);

  function openPanel() {
    setOpen(true);
    engine.transition("greeting", 1200);
    if (messages.length === 0) {
      const greetText = config.greeting?.[locale] ?? (locale === "de" ? `Hallo, ich bin ${config.assistantName ?? character.name}!` : `Hi, I'm ${config.assistantName ?? character.name}!`);
      setMessages([{ id: uid(), role: "assistant", text: greetText, createdAt: new Date().toISOString() }]);
    }
  }

  async function send(text: string) {
    if (!text.trim() || !intelligence) return;
    const userMsg: ConversationMessage = { id: uid(), role: "user", text, createdAt: new Date().toISOString() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    store.logConversationTurn(sessionId.current, "user", text).catch(() => {});
    engine.transition("listening");
    setIsTyping(true);

    await new Promise((r) => setTimeout(r, 260 + Math.random() * 260)); // perceived "thinking" delay
    engine.transition("thinking");

    const reply: AssistantReply = intelligence.respond(text, locale);

    await new Promise((r) => setTimeout(r, 180));
    setIsTyping(false);
    engine.transition(reply.animation, 1600);

    const assistantMsg: ConversationMessage = {
      id: uid(),
      role: "assistant",
      text: reply.text,
      createdAt: new Date().toISOString(),
      reply,
    };
    setMessages((m) => [...m, assistantMsg]);
    store.logConversationTurn(sessionId.current, "assistant", reply.text, { confidence: reply.confidence, escalate: reply.escalate }).catch(() => {});
  }

  const suggested: string[] = config.suggestedQuestions?.[locale] ?? [];

  return (
    <div className="nexa-root" data-position={config.position} data-theme={resolveTheme(config.theme)} style={{ ["--nexa-brand-color" as any]: config.brandColor }}>
      {open && (
        <div className="nexa-panel">
          <div className="nexa-header">
            <CharacterSVG character={character} state={animState} size={40} reducedMotion={reducedMotion} />
            <div>
              <div className="nexa-header__name">{config.assistantName ?? character.name}</div>
              <div className="nexa-header__status">{t(locale, "online")}</div>
            </div>
            <div className="nexa-header__actions">
              <button className="nexa-iconbtn" aria-label={t(locale, "close")} onClick={() => setOpen(false)}>✕</button>
            </div>
          </div>

          <div className="nexa-messages">
            {messages.map((m) => (
              <div key={m.id} className={`nexa-bubble nexa-bubble--${m.role}`}>
                {m.text}
              </div>
            ))}
            {isTyping && (
              <div className="nexa-typing"><span /><span /><span /></div>
            )}
          </div>

          {suggested.length > 0 && messages.length <= 1 && (
            <div className="nexa-quickactions">
              {suggested.map((q) => (
                <button key={q} className="nexa-chip" onClick={() => send(q)}>{q}</button>
              ))}
            </div>
          )}

          <form
            className="nexa-inputbar"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              className="nexa-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t(locale, "inputPlaceholder")}
              aria-label={t(locale, "inputPlaceholder")}
            />
            <button className="nexa-sendbtn" type="submit" disabled={!input.trim()} aria-label={t(locale, "send")}>➤</button>
          </form>
        </div>
      )}

      <button className="nexa-launcher" onClick={() => (open ? setOpen(false) : openPanel())} aria-label={config.assistantName ?? character.name}>
        <CharacterSVG character={character} state={open ? "idle" : animState} size={40} reducedMotion={reducedMotion} />
      </button>
    </div>
  );
}

function resolveTheme(theme: NexaConfig["theme"]): "light" | "dark" {
  if (theme === "auto") {
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return theme;
}
