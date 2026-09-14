import type { AppLanguage } from './translations';
const copy: Record<AppLanguage, [string, string, string]> = {
 en: ['English variant: British or American', 'Enter a word in either language of your pair. AI will fill in the learning language and translation.', 'Choose the meaning you want to learn'],
 ru: ['Вариант английского: британский или американский', 'Введите слово на изучаемом языке или языке перевода. ИИ заполнит слово на изучаемом языке и перевод.', 'Выберите значение, которое хотите изучать'],
 uk: ['Варіант англійської: британський або американський', 'Введіть слово мовою, яку вивчаєте, або мовою перекладу. ШІ заповнить слово мовою навчання та переклад.', 'Виберіть значення, яке хочете вивчати'],
 ga: ['Leagan Béarla: Briotanach nó Meiriceánach', 'Cuir isteach focal i gceachtar teanga den phéire. Líonfaidh IS an focal sa teanga foghlama agus an t-aistriúchán.', 'Roghnaigh an bhrí is mian leat a fhoghlaim'],
 de: ['Englisch: britisch oder amerikanisch', 'Gib ein Wort in einer der beiden Sprachen ein. Die KI ergänzt das Lernwort und die Übersetzung.', 'Wähle die Bedeutung, die du lernen möchtest'],
 es: ['Inglés británico o estadounidense', 'Introduce una palabra en cualquiera de los dos idiomas. La IA completará la palabra y su traducción.', 'Elige el significado que quieres aprender'],
 fr: ['Anglais britannique ou américain', 'Saisissez un mot dans une des deux langues. L’IA remplira le mot à apprendre et sa traduction.', 'Choisissez le sens à apprendre'],
 it: ['Inglese britannico o americano', 'Inserisci una parola in una delle due lingue. L’IA compilerà la parola da imparare e la traduzione.', 'Scegli il significato da imparare'],
 pt: ['Inglês britânico ou americano', 'Digite uma palavra em qualquer um dos dois idiomas. A IA preencherá a palavra a aprender e a tradução.', 'Escolha o significado que deseja aprender'],
 pl: ['Angielski brytyjski lub amerykański', 'Wpisz słowo w dowolnym języku pary. AI uzupełni słowo w języku nauki i tłumaczenie.', 'Wybierz znaczenie, którego chcesz się nauczyć'],
 tr: ['İngilizce: Britanya veya Amerikan', 'İki dilden birinde kelime girin. Yapay zekâ öğrenilen dildeki kelimeyi ve çevirisini doldurur.', 'Öğrenmek istediğiniz anlamı seçin'],
 zh: ['英语变体：英式或美式', '可以用所学语言或翻译语言输入单词。AI 会填写所学语言的单词及其翻译。', '选择想学习的词义'],
 ja: ['英語の種類：イギリス英語・アメリカ英語', '学習言語または翻訳言語で単語を入力してください。AIが学習言語の単語と翻訳を入力します。', '学びたい意味を選択してください'],
 ko: ['영어 종류: 영국식 또는 미국식', '학습 언어나 번역 언어로 단어를 입력하세요. AI가 학습할 단어와 번역을 채웁니다.', '학습할 뜻을 선택하세요'],
 ar: ['نوع الإنجليزية: بريطانية أو أمريكية', 'أدخل كلمة بأي من لغتي الزوج. سيملأ الذكاء الاصطناعي الكلمة بلغة التعلم وترجمتها.', 'اختر المعنى الذي تريد تعلمه'],
 hi: ['अंग्रेज़ी का प्रकार: ब्रिटिश या अमेरिकी', 'दोनों भाषाओं में से किसी में शब्द लिखें। AI सीखने की भाषा में शब्द और उसका अनुवाद भरेगा।', 'वह अर्थ चुनें जिसे आप सीखना चाहते हैं'],
};
export function getAiChoices(language: AppLanguage) {
 const [variant, inputHint, meaning] = copy[language];
 return { variant, inputHint, meaning };
}
