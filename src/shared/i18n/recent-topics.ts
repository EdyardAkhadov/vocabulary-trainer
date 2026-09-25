import type { AppLanguage } from './translations';
const rows: Record<AppLanguage, [string, string, string]> = {
  en: ['Continue with your last topic', 'Open a topic to see it here.', 'Train this topic'],
  ru: ['Продолжить последнюю тему', 'Откройте тему — она появится здесь.', 'Тренировать эту тему'],
  uk: ['Продовжити останню тему', 'Відкрийте тему — вона з’явиться тут.', 'Тренувати цю тему'],
  ga: [
    'Lean leis an topaic dheireanach',
    'Oscail topaic chun í a fheiceáil anseo.',
    'Cleachtaigh an topaic seo',
  ],
  de: [
    'Mit dem letzten Thema fortfahren',
    'Öffne ein Thema, damit es hier erscheint.',
    'Dieses Thema üben',
  ],
  es: ['Continuar con el último tema', 'Abre un tema para verlo aquí.', 'Practicar este tema'],
  fr: [
    'Reprendre le dernier thème',
    'Ouvre un thème pour le retrouver ici.',
    'Travailler ce thème',
  ],
  it: [
    'Continua con l’ultimo argomento',
    'Apri un argomento per vederlo qui.',
    'Esercitati su questo argomento',
  ],
  pt: ['Continuar o último tema', 'Abra um tema para vê-lo aqui.', 'Praticar este tema'],
  pl: ['Kontynuuj ostatni temat', 'Otwórz temat, aby pojawił się tutaj.', 'Ćwicz ten temat'],
  tr: ['Son konuya devam et', 'Burada görmek için bir konu aç.', 'Bu konuyu çalış'],
  zh: ['继续上次的主题', '打开一个主题，它就会出现在这里。', '练习此主题'],
  ja: ['前回のトピックを続ける', 'トピックを開くとここに表示されます。', 'このトピックを練習'],
  ko: ['마지막 주제 이어하기', '주제를 열면 여기에 표시됩니다.', '이 주제 연습'],
  ar: ['تابع آخر موضوع', 'افتح موضوعًا ليظهر هنا.', 'تدرّب على هذا الموضوع'],
  hi: ['पिछला विषय जारी रखें', 'किसी विषय को खोलें, वह यहाँ दिखाई देगा।', 'इस विषय का अभ्यास करें'],
};
export function getRecentCopy(language: AppLanguage) {
  const [continueTopic, empty, train] = rows[language];
  return { continueTopic, empty, train };
}
