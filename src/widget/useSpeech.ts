import { useEffect, useRef, useState } from "react";
import type { Locale } from "../core/types";

// Browser-native voice I/O: the Web Speech API (SpeechRecognition for
// speech-to-text, speechSynthesis for text-to-speech). No paid provider,
// no audio leaves the browser — but support is uneven (good in Chrome/Edge;
// Safari has speechSynthesis but a much weaker SpeechRecognition; Firefox
// has neither reliably), so every call here degrades to "unsupported"
// rather than throwing, and the UI only shows a mic/speaker control when
// the corresponding API actually exists.
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  return (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition ?? null;
}

function speechLang(locale: Locale): string {
  return locale === "de" ? "de-DE" : "en-US";
}

export function useSpeechInput(locale: Locale, onResult: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [supported] = useState(() => getRecognitionCtor() !== null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  function start() {
    if (!supported || listening) return;
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    const recognition = new Ctor();
    recognition.lang = speechLang(locale);
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (e: any) => {
      const text = e.results?.[0]?.[0]?.transcript;
      if (text) onResult(text);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }

  function stop() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  useEffect(() => () => recognitionRef.current?.stop(), []);

  return { supported, listening, start, stop };
}

// speechSynthesis.getVoices() can come back empty on the very first call —
// the list loads asynchronously and the API only tells you via the
// "voiceschanged" event (which some browsers never fire if voices were
// already ready). Poll briefly instead of depending on the event alone.
function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return Promise.resolve(existing);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (voices: SpeechSynthesisVoice[]) => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.onvoiceschanged = null;
      resolve(voices);
    };
    window.speechSynthesis.onvoiceschanged = () => finish(window.speechSynthesis.getVoices());
    setTimeout(() => finish(window.speechSynthesis.getVoices()), 1000);
  });
}

// The OS/browser's default pick for a language is often whatever local,
// compact (and robotic-sounding) voice ships with the platform. Most
// browsers also list higher-quality voices for the same language —
// network-backed ones (Chrome's "Google ..." voices) or ones a vendor
// flags as enhanced/premium/natural — so prefer those when they're
// present, and otherwise fall back to any exact, then any same-language,
// match. This picks the best voice the visitor's own browser already
// offers; it adds no download and works with every language the browser
// supports, not just EN/DE.
function pickBestVoice(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | null {
  const prefix = lang.split("-")[0];
  const sameLang = voices.filter((v) => v.lang === lang);
  const samePrefix = voices.filter((v) => v.lang.split("-")[0] === prefix);
  const pool = sameLang.length > 0 ? sameLang : samePrefix;
  if (pool.length === 0) return null;
  const quality = (v: SpeechSynthesisVoice) => {
    const name = v.name.toLowerCase();
    if (/natural|neural|enhanced|premium/.test(name)) return 2;
    if (!v.localService) return 1; // e.g. Chrome's network-backed "Google ..." voices
    return 0;
  };
  return pool.reduce((best, v) => (quality(v) > quality(best) ? v : best), pool[0]);
}

export function useSpeechOutput() {
  const [supported] = useState(() => typeof window !== "undefined" && "speechSynthesis" in window);
  // Muted by default: a chat widget that starts talking unprompted is an
  // accessibility and surprise-factor problem. The user opts in.
  const [muted, setMuted] = useState(true);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!supported) return;
    loadVoices().then((voices) => (voicesRef.current = voices));
  }, [supported]);

  function speak(text: string, locale: Locale, on: { start?: () => void; end?: () => void } = {}) {
    if (!supported || muted || !text) return;
    window.speechSynthesis.cancel(); // don't queue/overlap replies
    const lang = speechLang(locale);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    const voice = pickBestVoice(voicesRef.current, lang);
    if (voice) utterance.voice = voice;
    utterance.onstart = () => on.start?.();
    utterance.onend = utterance.onerror = () => on.end?.();
    window.speechSynthesis.speak(utterance);
  }

  useEffect(() => {
    if (muted && supported) window.speechSynthesis.cancel();
  }, [muted, supported]);

  return { supported, muted, setMuted, speak };
}
