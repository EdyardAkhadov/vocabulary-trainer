import type { AppLanguage } from './translations';

type StepCopy = { manual: string; ai: string; next: string; another: string; review: string; choosePart: string; privacy: string };
const privacy: Record<AppLanguage, string> = {
  en: 'Choosing this mode sends nothing. Your word and language pair are sent only when you request AI suggestions on the next screen.',
  ru: 'Выбор режима ничего не отправляет. Слово и языковая пара передаются ИИ только при запросе подсказки на следующем экране.',
  uk: 'Вибір режиму нічого не надсилає. Слово та мовна пара передаються ШІ лише під час запиту підказки на наступному екрані.',
  es: 'Elegir este modo no envía datos. La palabra y el par de idiomas se envían solo al solicitar sugerencias de IA en la siguiente pantalla.',
  fr: 'Choisir ce mode n’envoie rien. Le mot et la paire de langues sont envoyés uniquement lorsque vous demandez des suggestions à l’IA sur l’écran suivant.',
  de: 'Die Moduswahl sendet keine Daten. Wort und Sprachpaar werden erst beim Anfordern von KI-Vorschlägen auf dem nächsten Bildschirm gesendet.',
  it: 'La scelta della modalità non invia dati. La parola e la coppia di lingue vengono inviate solo quando richiedi suggerimenti IA nella schermata successiva.',
  pt: 'Escolher este modo não envia dados. A palavra e o par de idiomas só são enviados ao pedir sugestões da IA no ecrã seguinte.',
  pl: 'Wybór trybu nie wysyła danych. Słowo i para języków są wysyłane dopiero po poproszeniu AI o sugestie na następnym ekranie.',
  tr: 'Bu modu seçmek veri göndermez. Kelime ve dil çifti yalnızca sonraki ekranda yapay zekâ önerisi istediğinde gönderilir.',
  zh: '选择此模式不会发送数据。只有在下一步请求 AI 建议时，才会发送单词和语言对。',
  ja: 'モードの選択だけではデータは送信されません。次の画面でAIの提案を求めたときに、単語と言語ペアが送信されます。',
  ko: '모드 선택만으로는 데이터가 전송되지 않습니다. 다음 화면에서 AI 제안을 요청할 때만 단어와 언어 쌍이 전송됩니다.',
  ar: 'اختيار هذا الوضع لا يرسل بيانات. تُرسل الكلمة وزوج اللغات فقط عند طلب اقتراحات الذكاء الاصطناعي في الشاشة التالية.',
  hi: 'यह मोड चुनने से कोई डेटा नहीं भेजा जाता। अगले स्क्रीन पर AI सुझाव माँगने पर ही शब्द और भाषा जोड़ी भेजी जाती है।',
  ga: 'Ní sheoltar sonraí nuair a roghnaíonn tú an mód seo. Ní sheoltar an focal ná an péire teanga go dtí go n-iarrann tú moltaí IS ar an gcéad scáileán eile.',
};
const rows: Record<AppLanguage, [string, string, string, string, string, string]> = {
  en: ['Add manually', 'Add with AI', 'Next', 'Add another word to this topic', 'Review and edit', 'Choose the noun or verb sense. AI will fill in the matching details.'],
  ru: ['Добавить вручную', 'Добавить с ИИ', 'Далее', 'Добавить ещё слово в эту тему', 'Проверь и отредактируй', 'Выбери значение: существительное или глагол. ИИ заполнит соответствующие поля.'],
  uk: ['Додати вручну', 'Додати з ШІ', 'Далі', 'Додати ще слово в цю тему', 'Перевір і відредагуй', 'Обери значення: іменник або дієслово. ШІ заповнить відповідні поля.'],
  es: ['Añadir manualmente', 'Añadir con IA', 'Siguiente', 'Añadir otra palabra a este tema', 'Revisar y editar', 'Elige el sentido como sustantivo o verbo. La IA completará los datos correspondientes.'],
  fr: ['Ajouter manuellement', 'Ajouter avec l’IA', 'Suivant', 'Ajouter un autre mot à ce thème', 'Vérifier et modifier', 'Choisissez le sens nominal ou verbal. L’IA remplira les informations correspondantes.'],
  de: ['Manuell hinzufügen', 'Mit KI hinzufügen', 'Weiter', 'Weiteres Wort zu diesem Thema hinzufügen', 'Prüfen und bearbeiten', 'Wähle die Bedeutung als Nomen oder Verb. Die KI ergänzt die passenden Angaben.'],
  it: ['Aggiungi manualmente', 'Aggiungi con IA', 'Avanti', 'Aggiungi un’altra parola a questo argomento', 'Controlla e modifica', 'Scegli il significato come nome o verbo. L’IA compilerà i dati corrispondenti.'],
  pt: ['Adicionar manualmente', 'Adicionar com IA', 'Seguinte', 'Adicionar outra palavra a este tema', 'Rever e editar', 'Escolha o sentido como substantivo ou verbo. A IA preencherá os dados correspondentes.'],
  pl: ['Dodaj ręcznie', 'Dodaj z AI', 'Dalej', 'Dodaj kolejne słowo do tego tematu', 'Sprawdź i edytuj', 'Wybierz znaczenie rzeczownika lub czasownika. AI uzupełni odpowiednie dane.'],
  tr: ['Elle ekle', 'Yapay zekâyla ekle', 'İleri', 'Bu konuya başka bir kelime ekle', 'Kontrol et ve düzenle', 'İsim veya fiil anlamını seç. Yapay zekâ ilgili bilgileri dolduracak.'],
  zh: ['手动添加', '使用 AI 添加', '下一步', '向此主题再添加一个单词', '检查并编辑', '请选择名词或动词词义。AI 将填写相应信息。'],
  ja: ['手動で追加', 'AIで追加', '次へ', 'このトピックに別の単語を追加', '確認して編集', '名詞か動詞の意味を選んでください。AIが対応する情報を入力します。'],
  ko: ['직접 추가', 'AI로 추가', '다음', '이 주제에 다른 단어 추가', '확인 및 수정', '명사 또는 동사 뜻을 선택하세요. AI가 해당 정보를 입력합니다.'],
  ar: ['إضافة يدوية', 'إضافة بالذكاء الاصطناعي', 'التالي', 'إضافة كلمة أخرى إلى هذا الموضوع', 'مراجعة وتعديل', 'اختر معنى الاسم أو الفعل. سيملأ الذكاء الاصطناعي التفاصيل المناسبة.'],
  hi: ['खुद जोड़ें', 'AI से जोड़ें', 'अगला', 'इस विषय में एक और शब्द जोड़ें', 'जाँचें और संपादित करें', 'संज्ञा या क्रिया का अर्थ चुनें। AI संबंधित जानकारी भरेगा।'],
  ga: ['Cuir leis de láimh', 'Cuir leis le IS', 'Ar aghaidh', 'Cuir focal eile leis an topaic seo', 'Seiceáil agus cuir in eagar', 'Roghnaigh an bhrí mar ainmfhocal nó mar bhriathar. Líonfaidh IS na sonraí cuí.'],
};
export function getQuickAddSteps(language: AppLanguage): StepCopy {
  const [manual, ai, next, another, review, choosePart] = rows[language];
  return { manual, ai, next, another, review, choosePart, privacy: privacy[language] };
}
