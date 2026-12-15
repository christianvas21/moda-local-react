// Normaliza texto para comparar sin distinguir mayúsculas ni acentos (FR-004, research.md D-12):
// "Café", "CAFÉ" y "cafe" → "cafe"; "Peñalosa" → "penalosa".
export function normalizarTexto(texto) {
  if (typeof texto !== 'string') return ''
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}
