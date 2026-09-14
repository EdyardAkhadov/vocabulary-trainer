import type { AppLanguage } from './translations';

export type PronunciationVariantCopy = {
  title: string;
  hint: string;
  british: string;
  american: string;
  britishShort: string;
  americanShort: string;
  automatic: string;
};

export const pronunciationVariantTranslations: Record<AppLanguage, PronunciationVariantCopy> = {
  en: { title: 'English pronunciation', hint: 'Controls the IPA transcription and the playback voice.', british: 'British', american: 'American', britishShort: 'UK', americanShort: 'US', automatic: 'Auto' },
  ru: { title: 'Произношение английского', hint: 'Определяет вариант IPA и голос озвучки.', british: 'Британское', american: 'Американское', britishShort: 'UK', americanShort: 'US', automatic: 'Авто' },
  uk: { title: 'Вимова англійської', hint: 'Визначає варіант IPA та голос озвучення.', british: 'Британська', american: 'Американська', britishShort: 'UK', americanShort: 'US', automatic: 'Авто' },
  de: { title: 'Englische Aussprache', hint: 'Bestimmt die IPA-Variante und die Wiedergabestimme.', british: 'Britisch', american: 'Amerikanisch', britishShort: 'UK', americanShort: 'US', automatic: 'Auto' },
  es: { title: 'Pronunciación inglesa', hint: 'Define la variante IPA y la voz de reproducción.', british: 'Británica', american: 'Americana', britishShort: 'UK', americanShort: 'US', automatic: 'Auto' },
  fr: { title: 'Prononciation anglaise', hint: 'Définit la variante API et la voix de lecture.', british: 'Britannique', american: 'Américaine', britishShort: 'UK', americanShort: 'US', automatic: 'Auto' },
  it: { title: 'Pronuncia inglese', hint: 'Imposta la variante IPA e la voce di riproduzione.', british: 'Britannica', american: 'Americana', britishShort: 'UK', americanShort: 'US', automatic: 'Auto' },
  pt: { title: 'Pronúncia inglesa', hint: 'Define a variante IPA e a voz de reprodução.', british: 'Britânica', american: 'Americana', britishShort: 'UK', americanShort: 'US', automatic: 'Auto' },
  pl: { title: 'Wymowa angielska', hint: 'Określa wariant IPA i głos odtwarzania.', british: 'Brytyjska', american: 'Amerykańska', britishShort: 'UK', americanShort: 'US', automatic: 'Auto' },
  tr: { title: 'İngilizce telaffuz', hint: 'IPA çeşidini ve oynatma sesini belirler.', british: 'Britanya', american: 'Amerikan', britishShort: 'UK', americanShort: 'US', automatic: 'Otomatik' },
  zh: { title: '英语发音', hint: '决定 IPA 版本和播放语音。', british: '英式', american: '美式', britishShort: 'UK', americanShort: 'US', automatic: '自动' },
  ja: { title: '英語の発音', hint: 'IPAの種類と再生音声を設定します。', british: 'イギリス', american: 'アメリカ', britishShort: 'UK', americanShort: 'US', automatic: '自動' },
  ko: { title: '영어 발음', hint: 'IPA 유형과 재생 음성을 설정합니다.', british: '영국식', american: '미국식', britishShort: 'UK', americanShort: 'US', automatic: '자동' },
  ar: { title: 'نطق الإنجليزية', hint: 'يحدد نوع IPA وصوت التشغيل.', british: 'بريطاني', american: 'أمريكي', britishShort: 'UK', americanShort: 'US', automatic: 'تلقائي' },
  hi: { title: 'अंग्रेज़ी उच्चारण', hint: 'IPA प्रकार और प्लेबैक आवाज़ तय करता है।', british: 'ब्रिटिश', american: 'अमेरिकी', britishShort: 'UK', americanShort: 'US', automatic: 'स्वतः' },
  ga: { title: 'Fuaimniú Béarla', hint: 'Socraíonn sé an leagan IPA agus an guth athsheinm.', british: 'Briotanach', american: 'Meiriceánach', britishShort: 'UK', americanShort: 'US', automatic: 'Uathoibríoch' },
};
