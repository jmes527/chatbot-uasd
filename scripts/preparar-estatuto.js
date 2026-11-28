// Convierte el PDF del Estatuto en fragmentos de texto (data/estatuto.json).
// Se ejecuta UNA vez: npm run preparar
const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');

(async () => {
  const pdfPath = path.join(__dirname, '..', 'data', 'estatuto.pdf');
  if (!fs.existsSync(pdfPath)) {
    console.error('Falta data/estatuto.pdf. Descárgalo desde el enlace oficial (ver README).');
    process.exit(1);
  }
  const { text } = await pdf(fs.readFileSync(pdfPath));

  // Limpieza básica del texto
  const limpio = text.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n').trim();

  // 1) Separar por "Artículo N"; 2) cortar los pedazos muy largos
  const partes = limpio.split(/(?=\n\s*Art[íi]culo\s+\d+)/i);
  const MAX = 1500;
  const chunks = [];
  for (const parte of partes) {
    let t = parte.trim();
    while (t.length > MAX) {
      let corte = t.lastIndexOf('. ', MAX);
      if (corte < 500) corte = MAX;
      chunks.push(t.slice(0, corte + 1).trim());
      t = t.slice(corte + 1).trim();
    }
    if (t.length > 40) chunks.push(t);
  }

  fs.writeFileSync(
    path.join(__dirname, '..', 'data', 'estatuto.json'),
    JSON.stringify(chunks.map((texto, id) => ({ id, texto })), null, 2)
  );
  console.log(`Listo: ${chunks.length} fragmentos guardados en data/estatuto.json`);
})();
