import type { AppLanguage } from './translations';

export type WordDetailTranslation = {
  wordDetails: {
    title: string;
    viewDetails: string;
    languagePair: string;
    topic: string;
    added: string;
    currentContext: string;
    encounterHistory: string;
    encounterHistoryDescription: string;
    encounters: string;
    firstEncounter: string;
    laterEncounter: string;
    noEncounterDetails: string;
    sawAgain: string;
    sawAgainDescription: string;
    saveEncounter: string;
    savingEncounter: string;
    encounterSaved: string;
    editWord: string;
    backToTopic: string;
  };
};

export const wordDetailTranslations: Record<AppLanguage, WordDetailTranslation> = {
  en: { wordDetails: {
    title: 'Word details', viewDetails: 'View details', languagePair: 'Language pair', topic: 'Topic', added: 'Added', currentContext: 'Saved context', encounterHistory: 'Encounter history', encounterHistoryDescription: 'Keep a record of the moments when this word appears in your real life.', encounters: 'encounters', firstEncounter: 'First encounter', laterEncounter: 'Encounter', noEncounterDetails: 'No context was saved for this encounter.', sawAgain: 'I saw this word again', sawAgainDescription: 'Record another encounter. Context and source are optional, so this can be a one-tap memory marker.', saveEncounter: 'Save encounter', savingEncounter: 'Saving...', encounterSaved: 'Encounter saved', editWord: 'Edit word', backToTopic: 'Back to topic',
  } },
  ru: { wordDetails: {
    title: 'О слове', viewDetails: 'Подробнее', languagePair: 'Языковая пара', topic: 'Тема', added: 'Добавлено', currentContext: 'Сохранённый контекст', encounterHistory: 'История встреч', encounterHistoryDescription: 'Сохраняйте моменты, когда это слово снова встречается вам в реальной жизни.', encounters: 'встреч', firstEncounter: 'Первая встреча', laterEncounter: 'Встреча', noEncounterDetails: 'Для этой встречи контекст не сохранён.', sawAgain: 'Я снова встретил это слово', sawAgainDescription: 'Запишите новую встречу. Контекст и источник необязательны — можно просто быстро отметить сам факт.', saveEncounter: 'Сохранить встречу', savingEncounter: 'Сохранение...', encounterSaved: 'Встреча сохранена', editWord: 'Редактировать слово', backToTopic: 'Назад к теме',
  } },
  uk: { wordDetails: {
    title: 'Про слово', viewDetails: 'Докладніше', languagePair: 'Мовна пара', topic: 'Тема', added: 'Додано', currentContext: 'Збережений контекст', encounterHistory: 'Історія зустрічей', encounterHistoryDescription: 'Зберігайте моменти, коли це слово знову трапляється вам у реальному житті.', encounters: 'зустрічей', firstEncounter: 'Перша зустріч', laterEncounter: 'Зустріч', noEncounterDetails: 'Для цієї зустрічі контекст не збережено.', sawAgain: 'Я знову зустрів це слово', sawAgainDescription: 'Запишіть нову зустріч. Контекст і джерело необов’язкові — можна просто швидко позначити сам факт.', saveEncounter: 'Зберегти зустріч', savingEncounter: 'Збереження...', encounterSaved: 'Зустріч збережено', editWord: 'Редагувати слово', backToTopic: 'Назад до теми',
  } },
  de: { wordDetails: {
    title: 'Wortdetails', viewDetails: 'Details ansehen', languagePair: 'Sprachpaar', topic: 'Thema', added: 'Hinzugefügt', currentContext: 'Gespeicherter Kontext', encounterHistory: 'Begegnungsverlauf', encounterHistoryDescription: 'Halte fest, wann dir dieses Wort im echten Leben wieder begegnet.', encounters: 'Begegnungen', firstEncounter: 'Erste Begegnung', laterEncounter: 'Begegnung', noEncounterDetails: 'Für diese Begegnung wurde kein Kontext gespeichert.', sawAgain: 'Ich habe dieses Wort wieder gesehen', sawAgainDescription: 'Speichere eine weitere Begegnung. Kontext und Quelle sind optional.', saveEncounter: 'Begegnung speichern', savingEncounter: 'Wird gespeichert...', encounterSaved: 'Begegnung gespeichert', editWord: 'Wort bearbeiten', backToTopic: 'Zurück zum Thema',
  } },
  es: { wordDetails: {
    title: 'Detalles de la palabra', viewDetails: 'Ver detalles', languagePair: 'Par de idiomas', topic: 'Tema', added: 'Añadida', currentContext: 'Contexto guardado', encounterHistory: 'Historial de encuentros', encounterHistoryDescription: 'Guarda los momentos en los que esta palabra vuelve a aparecer en tu vida real.', encounters: 'encuentros', firstEncounter: 'Primer encuentro', laterEncounter: 'Encuentro', noEncounterDetails: 'No se guardó contexto para este encuentro.', sawAgain: 'Volví a ver esta palabra', sawAgainDescription: 'Guarda otro encuentro. El contexto y la fuente son opcionales.', saveEncounter: 'Guardar encuentro', savingEncounter: 'Guardando...', encounterSaved: 'Encuentro guardado', editWord: 'Editar palabra', backToTopic: 'Volver al tema',
  } },
  fr: { wordDetails: {
    title: 'Détails du mot', viewDetails: 'Voir les détails', languagePair: 'Paire de langues', topic: 'Thème', added: 'Ajouté', currentContext: 'Contexte enregistré', encounterHistory: 'Historique des rencontres', encounterHistoryDescription: 'Gardez une trace des moments où ce mot réapparaît dans votre vie réelle.', encounters: 'rencontres', firstEncounter: 'Première rencontre', laterEncounter: 'Rencontre', noEncounterDetails: 'Aucun contexte n’a été enregistré pour cette rencontre.', sawAgain: 'J’ai revu ce mot', sawAgainDescription: 'Enregistrez une nouvelle rencontre. Le contexte et la source sont facultatifs.', saveEncounter: 'Enregistrer la rencontre', savingEncounter: 'Enregistrement...', encounterSaved: 'Rencontre enregistrée', editWord: 'Modifier le mot', backToTopic: 'Retour au thème',
  } },
  it: { wordDetails: {
    title: 'Dettagli parola', viewDetails: 'Vedi dettagli', languagePair: 'Coppia di lingue', topic: 'Argomento', added: 'Aggiunta', currentContext: 'Contesto salvato', encounterHistory: 'Cronologia degli incontri', encounterHistoryDescription: 'Conserva i momenti in cui questa parola ricompare nella vita reale.', encounters: 'incontri', firstEncounter: 'Primo incontro', laterEncounter: 'Incontro', noEncounterDetails: 'Nessun contesto salvato per questo incontro.', sawAgain: 'Ho incontrato di nuovo questa parola', sawAgainDescription: 'Registra un altro incontro. Contesto e fonte sono facoltativi.', saveEncounter: 'Salva incontro', savingEncounter: 'Salvataggio...', encounterSaved: 'Incontro salvato', editWord: 'Modifica parola', backToTopic: 'Torna all’argomento',
  } },
  pt: { wordDetails: {
    title: 'Detalhes da palavra', viewDetails: 'Ver detalhes', languagePair: 'Par de idiomas', topic: 'Tema', added: 'Adicionada', currentContext: 'Contexto guardado', encounterHistory: 'Histórico de encontros', encounterHistoryDescription: 'Guarde os momentos em que esta palavra volta a aparecer na sua vida real.', encounters: 'encontros', firstEncounter: 'Primeiro encontro', laterEncounter: 'Encontro', noEncounterDetails: 'Nenhum contexto foi guardado para este encontro.', sawAgain: 'Encontrei esta palavra novamente', sawAgainDescription: 'Registe outro encontro. O contexto e a fonte são opcionais.', saveEncounter: 'Guardar encontro', savingEncounter: 'A guardar...', encounterSaved: 'Encontro guardado', editWord: 'Editar palavra', backToTopic: 'Voltar ao tema',
  } },
  pl: { wordDetails: {
    title: 'Szczegóły słowa', viewDetails: 'Zobacz szczegóły', languagePair: 'Para językowa', topic: 'Temat', added: 'Dodano', currentContext: 'Zapisany kontekst', encounterHistory: 'Historia spotkań', encounterHistoryDescription: 'Zapisuj chwile, gdy to słowo ponownie pojawia się w prawdziwym życiu.', encounters: 'spotkań', firstEncounter: 'Pierwsze spotkanie', laterEncounter: 'Spotkanie', noEncounterDetails: 'Dla tego spotkania nie zapisano kontekstu.', sawAgain: 'Znowu spotkałem to słowo', sawAgainDescription: 'Zapisz kolejne spotkanie. Kontekst i źródło są opcjonalne.', saveEncounter: 'Zapisz spotkanie', savingEncounter: 'Zapisywanie...', encounterSaved: 'Spotkanie zapisane', editWord: 'Edytuj słowo', backToTopic: 'Wróć do tematu',
  } },
  tr: { wordDetails: {
    title: 'Kelime ayrıntıları', viewDetails: 'Ayrıntıları gör', languagePair: 'Dil çifti', topic: 'Konu', added: 'Eklendi', currentContext: 'Kaydedilen bağlam', encounterHistory: 'Karşılaşma geçmişi', encounterHistoryDescription: 'Bu kelimenin gerçek hayatta yeniden karşınıza çıktığı anları kaydedin.', encounters: 'karşılaşma', firstEncounter: 'İlk karşılaşma', laterEncounter: 'Karşılaşma', noEncounterDetails: 'Bu karşılaşma için bağlam kaydedilmedi.', sawAgain: 'Bu kelimeyi yine gördüm', sawAgainDescription: 'Yeni bir karşılaşma kaydedin. Bağlam ve kaynak isteğe bağlıdır.', saveEncounter: 'Karşılaşmayı kaydet', savingEncounter: 'Kaydediliyor...', encounterSaved: 'Karşılaşma kaydedildi', editWord: 'Kelimeyi düzenle', backToTopic: 'Konuya dön',
  } },
  zh: { wordDetails: {
    title: '单词详情', viewDetails: '查看详情', languagePair: '语言对', topic: '主题', added: '添加时间', currentContext: '已保存的上下文', encounterHistory: '遇见记录', encounterHistoryDescription: '记录这个词在真实生活中再次出现的时刻。', encounters: '次遇见', firstEncounter: '第一次遇见', laterEncounter: '再次遇见', noEncounterDetails: '这次遇见没有保存上下文。', sawAgain: '我又遇到这个词了', sawAgainDescription: '记录一次新的遇见。上下文和来源都是可选的。', saveEncounter: '保存记录', savingEncounter: '正在保存...', encounterSaved: '记录已保存', editWord: '编辑单词', backToTopic: '返回主题',
  } },
  ja: { wordDetails: {
    title: '単語の詳細', viewDetails: '詳細を見る', languagePair: '言語ペア', topic: 'トピック', added: '追加日', currentContext: '保存された文脈', encounterHistory: '遭遇履歴', encounterHistoryDescription: 'この単語を実生活で再び見かけた瞬間を記録します。', encounters: '回の遭遇', firstEncounter: '最初の遭遇', laterEncounter: '遭遇', noEncounterDetails: 'この遭遇には文脈が保存されていません。', sawAgain: 'この単語をまた見かけた', sawAgainDescription: '新しい遭遇を記録します。文脈と出典は任意です。', saveEncounter: '遭遇を保存', savingEncounter: '保存中...', encounterSaved: '遭遇を保存しました', editWord: '単語を編集', backToTopic: 'トピックに戻る',
  } },
  ko: { wordDetails: {
    title: '단어 상세', viewDetails: '상세 보기', languagePair: '언어 쌍', topic: '주제', added: '추가됨', currentContext: '저장된 문맥', encounterHistory: '마주친 기록', encounterHistoryDescription: '이 단어를 실제 생활에서 다시 마주친 순간을 기록하세요.', encounters: '회 마주침', firstEncounter: '첫 만남', laterEncounter: '다시 만남', noEncounterDetails: '이 기록에는 문맥이 저장되지 않았습니다.', sawAgain: '이 단어를 다시 봤어요', sawAgainDescription: '새로운 만남을 기록하세요. 문맥과 출처는 선택 사항입니다.', saveEncounter: '기록 저장', savingEncounter: '저장 중...', encounterSaved: '기록이 저장되었습니다', editWord: '단어 편집', backToTopic: '주제로 돌아가기',
  } },
  ar: { wordDetails: {
    title: 'تفاصيل الكلمة', viewDetails: 'عرض التفاصيل', languagePair: 'زوج اللغات', topic: 'الموضوع', added: 'أضيفت', currentContext: 'السياق المحفوظ', encounterHistory: 'سجل اللقاءات', encounterHistoryDescription: 'احتفظ بلحظات ظهور هذه الكلمة مجددًا في حياتك اليومية.', encounters: 'لقاءات', firstEncounter: 'اللقاء الأول', laterEncounter: 'لقاء', noEncounterDetails: 'لم يتم حفظ سياق لهذا اللقاء.', sawAgain: 'صادفت هذه الكلمة مرة أخرى', sawAgainDescription: 'سجّل لقاءً جديدًا. السياق والمصدر اختياريان.', saveEncounter: 'حفظ اللقاء', savingEncounter: 'جارٍ الحفظ...', encounterSaved: 'تم حفظ اللقاء', editWord: 'تعديل الكلمة', backToTopic: 'العودة إلى الموضوع',
  } },
  hi: { wordDetails: {
    title: 'शब्द विवरण', viewDetails: 'विवरण देखें', languagePair: 'भाषा जोड़ी', topic: 'विषय', added: 'जोड़ा गया', currentContext: 'सहेजा गया संदर्भ', encounterHistory: 'मुलाकात इतिहास', encounterHistoryDescription: 'जब यह शब्द वास्तविक जीवन में फिर मिले, उन पलों को सहेजें।', encounters: 'मुलाकातें', firstEncounter: 'पहली मुलाकात', laterEncounter: 'मुलाकात', noEncounterDetails: 'इस मुलाकात के लिए कोई संदर्भ सहेजा नहीं गया।', sawAgain: 'यह शब्द मुझे फिर मिला', sawAgainDescription: 'एक नई मुलाकात दर्ज करें। संदर्भ और स्रोत वैकल्पिक हैं।', saveEncounter: 'मुलाकात सहेजें', savingEncounter: 'सहेजा जा रहा है...', encounterSaved: 'मुलाकात सहेजी गई', editWord: 'शब्द संपादित करें', backToTopic: 'विषय पर वापस',
  } },
  ga: { wordDetails: {
    title: 'Sonraí an fhocail', viewDetails: 'Féach ar na sonraí', languagePair: 'Péire teanga', topic: 'Topaic', added: 'Curtha leis', currentContext: 'Comhthéacs sábháilte', encounterHistory: 'Stair na gcasadh', encounterHistoryDescription: 'Coinnigh taifead de na hamanna a chasann an focal seo ort arís sa saol laethúil.', encounters: 'casadh', firstEncounter: 'An chéad chasadh', laterEncounter: 'Casadh', noEncounterDetails: 'Níor sábháladh comhthéacs don chasadh seo.', sawAgain: 'Chas an focal seo orm arís', sawAgainDescription: 'Taifead casadh eile. Tá an comhthéacs agus an fhoinse roghnach.', saveEncounter: 'Sábháil an casadh', savingEncounter: 'Á shábháil...', encounterSaved: 'Casadh sábháilte', editWord: 'Cuir an focal in eagar', backToTopic: 'Ar ais chuig an topaic',
  } },
};
