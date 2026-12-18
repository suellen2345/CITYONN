export function normalizeSearch(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase('pt-BR')
    .trim()
    .replace(/\s+/g, ' ');
}

export function matchesSearch(query: string, fields: readonly (string | undefined)[]) {
  const text = normalizeSearch(fields.filter(Boolean).join(' '));
  return normalizeSearch(query)
    .split(' ')
    .every((word) => text.includes(word));
}
