/* ==========================================================================
   VERIFICADOR DE RESPALDOS DEL CSS — que un iPhone viejo no pierda colores
   ni tamaños

   La app de iPhone corre desde iOS 15.0, y en la pestaña del navegador hay
   iPhones que se quedaron en iOS 15 o 16. Ese Safari no conoce color-mix()
   (llegó en 16.2) ni las unidades dvh, svh, lvh (15.4) ni las de contenedor
   cqw, cqh… (16). Lo traicionero: una declaración con var() dentro se
   ACEPTA al leer la hoja y FALLA al calcularse, así que la línea de
   respaldo que va antes se pierde también (el fondo queda transparente, el
   texto hereda el color de su padre, la figura se queda sin tamaño). Por
   eso la regla de la casa (css/juegos.css, «El pie de una convertida»):

     1. Todo color-mix( va dentro de un bloque
        @supports (color: color-mix(in srgb, red 50%, blue)) { … }
        y fuera queda un respaldo liso.
     2. Una propiedad personalizada (--algo: …) no lleva dvh, svh, lvh ni
        cq* fuera de un @supports: se acepta siempre al leerse y se lleva
        consigo todo lo que la use.

   Nada de esto se ve en una computadora ni en un teléfono de hoy. Se mira
   sin navegador, en todas las hojas de css/.

   USO
     node tools/check-css-respaldos.js            las hojas de css/
     node tools/check-css-respaldos.js <carpeta>  las de otra carpeta (para
                                                  probar el verificador)
   Sale con 1 y dice archivo:línea de cada falta.
   ========================================================================== */
'use strict';

var fs = require('fs');
var path = require('path');

var carpeta = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, '..', 'css');

var problemas = 0;
function mal(t) { problemas++; console.log('  ✗ ' + t); }
function bien(t) { console.log('  ✓ ' + t); }

function linea(texto, i) { return texto.slice(0, i).split('\n').length; }

/* Quita los comentarios sin mover nada: los cambia por espacios (y deja los
   saltos de línea), así los números de línea siguen valiendo. */
function sinComentarios(t) {
  return t.replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\n]/g, ' '); });
}

/* Recorre la hoja y llama a `cada(decl, inicio, padres)` por cada
   declaración de cada regla de estilo; `padres` son los preámbulos de los
   bloques que la contienen (@media…, @supports…, el selector). */
function recorre(t, cada) {
  var pila = [], ini = 0, i = 0, n = t.length;
  while (i < n) {
    var c = t.charAt(i);
    if (c === '"' || c === "'") {
      var q = c; i++;
      while (i < n && t.charAt(i) !== q) { if (t.charAt(i) === '\\') i++; i++; }
      i++; continue;
    }
    if (c === '(') {
      // lo de entre paréntesis (una url, un var(), una condición) no parte declaraciones
      var d = 1; i++;
      while (i < n && d) {
        var e = t.charAt(i);
        if (e === '"' || e === "'") { var q2 = e; i++; while (i < n && t.charAt(i) !== q2) { if (t.charAt(i) === '\\') i++; i++; } }
        else if (e === '(') d++;
        else if (e === ')') d--;
        i++;
      }
      continue;
    }
    if (c === '{') { pila.push(t.slice(ini, i).trim()); ini = i + 1; }
    else if (c === '}' || c === ';') {
      var trozo = t.slice(ini, i);
      if (pila.length && /\S/.test(trozo) && pila[pila.length - 1].charAt(0) !== '@') {
        cada(trozo, ini, pila.slice());
      }
      if (c === '}') pila.pop();
      ini = i + 1;
    }
    i++;
  }
}

var MEZCLA = /color-mix\s*\(/i;
var UNIDAD_NUEVA = /(?:^|[^\w-])[0-9]*\.?[0-9]+(?:dvh|svh|lvh|dvw|svw|lvw|dvmin|svmin|lvmin|dvmax|svmax|lvmax|cqw|cqh|cqi|cqb|cqmin|cqmax)(?![\w-])/i;

function protegePorMezcla(padres) {
  return padres.some(function (p) { return /^@supports\b/i.test(p) && !/^@supports\s+not\b/i.test(p) && MEZCLA.test(p); });
}
function dentroDeSupports(padres) {
  return padres.some(function (p) { return /^@supports\b/i.test(p) && !/^@supports\s+not\b/i.test(p); });
}

var hojas = [];
try {
  hojas = fs.readdirSync(carpeta).filter(function (f) { return /\.css$/i.test(f); }).sort();
} catch (e) {
  console.log('No se pudo leer ' + carpeta);
  process.exit(1);
}

console.log('Respaldos del CSS para iOS 15 (' + hojas.length + ' hojas en ' + path.relative(process.cwd(), carpeta || '.') + ')');
var mezclas = 0, protegidas = 0, props = 0;
hojas.forEach(function (f) {
  var crudo = fs.readFileSync(path.join(carpeta, f), 'utf8');
  var t = sinComentarios(crudo);
  recorre(t, function (decl, ini, padres) {
    var at = ini + decl.search(/\S/);
    var limpio = decl.trim();
    if (MEZCLA.test(limpio)) {
      mezclas++;
      if (protegePorMezcla(padres)) protegidas++;
      else mal(f + ':' + linea(t, at) + ' usa color-mix() fuera de @supports (color: color-mix(in srgb, red 50%, blue)): «' + limpio.slice(0, 70) + '»');
    }
    if (/^--[\w-]+\s*:/.test(limpio)) {
      var valor = limpio.replace(/^--[\w-]+\s*:/, '');
      if (UNIDAD_NUEVA.test(valor)) {
        props++;
        if (!dentroDeSupports(padres)) mal(f + ':' + linea(t, at) + ' declara ' + limpio.split(':')[0] + ' con dvh/svh/lvh o cq* fuera de un @supports: en iOS 15 se acepta y falla al usarse');
      }
    }
  });
});
if (!problemas) {
  bien(mezclas + ' color-mix(), todos dentro de su @supports');
  bien(props + ' propiedad(es) personalizada(s) con dvh/svh/lvh o cq*, todas dentro de un @supports');
}

console.log(problemas ? '\n' + problemas + ' problema(s).' : '\nTodo en orden.');
process.exit(problemas ? 1 : 0);
