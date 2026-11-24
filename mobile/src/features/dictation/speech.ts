import * as Speech from 'expo-speech';
import {
  normalizeEnglishPronunciationLocale,
  resolveSpeechLocale,
  selectPronunciationVoice,
} from '../../../../src/shared/speech/pronunciation';

const startupTimeout = 12000;

export async function loadDictationVoices(): Promise<Speech.Voice[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const voices = await Promise.race([
      Speech.getAvailableVoicesAsync(),
      new Promise<Speech.Voice[]>((resolve) => {
        timer = setTimeout(() => resolve([]), startupTimeout);
      }),
    ]);
    return voices.filter((voice) => voice.language && voice.identifier);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export function dictationVoice(
  voices: readonly Speech.Voice[],
  code?: string,
  name?: string,
  accent?: string | null,
) {
  const variant = normalizeEnglishPronunciationLocale(accent);
  const locale = resolveSpeechLocale(code, name, variant);
  return selectPronunciationVoice(
    voices,
    (voice) => voice.language,
    locale,
    !!variant && locale === variant,
  );
}

export function createSpeechPlayer() {
  let stopped = Promise.resolve();

  return (
    text: string,
    voice: Promise<Speech.Voice | undefined>,
    done: () => void,
    failed: () => void,
  ) => {
    let settled = false;
    let playing = false;
    let timer = setTimeout(() => finish(false), startupTimeout);

    function stop() {
      if (playing) {
        playing = false;
        stopped = Speech.stop().catch(() => {});
      }
    }

    function finish(success: boolean) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (success) {
        playing = false;
        done();
      } else {
        stop();
        failed();
      }
    }

    void Promise.all([stopped, voice])
      .then(([, selected]) => {
        if (settled) return;
        if (!selected) {
          finish(false);
          return;
        }
        playing = true;
        Speech.speak(text.trim(), {
          language: selected.language,
          voice: selected.identifier,
          rate: 0.85,
          onStart: () => {
            if (settled) return;
            clearTimeout(timer);
            timer = setTimeout(() => finish(false), 120000);
          },
          onDone: () => finish(true),
          onError: () => finish(false),
          onStopped: () => {
            playing = false;
            finish(false);
          },
        });
      })
      .catch(() => finish(false));

    return () => {
      settled = true;
      clearTimeout(timer);
      stop();
    };
  };
}
