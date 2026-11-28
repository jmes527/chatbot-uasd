// Servidor Express: recibe la pregunta, busca fragmentos del Estatuto y se los pasa a Gemini.
require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json({ limit: '50kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Modelo gratuito de Google Gemini (se puede cambiar en el archivo .env)
const MODEL = process.env.MODEL || 'gemini-3.5-flash-lite';
const API_KEY = process.env.GEMINI_API_KEY;

// ---------- 1. Cargar el Estatuto (fragmentos) ----------
let chunks = [];
try {
  chunks = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'estatuto.json'), 'utf8'));
} catch {
  console.error('⚠️  Falta data/estatuto.json. Ejecuta: npm run preparar');
}

// ---------- 2. Búsqueda de fragmentos relevantes ----------
const STOP = new Set(('que cual cuales como son del los las una uno por para con sus este esta esto ' +
  'establece estatuto sobre quien quienes donde cuando entre desde hasta tiene tienen ser fue ' +
  'universidad universitaria universitario uasd').split(' '));

// Quita acentos, separa en palabras y recorta a 6 letras (así "funciones" ≈ "funcion")
const normalizar = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const raices = (t) =>
  normalizar(t).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.slice(0, 6));

// Índice: para cada fragmento, cuántas veces aparece cada raíz
const indice = chunks.map((c) => {
  const conteo = {};
  raices(c.texto).forEach((r) => (conteo[r] = (conteo[r] || 0) + 1));
  return conteo;
});
const docFreq = {};
indice.forEach((conteo) => Object.keys(conteo).forEach((r) => (docFreq[r] = (docFreq[r] || 0) + 1)));

function buscar(consulta, n = 5) {
  const qs = [...new Set(raices(consulta))];
  return chunks
    .map((c, i) => ({
      c,
      score: qs.reduce((s, r) => s + (indice[i][r] ? (1 + Math.log(indice[i][r])) * Math.log(1 + chunks.length / (docFreq[r] || 1)) : 0), 0),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.c);
}

// ---------- 3. Instrucciones para Claude ----------
const SYSTEM = `Eres un asistente que responde preguntas sobre el Estatuto Orgánico de la UASD (Universidad Autónoma de Santo Domingo).
Reglas:
- Responde SOLO con la información de los fragmentos del Estatuto que se te entregan. No inventes nada ni uses conocimiento externo.
- Si los fragmentos no contienen la respuesta, di exactamente: "No tengo información suficiente en el Estatuto para responder eso."
- Responde en español, de forma clara y breve (máximo 5 o 6 oraciones). Si ayuda, menciona el número de artículo.
- Escribe en texto plano, sin Markdown. Si no tiene relación con el Estatuto, indica que solo puedes ayudar con ese tema.`;

// ---------- 4. Ruta del chat ----------
app.post('/api/chat', async (req, res) => {
  try {
    const { question, history = [] } = req.body;
    if (typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ error: 'Escribe una pregunta.' });
    }
    if (question.length > 500) {
      return res.status(400).json({ error: 'La pregunta es muy larga (máximo 500 caracteres).' });
    }

    // Historial reciente (para preguntas de seguimiento como "¿y sus funciones?")
    const previos = history
      .filter((m) => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
      .slice(-6);
    while (previos.length && previos[0].role !== 'user') previos.shift();
    const ultimaPregunta = [...previos].reverse().find((m) => m.role === 'user')?.content || '';

    const fragmentos = buscar(`${question} ${ultimaPregunta}`);
    if (!fragmentos.length) {
      return res.json({ answer: 'No tengo información suficiente en el Estatuto para responder eso.' });
    }

    const contexto = fragmentos.map((f, i) => `[Fragmento ${i + 1}]\n${f.texto}`).join('\n\n');
    // Gemini usa el rol "model" en lugar de "assistant"
    const contents = [
      ...previos.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      { role: 'user', parts: [{ text: `Fragmentos del Estatuto:\n${contexto}\n\nPregunta: ${question}` }] },
    ];

    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents,
        generationConfig: { maxOutputTokens: 1000, temperature: 0.2 },
      }),
    });
    const datos = await r.json();
    if (!r.ok) {
      const e = new Error(datos.error?.message || 'Error de la API');
      e.status = r.status;
      throw e;
    }
    const texto = datos.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
    res.json({ answer: texto || 'No pude generar una respuesta. Intenta reformular la pregunta.' });
  } catch (err) {
    console.error('Error en /api/chat:', err.message);
    const mensaje =
      err.status === 429 ? 'Se alcanzó el límite gratuito de la IA. Espera un minuto e inténtalo de nuevo.'
      : [400, 403].includes(err.status) ? 'La API rechazó la solicitud. Revisa tu clave y el modelo en el archivo .env.'
      : 'No se pudo obtener la respuesta. Inténtalo de nuevo.';
    res.status(500).json({ error: mensaje });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Chatbot listo en http://localhost:${PORT}`));
