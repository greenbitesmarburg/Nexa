// Default EN/DE strings. Host apps can pass additional locales via NexaConfig
// (greeting / suggestedQuestions); UI chrome strings below cover EN+DE only
// for Phase 1 — add more languages here as plain key/value entries.
export const UI_STRINGS: Record<string, Record<string, string>> = {
  en: {
    inputPlaceholder: "Type a message...",
    send: "Send",
    online: "Online",
    newConversation: "New conversation",
    talkToHuman: "Talk to a person",
    close: "Close",
    mute: "Mute voice",
    unmute: "Unmute voice",
    startListening: "Start voice input",
    stopListening: "Stop voice input",
    privacyNotice: "Messages are saved to improve answers. Please don't share sensitive personal information.",
  },
  de: {
    inputPlaceholder: "Nachricht eingeben...",
    send: "Senden",
    online: "Online",
    newConversation: "Neue Unterhaltung",
    talkToHuman: "Mit einem Mitarbeiter sprechen",
    close: "Schließen",
    mute: "Stumm schalten",
    unmute: "Ton einschalten",
    startListening: "Spracheingabe starten",
    stopListening: "Spracheingabe beenden",
    privacyNotice: "Nachrichten werden gespeichert, um Antworten zu verbessern. Bitte keine sensiblen persönlichen Daten angeben.",
  },
};

export function t(locale: string, key: string): string {
  return UI_STRINGS[locale]?.[key] ?? UI_STRINGS.en[key] ?? key;
}
