import type { AppLanguage } from './translations';

export type PartOfSpeechValue =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'pronoun'
  | 'preposition'
  | 'conjunction'
  | 'interjection'
  | 'article'
  | 'numeral'
  | 'phrase'
  | 'phrasal verb'
  | 'idiom'
  | 'other';

export const partOfSpeechValues: PartOfSpeechValue[] = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'pronoun',
  'preposition',
  'conjunction',
  'interjection',
  'article',
  'numeral',
  'phrase',
  'phrasal verb',
  'idiom',
  'other',
];

type WordFormCopy = {
  additionalInfo: string;
  hideAdditionalInfo: string;
  addContext: string;
  hideContext: string;
  transcription: string;
  notSpecified: string;
  filled: string;
  partOfSpeech: Record<PartOfSpeechValue, string>;
};

const enPartOfSpeech: Record<PartOfSpeechValue, string> = {
  noun: 'Noun', verb: 'Verb', adjective: 'Adjective', adverb: 'Adverb', pronoun: 'Pronoun',
  preposition: 'Preposition', conjunction: 'Conjunction', interjection: 'Interjection', article: 'Article',
  numeral: 'Numeral', phrase: 'Phrase', 'phrasal verb': 'Phrasal verb', idiom: 'Idiom', other: 'Other',
};

export const wordFormTranslations: Record<AppLanguage, WordFormCopy> = {
  en: { additionalInfo: 'Additional info', hideAdditionalInfo: 'Hide additional info', addContext: 'Add context', hideContext: 'Hide context', transcription: 'Transcription', notSpecified: 'Not specified', filled: 'filled', partOfSpeech: enPartOfSpeech },
  ru: { additionalInfo: 'Доп. информация', hideAdditionalInfo: 'Скрыть доп. информацию', addContext: 'Добавить контекст', hideContext: 'Скрыть контекст', transcription: 'Транскрипция', notSpecified: 'Не указано', filled: 'заполнено', partOfSpeech: { noun: 'Существительное', verb: 'Глагол', adjective: 'Прилагательное', adverb: 'Наречие', pronoun: 'Местоимение', preposition: 'Предлог', conjunction: 'Союз', interjection: 'Междометие', article: 'Артикль', numeral: 'Числительное', phrase: 'Фраза', 'phrasal verb': 'Фразовый глагол', idiom: 'Идиома', other: 'Другое' } },
  uk: { additionalInfo: 'Дод. інформація', hideAdditionalInfo: 'Сховати дод. інформацію', addContext: 'Додати контекст', hideContext: 'Сховати контекст', transcription: 'Транскрипція', notSpecified: 'Не вказано', filled: 'заповнено', partOfSpeech: { noun: 'Іменник', verb: 'Дієслово', adjective: 'Прикметник', adverb: 'Прислівник', pronoun: 'Займенник', preposition: 'Прийменник', conjunction: 'Сполучник', interjection: 'Вигук', article: 'Артикль', numeral: 'Числівник', phrase: 'Фраза', 'phrasal verb': 'Фразове дієслово', idiom: 'Ідіома', other: 'Інше' } },
  de: { additionalInfo: 'Zusatzinfo', hideAdditionalInfo: 'Zusatzinfo ausblenden', addContext: 'Kontext hinzufügen', hideContext: 'Kontext ausblenden', transcription: 'Transkription', notSpecified: 'Nicht angegeben', filled: 'ausgefüllt', partOfSpeech: { noun: 'Substantiv', verb: 'Verb', adjective: 'Adjektiv', adverb: 'Adverb', pronoun: 'Pronomen', preposition: 'Präposition', conjunction: 'Konjunktion', interjection: 'Interjektion', article: 'Artikel', numeral: 'Numerale', phrase: 'Phrase', 'phrasal verb': 'Phrasal Verb', idiom: 'Idiom', other: 'Andere' } },
  es: { additionalInfo: 'Información adicional', hideAdditionalInfo: 'Ocultar información adicional', addContext: 'Añadir contexto', hideContext: 'Ocultar contexto', transcription: 'Transcripción', notSpecified: 'Sin especificar', filled: 'completado', partOfSpeech: { noun: 'Sustantivo', verb: 'Verbo', adjective: 'Adjetivo', adverb: 'Adverbio', pronoun: 'Pronombre', preposition: 'Preposición', conjunction: 'Conjunción', interjection: 'Interjección', article: 'Artículo', numeral: 'Numeral', phrase: 'Frase', 'phrasal verb': 'Verbo frasal', idiom: 'Modismo', other: 'Otro' } },
  fr: { additionalInfo: 'Informations supplémentaires', hideAdditionalInfo: 'Masquer les informations', addContext: 'Ajouter un contexte', hideContext: 'Masquer le contexte', transcription: 'Transcription', notSpecified: 'Non indiqué', filled: 'rempli', partOfSpeech: { noun: 'Nom', verb: 'Verbe', adjective: 'Adjectif', adverb: 'Adverbe', pronoun: 'Pronom', preposition: 'Préposition', conjunction: 'Conjonction', interjection: 'Interjection', article: 'Article', numeral: 'Numéral', phrase: 'Expression', 'phrasal verb': 'Verbe à particule', idiom: 'Expression idiomatique', other: 'Autre' } },
  it: { additionalInfo: 'Informazioni aggiuntive', hideAdditionalInfo: 'Nascondi informazioni', addContext: 'Aggiungi contesto', hideContext: 'Nascondi contesto', transcription: 'Trascrizione', notSpecified: 'Non specificato', filled: 'compilato', partOfSpeech: { noun: 'Sostantivo', verb: 'Verbo', adjective: 'Aggettivo', adverb: 'Avverbio', pronoun: 'Pronome', preposition: 'Preposizione', conjunction: 'Congiunzione', interjection: 'Interiezione', article: 'Articolo', numeral: 'Numerale', phrase: 'Frase', 'phrasal verb': 'Phrasal verb', idiom: 'Modo di dire', other: 'Altro' } },
  pt: { additionalInfo: 'Informações adicionais', hideAdditionalInfo: 'Ocultar informações', addContext: 'Adicionar contexto', hideContext: 'Ocultar contexto', transcription: 'Transcrição', notSpecified: 'Não especificado', filled: 'preenchido', partOfSpeech: { noun: 'Substantivo', verb: 'Verbo', adjective: 'Adjetivo', adverb: 'Advérbio', pronoun: 'Pronome', preposition: 'Preposição', conjunction: 'Conjunção', interjection: 'Interjeição', article: 'Artigo', numeral: 'Numeral', phrase: 'Frase', 'phrasal verb': 'Phrasal verb', idiom: 'Expressão idiomática', other: 'Outro' } },
  pl: { additionalInfo: 'Dodatkowe informacje', hideAdditionalInfo: 'Ukryj dodatkowe informacje', addContext: 'Dodaj kontekst', hideContext: 'Ukryj kontekst', transcription: 'Transkrypcja', notSpecified: 'Nie podano', filled: 'uzupełniono', partOfSpeech: { noun: 'Rzeczownik', verb: 'Czasownik', adjective: 'Przymiotnik', adverb: 'Przysłówek', pronoun: 'Zaimek', preposition: 'Przyimek', conjunction: 'Spójnik', interjection: 'Wykrzyknik', article: 'Rodzajnik', numeral: 'Liczebnik', phrase: 'Fraza', 'phrasal verb': 'Czasownik frazowy', idiom: 'Idiom', other: 'Inne' } },
  tr: { additionalInfo: 'Ek bilgiler', hideAdditionalInfo: 'Ek bilgileri gizle', addContext: 'Bağlam ekle', hideContext: 'Bağlamı gizle', transcription: 'Transkripsiyon', notSpecified: 'Belirtilmedi', filled: 'dolu', partOfSpeech: { noun: 'İsim', verb: 'Fiil', adjective: 'Sıfat', adverb: 'Zarf', pronoun: 'Zamir', preposition: 'Edat', conjunction: 'Bağlaç', interjection: 'Ünlem', article: 'Artikel', numeral: 'Sayı', phrase: 'İfade', 'phrasal verb': 'Phrasal verb', idiom: 'Deyim', other: 'Diğer' } },
  zh: { additionalInfo: '附加信息', hideAdditionalInfo: '隐藏附加信息', addContext: '添加语境', hideContext: '隐藏语境', transcription: '音标', notSpecified: '未指定', filled: '已填写', partOfSpeech: { noun: '名词', verb: '动词', adjective: '形容词', adverb: '副词', pronoun: '代词', preposition: '介词', conjunction: '连词', interjection: '感叹词', article: '冠词', numeral: '数词', phrase: '短语', 'phrasal verb': '短语动词', idiom: '习语', other: '其他' } },
  ja: { additionalInfo: '追加情報', hideAdditionalInfo: '追加情報を隠す', addContext: '文脈を追加', hideContext: '文脈を隠す', transcription: '発音表記', notSpecified: '未指定', filled: '入力済み', partOfSpeech: { noun: '名詞', verb: '動詞', adjective: '形容詞', adverb: '副詞', pronoun: '代名詞', preposition: '前置詞', conjunction: '接続詞', interjection: '感動詞', article: '冠詞', numeral: '数詞', phrase: 'フレーズ', 'phrasal verb': '句動詞', idiom: 'イディオム', other: 'その他' } },
  ko: { additionalInfo: '추가 정보', hideAdditionalInfo: '추가 정보 숨기기', addContext: '문맥 추가', hideContext: '문맥 숨기기', transcription: '발음 표기', notSpecified: '지정 안 함', filled: '입력됨', partOfSpeech: { noun: '명사', verb: '동사', adjective: '형용사', adverb: '부사', pronoun: '대명사', preposition: '전치사', conjunction: '접속사', interjection: '감탄사', article: '관사', numeral: '수사', phrase: '구', 'phrasal verb': '구동사', idiom: '관용구', other: '기타' } },
  ar: { additionalInfo: 'معلومات إضافية', hideAdditionalInfo: 'إخفاء المعلومات الإضافية', addContext: 'إضافة سياق', hideContext: 'إخفاء السياق', transcription: 'النسخ الصوتي', notSpecified: 'غير محدد', filled: 'معبأ', partOfSpeech: { noun: 'اسم', verb: 'فعل', adjective: 'صفة', adverb: 'حال', pronoun: 'ضمير', preposition: 'حرف جر', conjunction: 'أداة ربط', interjection: 'تعجب', article: 'أداة تعريف', numeral: 'عدد', phrase: 'عبارة', 'phrasal verb': 'فعل مركب', idiom: 'تعبير اصطلاحي', other: 'أخرى' } },
  hi: { additionalInfo: 'अतिरिक्त जानकारी', hideAdditionalInfo: 'अतिरिक्त जानकारी छिपाएँ', addContext: 'संदर्भ जोड़ें', hideContext: 'संदर्भ छिपाएँ', transcription: 'उच्चारण लिप्यंतरण', notSpecified: 'निर्दिष्ट नहीं', filled: 'भरा हुआ', partOfSpeech: { noun: 'संज्ञा', verb: 'क्रिया', adjective: 'विशेषण', adverb: 'क्रिया-विशेषण', pronoun: 'सर्वनाम', preposition: 'पूर्वसर्ग', conjunction: 'समुच्चयबोधक', interjection: 'विस्मयादिबोधक', article: 'आर्टिकल', numeral: 'संख्या', phrase: 'वाक्यांश', 'phrasal verb': 'फ्रेज़ल वर्ब', idiom: 'मुहावरा', other: 'अन्य' } },
  ga: { additionalInfo: 'Eolas breise', hideAdditionalInfo: 'Folaigh eolas breise', addContext: 'Cuir comhthéacs leis', hideContext: 'Folaigh comhthéacs', transcription: 'Tras-scríobh', notSpecified: 'Gan sonrú', filled: 'líonta', partOfSpeech: { noun: 'Ainmfhocal', verb: 'Briathar', adjective: 'Aidiacht', adverb: 'Dobhriathar', pronoun: 'Forainm', preposition: 'Réamhfhocal', conjunction: 'Cónasc', interjection: 'Idirtheilgean', article: 'Alt', numeral: 'Uimhir', phrase: 'Frása', 'phrasal verb': 'Briathar frásach', idiom: 'Nath cainte', other: 'Eile' } },
};
