export type TipoLienzo = 'clase' | 'tarea' | 'examen';
export type PosicionTexto = 'left' | 'right' | 'center' | 'justify';
export type ProveedorFuente = 'google' | 'fontshare' | 'bunny' | 'sistema';
export type NivelTamanio = 1 | 2 | 3 | 4 | 5 | 6;
export type TamanioParrafo = 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18;

export interface OpcionesLienzo {
  contenedor?: HTMLElement | null;
  tipo?: TipoLienzo;
  id?: string | null;
  permitirMultiples?: boolean;
}

export interface InstanciaLienzo {
  contenedor: HTMLDivElement;
  tipo: TipoLienzo;
  id: string;
  obtenerPuntaje: () => number;
  obtenerPuntajeFormateado: () => string;
  sumarPuntaje: (puntos?: number) => number;
  establecerPuntaje: (puntos: number) => number;
  reiniciarPuntaje: () => number;
  onPuntajeChange: (fn: (puntajeFormateado: string, puntajeNumerico: number) => void) => () => void;
  destruir: () => void;
}

export interface InstanciaEncabezado {
  elemento: HTMLDivElement;
  actualizarPuntaje: (puntaje: number) => void;
  actualizarColor: (color: string) => void;
  actualizarTamanio: (tamanio: NivelTamanio) => void;
}

export interface OpcionesTitulo {
  posicion?: PosicionTexto;
  color?: string;
  tamanio?: NivelTamanio;
}

export interface OpcionesSubtitulo {
  tamanio?: NivelTamanio;
  texto?: string;
  color?: string;
}

export interface OpcionesParrafo {
  color?: string;
  tamanio?: TamanioParrafo;
  posicion?: PosicionTexto;
  fondo?: string;
  borde?: string;
  anchoBorde?: string;
  relleno?: string;
  interlineado?: string | number;
}

export interface EstiloSeccion {
  fondo?: string;
  borde?: string;
  anchoBorde?: string;
  estiloBorde?: string;
  radio?: string;
  relleno?: string;
}

export interface OpcionesSeparador {
  color?: string;
  alto?: string;
}

export function Lienzo(opciones?: OpcionesLienzo): InstanciaLienzo | undefined;

export function Encabezado(
  contenedor: HTMLElement,
  puntaje?: number,
  color?: string,
  etiqueta?: string,
  tamanio?: NivelTamanio
): InstanciaEncabezado | undefined;

export function Titulo(
  contenedor: HTMLElement,
  texto?: string,
  opciones?: OpcionesTitulo
): HTMLDivElement | undefined;

export function Subtitulo(
  contenedor: HTMLElement,
  opciones?: OpcionesSubtitulo
): number;

export function Parrafo(
  contenedor: HTMLElement,
  texto?: string,
  opciones?: OpcionesParrafo
): HTMLParagraphElement | undefined;

export function Seccion(
  contenedor: HTMLElement,
  internas?: number,
  visibles?: number,
  estilos?: EstiloSeccion | Array<EstiloSeccion | null> | null,
  ...medidas: number[]
): HTMLDivElement[];

export function Separador(
  contenedor: HTMLElement,
  ancho?: number,
  opciones?: OpcionesSeparador
): HTMLHRElement | undefined;

export { font, formatearTexto } from './utils/index.js';