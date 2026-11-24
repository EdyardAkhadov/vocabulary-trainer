import type { AppLanguage } from './translations';

type CardControlsCopy = {
  settings: string;
  controls: string;
  swipesAndButtons: string;
  buttonsOnly: string;
  loadError: string;
  saveError: string;
};

export const cardControlsTranslations = {
  en: {
    settings: 'Settings',
    controls: 'Card controls',
    swipesAndButtons: 'Swipes and buttons',
    buttonsOnly: 'Buttons only',
    loadError: 'Could not load card settings.',
    saveError: 'Could not save card settings.',
  },
  ru: {
    settings: 'Настройки',
    controls: 'Управление карточками',
    swipesAndButtons: 'Свайпы и кнопки',
    buttonsOnly: 'Только кнопки',
    loadError: 'Не удалось загрузить настройки карточек.',
    saveError: 'Не удалось сохранить настройки карточек.',
  },
  uk: {
    settings: 'Налаштування',
    controls: 'Керування картками',
    swipesAndButtons: 'Жести й кнопки',
    buttonsOnly: 'Лише кнопки',
    loadError: 'Не вдалося завантажити налаштування карток.',
    saveError: 'Не вдалося зберегти налаштування карток.',
  },
  de: {
    settings: 'Einstellungen',
    controls: 'Kartensteuerung',
    swipesAndButtons: 'Wischen und Schaltflächen',
    buttonsOnly: 'Nur Schaltflächen',
    loadError: 'Die Karteneinstellungen konnten nicht geladen werden.',
    saveError: 'Die Karteneinstellungen konnten nicht gespeichert werden.',
  },
  es: {
    settings: 'Ajustes',
    controls: 'Controles de tarjetas',
    swipesAndButtons: 'Deslizamientos y botones',
    buttonsOnly: 'Solo botones',
    loadError: 'No se pudieron cargar los ajustes de las tarjetas.',
    saveError: 'No se pudieron guardar los ajustes de las tarjetas.',
  },
  fr: {
    settings: 'Paramètres',
    controls: 'Commandes des cartes',
    swipesAndButtons: 'Balayages et boutons',
    buttonsOnly: 'Boutons uniquement',
    loadError: 'Impossible de charger les paramètres des cartes.',
    saveError: 'Impossible d’enregistrer les paramètres des cartes.',
  },
  it: {
    settings: 'Impostazioni',
    controls: 'Comandi delle schede',
    swipesAndButtons: 'Scorrimenti e pulsanti',
    buttonsOnly: 'Solo pulsanti',
    loadError: 'Impossibile caricare le impostazioni delle schede.',
    saveError: 'Impossibile salvare le impostazioni delle schede.',
  },
  pt: {
    settings: 'Definições',
    controls: 'Controlos dos cartões',
    swipesAndButtons: 'Gestos de deslizar e botões',
    buttonsOnly: 'Apenas botões',
    loadError: 'Não foi possível carregar as definições dos cartões.',
    saveError: 'Não foi possível guardar as definições dos cartões.',
  },
  pl: {
    settings: 'Ustawienia',
    controls: 'Obsługa fiszek',
    swipesAndButtons: 'Gesty i przyciski',
    buttonsOnly: 'Tylko przyciski',
    loadError: 'Nie udało się wczytać ustawień fiszek.',
    saveError: 'Nie udało się zapisać ustawień fiszek.',
  },
  tr: {
    settings: 'Ayarlar',
    controls: 'Kart kontrolleri',
    swipesAndButtons: 'Kaydırma ve düğmeler',
    buttonsOnly: 'Yalnızca düğmeler',
    loadError: 'Kart ayarları yüklenemedi.',
    saveError: 'Kart ayarları kaydedilemedi.',
  },
  zh: {
    settings: '设置',
    controls: '卡片操作',
    swipesAndButtons: '滑动和按钮',
    buttonsOnly: '仅按钮',
    loadError: '无法加载卡片设置。',
    saveError: '无法保存卡片设置。',
  },
  ja: {
    settings: '設定',
    controls: 'カードの操作',
    swipesAndButtons: 'スワイプとボタン',
    buttonsOnly: 'ボタンのみ',
    loadError: 'カードの設定を読み込めませんでした。',
    saveError: 'カードの設定を保存できませんでした。',
  },
  ko: {
    settings: '설정',
    controls: '카드 조작',
    swipesAndButtons: '스와이프와 버튼',
    buttonsOnly: '버튼만 사용',
    loadError: '카드 설정을 불러오지 못했습니다.',
    saveError: '카드 설정을 저장하지 못했습니다.',
  },
  ar: {
    settings: 'الإعدادات',
    controls: 'التحكم في البطاقات',
    swipesAndButtons: 'السحب والأزرار',
    buttonsOnly: 'الأزرار فقط',
    loadError: 'تعذّر تحميل إعدادات البطاقات.',
    saveError: 'تعذّر حفظ إعدادات البطاقات.',
  },
  hi: {
    settings: 'सेटिंग्स',
    controls: 'कार्ड नियंत्रण',
    swipesAndButtons: 'स्वाइप और बटन',
    buttonsOnly: 'केवल बटन',
    loadError: 'कार्ड की सेटिंग्स लोड नहीं हो सकीं।',
    saveError: 'कार्ड की सेटिंग्स सहेजी नहीं जा सकीं।',
  },
  ga: {
    settings: 'Socruithe',
    controls: 'Rialuithe na gcártaí',
    swipesAndButtons: 'Svaidhpeáil agus cnaipí',
    buttonsOnly: 'Cnaipí amháin',
    loadError: 'Níorbh fhéidir socruithe na gcártaí a lódáil.',
    saveError: 'Níorbh fhéidir socruithe na gcártaí a shábháil.',
  },
} satisfies Record<AppLanguage, CardControlsCopy>;
