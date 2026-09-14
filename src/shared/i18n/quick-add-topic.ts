import type { AppLanguage } from './translations';
const labels: Record<AppLanguage, string> = {"en": "Go to", "ru": "Перейти в", "uk": "Перейти до", "ga": "Téigh chuig", "de": "Gehe zu", "es": "Ir a", "fr": "Aller à", "it": "Vai a", "pt": "Ir para", "pl": "Przejdź do", "tr": "Git", "zh": "前往", "ja": "移動", "ko": "이동", "ar": "انتقل إلى", "hi": "पर जाएँ"};
export function topicLinkLabel(language: AppLanguage, name: string) { return `${labels[language]} «${name}»`; }
