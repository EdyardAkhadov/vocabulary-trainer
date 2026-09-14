import type { AppLanguage } from './translations';

export type LearningToolsCopy = {
  listen: string;
  stopListening: string;
  speechUnavailable: string;
  languageDetails: string;
  languageDetailsHint: string;
  addDetail: string;
  detailLabel: string;
  detailValue: string;
  removeDetail: string;
};

export const learningToolsTranslations: Record<AppLanguage, LearningToolsCopy> = {
  en: { listen: 'Listen', stopListening: 'Stop', speechUnavailable: 'Pronunciation is not available in this browser', languageDetails: 'Language details', languageDetailsHint: 'Useful grammar or form details for this word.', addDetail: 'Add detail', detailLabel: 'Label', detailValue: 'Value', removeDetail: 'Remove detail' },
  ru: { listen: 'Прослушать', stopListening: 'Остановить', speechUnavailable: 'Озвучивание недоступно в этом браузере', languageDetails: 'Языковые детали', languageDetailsHint: 'Полезные грамматические особенности или формы этого слова.', addDetail: 'Добавить деталь', detailLabel: 'Название', detailValue: 'Значение', removeDetail: 'Удалить' },
  uk: { listen: 'Прослухати', stopListening: 'Зупинити', speechUnavailable: 'Озвучення недоступне в цьому браузері', languageDetails: 'Мовні деталі', languageDetailsHint: 'Корисні граматичні особливості або форми цього слова.', addDetail: 'Додати деталь', detailLabel: 'Назва', detailValue: 'Значення', removeDetail: 'Видалити' },
  de: { listen: 'Anhören', stopListening: 'Stoppen', speechUnavailable: 'Aussprache ist in diesem Browser nicht verfügbar', languageDetails: 'Sprachdetails', languageDetailsHint: 'Nützliche Grammatik- oder Formangaben zu diesem Wort.', addDetail: 'Detail hinzufügen', detailLabel: 'Bezeichnung', detailValue: 'Wert', removeDetail: 'Entfernen' },
  es: { listen: 'Escuchar', stopListening: 'Detener', speechUnavailable: 'La pronunciación no está disponible en este navegador', languageDetails: 'Detalles del idioma', languageDetailsHint: 'Datos útiles de gramática o forma para esta palabra.', addDetail: 'Añadir detalle', detailLabel: 'Etiqueta', detailValue: 'Valor', removeDetail: 'Eliminar' },
  fr: { listen: 'Écouter', stopListening: 'Arrêter', speechUnavailable: 'La prononciation n’est pas disponible dans ce navigateur', languageDetails: 'Détails linguistiques', languageDetailsHint: 'Informations utiles de grammaire ou de forme pour ce mot.', addDetail: 'Ajouter un détail', detailLabel: 'Libellé', detailValue: 'Valeur', removeDetail: 'Supprimer' },
  it: { listen: 'Ascolta', stopListening: 'Ferma', speechUnavailable: 'La pronuncia non è disponibile in questo browser', languageDetails: 'Dettagli linguistici', languageDetailsHint: 'Informazioni utili di grammatica o forma per questa parola.', addDetail: 'Aggiungi dettaglio', detailLabel: 'Etichetta', detailValue: 'Valore', removeDetail: 'Rimuovi' },
  pt: { listen: 'Ouvir', stopListening: 'Parar', speechUnavailable: 'A pronúncia não está disponível neste navegador', languageDetails: 'Detalhes do idioma', languageDetailsHint: 'Informações úteis de gramática ou forma para esta palavra.', addDetail: 'Adicionar detalhe', detailLabel: 'Rótulo', detailValue: 'Valor', removeDetail: 'Remover' },
  pl: { listen: 'Odsłuchaj', stopListening: 'Zatrzymaj', speechUnavailable: 'Wymowa nie jest dostępna w tej przeglądarce', languageDetails: 'Szczegóły językowe', languageDetailsHint: 'Przydatne informacje gramatyczne lub formy tego słowa.', addDetail: 'Dodaj szczegół', detailLabel: 'Etykieta', detailValue: 'Wartość', removeDetail: 'Usuń' },
  tr: { listen: 'Dinle', stopListening: 'Durdur', speechUnavailable: 'Telaffuz bu tarayıcıda kullanılamıyor', languageDetails: 'Dil ayrıntıları', languageDetailsHint: 'Bu kelime için yararlı dilbilgisi veya biçim bilgileri.', addDetail: 'Ayrıntı ekle', detailLabel: 'Etiket', detailValue: 'Değer', removeDetail: 'Kaldır' },
  zh: { listen: '播放发音', stopListening: '停止', speechUnavailable: '此浏览器不支持发音播放', languageDetails: '语言细节', languageDetailsHint: '这个词有用的语法或词形信息。', addDetail: '添加细节', detailLabel: '标签', detailValue: '内容', removeDetail: '删除' },
  ja: { listen: '発音を聞く', stopListening: '停止', speechUnavailable: 'このブラウザでは発音再生を利用できません', languageDetails: '言語の詳細', languageDetailsHint: 'この語の文法や語形に関する役立つ情報です。', addDetail: '詳細を追加', detailLabel: 'ラベル', detailValue: '値', removeDetail: '削除' },
  ko: { listen: '발음 듣기', stopListening: '중지', speechUnavailable: '이 브라우저에서는 발음을 재생할 수 없습니다', languageDetails: '언어 세부 정보', languageDetailsHint: '이 단어의 유용한 문법 또는 형태 정보입니다.', addDetail: '세부 정보 추가', detailLabel: '라벨', detailValue: '값', removeDetail: '삭제' },
  ar: { listen: 'استمع', stopListening: 'إيقاف', speechUnavailable: 'النطق غير متاح في هذا المتصفح', languageDetails: 'تفاصيل لغوية', languageDetailsHint: 'معلومات مفيدة عن القواعد أو صيغة هذه الكلمة.', addDetail: 'إضافة تفصيل', detailLabel: 'التسمية', detailValue: 'القيمة', removeDetail: 'إزالة' },
  hi: { listen: 'सुनें', stopListening: 'रोकें', speechUnavailable: 'इस ब्राउज़र में उच्चारण उपलब्ध नहीं है', languageDetails: 'भाषाई विवरण', languageDetailsHint: 'इस शब्द के उपयोगी व्याकरण या रूप संबंधी विवरण।', addDetail: 'विवरण जोड़ें', detailLabel: 'लेबल', detailValue: 'मान', removeDetail: 'हटाएँ' },
  ga: { listen: 'Éist', stopListening: 'Stop', speechUnavailable: 'Níl fuaimniú ar fáil sa bhrabhsálaí seo', languageDetails: 'Sonraí teanga', languageDetailsHint: 'Sonraí úsáideacha gramadaí nó foirme don fhocal seo.', addDetail: 'Cuir sonra leis', detailLabel: 'Lipéad', detailValue: 'Luach', removeDetail: 'Bain' },
};
