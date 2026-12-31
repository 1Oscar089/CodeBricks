export type ProveedorFuente = 'google' | 'fontshare' | 'bunny' | 'sistema' | 'local' | 'none';

export interface OpcionesFont {
  fuente?: string;
  nombre?: string;
  proveedor?: ProveedorFuente;
  respaldo?: string;
  pesos?: number[];
  tamanio?: number | string;
  estilo?: 'normal' | 'cursiva' | 'italic' | 'oblicua' | 'oblique' | string;
  peso?: 'fino' | 'normal' | 'medio' | 'seminegrita' | 'negrita' | 'extranegrita' | 'bold' | 'bolder' | number | string;
  interlineado?: number | string;
  espaciado?: number | string;
  color?: string;
  decoracion?: string;
  transformar?: string;
  global?: boolean;
}

export interface ConfigFont {
  readonly _cbFont: true;
  nombre?: string;
  proveedor?: ProveedorFuente;
  respaldo?: string;
  fuente?: string;
  tamanio?: string;
  estilo?: string;
  peso?: string;
  interlineado?: string;
  espaciado?: string;
  color?: string;
  decoracion?: string;
  transformar?: string;
}

export type FormatoTexto =
  | 'mayuscula'
  | 'minuscula'
  | 'capitalizar'
  | 'titulo'
  | 'negrita'
  | 'cursiva'
  | 'subrayado'
  | 'tachado'
  | 'codigo'
  | 'resaltado'
  | 'pequeno'
  | 'superindice'
  | 'subindice'
  | `color:${string}`
  | `tamanio:${string}`
  | `size:${string}`
  | `${number}px`
  | `fuente:${string}`
  | `font:${string}`
  | `estilo:${string}`
  | `peso:${string}`
  | ConfigFont;

export interface FuncionFont {
  (config: OpcionesFont | ConfigFont): ConfigFont;
  (tamanio: number, fuenteOOpciones?: string | OpcionesFont, proveedorOOpciones?: ProveedorFuente | OpcionesFont): ConfigFont;
  (nombreFuente: string, proveedorRespaldoOOpciones?: ProveedorFuente | string | OpcionesFont, respaldoOOpciones?: string | OpcionesFont): ConfigFont;
  global(nombreFuente: string, proveedor?: ProveedorFuente, respaldo?: string, opciones?: OpcionesFont): ConfigFont;
  cargar(nombreFuente: string, proveedor?: ProveedorFuente, pesos?: number[]): void;
  proveedores: Record<string, (nombre: string, pesos?: number[]) => string>;
}

export const font: FuncionFont;

export function cargarFuente(
  nombreFuente: string,
  proveedor?: ProveedorFuente,
  pesos?: number[]
): void;

export function aplicarFontGlobal(
  nombreFuente: string,
  proveedor?: ProveedorFuente,
  respaldo?: string,
  pesos?: number[]
): void;

export function construirEstiloFont(cfg: ConfigFont | OpcionesFont): string;

export function aplicarFontElemento(el: HTMLElement | null, cfg: ConfigFont | OpcionesFont | null): void;

export function formatearTexto(
  texto: string | number | null | undefined,
  ...formatos: Array<FormatoTexto | FormatoTexto[] | false | null | undefined>
): string;