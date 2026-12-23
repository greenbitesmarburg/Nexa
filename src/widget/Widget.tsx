import React, { useEffect, useMemo, useRef, useState } from "react";
import { CHARACTERS } from "../core/characters";
import { CharacterAvatar } from "../core/CharacterSVG";
import { AnimationEngine, holdForText } from "../core/animationEngine";
import type { ActionDefinition, AnimationState, AssistantReply, ConversationMessage, Locale, NexaConfig, QuickAction } from "../core/types";
import { LocalIntelligenceEngine } from "../intelligence/localEngine";
import { IntelligenceRouter } from "../intelligence/router";
import { DEFAULT_RESPONSE_CONFIG } from "../intelligence/shared";
import { WidgetStore, type WidgetData } from "../intelligence/widgetStore";
import { executeAction } from "../intelligence/actions";
import { t } from "./i18n";
import { useSpeechInput, useSpeechOutput } from "./useSpeech";
import { MicIcon, MicListeningIcon, SpeakerIcon, SpeakerMutedIcon } from "./icons";

export interface WidgetProps {
  config: NexaConfig;
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

/** Picks the current-locale label from a Record<Locale,string>, falling
 * back to English then to whatever locale was actually provided, so an
 * action configured in only one language still shows something. */
function localized(map: Record<string, string>, locale: Locale): string {
  return map[locale] ?? map.en ?? Object.values(map)[0] ?? "";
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

// Character, display name, brand colour, theme, default language and
// remote-voice consent can be overridden per tenant from Character Studio
// (stored in nexa_response_config, published by nexa_widget_bootstrap) —
// this is the widget's own appearance state, starting from the embed
// script/component's config and updated once that data loads, so a saved
// admin choice reaches the live widget without a code change on the host
// site. Any field an admin never saved comes back undefined and keeps the
// embed's own value.
type Appearance = Pick<
  NexaConfig,
  "character" | "assistantName" | "brandColor" | "theme" | "defaultLanguage" | "position" | "allowRemoteVoice"
>;

export function Widget({ config }: WidgetProps) {
  const [appearance, setAppearance] = useState<Appearance>({
    character: config.character,
    assistantName: config.assistantName,
    brandColor: config.brandColor,
    theme: config.theme,
    defaultLanguage: config.defaultLanguage,
    position: config.position,
    allowRemoteVoice: config.allowRemoteVoice,
  });
  const character = CHARACTERS[appearance.character] ?? CHARACTERS.alex;
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const initialDefaultLanguage = useRef<Locale>(config.defaultLanguage ?? "en");
  const [locale, setLocale] = useState<Locale>(initialDefaultLanguage.current);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [animState, setAnimState] = useState<AnimationState>("entering");
  const [pendingAction, setPendingAction] = useState<ActionDefinition | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const lastQuestion = useRef<string | undefined>(undefined);
  const osReducedMotion = usePrefersReducedMotion();
  const reducedMotion = config.reducedMotion === "always" || (config.reducedMotion !== "never" && osReducedMotion);

  const speechIn = useSpeechInput(locale, (text) => send(text));
  const speechOut = useSpeechOutput(appearance.allowRemoteVoice ?? false);

  const store = useMemo(() => new WidgetStore(config), [config.tenantId, config.supabaseUrl, config.supabaseAnonKey]);
  const engine = useMemo(() => new AnimationEngine({ reducedMotion }), [reducedMotion]);
  const [router, setRouter] = useState<IntelligenceRouter | null>(null);
  const [actions, setActions] = useState<ActionDefinition[]>([]);
  // Response Builder's saved greeting (nexa_response_config.greetings) already
  // drove the engine's own "hi"-triggered reply; the panel-open welcome
  // bubble below used to read only the embed's static config.greeting and
  // never this saved value, so a greeting change there didn't show up here.
  const [greetings, setGreetings] = useState<Record<string, string> | undefined>(config.greeting);

  useEffect(() => {
    const unsub = engine.subscribe(setAnimState);
    return unsub;
  }, [engine]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let data: WidgetData;
      try {
        data = await store.load();
      } catch (e) {
        // Stay usable: with no content the assistant says it isn't sure and offers a person.
        console.error("[NEXA]", e);
        data = { knowledge: [], rules: [], actions: [], responseConfig: DEFAULT_RESPONSE_CONFIG };
      }
      const { knowledge, rules, actions: actionList, responseConfig: respCfg } = data;
      if (cancelled) return;
      setAppearance((a) => ({
        character: respCfg.character ?? a.character,
        assistantName: respCfg.assistantName ?? a.assistantName,
        brandColor: respCfg.brandColor ?? a.brandColor,
        theme: respCfg.theme ?? a.theme,
        defaultLanguage: respCfg.defaultLanguage ?? a.defaultLanguage,
        position: respCfg.position ?? a.position,
        allowRemoteVoice: respCfg.allowRemoteVoice ?? a.allowRemoteVoice,
      }));
      setGreetings(respCfg.greetings);
      // Only adopt the saved default language if the visitor hasn't already
      // switched locale themselves since the widget mounted.
      if (respCfg.defaultLanguage && respCfg.defaultLanguage !== initialDefaultLanguage.current) {
        setLocale((l) => (l === initialDefaultLanguage.current ? respCfg.defaultLanguage! : l));
      }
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
        engine.transition(reply.animation, holdForText(reply.text));
        setMessages((m) => [...m, { id: uid(), role: "assistant", text: reply.text, createdAt: new Date().toISOString(), reply }]);
      });
    })();
    return () => {
      cancelled = true;
      eventHandlers.delete(config.tenantId);
    };
  }, [store]);

  useEffect(() => {
    engine.transition("entering", 700);
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, [engine]);

  // On phones the open panel replaces the launcher, so keyboard focus has to move with it.
  const wasOpen = useRef(false);
  useEffect(() => {
    const launcherHidden = launcherRef.current && getComputedStyle(launcherRef.current).display === "none";
    if (open && launcherHidden) closeRef.current?.focus({ preventScroll: true });
    if (!open && wasOpen.current && (!document.activeElement || document.activeElement === document.body)) {
      launcherRef.current?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (speechIn.listening) engine.transition("listening");
    else if (engine.getState() === "listening" && !isTyping) engine.transition("idle");
  }, [speechIn.listening]);

  // A new message (or the typing indicator appearing) can land below the
  // fold once an action-chip row or pending-confirmation bubble has pushed
  // the message list past one screen — scroll it into view so a reply
  // never sits hidden above the fold. Set scrollTop directly on the
  // messages container itself rather than calling scrollIntoView() on an
  // end anchor: scrollIntoView() walks every scrollable ancestor, and on a
  // host page it can scroll the page's own document instead of (or as well
  // as) this container.
  //
  // The suggested-questions and action chips render inside this same
  // scrollable area (so a long chip list doesn't squeeze the greeting into
  // a sliver), so the very first render — greeting plus chips, often taller
  // than the panel — must start scrolled to the TOP, not the bottom, or the
  // greeting a visitor is meant to read first is scrolled out of view
  // before they've seen it. Once a real exchange is under way (more than
  // the initial greeting, or something transient like typing/a pending
  // confirmation) it's back to keeping the latest reply in view.
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    if (messages.length <= 1 && !isTyping && !pendingAction) el.scrollTop = 0;
    else el.scrollTop = el.scrollHeight;
  }, [messages, isTyping, pendingAction]);

  function closePanel() {
    if (closing) return;
    const finish = () => {
      setOpen(false);
      setClosing(false);
      engine.transition("idle");
    };
    if (reducedMotion) return finish();
    setClosing(true);
    engine.transition("exiting");
    closeTimer.current = setTimeout(finish, 260);
  }

  function openPanel() {
    setOpen(true);
    engine.transition("greeting", 2400);
    if (messages.length === 0) {
      const greetText = greetings?.[locale] ?? (locale === "de" ? `Hallo, ich bin ${appearance.assistantName ?? character.name}!` : `Hi, I'm ${appearance.assistantName ?? character.name}!`);
      setMessages([{ id: uid(), role: "assistant", text: greetText, createdAt: new Date().toISOString() }]);
    }
  }

  async function send(text: string) {
    if (!text.trim() || !router) return;
    const userMsg: ConversationMessage = { id: uid(), role: "user", text, createdAt: new Date().toISOString() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    store.logTurn("user", text).catch(() => {});
    engine.transition("listening");
    setIsTyping(true);

    await new Promise((r) => setTimeout(r, 260 + Math.random() * 260)); // perceived "thinking" delay
    engine.transition("thinking");

    const reply: AssistantReply = await router.respond(text, locale, { lastQuestion: lastQuestion.current });
    lastQuestion.current = reply.sourceIds?.length ? text : lastQuestion.current;

    await new Promise((r) => setTimeout(r, 180));
    setIsTyping(false);
    // A plain answer that arrives with product or service cards is presented rather than just spoken.
    const animation = reply.animation === "speaking" && reply.cards?.length ? "recommending" : reply.animation;
    engine.transition(animation, holdForText(reply.text));

    const assistantMsg: ConversationMessage = {
      id: uid(),
      role: "assistant",
      text: reply.text,
      createdAt: new Date().toISOString(),
      reply,
    };
    setMessages((m) => [...m, assistantMsg]);
    speechOut.speak(reply.text, locale, {
      // The mouth moves for as long as the voice does. Emotional replies keep their own pose.
      start: () => animation === "speaking" && engine.transition("speaking", 60000),
      end: () => engine.getState() === "speaking" && engine.transition("idle"),
    });
    store.logTurn("assistant", reply.text, { confidence: reply.confidence, escalate: reply.escalate }).catch(() => {});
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
    const result = await executeAction(action, {}, store.isRemote ? (a, p) => store.runWebhook(a, p) : undefined);
    engine.transition(result.ok ? "success" : "apologising", holdForText(result.message));
    setMessages((m) => [
      ...m,
      { id: uid(), role: "assistant", text: result.message, createdAt: new Date().toISOString() },
    ]);
  }

  const suggested: string[] = config.suggestedQuestions?.[locale] ?? [];

  return (
    <div className="nexa-root" data-position={appearance.position} data-theme={resolveTheme(appearance.theme)} data-open={open || undefined} style={{ ["--nexa-brand-color" as any]: appearance.brandColor }}>
      {open && (
        <div className="nexa-panel" data-closing={closing || undefined}>
          <div className="nexa-header">
            <CharacterAvatar character={character} state={animState} size={56} reducedMotion={reducedMotion} />
            <div>
              <div className="nexa-header__name">{appearance.assistantName ?? character.name}</div>
              <div className="nexa-header__status">{t(locale, "online")}</div>
            </div>
            <div className="nexa-header__actions">
              {speechOut.supported && (
                <button
                  className="nexa-iconbtn"
                  aria-label={t(locale, speechOut.muted ? "unmute" : "mute")}
                  onClick={() => speechOut.setMuted((m) => !m)}
                >
                  {speechOut.muted ? <SpeakerMutedIcon /> : <SpeakerIcon />}
                </button>
              )}
              <button className="nexa-iconbtn" ref={closeRef} aria-label={t(locale, "close")} onClick={closePanel}>✕</button>
            </div>
          </div>

          <div className="nexa-messages" ref={messagesContainerRef}>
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
                {locale === "de"
                  ? `"${localized(pendingAction.name, locale)}" ausführen?`
                  : `Go ahead with "${localized(pendingAction.name, locale)}"?`}
                <div className="nexa-quickactions" style={{ padding: "8px 0 0" }}>
                  <button className="nexa-chip" onClick={() => doRunAction(pendingAction)}>{locale === "de" ? "Ja" : "Yes"}</button>
                  <button className="nexa-chip" onClick={() => setPendingAction(null)}>{locale === "de" ? "Abbrechen" : "Cancel"}</button>
                </div>
              </div>
            )}

            {/* Rendered inside the scrollable area, not as fixed siblings below it:
                a tenant with several suggested questions and action buttons can
                easily have more chips than fit in the panel's fixed height, and
                as fixed siblings they'd claim that space permanently, squeezing
                the greeting above into a barely-visible sliver. In the scroll
                flow they just make the conversation start taller, scrollable
                like anything else — and the effect above keeps that scrolled to
                the top so the greeting is what a visitor sees first. */}
            {suggested.length > 0 && messages.length <= 1 && (
              <div className="nexa-quickactions">
                {suggested.map((q) => (
                  <button key={q} className="nexa-chip" onClick={() => send(q)}>{q}</button>
                ))}
              </div>
            )}

            {actions.length > 0 && messages.length <= 1 && (
              <div className="nexa-quickactions">
                {actions.map((a) => (
                  <button key={a.id} className="nexa-chip" onClick={() => runAction(a)}>{localized(a.name, locale)}</button>
                ))}
              </div>
            )}
          </div>

          {(config.showPrivacyNotice ?? !!config.supabaseUrl) && (
            <div className="nexa-privacynotice">{t(locale, "privacyNotice")}</div>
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
                {speechIn.listening ? <MicListeningIcon /> : <MicIcon />}
              </button>
            )}
            <button className="nexa-sendbtn" type="submit" disabled={!input.trim()} aria-label={t(locale, "send")}>➤</button>
          </form>
        </div>
      )}

      <button ref={launcherRef} className="nexa-launcher" onClick={() => (open ? closePanel() : openPanel())} aria-label={appearance.assistantName ?? character.name}>
        <CharacterAvatar character={character} state={open ? "idle" : animState} size={62} reducedMotion={reducedMotion} />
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
