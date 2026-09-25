import { isSpeechSynthesisAvailable } from '@/shared/speech/pronunciation';

/** Some browsers populate voices asynchronously, after the first getVoices call. */
export async function waitForDictationVoices(): Promise<void> {
  if (!isSpeechSynthesisAvailable() || window.speechSynthesis.getVoices().length) return;
  await new Promise<void>((resolve) => {
    const synth = window.speechSynthesis;
    const finish = () => {
      clearTimeout(timer);
      synth.removeEventListener('voiceschanged', changed);
      resolve();
    };
    const changed = () => {
      if (synth.getVoices().length) finish();
    };
    const timer = setTimeout(finish, 1500);
    synth.addEventListener('voiceschanged', changed);
    changed();
  });
}

/** No visible-answer fallback in a dictation. Failure must pause the round. */
export function playDictation(
  text: string,
  voice: SpeechSynthesisVoice | null,
  done: () => void,
  failed: () => void,
): () => void {
  if (!voice || !isSpeechSynthesisAvailable()) {
    queueMicrotask(failed);
    return () => {};
  }
  const synth = window.speechSynthesis;
  const utterance = new window.SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.85;
  let settled = false;
  let watchdog: ReturnType<typeof setTimeout>;
  const detach = () => {
    clearTimeout(watchdog);
    utterance.onstart = utterance.onend = utterance.onerror = null;
  };
  const finish = (ok: boolean) => {
    if (settled) return;
    settled = true;
    detach();
    if (ok) done();
    else {
      synth.cancel();
      failed();
    }
  };
  utterance.onstart = () => {
    clearTimeout(watchdog);
    watchdog = setTimeout(() => finish(false), 120000);
  };
  utterance.onend = () => finish(true);
  utterance.onerror = () => finish(false);
  watchdog = setTimeout(() => finish(false), 12000);
  try {
    synth.cancel();
    synth.speak(utterance);
  } catch {
    queueMicrotask(() => finish(false));
  }
  return () => {
    settled = true;
    detach();
    synth.cancel();
  };
}
