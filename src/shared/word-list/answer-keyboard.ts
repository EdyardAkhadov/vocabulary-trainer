const latin = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const accents: Record<string, string> = {
  en: '',
  ga: 'áéíóú',
  de: 'äöüß',
  es: 'áéíóúüñ¿¡',
  fr: 'àâæçéèêëîïôœùûüÿ',
  it: 'àèéìòù',
  pt: 'áàâãçéêíóôõúü',
  pl: 'ąćęłńóśźż',
  tr: 'içğöşü',
  nl: 'áéèëïóöü',
  sv: 'åäö',
  no: 'æøå',
  nb: 'æøå',
  nn: 'æøå',
  da: 'æøå',
  fi: 'åäö',
  cs: 'áčďéěíňóřšťúůýž',
  sk: 'áäčďéíĺľňóôŕšťúýž',
  ro: 'ăâîșț',
  hu: 'áéíóöőúüű',
  id: '',
  ms: '',
  sw: '',
  cy: 'âêîôûŵŷ',
};
export function keyboardLayout(code?: string) {
  const language = (code ?? '').toLowerCase().split(/[-_]/)[0];
  if (language === 'uk')
    return { language, rows: ['йцукенгшщзхї', 'фівапролджє', 'ячсмитьбюґ'], extra: '' };
  if (language === 'ru')
    return { language, rows: ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбюё'], extra: '' };
  if (language === 'el')
    return { language, rows: ['ςερτυθιοπ', 'ασδφγηξκλ', 'ζχψωβνμ'], extra: 'άέήίόύώϊϋΐΰ' };
  if (language === 'bg')
    return { language, rows: ['явертъуиопшщ', 'асдфгхйкл', 'зьцжбнмчюѝ'], extra: '' };
  if (language === 'he')
    return { language, rows: ['קראטוןםפ', 'שדגכעיחלךף', 'זסבהנמצתץ'], extra: '' };
  if (language === 'ar')
    return { language, rows: ['ضصثقفغعهخحج', 'شسيبلاتنمك', 'ئءؤرىةوزظ'], extra: 'دذطأإآـًٌٍَُِّْ' };
  if (language in accents)
    return {
      language,
      rows: language === 'tr' ? ['qwertyuıop', 'asdfghjkl', 'zxcvbnm'] : latin,
      extra: accents[language],
    };
  return null; // IME languages and custom languages use the device keyboard.
}
export function editAnswer(value: string, start: number, end: number, key: string) {
  start = Math.max(0, Math.min(start, value.length));
  end = Math.max(start, Math.min(end, value.length));
  if (key === 'Backspace' && start === end && start > 0) {
    const prefix = value.slice(0, start);
    if (typeof Intl.Segmenter === 'function') {
      const segments = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(prefix)];
      start = segments.at(-1)?.index ?? 0;
    } else {
      start -= [...prefix].at(-1)?.length ?? 0;
    }
  }
  const text = key === 'Backspace' ? '' : key;
  const result = value.slice(0, start) + text + value.slice(end);
  return result.length > 2000
    ? { value, caret: end }
    : { value: result, caret: start + text.length };
}

// Evenly sized extra rows avoid a final orphan key (e.g. 9 characters => 5 + 4).
export function extraKeyRows(extra: string): string[] {
  const chars = [...extra];
  const count = Math.ceil(chars.length / 8);
  const rows: string[] = [];
  let offset = 0;
  for (let i = 0; i < count; i++) {
    const length = Math.ceil((chars.length - offset) / (count - i));
    rows.push(chars.slice(offset, offset + length).join(''));
    offset += length;
  }
  return rows;
}
