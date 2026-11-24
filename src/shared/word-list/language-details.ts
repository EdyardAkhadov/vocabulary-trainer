export type LanguageDetail = {
  label: string;
  value: string;
};

export function normalizeLanguageDetails(value: unknown): LanguageDetail[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .flatMap((item) => {
      if (!item || typeof item !== 'object') {
        return [];
      }

      const record = item as Record<string, unknown>;
      const label = typeof record.label === 'string' ? record.label.trim().slice(0, 80) : '';
      const detailValue = typeof record.value === 'string' ? record.value.trim().slice(0, 220) : '';

      if (!label || !detailValue) {
        return [];
      }

      return [{ label, value: detailValue }];
    })
    .slice(0, 6);
}
