import { useState } from 'react';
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
  const available = isSpeechSynthesisAvailable();
  const variantLabel = preferredLocale === 'en-GB'
    ? variantCopy.britishShort
    : preferredLocale === 'en-US'
      ? variantCopy.americanShort
      : null;
  const label = `${isSpeaking ? copy.stopListening : copy.listen}${variantLabel ? ` · ${variantLabel}` : ''}`;

  function handleClick() {
    if (!available) {
      return;
    }

    if (isSpeaking) {
      stopPronunciation();
      setIsSpeaking(false);
      return;
    }

    const utterance = speakPronunciation(text, {
      languageCode,
      languageName,
      preferredLocale,
    });

    if (!utterance) {
      return;
    }

    setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
  }

  return (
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
      disabled={!available || !text.trim()}
      aria-label={available ? label : copy.speechUnavailable}
      title={available ? label : copy.speechUnavailable}
    >
      {isSpeaking ? <Square aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
      {showLabel && <span>{label}</span>}
    </Button>
  );
}
