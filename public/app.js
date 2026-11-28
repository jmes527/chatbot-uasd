// Lógica del navegador: pinta preguntas sugeridas, envía mensajes al servidor y guarda el historial.

// ---------- Preguntas sugeridas (agrupadas por tema) ----------
const GRUPOS = {
  'La Universidad': [
    '¿Qué es la Universidad Autónoma de Santo Domingo?', '¿Cuál es la misión de la UASD?',
    '¿Cuáles son los fines de la Universidad?', '¿Cuáles son las funciones fundamentales de la UASD?',
    '¿Qué establece el Estatuto sobre la autonomía universitaria?', '¿Cuáles son los principios que orientan a la Universidad?'],
  'Organización y gobierno': [
    '¿Cómo está organizada la Universidad?', '¿Cuáles son los organismos de gobierno de la UASD?',
    '¿Qué es el Claustro Mayor?', '¿Qué es el Claustro Menor?', '¿Qué es el Consejo Universitario?',
    '¿Quiénes integran el Consejo Universitario?', '¿Cuáles son las atribuciones del Consejo Universitario?',
    '¿Cuáles son las funciones del Rector?', '¿Cuáles son las funciones de los Vicerrectores?'],
  'Facultades y Escuelas': [
    '¿Qué son las Facultades?', '¿Cómo se organizan las Facultades?', '¿Qué son los Consejos Directivos de Facultad?',
    '¿Cuáles son las funciones de los Decanos?', '¿Qué son las Escuelas?', '¿Cuáles son las funciones de los Directores de Escuela?',
    '¿Qué establece el Estatuto sobre los Recintos, Centros y Subcentros Universitarios?'],
  'Docentes y estudiantes': [
    '¿Qué establece el Estatuto sobre el personal docente?', '¿Cuáles son los derechos del personal docente?',
    '¿Cuáles son los deberes del personal docente?', '¿Qué establece el Estatuto sobre los estudiantes?',
    '¿Cuáles son los derechos de los estudiantes?', '¿Cuáles son los deberes de los estudiantes?',
    '¿Qué establece el Estatuto sobre la representación estudiantil?'],
  'Otros temas': [
    '¿Qué establece el Estatuto sobre la investigación?', '¿Qué establece el Estatuto sobre el postgrado?',
    '¿Qué establece el Estatuto sobre la extensión universitaria?', '¿Qué establece el Estatuto sobre el bienestar universitario?',
    '¿Qué establece el Estatuto sobre el régimen disciplinario?', '¿Qué establece el Estatuto sobre el patrimonio universitario?'],
};

const $ = (id) => document.getElementById(id);
const contenedor = $('mensajes');
const input = $('pregunta');
const KEY = 'historial-uasd';

// Historial: [{role: 'user'|'assistant', content: '...'}]
let historial = [];
try { historial = JSON.parse(localStorage.getItem(KEY)) || []; } catch { historial = []; }
const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(historial.slice(-40))); } catch {} };

// ---------- Componentes ----------
function crearMensaje(texto, tipo) {
  const div = document.createElement('div');
  div.className = `msg ${tipo}`;
  div.textContent = texto; // textContent evita inyectar HTML
  contenedor.appendChild(div);
  contenedor.scrollTop = contenedor.scrollHeight;
  return div;
}

function mostrarBienvenida() {
  contenedor.innerHTML = '<div class="bienvenida"><p><strong>¡Hola!</strong> Elige una pregunta sugerida o escribe la tuya sobre el Estatuto Orgánico de la UASD.</p></div>';
}

function pintarSugerencias() {
  const aside = $('sugerencias');
  Object.entries(GRUPOS).forEach(([titulo, preguntas], i) => {
    const det = document.createElement('details');
    det.open = i === 0;
    det.innerHTML = `<summary>${titulo}</summary>`;
    preguntas.forEach((p) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = p;
      b.addEventListener('click', () => { enviar(p); aside.classList.remove('abierto'); });
      det.appendChild(b);
    });
    aside.appendChild(det);
  });
}

// ---------- Enviar pregunta ----------
async function enviar(pregunta) {
  pregunta = pregunta.trim();
  if (!pregunta) return;
  if (!historial.length) contenedor.innerHTML = '';

  crearMensaje(pregunta, 'user');
  const pensando = crearMensaje('Buscando en el Estatuto…', 'bot pensando');
  $('btn-enviar').disabled = true;
  input.value = '';

  try {
    const r = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: pregunta, history: historial }),
    });
    const datos = await r.json();
    pensando.remove();
    if (!r.ok) throw new Error(datos.error || 'Error desconocido');

    crearMensaje(datos.answer, 'bot');
    historial.push({ role: 'user', content: pregunta }, { role: 'assistant', content: datos.answer });
    guardar();
  } catch (e) {
    pensando.remove();
    crearMensaje(e.message || 'No se pudo conectar con el servidor.', 'error');
  } finally {
    $('btn-enviar').disabled = false;
    input.focus();
  }
}

// ---------- Eventos ----------
$('form').addEventListener('submit', (e) => { e.preventDefault(); enviar(input.value); });
$('btn-limpiar').addEventListener('click', () => { historial = []; guardar(); mostrarBienvenida(); });
$('btn-sugerencias').addEventListener('click', () => {
  const abierto = $('sugerencias').classList.toggle('abierto');
  $('btn-sugerencias').setAttribute('aria-expanded', abierto);
});

// ---------- Inicio ----------
pintarSugerencias();
if (historial.length) {
  historial.forEach((m) => crearMensaje(m.content, m.role === 'user' ? 'user' : 'bot'));
} else {
  mostrarBienvenida();
}
