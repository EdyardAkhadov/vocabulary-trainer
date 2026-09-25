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
  tr: 'çğıöşü',
};
export function keyboardLayout(code?: string) {
  const language = (code ?? '').toLowerCase().split(/[-_]/)[0];
  if (language === 'uk')
    return { language, rows: ['йцукенгшщзх', 'фівапролджє', 'ячсмитьбюґ'], extra: 'ї' };
  if (language === 'ru')
    return { language, rows: ['йцукенгшщзх', 'фывапролджэ', 'ячсмитьбюъ'], extra: 'ё' };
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
    const segments = [
      ...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value.slice(0, start)),
    ];
    start = segments.at(-1)?.index ?? 0;
  }
  const text = key === 'Backspace' ? '' : key;
  const result = value.slice(0, start) + text + value.slice(end);
  return result.length > 2000
    ? { value, caret: end }
    : { value: result, caret: start + text.length };
}
