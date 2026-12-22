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

export function useSpeechOutput() {
  const [supported] = useState(() => typeof window !== "undefined" && "speechSynthesis" in window);
  // Muted by default: a chat widget that starts talking unprompted is an
  // accessibility and surprise-factor problem. The user opts in.
  const [muted, setMuted] = useState(true);

  function speak(text: string, locale: Locale, on: { start?: () => void; end?: () => void } = {}) {
    if (!supported || muted || !text) return;
    window.speechSynthesis.cancel(); // don't queue/overlap replies
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = speechLang(locale);
    utterance.onstart = () => on.start?.();
    utterance.onend = utterance.onerror = () => on.end?.();
    window.speechSynthesis.speak(utterance);
  }

  useEffect(() => {
    if (muted && supported) window.speechSynthesis.cancel();
  }, [muted, supported]);

  return { supported, muted, setMuted, speak };
}
