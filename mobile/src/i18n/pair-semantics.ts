import type { AppLanguage } from './translations';

type PairSemanticsCopy = {
  learningLabel: string;
  learningHint: string;
  translationLabel: string;
  translationHint: string;
  createDescription: string;
};

export const pairSemantics: Record<AppLanguage, PairSemanticsCopy> = {
  en: { learningLabel: 'Language you are learning', learningHint: 'Words from this side are collected in the shared dictionary for this language.', translationLabel: 'Translation language', translationHint: 'The language you use to translate or explain the words you are learning.', createDescription: 'Choose the language you are learning first, then the language you want to translate it into.' },
  ru: { learningLabel: 'Изучаемый язык', learningHint: 'Слова с этой стороны будут собираться в общем словаре этого языка.', translationLabel: 'Язык перевода', translationHint: 'Язык, на который ты переводишь или объясняешь изучаемые слова.', createDescription: 'Сначала выбери язык, который изучаешь, затем язык перевода.' },
  uk: { learningLabel: 'Мова, яку вивчаєш', learningHint: 'Слова з цього боку збиратимуться у спільному словнику цієї мови.', translationLabel: 'Мова перекладу', translationHint: 'Мова, якою ти перекладаєш або пояснюєш слова, що вивчаєш.', createDescription: 'Спочатку обери мову, яку вивчаєш, а потім мову перекладу.' },
  de: { learningLabel: 'Sprache, die du lernst', learningHint: 'Wörter auf dieser Seite werden im gemeinsamen Wörterbuch dieser Sprache gesammelt.', translationLabel: 'Übersetzungssprache', translationHint: 'Die Sprache, in die du deine Lernwörter übersetzt oder erklärst.', createDescription: 'Wähle zuerst die Sprache, die du lernst, und danach die Übersetzungssprache.' },
  es: { learningLabel: 'Idioma que estás aprendiendo', learningHint: 'Las palabras de este lado se reúnen en el diccionario compartido de este idioma.', translationLabel: 'Idioma de traducción', translationHint: 'El idioma que usas para traducir o explicar las palabras que aprendes.', createDescription: 'Elige primero el idioma que estás aprendiendo y después el idioma de traducción.' },
  fr: { learningLabel: 'Langue que vous apprenez', learningHint: 'Les mots de ce côté sont regroupés dans le dictionnaire commun de cette langue.', translationLabel: 'Langue de traduction', translationHint: 'La langue utilisée pour traduire ou expliquer les mots que vous apprenez.', createDescription: 'Choisissez d’abord la langue que vous apprenez, puis la langue de traduction.' },
  it: { learningLabel: 'Lingua che stai imparando', learningHint: 'Le parole di questo lato confluiscono nel dizionario condiviso di questa lingua.', translationLabel: 'Lingua di traduzione', translationHint: 'La lingua che usi per tradurre o spiegare le parole che stai imparando.', createDescription: 'Scegli prima la lingua che stai imparando, poi la lingua di traduzione.' },
  pt: { learningLabel: 'Idioma que você está aprendendo', learningHint: 'As palavras deste lado são reunidas no dicionário compartilhado desse idioma.', translationLabel: 'Idioma de tradução', translationHint: 'O idioma usado para traduzir ou explicar as palavras que você aprende.', createDescription: 'Escolha primeiro o idioma que você está aprendendo e depois o idioma de tradução.' },
  pl: { learningLabel: 'Język, którego się uczysz', learningHint: 'Słowa z tej strony trafiają do wspólnego słownika tego języka.', translationLabel: 'Język tłumaczenia', translationHint: 'Język używany do tłumaczenia lub wyjaśniania słów, których się uczysz.', createDescription: 'Najpierw wybierz język, którego się uczysz, a potem język tłumaczenia.' },
  tr: { learningLabel: 'Öğrendiğin dil', learningHint: 'Bu taraftaki kelimeler bu dilin ortak sözlüğünde toplanır.', translationLabel: 'Çeviri dili', translationHint: 'Öğrendiğin kelimeleri çevirmek veya açıklamak için kullandığın dil.', createDescription: 'Önce öğrendiğin dili, ardından çeviri dilini seç.' },
  zh: { learningLabel: '你正在学习的语言', learningHint: '这一侧的单词会汇总到该语言的共享词典中。', translationLabel: '翻译语言', translationHint: '用于翻译或解释正在学习的单词的语言。', createDescription: '先选择你正在学习的语言，再选择翻译语言。' },
  ja: { learningLabel: '学習している言語', learningHint: 'こちら側の単語は、この言語の共通辞書にまとめられます。', translationLabel: '翻訳する言語', translationHint: '学習中の単語を翻訳・説明するために使う言語です。', createDescription: '最初に学習している言語を選び、そのあと翻訳する言語を選んでください。' },
  ko: { learningLabel: '학습 중인 언어', learningHint: '이쪽의 단어는 해당 언어의 통합 사전에 모입니다.', translationLabel: '번역 언어', translationHint: '학습하는 단어를 번역하거나 설명할 때 사용하는 언어입니다.', createDescription: '먼저 학습 중인 언어를 선택한 다음 번역 언어를 선택하세요.' },
  ar: { learningLabel: 'اللغة التي تتعلمها', learningHint: 'تُجمع كلمات هذا الجانب في القاموس المشترك لهذه اللغة.', translationLabel: 'لغة الترجمة', translationHint: 'اللغة التي تستخدمها لترجمة الكلمات التي تتعلمها أو شرحها.', createDescription: 'اختر أولاً اللغة التي تتعلمها، ثم لغة الترجمة.' },
  hi: { learningLabel: 'वह भाषा जो आप सीख रहे हैं', learningHint: 'इस तरफ़ के शब्द इस भाषा के साझा शब्दकोश में इकट्ठे होते हैं।', translationLabel: 'अनुवाद की भाषा', translationHint: 'वह भाषा जिसमें आप सीखे जा रहे शब्दों का अनुवाद या अर्थ लिखते हैं।', createDescription: 'पहले वह भाषा चुनें जिसे आप सीख रहे हैं, फिर अनुवाद की भाषा चुनें।' },
  ga: { learningLabel: 'An teanga atá á foghlaim agat', learningHint: 'Bailítear focail ón taobh seo i bhfoclóir comhroinnte na teanga seo.', translationLabel: 'Teanga an aistriúcháin', translationHint: 'An teanga a úsáideann tú chun na focail atá á bhfoghlaim agat a aistriú nó a mhíniú.', createDescription: 'Roghnaigh an teanga atá á foghlaim agat ar dtús, ansin teanga an aistriúcháin.' },
};
