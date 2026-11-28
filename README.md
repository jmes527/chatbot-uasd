# Chatbot del Estatuto Orgánico de la UASD

Aplicación web con IA (Claude) que responde preguntas usando solo el Estatuto Orgánico.

## Cómo ejecutarlo
1. Instala Node.js (versión 18 o superior) desde https://nodejs.org
2. En la carpeta del proyecto: `npm install`
3. Descarga el PDF oficial y guárdalo como `data/estatuto.pdf`:
   https://postgrado.uasd.edu.do/wp-content/uploads/2024/06/ESTATUTO-ORGANICO-UASD.pdf
4. Convierte el PDF en fragmentos: `npm run preparar`
5. Copia `.env.example` a `.env` y pega tu clave de https://console.anthropic.com
6. Inicia: `npm start` y abre http://localhost:3000

## Estructura
- `server.js`: servidor Express + búsqueda de fragmentos + llamada a Claude
- `scripts/preparar-estatuto.js`: extrae el texto del PDF y lo divide por artículos
- `public/`: interfaz (HTML, CSS, JS)
- `data/`: el PDF y los fragmentos generados

## Cómo funciona la IA (para tu documento técnico)
1. El usuario escribe o elige una pregunta.
2. El servidor busca los 5 fragmentos del Estatuto más relacionados (puntuación tipo TF-IDF sobre raíces de palabras).
3. Esos fragmentos se envían a Claude junto con instrucciones estrictas: responder solo con ese contenido y decir cuando no hay información.
4. La respuesta vuelve al navegador y se guarda en el historial (localStorage).
Esta técnica se llama RAG (Retrieval-Augmented Generation) y evita respuestas inventadas.
