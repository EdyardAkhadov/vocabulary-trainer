import type { AppLanguage } from './translations';

export type SmartAddTranslation = {
  smartAdd: {
    title: string;
    description: string;
    aiButton: string;
    aiWorking: string;
    aiHint: string;
    aiDisclaimer: string;
    aiResultTitle: string;
    useAll: string;
    regenerate: string;
    partOfSpeech: string;
    example: string;
    exampleTranslation: string;
    confidence: string;
    confidenceHigh: string;
    confidenceMedium: string;
    confidenceLow: string;
    notes: string;
    noNotes: string;
    quotaReached: string;
    unavailable: string;
    invalidCard: string;
    setupRequired: string;
  };
};

export const smartAddTranslations: Record<AppLanguage, SmartAddTranslation> = {
  en: { smartAdd: {
    invalidCard: 'AI could not build a reliable card. Try adding context.',
    title: 'Smart Quick Add', description: 'Enter the word you are learning. AI can suggest a translation, meaning and a learning example before you save it.', aiButton: 'Fill with AI', aiWorking: 'Thinking…', aiHint: 'AI only sends the learning word, language pair and optional context after you tap this button.', aiDisclaimer: 'AI suggestions can be wrong. Review them before saving.', aiResultTitle: 'AI suggestion', useAll: 'Use all suggestions', regenerate: 'Regenerate', partOfSpeech: 'Part of speech', example: 'Learning example', exampleTranslation: 'Example translation', confidence: 'Confidence', confidenceHigh: 'High', confidenceMedium: 'Medium', confidenceLow: 'Low', notes: 'Notes', noNotes: 'No extra notes.', quotaReached: 'Daily AI limit reached. You can still add the word manually.', unavailable: 'AI suggestion is unavailable right now. You can still add the word manually.', setupRequired: 'AI is not configured yet. Add the Gemini secret to the Supabase Edge Function.',
  }},
  ru: { smartAdd: {
    invalidCard: 'ИИ не удалось составить точную карточку. Попробуй добавить контекст.',
    title: 'Умное быстрое добавление', description: 'Введите слово, которое учите. ИИ предложит перевод, значение и учебный пример до сохранения.', aiButton: 'Заполнить с ИИ', aiWorking: 'Думаю…', aiHint: 'Данные отправляются ИИ только после нажатия этой кнопки: слово, языковая пара и необязательный контекст.', aiDisclaimer: 'ИИ может ошибаться. Проверьте предложения перед сохранением.', aiResultTitle: 'Предложение ИИ', useAll: 'Использовать всё', regenerate: 'Сгенерировать заново', partOfSpeech: 'Часть речи', example: 'Учебный пример', exampleTranslation: 'Перевод примера', confidence: 'Уверенность', confidenceHigh: 'Высокая', confidenceMedium: 'Средняя', confidenceLow: 'Низкая', notes: 'Примечание', noNotes: 'Дополнительных примечаний нет.', quotaReached: 'Дневной лимит ИИ исчерпан. Слово всё ещё можно добавить вручную.', unavailable: 'ИИ сейчас недоступен. Слово всё ещё можно добавить вручную.', setupRequired: 'ИИ ещё не настроен. Добавьте секрет Gemini в Supabase Edge Function.',
  }},
  uk: { smartAdd: {
    invalidCard: 'ШІ не вдалося скласти точну картку. Спробуй додати контекст.',
    title: 'Розумне швидке додавання', description: 'Введіть слово, яке вивчаєте. ШІ запропонує переклад, значення та навчальний приклад перед збереженням.', aiButton: 'Заповнити з ШІ', aiWorking: 'Думаю…', aiHint: 'Дані надсилаються ШІ лише після натискання цієї кнопки: слово, мовна пара та необов’язковий контекст.', aiDisclaimer: 'ШІ може помилятися. Перевірте пропозиції перед збереженням.', aiResultTitle: 'Пропозиція ШІ', useAll: 'Використати все', regenerate: 'Згенерувати знову', partOfSpeech: 'Частина мови', example: 'Навчальний приклад', exampleTranslation: 'Переклад прикладу', confidence: 'Впевненість', confidenceHigh: 'Висока', confidenceMedium: 'Середня', confidenceLow: 'Низька', notes: 'Примітка', noNotes: 'Додаткових приміток немає.', quotaReached: 'Денний ліміт ШІ вичерпано. Слово все ще можна додати вручну.', unavailable: 'ШІ зараз недоступний. Слово все ще можна додати вручну.', setupRequired: 'ШІ ще не налаштовано. Додайте секрет Gemini до Supabase Edge Function.',
  }},
  de: { smartAdd: {
    invalidCard: 'Die KI konnte keine zuverlässige Karte erstellen. Ergänze den Kontext.',
    title: 'Intelligentes Schnellhinzufügen', description: 'Gib das Lernwort ein. KI kann Übersetzung, Bedeutung und ein Lernbeispiel vorschlagen.', aiButton: 'Mit KI ausfüllen', aiWorking: 'Denke nach…', aiHint: 'Erst nach dem Tippen werden Lernwort, Sprachpaar und optionaler Kontext an die KI gesendet.', aiDisclaimer: 'KI-Vorschläge können falsch sein. Vor dem Speichern prüfen.', aiResultTitle: 'KI-Vorschlag', useAll: 'Alle Vorschläge übernehmen', regenerate: 'Neu erzeugen', partOfSpeech: 'Wortart', example: 'Lernbeispiel', exampleTranslation: 'Beispielübersetzung', confidence: 'Sicherheit', confidenceHigh: 'Hoch', confidenceMedium: 'Mittel', confidenceLow: 'Niedrig', notes: 'Hinweise', noNotes: 'Keine zusätzlichen Hinweise.', quotaReached: 'Tägliches KI-Limit erreicht. Du kannst das Wort weiterhin manuell hinzufügen.', unavailable: 'KI ist gerade nicht verfügbar. Du kannst das Wort weiterhin manuell hinzufügen.', setupRequired: 'KI ist noch nicht eingerichtet. Füge das Gemini-Secret zur Supabase Edge Function hinzu.',
  }},
  es: { smartAdd: {
    invalidCard: 'La IA no pudo crear una ficha fiable. Añade contexto.',
    title: 'Añadir rápido inteligente', description: 'Escribe la palabra que estás aprendiendo. La IA puede sugerir traducción, significado y un ejemplo.', aiButton: 'Completar con IA', aiWorking: 'Pensando…', aiHint: 'Solo se envían la palabra, el par de idiomas y el contexto opcional después de pulsar este botón.', aiDisclaimer: 'La IA puede equivocarse. Revisa las sugerencias antes de guardar.', aiResultTitle: 'Sugerencia de IA', useAll: 'Usar todas las sugerencias', regenerate: 'Generar de nuevo', partOfSpeech: 'Categoría gramatical', example: 'Ejemplo de aprendizaje', exampleTranslation: 'Traducción del ejemplo', confidence: 'Confianza', confidenceHigh: 'Alta', confidenceMedium: 'Media', confidenceLow: 'Baja', notes: 'Notas', noNotes: 'Sin notas adicionales.', quotaReached: 'Has alcanzado el límite diario de IA. Aún puedes añadir la palabra manualmente.', unavailable: 'La IA no está disponible ahora. Aún puedes añadir la palabra manualmente.', setupRequired: 'La IA aún no está configurada. Añade el secreto de Gemini a la Edge Function de Supabase.',
  }},
  fr: { smartAdd: {
    invalidCard: 'L’IA n’a pas pu créer une fiche fiable. Ajoute du contexte.',
    title: 'Ajout rapide intelligent', description: 'Saisissez le mot à apprendre. L’IA peut proposer traduction, sens et exemple avant l’enregistrement.', aiButton: 'Remplir avec l’IA', aiWorking: 'Réflexion…', aiHint: 'Le mot, la paire de langues et le contexte facultatif ne sont envoyés qu’après votre clic.', aiDisclaimer: 'Les suggestions de l’IA peuvent être erronées. Vérifiez-les avant d’enregistrer.', aiResultTitle: 'Suggestion IA', useAll: 'Utiliser toutes les suggestions', regenerate: 'Régénérer', partOfSpeech: 'Nature du mot', example: 'Exemple d’apprentissage', exampleTranslation: 'Traduction de l’exemple', confidence: 'Confiance', confidenceHigh: 'Élevée', confidenceMedium: 'Moyenne', confidenceLow: 'Faible', notes: 'Remarques', noNotes: 'Aucune remarque supplémentaire.', quotaReached: 'Limite quotidienne d’IA atteinte. Vous pouvez toujours ajouter le mot manuellement.', unavailable: 'L’IA est indisponible pour le moment. Vous pouvez toujours ajouter le mot manuellement.', setupRequired: 'L’IA n’est pas encore configurée. Ajoutez le secret Gemini à la fonction Edge Supabase.',
  }},
  it: { smartAdd: {
    invalidCard: 'L’IA non è riuscita a creare una scheda affidabile. Aggiungi un contesto.',
    title: 'Aggiunta rapida intelligente', description: 'Inserisci la parola che stai imparando. L’IA può suggerire traduzione, significato ed esempio.', aiButton: 'Compila con IA', aiWorking: 'Sto pensando…', aiHint: 'Parola, coppia linguistica e contesto opzionale vengono inviati solo dopo aver premuto il pulsante.', aiDisclaimer: 'I suggerimenti IA possono essere errati. Controllali prima di salvare.', aiResultTitle: 'Suggerimento IA', useAll: 'Usa tutti i suggerimenti', regenerate: 'Rigenera', partOfSpeech: 'Parte del discorso', example: 'Esempio di apprendimento', exampleTranslation: 'Traduzione dell’esempio', confidence: 'Affidabilità', confidenceHigh: 'Alta', confidenceMedium: 'Media', confidenceLow: 'Bassa', notes: 'Note', noNotes: 'Nessuna nota aggiuntiva.', quotaReached: 'Limite IA giornaliero raggiunto. Puoi ancora aggiungere la parola manualmente.', unavailable: 'IA non disponibile al momento. Puoi ancora aggiungere la parola manualmente.', setupRequired: 'IA non ancora configurata. Aggiungi il segreto Gemini alla Edge Function Supabase.',
  }},
  pt: { smartAdd: {
    invalidCard: 'A IA não conseguiu criar uma ficha fiável. Acrescenta contexto.',
    title: 'Adição rápida inteligente', description: 'Digite a palavra que está aprendendo. A IA pode sugerir tradução, significado e exemplo.', aiButton: 'Preencher com IA', aiWorking: 'Pensando…', aiHint: 'A palavra, o par de idiomas e o contexto opcional só são enviados após tocar neste botão.', aiDisclaimer: 'Sugestões de IA podem estar erradas. Revise antes de salvar.', aiResultTitle: 'Sugestão da IA', useAll: 'Usar todas as sugestões', regenerate: 'Gerar novamente', partOfSpeech: 'Classe gramatical', example: 'Exemplo de aprendizagem', exampleTranslation: 'Tradução do exemplo', confidence: 'Confiança', confidenceHigh: 'Alta', confidenceMedium: 'Média', confidenceLow: 'Baixa', notes: 'Notas', noNotes: 'Sem notas adicionais.', quotaReached: 'Limite diário de IA atingido. Ainda é possível adicionar manualmente.', unavailable: 'A IA está indisponível agora. Ainda é possível adicionar manualmente.', setupRequired: 'A IA ainda não está configurada. Adicione o segredo Gemini à Edge Function do Supabase.',
  }},
  pl: { smartAdd: {
    invalidCard: 'AI nie udało się utworzyć poprawnej fiszki. Dodaj kontekst.',
    title: 'Inteligentne szybkie dodawanie', description: 'Wpisz słowo, którego się uczysz. AI może zasugerować tłumaczenie, znaczenie i przykład.', aiButton: 'Uzupełnij przez AI', aiWorking: 'Myślę…', aiHint: 'Słowo, para języków i opcjonalny kontekst są wysyłane dopiero po naciśnięciu przycisku.', aiDisclaimer: 'Sugestie AI mogą być błędne. Sprawdź je przed zapisaniem.', aiResultTitle: 'Sugestia AI', useAll: 'Użyj wszystkich sugestii', regenerate: 'Wygeneruj ponownie', partOfSpeech: 'Część mowy', example: 'Przykład do nauki', exampleTranslation: 'Tłumaczenie przykładu', confidence: 'Pewność', confidenceHigh: 'Wysoka', confidenceMedium: 'Średnia', confidenceLow: 'Niska', notes: 'Uwagi', noNotes: 'Brak dodatkowych uwag.', quotaReached: 'Dzienny limit AI został osiągnięty. Nadal możesz dodać słowo ręcznie.', unavailable: 'AI jest teraz niedostępne. Nadal możesz dodać słowo ręcznie.', setupRequired: 'AI nie jest jeszcze skonfigurowane. Dodaj sekret Gemini do funkcji Edge Supabase.',
  }},
  tr: { smartAdd: {
    invalidCard: 'Yapay zekâ doğru bir kart oluşturamadı. Bağlam eklemeyi dene.',
    title: 'Akıllı Hızlı Ekle', description: 'Öğrendiğin kelimeyi yaz. Yapay zekâ çeviri, anlam ve öğrenme örneği önerebilir.', aiButton: 'Yapay zekâ ile doldur', aiWorking: 'Düşünüyor…', aiHint: 'Kelime, dil çifti ve isteğe bağlı bağlam yalnızca bu düğmeye bastığında gönderilir.', aiDisclaimer: 'Yapay zekâ önerileri hatalı olabilir. Kaydetmeden önce kontrol et.', aiResultTitle: 'Yapay zekâ önerisi', useAll: 'Tüm önerileri kullan', regenerate: 'Yeniden oluştur', partOfSpeech: 'Sözcük türü', example: 'Öğrenme örneği', exampleTranslation: 'Örnek çevirisi', confidence: 'Güven', confidenceHigh: 'Yüksek', confidenceMedium: 'Orta', confidenceLow: 'Düşük', notes: 'Notlar', noNotes: 'Ek not yok.', quotaReached: 'Günlük yapay zekâ sınırına ulaşıldı. Kelimeyi elle ekleyebilirsin.', unavailable: 'Yapay zekâ şu anda kullanılamıyor. Kelimeyi elle ekleyebilirsin.', setupRequired: 'Yapay zekâ henüz yapılandırılmadı. Gemini sırrını Supabase Edge Function’a ekle.',
  }},
  zh: { smartAdd: {
    invalidCard: 'AI 未能生成准确的卡片。请尝试添加语境。',
    title: '智能快速添加', description: '输入你正在学习的词。AI 可在保存前建议翻译、含义和学习例句。', aiButton: '用 AI 填充', aiWorking: '思考中…', aiHint: '只有点击此按钮后，学习词、语言对和可选上下文才会发送给 AI。', aiDisclaimer: 'AI 建议可能有误，请在保存前检查。', aiResultTitle: 'AI 建议', useAll: '使用全部建议', regenerate: '重新生成', partOfSpeech: '词性', example: '学习例句', exampleTranslation: '例句翻译', confidence: '可信度', confidenceHigh: '高', confidenceMedium: '中', confidenceLow: '低', notes: '备注', noNotes: '没有额外备注。', quotaReached: '已达到每日 AI 限额。仍可手动添加单词。', unavailable: 'AI 当前不可用。仍可手动添加单词。', setupRequired: '尚未配置 AI。请将 Gemini 密钥添加到 Supabase Edge Function。',
  }},
  ja: { smartAdd: {
    invalidCard: '正確なカードを生成できませんでした。文脈を追加してみてください。',
    title: 'スマートクイック追加', description: '学習する単語を入力すると、AI が保存前に翻訳・意味・学習例を提案できます。', aiButton: 'AIで入力', aiWorking: '考えています…', aiHint: 'このボタンを押した後にのみ、単語・言語ペア・任意の文脈がAIに送信されます。', aiDisclaimer: 'AIの提案は誤ることがあります。保存前に確認してください。', aiResultTitle: 'AIの提案', useAll: 'すべて使用', regenerate: '再生成', partOfSpeech: '品詞', example: '学習例', exampleTranslation: '例文の翻訳', confidence: '信頼度', confidenceHigh: '高', confidenceMedium: '中', confidenceLow: '低', notes: 'メモ', noNotes: '追加のメモはありません。', quotaReached: '1日のAI上限に達しました。手動で追加できます。', unavailable: '現在AIを利用できません。手動で追加できます。', setupRequired: 'AIが未設定です。Supabase Edge FunctionにGeminiシークレットを追加してください。',
  }},
  ko: { smartAdd: {
    invalidCard: 'AI가 정확한 카드를 만들지 못했어요. 문맥을 추가해 보세요.',
    title: '스마트 빠른 추가', description: '학습할 단어를 입력하면 AI가 저장 전에 번역, 의미, 학습 예문을 제안합니다.', aiButton: 'AI로 채우기', aiWorking: '생각 중…', aiHint: '이 버튼을 누른 뒤에만 학습 단어, 언어 쌍, 선택 문맥이 AI로 전송됩니다.', aiDisclaimer: 'AI 제안은 틀릴 수 있습니다. 저장 전에 확인하세요.', aiResultTitle: 'AI 제안', useAll: '모든 제안 사용', regenerate: '다시 생성', partOfSpeech: '품사', example: '학습 예문', exampleTranslation: '예문 번역', confidence: '신뢰도', confidenceHigh: '높음', confidenceMedium: '보통', confidenceLow: '낮음', notes: '메모', noNotes: '추가 메모 없음.', quotaReached: '일일 AI 한도에 도달했습니다. 수동으로 계속 추가할 수 있습니다.', unavailable: '현재 AI를 사용할 수 없습니다. 수동으로 계속 추가할 수 있습니다.', setupRequired: 'AI가 아직 설정되지 않았습니다. Supabase Edge Function에 Gemini 시크릿을 추가하세요.',
  }},
  ar: { smartAdd: {
    invalidCard: 'تعذّر إنشاء بطاقة دقيقة. جرّب إضافة السياق.',
    title: 'إضافة سريعة ذكية', description: 'اكتب الكلمة التي تتعلمها. يمكن للذكاء الاصطناعي اقتراح ترجمة ومعنى ومثال قبل الحفظ.', aiButton: 'املأ بالذكاء الاصطناعي', aiWorking: 'جارٍ التفكير…', aiHint: 'لا تُرسل الكلمة وزوج اللغات والسياق الاختياري إلا بعد الضغط على هذا الزر.', aiDisclaimer: 'قد تخطئ اقتراحات الذكاء الاصطناعي. راجعها قبل الحفظ.', aiResultTitle: 'اقتراح الذكاء الاصطناعي', useAll: 'استخدام كل الاقتراحات', regenerate: 'إعادة التوليد', partOfSpeech: 'نوع الكلمة', example: 'مثال للتعلم', exampleTranslation: 'ترجمة المثال', confidence: 'الثقة', confidenceHigh: 'عالية', confidenceMedium: 'متوسطة', confidenceLow: 'منخفضة', notes: 'ملاحظات', noNotes: 'لا توجد ملاحظات إضافية.', quotaReached: 'تم بلوغ الحد اليومي للذكاء الاصطناعي. يمكنك إضافة الكلمة يدويًا.', unavailable: 'الذكاء الاصطناعي غير متاح الآن. يمكنك إضافة الكلمة يدويًا.', setupRequired: 'الذكاء الاصطناعي غير مهيأ بعد. أضف سر Gemini إلى Supabase Edge Function.',
  }},
  hi: { smartAdd: {
    invalidCard: 'एआई सटीक कार्ड नहीं बना पाया। थोड़ा संदर्भ जोड़ें।',
    title: 'स्मार्ट क्विक ऐड', description: 'जिस शब्द को सीख रहे हैं उसे लिखें। AI सेव करने से पहले अनुवाद, अर्थ और उदाहरण सुझा सकता है।', aiButton: 'AI से भरें', aiWorking: 'सोच रहा है…', aiHint: 'शब्द, भाषा जोड़ी और वैकल्पिक संदर्भ केवल इस बटन को दबाने के बाद AI को भेजे जाते हैं।', aiDisclaimer: 'AI सुझाव गलत हो सकते हैं। सेव करने से पहले जाँचें।', aiResultTitle: 'AI सुझाव', useAll: 'सभी सुझाव इस्तेमाल करें', regenerate: 'फिर से बनाएँ', partOfSpeech: 'शब्द भेद', example: 'सीखने का उदाहरण', exampleTranslation: 'उदाहरण का अनुवाद', confidence: 'विश्वसनीयता', confidenceHigh: 'उच्च', confidenceMedium: 'मध्यम', confidenceLow: 'कम', notes: 'नोट्स', noNotes: 'कोई अतिरिक्त नोट नहीं।', quotaReached: 'दैनिक AI सीमा पूरी हो गई। आप शब्द को हाथ से जोड़ सकते हैं।', unavailable: 'AI अभी उपलब्ध नहीं है। आप शब्द को हाथ से जोड़ सकते हैं।', setupRequired: 'AI अभी कॉन्फ़िगर नहीं है। Supabase Edge Function में Gemini secret जोड़ें।',
  }},
  ga: { smartAdd: {
    invalidCard: 'Níor éirigh leis an IS cárta cruinn a chruthú. Bain triail as comhthéacs a chur leis.',
    title: 'Cur Leis Tapa Cliste', description: 'Cuir isteach an focal atá á fhoghlaim agat. Is féidir le AI aistriúchán, brí agus sampla foghlama a mholadh.', aiButton: 'Líon le AI', aiWorking: 'Ag smaoineamh…', aiHint: 'Ní sheoltar an focal, an péire teanga ná an comhthéacs roghnach chuig AI go dtí go mbrúnn tú an cnaipe seo.', aiDisclaimer: 'Is féidir le moltaí AI a bheith mícheart. Seiceáil iad roimh shábháil.', aiResultTitle: 'Moladh AI', useAll: 'Úsáid gach moladh', regenerate: 'Gin arís', partOfSpeech: 'Rann cainte', example: 'Sampla foghlama', exampleTranslation: 'Aistriúchán an tsampla', confidence: 'Muinín', confidenceHigh: 'Ard', confidenceMedium: 'Meánach', confidenceLow: 'Íseal', notes: 'Nótaí', noNotes: 'Gan nótaí breise.', quotaReached: 'Tá an teorainn laethúil AI sroichte. Is féidir an focal a chur leis de láimh fós.', unavailable: 'Níl AI ar fáil anois. Is féidir an focal a chur leis de láimh fós.', setupRequired: 'Níl AI cumraithe fós. Cuir rún Gemini leis an Supabase Edge Function.',
  }},
};
