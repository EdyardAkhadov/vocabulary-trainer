export type DictationPhase = 'ready' | 'speaking' | 'writing' | 'paused' | 'finished';
export type DictationSnapshot = {
  index: number;
  draft: string;
  phase: DictationPhase;
  secondsLeft: number;
  audioError: boolean;
};
export type DictationClock = {
  now: () => number;
  later: (fn: () => void, ms: number) => unknown;
  cancel: (id: unknown) => void;
};
export type DictationSpeaker = (index: number, done: () => void, failed: () => void) => () => void;
const clock: DictationClock = {
  now: () => performance.now(),
  later: (fn, ms) => setTimeout(fn, ms),
  cancel: (id) => clearTimeout(id as ReturnType<typeof setTimeout>),
};

/** The countdown begins AFTER speech. Pausing never consumes unseen words. */
export class DictationRunner {
  private index = 0;
  private draft = '';
  private phase: DictationPhase = 'ready';
  private audioError = false;
  private remaining: number;
  private deadline = 0;
  private timer: unknown;
  private stopAudio?: () => void;
  private generation = 0;
  private disposed = false;
  private answers: string[] = [];
  constructor(
    private count: number,
    private seconds: number,
    private speak: DictationSpeaker,
    private changed: (state: DictationSnapshot) => void,
    private completed: (answers: string[]) => void,
    private time = clock,
  ) {
    if (
      !Number.isInteger(count) ||
      count < 1 ||
      !Number.isInteger(seconds) ||
      seconds < 5 ||
      seconds > 120
    )
      throw new Error('Invalid dictation');
    this.remaining = seconds * 1000;
  }
  snapshot(): DictationSnapshot {
    return {
      index: this.index,
      draft: this.draft,
      phase: this.phase,
      secondsLeft: Math.ceil(this.remaining / 1000),
      audioError: this.audioError,
    };
  }
  private emit() {
    if (!this.disposed) this.changed(this.snapshot());
  }
  private stop() {
    this.generation++;
    this.time.cancel(this.timer);
    this.stopAudio?.();
    this.stopAudio = undefined;
  }
  private tick = () => {
    if (this.disposed || this.phase !== 'writing') return;
    this.remaining = Math.max(0, this.deadline - this.time.now());
    if (!this.remaining) {
      this.next();
      return;
    }
    this.emit();
    this.timer = this.time.later(this.tick, Math.min(100, this.remaining));
  };
  start() {
    if (this.disposed || !['ready', 'paused'].includes(this.phase)) return;
    this.phase = 'speaking';
    this.audioError = false;
    this.emit();
    this.play(false);
  }
  private play(replay: boolean) {
    this.generation++;
    this.stopAudio?.();
    const generation = this.generation;
    const live = () => !this.disposed && generation === this.generation;
    this.stopAudio = this.speak(
      this.index,
      () => {
        if (!live() || replay) return;
        this.phase = 'writing';
        this.deadline = this.time.now() + this.remaining;
        this.tick();
      },
      () => {
        if (!live()) return;
        this.pause(true);
      },
    );
  }
  replay() {
    if (!this.disposed && this.phase === 'writing') this.play(true);
  }
  setAnswer(value: string) {
    if (this.disposed || !['speaking', 'writing'].includes(this.phase)) return;
    this.draft = value.slice(0, 2000);
    this.emit();
  }
  pause(audioError = false) {
    if (this.disposed || !['speaking', 'writing'].includes(this.phase)) return;
    if (this.phase === 'writing') this.remaining = Math.max(0, this.deadline - this.time.now());
    this.stop();
    this.phase = 'paused';
    this.audioError = audioError;
    this.emit();
  }
  next() {
    if (this.disposed || this.phase !== 'writing') return;
    this.stop();
    this.answers.push(this.draft);
    this.index++;
    this.draft = '';
    this.remaining = this.seconds * 1000;
    if (this.index === this.count) {
      this.phase = 'finished';
      this.emit();
      this.completed([...this.answers]);
    } else {
      this.phase = 'ready';
      this.start();
    }
  }
  dispose() {
    this.disposed = true;
    this.stop();
  }
}

export type DictationSide = 'source' | 'target';
export type DictationMode = 'transcribe' | 'translate';
export function answerSide(side: DictationSide, mode: DictationMode): DictationSide {
  return mode === 'transcribe' ? side : side === 'source' ? 'target' : 'source';
}
export function eligibleDictation<T extends { source_text: string; target_text: string }>(
  words: readonly T[],
  side: DictationSide,
  mode: DictationMode,
  pool: readonly T[] = words,
): T[] {
  const normalize = (text: string) =>
    text.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
  const meanings = new Map<string, Set<string>>();
  for (const word of pool) {
    const key = normalize(dictatedText(word, side));
    const values = meanings.get(key) ?? new Set<string>();
    values.add(normalize(dictatedText(word, answerSide(side, mode))));
    meanings.set(key, values);
  }
  return words.filter(
    (word) =>
      dictatedText(word, side).trim() &&
      dictatedText(word, answerSide(side, mode)).trim() &&
      (mode === 'transcribe' || meanings.get(normalize(dictatedText(word, side)))?.size === 1),
  );
}
export function dictatedText(
  word: { source_text: string; target_text: string },
  side: DictationSide,
) {
  return side === 'source' ? word.source_text : word.target_text;
}
/** Existing server modes describe which field is the EXPECTED written answer. */
export function dictationServerMode(side: DictationSide) {
  return side === 'source' ? 'target-to-source' : 'source-to-target';
}
