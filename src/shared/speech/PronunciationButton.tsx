import { useEffect, useRef, useState } from 'react';
import { waitForDictationVoices } from '@/features/dictation/speech';
import { voiceUnavailable } from './voice-message';
import { Square, Volume2 } from 'lucide-react';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { learningToolsTranslations } from '@/shared/i18n/learning-tools-translations';
import { pronunciationVariantTranslations } from '@/shared/i18n/pronunciation-variant-translations';
import { cn } from '@/lib/utils';
import { isSpeechSynthesisAvailable, speakPronunciation, stopPronunciation } from './pronunciation';

type PronunciationButtonProps = {
  text: string;
  languageCode?: string | null;
  languageName?: string | null;
  preferredLocale?: string | null;
  className?: string;
  showLabel?: boolean;
};

export function PronunciationButton({
  text,
  languageCode,
  languageName,
  preferredLocale,
  className,
  showLabel = false,
}: PronunciationButtonProps) {
  const { language: appLanguage } = useAppLanguage();
  const copy = learningToolsTranslations[appLanguage];
  const variantCopy = pronunciationVariantTranslations[appLanguage];
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [message, setMessage] = useState('');
  const request = useRef(0);
  useEffect(
    () => () => {
      request.current++;
    },
    [text, languageCode, languageName, preferredLocale],
  );
  const available = isSpeechSynthesisAvailable();
  const variantLabel =
    preferredLocale === 'en-GB'
      ? variantCopy.britishShort
      : preferredLocale === 'en-US'
        ? variantCopy.americanShort
        : null;
  const label = `${isSpeaking ? copy.stopListening : copy.listen}${variantLabel ? ` · ${variantLabel}` : ''}`;

  async function handleClick() {
    const id = ++request.current;
    setMessage('');
    if (!available) {
      setMessage(copy.speechUnavailable);
      return;
    }

    if (isSpeaking) {
      stopPronunciation();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    try {
      await waitForDictationVoices();
      if (request.current !== id) return;
      const utterance = speakPronunciation(text, {
        languageCode,
        languageName,
        preferredLocale,
      });

      if (!utterance) {
        setIsSpeaking(false);
        setMessage(voiceUnavailable[appLanguage]);
        return;
      }

      setIsSpeaking(true);
      utterance.onend = () => {
        if (request.current === id) setIsSpeaking(false);
      };
      utterance.onerror = (event) => {
        if (request.current !== id) return;
        setIsSpeaking(false);
        if (event.error !== 'interrupted' && event.error !== 'canceled')
          setMessage(voiceUnavailable[appLanguage]);
      };
    } catch {
      if (request.current !== id) return;
      setIsSpeaking(false);
      setMessage(voiceUnavailable[appLanguage]);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size={showLabel ? 'sm' : 'icon-sm'}
        className={cn(
          'rounded-full border border-transparent bg-muted/60 text-muted-foreground shadow-none hover:bg-muted hover:text-foreground [&_svg]:size-3.5',
          isSpeaking && 'bg-brand/10 text-brand hover:bg-brand/15 hover:text-brand',
          showLabel && 'gap-2 px-3',
          className,
        )}
        onClick={handleClick}
        disabled={!text.trim()}
        aria-label={available ? label : copy.speechUnavailable}
        title={available ? label : copy.speechUnavailable}
      >
        {isSpeaking ? <Square aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
        {showLabel && <span>{label}</span>}
      </Button>
      {message && (
        <span role="status" className="text-xs text-muted-foreground">
          {message}
        </span>
      )}
    </>
  );
}
