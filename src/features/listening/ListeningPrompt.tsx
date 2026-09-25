import { useEffect, useRef, useState } from 'react';
import { Volume2, Turtle, Square } from 'lucide-react';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { getListeningCopy } from '@/shared/i18n/listening';
import {
  resolveSpeechLocale,
  isSpeechSynthesisAvailable,
  isEnglishPronunciationLanguage,
} from '@/shared/speech/pronunciation';
import { listeningVoice } from './model';
import { learningToolsTranslations } from '@/shared/i18n/learning-tools-translations';
type Props = {
  text: string;
  languageCode?: string | null;
  languageName?: string | null;
  preferredLocale?: string | null;
  reveal: boolean;
};
export function ListeningPrompt({
  text,
  languageCode,
  languageName,
  preferredLocale,
  reveal,
}: Props) {
  const { language } = useAppLanguage(),
    copy = getListeningCopy(language);
  const [failed, setFailed] = useState(false),
    [shown, setShown] = useState(false),
    [playing, setPlaying] = useState(false),
    [voiceName, setVoiceName] = useState('');
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const variant = isEnglishPronunciationLanguage(languageCode, languageName)
    ? preferredLocale
    : null;
  const locale = resolveSpeechLocale(languageCode?.split('-')[0], languageName, variant);
  const available = isSpeechSynthesisAvailable();
  useEffect(() => {
    if (isSpeechSynthesisAvailable()) window.speechSynthesis.getVoices();
    return () => {
      if (utterance.current) {
        utterance.current.onend = null;
        utterance.current.onerror = null;
        window.speechSynthesis.cancel();
      }
    };
  }, []);
  function play(rate: number) {
    if (!available) {
      setFailed(true);
      return;
    }
    if (utterance.current) {
      utterance.current.onend = null;
      utterance.current.onerror = null;
    }
    window.speechSynthesis.cancel();
    const voice = listeningVoice(
      window.speechSynthesis.getVoices(),
      locale,
      variant === 'en-GB' || variant === 'en-US',
    );
    if (!voice) {
      setFailed(true);
      setPlaying(false);
      return;
    }
    const next = new window.SpeechSynthesisUtterance(text);
    utterance.current = next;
    next.lang = voice.lang;
    next.voice = voice;
    next.rate = rate;
    next.onend = () => setPlaying(false);
    next.onerror = () => {
      setPlaying(false);
      setFailed(true);
    };
    setFailed(false);
    setPlaying(true);
    setVoiceName(voice.lang);
    try {
      window.speechSynthesis.speak(next);
    } catch {
      setFailed(true);
      setPlaying(false);
    }
  }
  return (
    <div className="space-y-3 py-3 text-center">
      <h2 className="text-base font-semibold">{copy.title}</h2>
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" className="min-h-14 gap-2 rounded-2xl" onClick={() => play(0.9)}>
          <Volume2 aria-hidden="true" />
          {copy.play}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="min-h-14 gap-2 rounded-2xl"
          onClick={() => play(0.65)}
        >
          <Turtle aria-hidden="true" />
          {copy.slow}
        </Button>
        {playing && (
          <Button
            type="button"
            variant="ghost"
            aria-label={getStopLabel(language)}
            onClick={() => {
              if (utterance.current) {
                utterance.current.onend = null;
                utterance.current.onerror = null;
              }
              window.speechSynthesis.cancel();
              setPlaying(false);
            }}
          >
            <Square aria-hidden="true" />
          </Button>
        )}
      </div>
      {(voiceName || variant) && (
        <p className="text-xs text-muted-foreground">{voiceName || variant}</p>
      )}
      {(failed || !available) && (
        <div role="status" className="text-sm">
          <p>{copy.unavailable}</p>
          <Button type="button" variant="ghost" onClick={() => setShown(true)}>
            {copy.show}
          </Button>
        </div>
      )}
      {(reveal || shown) && <p className="break-words text-2xl font-bold">{text}</p>}
    </div>
  );
}
function getStopLabel(language: keyof typeof learningToolsTranslations) {
  return learningToolsTranslations[language].stopListening;
}
