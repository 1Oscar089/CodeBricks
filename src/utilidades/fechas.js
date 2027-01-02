/**
 * utilidades/fechas.js — Formateo de fechas en español.
 */

const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DIAS_CORTOS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

export function parsearFecha(input) {
  if (input instanceof Date) return isNaN(input.getTime()) ? null : input;
  if (typeof input === 'number') {
    const d = new Date(input);
    return isNaN(d.getTime()) ? null : d;
  }
  if (typeof input === 'string') {
    let d = new Date(input);
    if (!isNaN(d.getTime())) return d;
    const m = input.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) {
      d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
      if (!isNaN(d.getTime())) return d;
    }
    const m2 = input.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
    if (m2) {
      d = new Date(Number(m2[3]), Number(m2[2]) - 1, Number(m2[1]));
      if (!isNaN(d.getTime())) return d;
    }
    return null;
  }
  return null;
}

function pad(n, len = 2) {
  return String(n).padStart(len, '0');
}

const FORMATOS = {
  corta: 'DD/MM/YYYY',
  media: 'D [de] MMM [de] YYYY',
  larga: 'D [de] MMMM [de] YYYY',
  completa: 'dddd, D [de] MMMM [de] YYYY',
  iso: 'YYYY-MM-DD',
  isoHora: 'YYYY-MM-DDTHH:mm:ss',
  hora: 'HH:mm',
  horaCompleta: 'HH:mm:ss',
  fechaHora: 'DD/MM/YYYY HH:mm',
  fechaHoraCompleta: 'DD/MM/YYYY HH:mm:ss',
  diaSemana: 'dddd',
  diaSemanaCorto: 'ddd',
  mes: 'MMMM',
  mesCorto: 'MMM',
  anio: 'YYYY',
  numerica: 'D/M/YYYY',
};

export function formatearFecha(fecha, formato = 'corta') {
  const d = parsearFecha(fecha);
  if (!d) return '';
  const patron = FORMATOS[formato] || formato;

  return patron.replace(
    /YYYY|YY|MMMM|MMM|MM|M|DD|D|dddd|ddd|HH|H|mm|m|ss|s|\[([^\]]+)\]/g,
    (match, literal) => {
      if (literal) return literal;
      switch (match) {
        case 'YYYY': return String(d.getFullYear());
        case 'YY': return String(d.getFullYear()).slice(-2);
        case 'MMMM': return MESES[d.getMonth()];
        case 'MMM': return MESES_CORTOS[d.getMonth()];
        case 'MM': return pad(d.getMonth() + 1);
        case 'M': return String(d.getMonth() + 1);
        case 'DD': return pad(d.getDate());
        case 'D': return String(d.getDate());
        case 'dddd': return DIAS[d.getDay()];
        case 'ddd': return DIAS_CORTOS[d.getDay()];
        case 'HH': return pad(d.getHours());
        case 'H': return String(d.getHours());
        case 'mm': return pad(d.getMinutes());
        case 'm': return String(d.getMinutes());
        case 'ss': return pad(d.getSeconds());
        case 's': return String(d.getSeconds());
        default: return match;
      }
    }
  );
}

export function formatearFechaRelativa(fecha, base = new Date()) {
  const d = parsearFecha(fecha);
  const b = parsearFecha(base);
  if (!d || !b) return '';

  const diffMs = b - d;
  const seg = Math.floor(diffMs / 1000);
  const min = Math.floor(seg / 60);
  const hor = Math.floor(min / 60);
  const dia = Math.floor(hor / 24);
  const sem = Math.floor(dia / 7);
  const mes = Math.floor(dia / 30);
  const anio = Math.floor(dia / 365);

  if (seg < 0) {
    const futuro = -seg;
    if (futuro < 60) return `en ${futuro} segundos`;
    if (futuro < 3600) return `en ${Math.floor(futuro / 60)} minutos`;
    if (futuro < 86400) return `en ${Math.floor(futuro / 3600)} horas`;
    return `en ${Math.floor(futuro / 86400)} días`;
  }

  if (seg < 10) return 'ahora mismo';
  if (seg < 60) return `hace ${seg} segundos`;
  if (min < 60) return `hace ${min} minuto${min === 1 ? '' : 's'}`;
  if (hor < 24) return `hace ${hor} hora${hor === 1 ? '' : 's'}`;
  if (dia < 7) return `hace ${dia} día${dia === 1 ? '' : 's'}`;
  if (sem < 5) return `hace ${sem} semana${sem === 1 ? '' : 's'}`;
  if (mes < 12) return `hace ${mes} mes${mes === 1 ? '' : 'es'}`;
  return `hace ${anio} año${anio === 1 ? '' : 's'}`;
}

export function formatearDuracion(ms) {
  if (ms === null || ms === undefined) return '';
  const seg = Math.floor(Math.abs(ms) / 1000);
  const min = Math.floor(seg / 60);
  const hor = Math.floor(min / 60);
  const dia = Math.floor(hor / 24);

  const partes = [];
  if (dia > 0) partes.push(`${dia}d`);
  if (hor % 24 > 0) partes.push(`${hor % 24}h`);
  if (min % 60 > 0) partes.push(`${min % 60}m`);
  if (seg % 60 > 0 && partes.length < 2) partes.push(`${seg % 60}s`);
  if (partes.length === 0) return '0s';
  return partes.join(' ');
}

export function diasEntre(fecha1, fecha2) {
  const d1 = parsearFecha(fecha1);
  const d2 = parsearFecha(fecha2);
  if (!d1 || !d2) return null;
  return Math.floor(Math.abs(d2 - d1) / (1000 * 60 * 60 * 24));
}

export function esHoy(fecha) {
  const d = parsearFecha(fecha);
  if (!d) return false;
  const hoy = new Date();
  return (
    d.getDate() === hoy.getDate() &&
    d.getMonth() === hoy.getMonth() &&
    d.getFullYear() === hoy.getFullYear()
  );
}

export function esAyer(fecha) {
  const d = parsearFecha(fecha);
  if (!d) return false;
  const ayer = new Date();
  ayer.setDate(ayer.getDate() - 1);
  return (
    d.getDate() === ayer.getDate() &&
    d.getMonth() === ayer.getMonth() &&
    d.getFullYear() === ayer.getFullYear()
  );
}

export function esManana(fecha) {
  const d = parsearFecha(fecha);
  if (!d) return false;
  const manana = new Date();
  manana.setDate(manana.getDate() + 1);
  return (
    d.getDate() === manana.getDate() &&
    d.getMonth() === manana.getMonth() &&
    d.getFullYear() === manana.getFullYear()
  );
}

export function ahora() {
  return new Date();
}

export function hoy() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export const MESES_ES = MESES;
export const DIAS_ES = DIAS;