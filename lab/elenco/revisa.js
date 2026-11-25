/* Revisión rápida sin navegador.   Uso:  node lab/_taller/revisa.js [id]
   Junta datos.js + dibujo.js + los personajes, pinta cada momento y avisa de
   lo que rompería la maqueta: errores de JavaScript, etiquetas sin cerrar,
   ids, degradados, números rotos y CSS que se sale de su personaje. */
const fs = require('fs');
const path = require('path');
const aqui = __dirname;
const IDS = ['lupe', 'beto', 'vale', 'mau', 'ramiro'];
const pedidos = process.argv[2] ? [process.argv[2]] : IDS;
const lee = f => fs.readFileSync(path.join(aqui, f), 'utf8');
let problemas = 0;
const mal = t => { problemas++; console.log('  ✗ ' + t); };

let E;
try {
  E = new Function(['datos.js', 'dibujo.js'].concat(IDS.map(i => i + '.js')).map(lee).join('\n') + '\nreturn { ELENCO: ELENCO, persona: persona };')();
} catch (e) {
  console.log('✗ Error de JavaScript al cargar: ' + e.message);
  process.exit(1);
}

for (const id of pedidos) {
  console.log(id);
  const p = E.ELENCO[id];
  if (!p) { mal('no existe en ELENCO'); continue; }
  const momentos = ['reposo', 'acierto', 'fallo', 'sorpresa'].concat(p.extras || []);
  for (const m of momentos) {
    let s;
    try { s = E.persona(id, m); } catch (e) { mal(m + ': ' + e.message); continue; }
    const cuenta = re => (s.match(re) || []).length;
    for (const tag of ['g', 'svg', 'text']) {
      const abre = cuenta(new RegExp('<' + tag + '[\\s>]', 'g')), cierra = cuenta(new RegExp('</' + tag + '>', 'g'));
      if (abre !== cierra) mal(m + ': <' + tag + '> abre ' + abre + ' y cierra ' + cierra);
    }
    if (/\sid="/.test(s)) mal(m + ': hay un id="" (se repetiría en cada copia del personaje)');
    const prohibida = s.match(/<(linearGradient|radialGradient|clipPath|mask|filter|image|use|foreignObject|script|style)\b/);
    if (prohibida) mal(m + ': etiqueta no permitida <' + prohibida[1] + '>');
    if (/NaN|undefined|null|Infinity/.test(s)) mal(m + ': hay un NaN/undefined/null en el dibujo');
    if (/url\(/.test(s)) mal(m + ': hay un url(), que necesita ids');
    if (s.length > 14000) mal(m + ': el dibujo pesa ' + s.length + ' caracteres (máximo 14000)');
  }
  /* el CSS de cada quien solo puede tocar a su personaje */
  let css = '';
  try { css = lee(id + '.css'); } catch (e) { mal('falta ' + id + '.css'); }
  const limpio = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const nombres = [...limpio.matchAll(/@keyframes\s+([\w-]+)/g)].map(x => x[1]);
  nombres.filter(n => !n.startsWith(id + '-')).forEach(n => mal('@keyframes ' + n + ' debe llamarse ' + id + '-' + n));
  const sinKf = limpio.replace(/@keyframes\s+[\w-]+\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  const reglas = sinKf.replace(/@media[^{]*\{/g, '').split('}').map(r => r.split('{')[0].trim()).filter(Boolean);
  reglas.forEach(sel => sel.split(',').forEach(u => {
    if (!u.trim().startsWith('.pj--' + id)) mal('selector fuera de su personaje: ' + u.trim());
  }));
  if (/\banimation\b[^;]*\b(\d*\.?\d+)s/.test(limpio)) {
    [...limpio.matchAll(/animation:\s*[\w-]+\s+(\d*\.?\d+)s[^;]*infinite/g)].forEach(x => {
      const seg = parseFloat(x[1]);
      if (seg < 1.2) mal('un bucle de ' + seg + ' s es demasiado rápido (marea)');
    });
  }
}
console.log(problemas ? '\n' + problemas + ' problema(s).' : '\nTodo en orden.');
process.exit(problemas ? 1 : 0);
