import React, { useEffect, useMemo, useRef, useState } from "react";
import { CHARACTERS } from "../core/characters";
import { CharacterSVG } from "../core/CharacterSVG";
import { AnimationEngine } from "../core/animationEngine";
import type { ActionDefinition, AnimationState, AssistantReply, ConversationMessage, Locale, NexaConfig, QuickAction } from "../core/types";
import { LocalIntelligenceEngine } from "../intelligence/localEngine";
import { IntelligenceRouter } from "../intelligence/router";
import { NexaStore } from "../intelligence/store";
import { executeAction } from "../intelligence/actions";
import { t } from "./i18n";
import { useSpeechInput, useSpeechOutput } from "./useSpeech";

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

// Lets embed.ts's window.NexaWidget.fireEvent(eventName) reach whichever
// Widget instance is currently mounted for a tenant, for host-triggered
// behaviour rules (order completed -> celebration, etc.) that don't come
// from something the user typed.
const eventHandlers = new Map<string, (eventName: string) => void>();
export function dispatchNexaEvent(tenantId: string, eventName: string) {
  eventHandlers.get(tenantId)?.(eventName);
}

export function Widget({ config }: WidgetProps) {
  const character = CHARACTERS[config.character] ?? CHARACTERS.alex;
  const [open, setOpen] = useState(false);
  const [locale, setLocale] = useState<Locale>(config.defaultLanguage ?? "en");
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [animState, setAnimState] = useState<AnimationState>("entering");
  const [pendingAction, setPendingAction] = useState<ActionDefinition | null>(null);
  const sessionId = useRef(uid());
  const lastQuestion = useRef<string | undefined>(undefined);
  const osReducedMotion = usePrefersReducedMotion();
  const reducedMotion = config.reducedMotion === "always" || (config.reducedMotion !== "never" && osReducedMotion);

  const speechIn = useSpeechInput(locale, (text) => send(text));
  const speechOut = useSpeechOutput();

  const store = useMemo(() => new NexaStore(config), [config.tenantId, config.supabaseUrl]);
  const engine = useMemo(() => new AnimationEngine({ reducedMotion }), [reducedMotion]);
  const [router, setRouter] = useState<IntelligenceRouter | null>(null);
  const [actions, setActions] = useState<ActionDefinition[]>([]);

  useEffect(() => {
    const unsub = engine.subscribe(setAnimState);
    return unsub;
  }, [engine]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [knowledge, rules, respCfg, actionList] = await Promise.all([
        store.listKnowledge(),
        store.listRules(),
        store.getResponseConfig(),
        store.listActions(),
      ]);
      if (cancelled) return;
      const local = new LocalIntelligenceEngine(knowledge, rules, {
        greetingText: respCfg.greetings,
        fallbackText: respCfg.fallback,
        prohibitedTopics: respCfg.prohibitedTopics,
        prohibitedReply: respCfg.prohibitedReply,
      });
      setRouter(new IntelligenceRouter(local, config));
      setActions(actionList);

      eventHandlers.set(config.tenantId, (eventName) => {
        const reply = local.handleEvent(eventName);
        if (!reply) return;
        engine.transition(reply.animation, 1600);
        setMessages((m) => [...m, { id: uid(), role: "assistant", text: reply.text, createdAt: new Date().toISOString(), reply }]);
      });
    })();
    return () => {
      cancelled = true;
      eventHandlers.delete(config.tenantId);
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
    if (!text.trim() || !router) return;
    const userMsg: ConversationMessage = { id: uid(), role: "user", text, createdAt: new Date().toISOString() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    store.logConversationTurn(sessionId.current, "user", text).catch(() => {});
    engine.transition("listening");
    setIsTyping(true);

    await new Promise((r) => setTimeout(r, 260 + Math.random() * 260)); // perceived "thinking" delay
    engine.transition("thinking");

    const reply: AssistantReply = await router.respond(text, locale, { lastQuestion: lastQuestion.current });
    lastQuestion.current = reply.sourceIds?.length ? text : lastQuestion.current;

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
    speechOut.speak(reply.text, locale);
    store.logConversationTurn(sessionId.current, "assistant", reply.text, { confidence: reply.confidence, escalate: reply.escalate }).catch(() => {});
  }

  async function runAction(action: ActionDefinition) {
    if (action.requiresConfirmation) {
      setPendingAction(action);
      return;
    }
    await doRunAction(action);
  }

  async function doRunAction(action: ActionDefinition) {
    setPendingAction(null);
    const result = await executeAction(action);
    engine.transition(result.ok ? "celebrating" : "apologising", 1600);
    setMessages((m) => [
      ...m,
      { id: uid(), role: "assistant", text: result.message, createdAt: new Date().toISOString() },
    ]);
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
              {speechOut.supported && (
                <button
                  className="nexa-iconbtn"
                  aria-label={t(locale, speechOut.muted ? "unmute" : "mute")}
                  onClick={() => speechOut.setMuted((m) => !m)}
                >
                  {speechOut.muted ? "🔇" : "🔊"}
                </button>
              )}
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
            {pendingAction && (
              <div className="nexa-bubble nexa-bubble--assistant">
                {locale === "de" ? `"${pendingAction.name}" ausführen?` : `Go ahead with "${pendingAction.name}"?`}
                <div className="nexa-quickactions" style={{ padding: "8px 0 0" }}>
                  <button className="nexa-chip" onClick={() => doRunAction(pendingAction)}>{locale === "de" ? "Ja" : "Yes"}</button>
                  <button className="nexa-chip" onClick={() => setPendingAction(null)}>{locale === "de" ? "Abbrechen" : "Cancel"}</button>
                </div>
              </div>
            )}
          </div>

          {suggested.length > 0 && messages.length <= 1 && (
            <div className="nexa-quickactions">
              {suggested.map((q) => (
                <button key={q} className="nexa-chip" onClick={() => send(q)}>{q}</button>
              ))}
            </div>
          )}

          {actions.length > 0 && (
            <div className="nexa-quickactions">
              {actions.map((a) => (
                <button key={a.id} className="nexa-chip" onClick={() => runAction(a)}>{a.name}</button>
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
            {speechIn.supported && (
              <button
                type="button"
                className="nexa-iconbtn"
                aria-label={t(locale, speechIn.listening ? "stopListening" : "startListening")}
                aria-pressed={speechIn.listening}
                onClick={() => (speechIn.listening ? speechIn.stop() : speechIn.start())}
              >
                {speechIn.listening ? "🔴" : "🎤"}
              </button>
            )}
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
