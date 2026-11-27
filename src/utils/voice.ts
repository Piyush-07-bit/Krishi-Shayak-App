export interface SpeechRecognitionHookResult {
  supported: boolean;
  start: (langCode: string, onText: (text: string) => void, onEnd?: () => void) => () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startSpeechRecognition(
  langCode: string,
  onTranscript: (text: string) => void,
  onDone?: () => void,
  onError?: (err: string) => void
): () => void {
  const w = window as unknown as Record<string, new () => {
    lang: string;
    interimResults: boolean;
    continuous: boolean;
    onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onerror: ((ev: { error: string }) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
  }>;

  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) {
    onError?.('Browser speech recognition is not supported in this browser.');
    onDone?.();
    return () => {};
  }

  const recognition = new Ctor();
  recognition.lang = langCode;
  recognition.interimResults = true;
  recognition.continuous = false;

  recognition.onresult = (event) => {
    let combined = '';
    for (let i = 0; i < event.results.length; i++) {
      combined += event.results[i][0].transcript;
    }
    onTranscript(combined.trim());
  };

  recognition.onerror = (event) => {
    onError?.(event.error || 'Microphone error');
    onDone?.();
  };

  recognition.onend = () => {
    onDone?.();
  };

  recognition.start();
  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}

export function speakText(text: string, lang: 'en' | 'hi' = 'en', onEnd?: () => void) {
  if (!('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
  utterance.rate = 0.96;
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
