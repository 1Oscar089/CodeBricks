export type ProveedorFuente = 'google' | 'fontshare' | 'bunny' | 'sistema';

export type FormatoTexto =
  | 'mayuscula'
  | 'minuscula'
  | 'capitalizar'
  | 'titulo'
  | 'negrita'
  | 'italica'
  | 'subrayado'
  | 'tachado'
  | 'subrayadoDoble'
  | 'superindice'
  | 'subindice'
  | 'resaltado'
  | 'monoespacio';

export function font(
  nombreFuente: string,
  proveedor?: ProveedorFuente,
  respaldo?: string
): void;

export function formatearTexto(
  texto: string,
  ...formatos: FormatoTexto[]
): string;