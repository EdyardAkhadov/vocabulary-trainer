import type { AppLanguage } from './translations';
type Row = [string, string, string];
const rows: Record<AppLanguage, Row> = {
  ru: [
    'Тест по всей паре',
    'Назад к языковой паре',
    'За одно прохождение — до 1000 случайных слов из выбранного набора.',
  ],
  uk: [
    'Тест з усієї пари',
    'Назад до мовної пари',
    'За одне проходження — до 1000 випадкових слів із вибраного набору.',
  ],
  en: [
    'Test the whole pair',
    'Back to language pair',
    'Each test includes up to 1,000 random words from the selected set.',
  ],
  ga: [
    'Triail ar an bpéire iomlán',
    'Ar ais chuig an bpéire teanga',
    'Suas le 1,000 focal randamach ón tacar roghnaithe i ngach triail.',
  ],
  de: [
    'Test für das ganze Sprachpaar',
    'Zurück zum Sprachpaar',
    'Jeder Test enthält bis zu 1.000 zufällige Wörter aus der Auswahl.',
  ],
  es: [
    'Test de todo el par',
    'Volver al par de idiomas',
    'Cada test incluye hasta 1000 palabras aleatorias del conjunto seleccionado.',
  ],
  fr: [
    'Tester toute la paire',
    'Retour à la paire de langues',
    'Chaque test comprend jusqu’à 1 000 mots aléatoires de la sélection.',
  ],
  it: [
    'Test dell’intera coppia',
    'Torna alla coppia di lingue',
    'Ogni test include fino a 1000 parole casuali dalla selezione.',
  ],
  pt: [
    'Teste de todo o par',
    'Voltar ao par de idiomas',
    'Cada teste inclui até 1000 palavras aleatórias do conjunto selecionado.',
  ],
  pl: [
    'Test całej pary',
    'Wróć do pary językowej',
    'Każdy test zawiera do 1000 losowych słów z wybranego zestawu.',
  ],
  tr: [
    'Tüm dil çiftini test et',
    'Dil çiftine dön',
    'Her test seçilen gruptan en fazla 1000 rastgele kelime içerir.',
  ],
  zh: ['测试整个语言对', '返回语言对', '每次测试从所选词集中随机选取最多1000个单词。'],
  ja: [
    '言語ペア全体をテスト',
    '言語ペアに戻る',
    '各テストでは選択した単語から最大1000語をランダムに出題します。',
  ],
  ko: [
    '언어 쌍 전체 테스트',
    '언어 쌍으로 돌아가기',
    '각 테스트는 선택한 단어 중 최대 1000개를 무작위로 출제합니다.',
  ],
  ar: [
    'اختبار زوج اللغات كاملًا',
    'العودة إلى زوج اللغات',
    'يشمل كل اختبار حتى 1000 كلمة عشوائية من المجموعة المحددة.',
  ],
  hi: [
    'पूरे भाषा-जोड़े का टेस्ट',
    'भाषा-जोड़े पर वापस जाएँ',
    'हर टेस्ट में चुने गए समूह से अधिकतम 1000 यादृच्छिक शब्द होते हैं।',
  ],
};
export function getPairTestCopy(language: AppLanguage) {
  const [title, back, limit] = rows[language];
  return { title, back, limit };
}
