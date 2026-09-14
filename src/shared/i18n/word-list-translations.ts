import type { AppLanguage } from './translations';

type WordListCopy = {
  filters: string;
  sortBy: string;
  newest: string;
  oldest: string;
  sourceAsc: string;
  sourceDesc: string;
  translationAsc: string;
  translationDesc: string;
  nameAsc: string;
  nameDesc: string;
  partOfSpeech: string;
  allPartsOfSpeech: string;
  customizeFields: string;
  customizeFieldsDescription: string;
  alwaysVisible: string;
  reset: string;
  examples: string;
  languageDetails: string;
  showEncounterSource: string;
  hideEncounterSource: string;
};

const english: WordListCopy = {
  filters: 'Filters',
  sortBy: 'Sort',
  newest: 'Newest first',
  oldest: 'Oldest first',
  sourceAsc: 'Word: A–Z',
  sourceDesc: 'Word: Z–A',
  translationAsc: 'Translation: A–Z',
  translationDesc: 'Translation: Z–A',
  nameAsc: 'Name: A–Z',
  nameDesc: 'Name: Z–A',
  partOfSpeech: 'Part of speech',
  allPartsOfSpeech: 'All parts of speech',
  customizeFields: 'Visible fields',
  customizeFieldsDescription: 'Choose which optional details appear in forms, lists and learning cards.',
  alwaysVisible: 'Word and translation are always visible.',
  reset: 'Reset',
  examples: 'Examples',
  languageDetails: 'Language details',
  showEncounterSource: 'Add where you found it',
  hideEncounterSource: 'Hide where you found it',
};

const localized: Partial<Record<AppLanguage, WordListCopy>> = {
  ru: {
    filters: 'Фильтры', sortBy: 'Сортировка', newest: 'Сначала новые', oldest: 'Сначала старые', sourceAsc: 'Слово: А–Я', sourceDesc: 'Слово: Я–А', translationAsc: 'Перевод: А–Я', translationDesc: 'Перевод: Я–А', nameAsc: 'Название: А–Я', nameDesc: 'Название: Я–А', partOfSpeech: 'Часть речи', allPartsOfSpeech: 'Все части речи', customizeFields: 'Отображаемые поля', customizeFieldsDescription: 'Выбери, какие дополнительные данные показывать в формах, списках и учебных карточках.', alwaysVisible: 'Слово и перевод отображаются всегда.', reset: 'Сбросить', examples: 'Примеры', languageDetails: 'Языковые детали', showEncounterSource: 'Добавить, где встретилось', hideEncounterSource: 'Скрыть, где встретилось',
  },
  uk: {
    filters: 'Фільтри', sortBy: 'Сортування', newest: 'Спочатку нові', oldest: 'Спочатку старі', sourceAsc: 'Слово: А–Я', sourceDesc: 'Слово: Я–А', translationAsc: 'Переклад: А–Я', translationDesc: 'Переклад: Я–А', nameAsc: 'Назва: А–Я', nameDesc: 'Назва: Я–А', partOfSpeech: 'Частина мови', allPartsOfSpeech: 'Усі частини мови', customizeFields: 'Відображувані поля', customizeFieldsDescription: 'Обери, які додаткові дані показувати у формах, списках і навчальних картках.', alwaysVisible: 'Слово і переклад відображаються завжди.', reset: 'Скинути', examples: 'Приклади', languageDetails: 'Мовні деталі', showEncounterSource: 'Додати, де зустрілося', hideEncounterSource: 'Сховати, де зустрілося',
  },
  de: { ...english, sortBy: 'Sortierung', newest: 'Neueste zuerst', oldest: 'Älteste zuerst', partOfSpeech: 'Wortart', allPartsOfSpeech: 'Alle Wortarten', customizeFields: 'Sichtbare Felder', reset: 'Zurücksetzen' },
  es: { ...english, sortBy: 'Ordenar', newest: 'Más recientes', oldest: 'Más antiguos', partOfSpeech: 'Categoría gramatical', allPartsOfSpeech: 'Todas las categorías', customizeFields: 'Campos visibles', reset: 'Restablecer' },
  fr: { ...english, sortBy: 'Trier', newest: 'Plus récents', oldest: 'Plus anciens', partOfSpeech: 'Nature du mot', allPartsOfSpeech: 'Toutes les natures', customizeFields: 'Champs visibles', reset: 'Réinitialiser' },
  it: { ...english, sortBy: 'Ordina', newest: 'Più recenti', oldest: 'Più vecchi', partOfSpeech: 'Parte del discorso', allPartsOfSpeech: 'Tutte', customizeFields: 'Campi visibili', reset: 'Ripristina' },
  pt: { ...english, sortBy: 'Ordenar', newest: 'Mais recentes', oldest: 'Mais antigos', partOfSpeech: 'Classe gramatical', allPartsOfSpeech: 'Todas', customizeFields: 'Campos visíveis', reset: 'Redefinir' },
  pl: { ...english, sortBy: 'Sortowanie', newest: 'Najnowsze', oldest: 'Najstarsze', partOfSpeech: 'Część mowy', allPartsOfSpeech: 'Wszystkie', customizeFields: 'Widoczne pola', reset: 'Resetuj' },
  tr: { ...english, sortBy: 'Sırala', newest: 'En yeni', oldest: 'En eski', partOfSpeech: 'Sözcük türü', allPartsOfSpeech: 'Tüm türler', customizeFields: 'Görünür alanlar', reset: 'Sıfırla' },
  zh: { ...english, sortBy: '排序', newest: '最新优先', oldest: '最早优先', partOfSpeech: '词性', allPartsOfSpeech: '全部词性', customizeFields: '显示字段', reset: '重置' },
  ja: { ...english, sortBy: '並べ替え', newest: '新しい順', oldest: '古い順', partOfSpeech: '品詞', allPartsOfSpeech: 'すべての品詞', customizeFields: '表示する項目', reset: 'リセット' },
  ko: { ...english, sortBy: '정렬', newest: '최신순', oldest: '오래된순', partOfSpeech: '품사', allPartsOfSpeech: '모든 품사', customizeFields: '표시 필드', reset: '초기화' },
  ar: { ...english, sortBy: 'الترتيب', newest: 'الأحدث أولًا', oldest: 'الأقدم أولًا', partOfSpeech: 'نوع الكلمة', allPartsOfSpeech: 'كل الأنواع', customizeFields: 'الحقول الظاهرة', reset: 'إعادة ضبط' },
  hi: { ...english, sortBy: 'क्रम', newest: 'नए पहले', oldest: 'पुराने पहले', partOfSpeech: 'शब्द-भेद', allPartsOfSpeech: 'सभी शब्द-भेद', customizeFields: 'दिखने वाले फ़ील्ड', reset: 'रीसेट' },
  ga: { ...english, filters: 'Scagairí', sortBy: 'Sórtáil', newest: 'Is nuaí ar dtús', oldest: 'Is sine ar dtús', partOfSpeech: 'Cuid den chaint', allPartsOfSpeech: 'Gach cuid', customizeFields: 'Réimsí infheicthe', reset: 'Athshocraigh' },
};

export function getWordListCopy(language: AppLanguage): WordListCopy {
  return localized[language] ?? english;
}
