export function nano(consola, {
  nombreArchivo = 'nuevo.json',
  contenido = '{\n  \n}',
  estilos = {},
  alGuardar = null,
  alSalir = null,
} = {}) {
  const raiz = consola?.elemento || consola;
  if (!raiz) return null;

  const overlay = document.createElement('div');
  overlay.className = 'cb-nano-overlay';

  if (estilos.fondo) overlay.style.setProperty('--cb-nano-fondo', estilos.fondo);
  if (estilos.colorTexto) overlay.style.setProperty('--cb-nano-texto', estilos.colorTexto);
  if (estilos.fondoHeader) overlay.style.setProperty('--cb-nano-header-fondo', estilos.fondoHeader);
  if (estilos.colorHeader) overlay.style.setProperty('--cb-nano-header-texto', estilos.colorHeader);
  if (estilos.fondoEstado) overlay.style.setProperty('--cb-nano-estado-fondo', estilos.fondoEstado);
  if (estilos.colorEstado) overlay.style.setProperty('--cb-nano-estado-texto', estilos.colorEstado);
  if (estilos.fondoAtajos) overlay.style.setProperty('--cb-nano-atajos-fondo', estilos.fondoAtajos);
  if (estilos.colorAtajos) overlay.style.setProperty('--cb-nano-atajos-texto', estilos.colorAtajos);
  if (estilos.fondoTecla) overlay.style.setProperty('--cb-nano-tecla-fondo', estilos.fondoTecla);
  if (estilos.colorTecla) overlay.style.setProperty('--cb-nano-tecla-texto', estilos.colorTecla);

  const header = document.createElement('div');
  header.className = 'cb-nano-header';
  const spanTitulo = document.createElement('span');
  spanTitulo.textContent = 'GNU nano (CodeBricks)';
  const spanArchivo = document.createElement('span');
  spanArchivo.textContent = String(nombreArchivo);
  const modEl = document.createElement('span');
  modEl.className = 'cb-nano-mod';
  header.append(spanTitulo, spanArchivo, modEl);

  const textarea = document.createElement('textarea');
  textarea.className = 'cb-nano-editor';
  textarea.value = contenido;
  textarea.spellcheck = false;

  const estado = document.createElement('div');
  estado.className = 'cb-nano-estado';
  estado.textContent = 'Listo. Edita el JSON y presiona Ctrl+O para guardar.';

  const atajos = document.createElement('div');
  atajos.className = 'cb-nano-atajos';
  atajos.innerHTML = `
    <div><span class="cb-nano-tecla">^O</span>Guardar</div>
    <div><span class="cb-nano-tecla">^X</span>Salir</div>
    <div><span class="cb-nano-tecla">^K</span>Cortar línea</div>
    <div><span class="cb-nano-tecla">^U</span>Pegar línea</div>
    <div><span class="cb-nano-tecla">^G</span>Ayuda</div>
  `;

  overlay.append(header, textarea, estado, atajos);
  raiz.appendChild(overlay);
  textarea.focus();

  let modificado = false;
  let confirmandoSalida = false;
  let lineaCortada = '';

  const setEstado = (texto, tipo = '') => {
    estado.className = `cb-nano-estado ${tipo}`.trim();
    estado.textContent = texto;
  };

  const marcarModificado = (valor) => {
    modificado = valor;
    modEl.textContent = valor ? 'Modificado' : '';
  };

  const cerrar = (guardado = false) => {
    overlay.remove();
    consola?.enfocar?.();
    if (typeof alSalir === 'function') alSalir({ guardado, nombreArchivo });
  };

  const guardar = async () => {
    let objeto;
    try {
      objeto = JSON.parse(textarea.value);
    } catch (err) {
      setEstado(`Error de sintaxis JSON: ${err.message}`, 'error');
      return false;
    }

    if (typeof objeto !== 'object' || objeto === null || Array.isArray(objeto)) {
      setEstado('Error: un documento de Firestore debe ser un objeto JSON { ... }.', 'error');
      return false;
    }

    setEstado('Guardando en Firestore...', 'aviso');
    if (typeof alGuardar === 'function') {
      const res = await alGuardar(objeto, textarea.value);
      if (res && res.ok === false) {
        setEstado(`Error al guardar: ${res.error?.message || res.error || 'permiso denegado'}`, 'error');
        return false;
      }
    }

    marcarModificado(false);
    confirmandoSalida = false;
    setEstado(`[ Guardado "${nombreArchivo}" correctamente ]`, 'ok');
    return true;
  };

  textarea.addEventListener('input', () => {
    if (!confirmandoSalida) marcarModificado(true);
  });

  textarea.addEventListener('keydown', async (ev) => {
    if (confirmandoSalida) {
      const k = ev.key.toLowerCase();
      ev.preventDefault();
      if (k === 's' || k === 'y') {
        if (await guardar()) cerrar(true);
      } else if (k === 'n') {
        cerrar(false);
      } else if (ev.key === 'Escape' || (ev.ctrlKey && k === 'c')) {
        confirmandoSalida = false;
        setEstado('Salida cancelada.', '');
      }
      return;
    }

    if (ev.key === 'Tab') {
      ev.preventDefault();
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      textarea.value = `${textarea.value.slice(0, start)}  ${textarea.value.slice(end)}`;
      textarea.selectionStart = textarea.selectionEnd = start + 2;
      marcarModificado(true);
      return;
    }

    if (!ev.ctrlKey) return;
    const tecla = ev.key.toLowerCase();

    if (tecla === 'o') {
      ev.preventDefault();
      await guardar();
    } else if (tecla === 'x') {
      ev.preventDefault();
      if (!modificado) cerrar(false);
      else {
        confirmandoSalida = true;
        setEstado('¿Guardar cambios antes de salir? (S = Sí, N = No, Esc = Cancelar)', 'aviso');
      }
    } else if (tecla === 'g') {
      ev.preventDefault();
      setEstado('Atajos: Ctrl+O guardar JSON | Ctrl+X salir | Ctrl+K cortar línea | Ctrl+U pegar | Tab sangría', '');
    } else if (tecla === 'k') {
      ev.preventDefault();
      const val = textarea.value;
      const pos = textarea.selectionStart;
      const ini = val.lastIndexOf('\n', pos - 1) + 1;
      const finRaw = val.indexOf('\n', pos);
      const fin = finRaw === -1 ? val.length : finRaw + 1;
      lineaCortada = val.slice(ini, fin);
      textarea.value = val.slice(0, ini) + val.slice(fin);
      textarea.selectionStart = textarea.selectionEnd = ini;
      marcarModificado(true);
      setEstado('Línea cortada.', '');
    } else if (tecla === 'u') {
      ev.preventDefault();
      if (!lineaCortada) return;
      const pos = textarea.selectionStart;
      textarea.value = `${textarea.value.slice(0, pos)}${lineaCortada}${textarea.value.slice(pos)}`;
      textarea.selectionStart = textarea.selectionEnd = pos + lineaCortada.length;
      marcarModificado(true);
      setEstado('Línea pegada.', '');
    }
  });

  return { elemento: overlay, cerrar, guardar };
}