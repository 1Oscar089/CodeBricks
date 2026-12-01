export function formatDate(date, format = 'medium', locale = 'es-SV') {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return 'Fecha inválida';

  const optionsMap = {
    short: { day: '2-digit', month: '2-digit', year: 'numeric' },
    medium: { day: 'numeric', month: 'short', year: 'numeric' },
    long: { day: 'numeric', month: 'long', year: 'numeric' },
    full: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
  };

  return new Intl.DateTimeFormat(locale, optionsMap[format] || optionsMap.medium).format(d);
}