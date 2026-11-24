import type { AppLanguage } from './translations';

type ColorCopy = {
  title: string;
  automatic: string;
  inherit: string;
  preview: string;
  names: readonly [string, string, string, string, string, string, string, string];
};
export const collectionColors: Record<AppLanguage, ColorCopy> = {
  en: {
    title: 'Colour palette',
    automatic: 'Choose automatically',
    inherit: 'Same as language pair',
    preview: 'Preview',
    names: ['Blue', 'Violet', 'Rose', 'Amber', 'Emerald', 'Cyan', 'Orange', 'Fuchsia'],
  },
  ru: {
    title: 'Цветовая гамма',
    automatic: 'Выбрать автоматически',
    inherit: 'Как у языковой пары',
    preview: 'Предпросмотр',
    names: [
      'Синий',
      'Фиолетовый',
      'Розовый',
      'Янтарный',
      'Изумрудный',
      'Бирюзовый',
      'Оранжевый',
      'Фуксия',
    ],
  },
  uk: {
    title: 'Колірна гама',
    automatic: 'Обрати автоматично',
    inherit: 'Як у мовної пари',
    preview: 'Попередній перегляд',
    names: [
      'Синій',
      'Фіолетовий',
      'Рожевий',
      'Бурштиновий',
      'Смарагдовий',
      'Бірюзовий',
      'Помаранчевий',
      'Фуксія',
    ],
  },
  ga: {
    title: 'Pailéad dathanna',
    automatic: 'Roghnaigh go huathoibríoch',
    inherit: 'Mar an péire teanga',
    preview: 'Réamhamharc',
    names: ['Gorm', 'Corcra', 'Bándearg', 'Ómra', 'Glas smaragaide', 'Cian', 'Oráiste', 'Fiúise'],
  },
  de: {
    title: 'Farbpalette',
    automatic: 'Automatisch auswählen',
    inherit: 'Wie das Sprachpaar',
    preview: 'Vorschau',
    names: ['Blau', 'Violett', 'Rosa', 'Bernstein', 'Smaragd', 'Türkis', 'Orange', 'Fuchsia'],
  },
  es: {
    title: 'Paleta de colores',
    automatic: 'Elegir automáticamente',
    inherit: 'Como el par de idiomas',
    preview: 'Vista previa',
    names: ['Azul', 'Violeta', 'Rosa', 'Ámbar', 'Esmeralda', 'Cian', 'Naranja', 'Fucsia'],
  },
  fr: {
    title: 'Palette de couleurs',
    automatic: 'Choisir automatiquement',
    inherit: 'Comme la paire de langues',
    preview: 'Aperçu',
    names: ['Bleu', 'Violet', 'Rose', 'Ambre', 'Émeraude', 'Cyan', 'Orange', 'Fuchsia'],
  },
  it: {
    title: 'Tavolozza dei colori',
    automatic: 'Scegli automaticamente',
    inherit: 'Come la coppia di lingue',
    preview: 'Anteprima',
    names: ['Blu', 'Viola', 'Rosa', 'Ambra', 'Smeraldo', 'Ciano', 'Arancione', 'Fucsia'],
  },
  pt: {
    title: 'Paleta de cores',
    automatic: 'Escolher automaticamente',
    inherit: 'Igual ao par de idiomas',
    preview: 'Pré-visualização',
    names: ['Azul', 'Violeta', 'Rosa', 'Âmbar', 'Esmeralda', 'Ciano', 'Laranja', 'Fúcsia'],
  },
  pl: {
    title: 'Paleta kolorów',
    automatic: 'Wybierz automatycznie',
    inherit: 'Jak w parze językowej',
    preview: 'Podgląd',
    names: [
      'Niebieski',
      'Fioletowy',
      'Różowy',
      'Bursztynowy',
      'Szmaragdowy',
      'Turkusowy',
      'Pomarańczowy',
      'Fuksja',
    ],
  },
  tr: {
    title: 'Renk paleti',
    automatic: 'Otomatik seç',
    inherit: 'Dil çiftiyle aynı',
    preview: 'Önizleme',
    names: ['Mavi', 'Mor', 'Pembe', 'Kehribar', 'Zümrüt', 'Camgöbeği', 'Turuncu', 'Fuşya'],
  },
  zh: {
    title: '配色',
    automatic: '自动选择',
    inherit: '与语言对相同',
    preview: '预览',
    names: ['蓝色', '紫色', '玫瑰色', '琥珀色', '翠绿色', '青色', '橙色', '紫红色'],
  },
  ja: {
    title: 'カラーパレット',
    automatic: '自動で選ぶ',
    inherit: '言語ペアと同じ',
    preview: 'プレビュー',
    names: ['青', '紫', 'ローズ', 'アンバー', 'エメラルド', 'シアン', 'オレンジ', 'フクシア'],
  },
  ko: {
    title: '색상 팔레트',
    automatic: '자동 선택',
    inherit: '언어 쌍과 동일',
    preview: '미리보기',
    names: ['파랑', '보라', '장미색', '호박색', '에메랄드', '청록', '주황', '자홍'],
  },
  ar: {
    title: 'لوحة الألوان',
    automatic: 'اختيار تلقائي',
    inherit: 'مثل زوج اللغات',
    preview: 'معاينة',
    names: ['أزرق', 'بنفسجي', 'وردي', 'كهرماني', 'زمردي', 'سماوي', 'برتقالي', 'فوشي'],
  },
  hi: {
    title: 'रंग योजना',
    automatic: 'अपने आप चुनें',
    inherit: 'भाषा जोड़ी जैसा',
    preview: 'पूर्वावलोकन',
    names: ['नीला', 'बैंगनी', 'गुलाबी', 'अंबर', 'पन्ना', 'सियान', 'नारंगी', 'फ्यूशिया'],
  },
};
