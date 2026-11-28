Chatbot del Estatuto Orgánico de la UASD
Documento técnico · Proyecto Final · Laboratorio de Lenguaje de Programación III – Web
Estudiante: Jesús Moisés Encarnación
1. ¿Qué es este proyecto?
Es una aplicación web donde cualquier persona puede hacerle preguntas en lenguaje natural al Estatuto Orgánico de la UASD y recibir respuestas claras, breves y basadas únicamente en ese documento. Por ejemplo, alguien puede preguntar «¿Cuáles son las funciones del Rector?» y el chatbot responde con lo que dice el Estatuto, no con información inventada.
La idea principal es combinar dos cosas: una búsqueda dentro del documento y un modelo de inteligencia artificial que redacta la respuesta usando solo lo que se encontró.
• Código fuente: https://github.com/jmes527/chatbot-uasd
• Aplicación publicada: (https://chatbot-uasd-slks.onrender.com/)
2. Tecnologías utilizadas y por qué
• HTML5, CSS3 y JavaScript: construyen la interfaz que ve el usuario. Se usó JavaScript puro, sin frameworks, para que el código sea fácil de entender y de explicar. El diseño es responsive, así que se adapta a computadoras, tabletas y teléfonos.
• Node.js y Express: forman el servidor (backend). Recibe la pregunta, busca en el Estatuto y se comunica con la inteligencia artificial.
• API de Google Gemini: es el modelo de lenguaje que redacta las respuestas. Se eligió porque tiene capa gratuita.
• pdf-parse: librería que extrae el texto del PDF oficial del Estatuto.
• Git y GitHub: control de versiones y almacenamiento del código.
• Render: servicio donde se publicó la aplicación para que se pueda abrir desde un enlace.
3. Arquitectura del sistema
El sistema tiene dos partes que se comunican: el navegador (lo que ve el usuario) y el servidor (lo que trabaja por detrás).
El recorrido de una pregunta, paso a paso:
1.  El usuario escribe una pregunta o toca una de las preguntas sugeridas.
2.  El navegador envía esa pregunta al servidor, junto con las últimas mensajes de la conversación.
3.  El servidor busca en el Estatuto los 5 fragmentos más relacionados con la pregunta.
4.  El servidor envía esos fragmentos y la pregunta a Gemini, con instrucciones estrictas.
5.  Gemini redacta la respuesta usando solo esos fragmentos.
6.  El servidor devuelve la respuesta al navegador y esta aparece en el chat.
Organización de carpetas:
• server.js: el servidor, la búsqueda y la llamada a la IA.
• scripts/preparar-estatuto.js: convierte el PDF en fragmentos de texto.
• public/: la interfaz (index.html, style.css, app.js).
• data/: el PDF del Estatuto y los fragmentos ya preparados (estatuto.json).
4. Cómo se integró la inteligencia artificial
Un modelo de lenguaje por sí solo no conoce el contenido exacto del Estatuto y podría inventar respuestas. Para evitarlo se usó una técnica llamada RAG (Retrieval-Augmented Generation, o generación aumentada por recuperación). Funciona en tres etapas:
Etapa 1: Preparar el documento (una sola vez). El script toma el PDF, extrae el texto y lo divide en pedazos pequeños, normalmente uno por cada artículo. Quedaron 325 fragmentos guardados en estatuto.json.
Etapa 2: Buscar lo relevante (en cada pregunta). Cuando llega una pregunta, el servidor le quita los acentos, elimina palabras muy comunes («que», «cuáles», «sobre») y reduce cada palabra a su raíz, de modo que «funciones» y «función» coincidan. Luego puntúa cada fragmento según cuántas palabras importantes comparte con la pregunta y qué tan poco comunes son en el documento (una puntuación tipo TF-IDF). Se escogen los 5 fragmentos con mejor puntaje.
Etapa 3: Generar la respuesta. Los fragmentos se envían a Gemini junto con estas reglas:
• Responder solo con la información de los fragmentos.
• Si la respuesta no está, decir que no hay información suficiente.
• Responder en español, de forma breve, y mencionar el artículo cuando sea posible.
Además se configuró una temperatura baja (0.2) para que el modelo sea más preciso y menos creativo.
5. Uso del Estatuto como fuente de información
El Estatuto Orgánico de la UASD es la única fuente del chatbot. Se descargó el PDF oficial y se procesó para que el sistema trabaje con su contenido real. Hay tres protecciones para mantener las respuestas fieles al documento:
• Si la búsqueda no encuentra nada relacionado con la pregunta, el servidor responde «No tengo información suficiente» sin ni siquiera llamar a la IA.
• Las instrucciones obligan al modelo a no usar conocimiento externo.
• Si alguien pregunta algo ajeno al tema (por ejemplo, de deportes), el chatbot indica que solo puede ayudar con el Estatuto. Esto se comprobó con pruebas.
6. Funcionamiento del chatbot
Lo que puede hacer el usuario en la interfaz:
• Escribir preguntas en el campo de texto y enviarlas con el botón.
• Usar 35 preguntas sugeridas, agrupadas en 5 temas: La Universidad, Organización y gobierno, Facultades y Escuelas, Docentes y estudiantes, y Otros temas. Al tocar una, se envía automáticamente.
• Hacer varias preguntas seguidas. El chatbot recuerda los últimos mensajes, así que entiende seguimientos como «¿Y quiénes lo integran?».
• Ver el historial de la conversación, que se guarda en el navegador y se puede borrar con un botón.
• Usarlo desde cualquier dispositivo, porque el diseño se adapta al tamaño de la pantalla.
Manejo de errores y seguridad:
• Si falla la conexión o se agota el límite gratuito de la IA, el usuario ve un mensaje claro en lugar de una pantalla rota.
• Se validan las preguntas (que no estén vacías ni pasen de 500 caracteres).
• La clave de la API se guarda en una variable de entorno y nunca en el código ni en GitHub.
• Los mensajes se muestran como texto plano para evitar inyección de código HTML.
7. Resumen para la exposición
Si hay que explicarlo en una sola frase: es un chatbot que primero busca en el Estatuto y después le pide a la inteligencia artificial que redacte la respuesta usando solo lo encontrado, para que no invente nada.
Puntos clave para recordar:
• Interfaz web responsive con chat, preguntas sugeridas e historial.
• Servidor Node.js + Express que protege la clave de la API.
• Técnica RAG: preparar el documento, buscar fragmentos relevantes, generar la respuesta.
• Respuestas limitadas al Estatuto, con aviso cuando no hay información.
• Publicado en Render y con el código en GitHub.
Posibles preguntas del profesor:
• ¿Por qué no se le pasa todo el PDF a la IA? Porque es muy largo; enviar solo los 5 fragmentos relevantes es más rápido, más barato y más preciso.
• ¿Cómo evitas que invente respuestas? Con las instrucciones estrictas, la temperatura baja y el aviso de «no hay información» cuando la búsqueda no encuentra nada.
• ¿Dónde guardas la clave de la API? En una variable de entorno, no en el código, y el archivo .env está excluido de GitHub.
• ¿Qué mejorarías? Usar embeddings para una búsqueda semántica más inteligente y mostrar los artículos citados junto a cada respuesta.
