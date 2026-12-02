#!/usr/bin/env node
/* ============================================================
   CHECK-BORRADORES — el borrador y la lección de la app, iguales
   ------------------------------------------------------------
   Cada lección convertida entra a la app desde su borrador
   (lab/borradores/<id>.js), y el borrador se queda en su sitio:
   lleva los guiones con que el banco de pruebas
   (lab/leccion.html?leccion=<id>&auto=acierta|falla|recupera)
   juega esa lección de punta a punta.

   Esos guiones solo prueban la app si el borrador y la lección
   de js/data/ dicen lo mismo. Este script lo vigila: por cada
   borrador busca en js/data/ la lección con su mismo id y las
   compara campo por campo.

   Un borrador cuya lección todavía no está convertida en la app
   (no tiene `intro`) se avisa y no cuenta como error: está en
   obra. Un borrador sin lección en la app sí es un error.

   Si cambias una lección convertida, cambia las dos copias (o
   cambia el borrador y vuelve a unirlo), y corre de nuevo sus
   tres guiones en el banco.

   Uso:  node tools/check-borradores.js
   Sale con 1 si algún borrador difiere de su lección.
   ============================================================ */
var fs = require('fs');
var path = require('path');

var RAIZ = path.resolve(__dirname, '..');
var DATOS = path.join(RAIZ, 'js', 'data');
var BORRADORES = path.join(RAIZ, 'lab', 'borradores');

/* Corre un archivo de lecciones con una ventana de mentira y devuelve lo
   que le pasó a addLessons. Sirve igual para js/data/ y para un borrador
   (que además deja window.PRUEBA, y aquí no importa). */
function lecciones(ruta) {
  var lista = [];
  var w = { addLessons: function (a) { lista = lista.concat(a); } };
  new Function('window', fs.readFileSync(ruta, 'utf8'))(w);
  return lista;
}

var mal = 0;
function falla(texto) { console.log('  ✗ ' + texto); mal++; }

function difiere(a, b, donde) {
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b) || (a === null) !== (b === null)) {
    falla(donde + ': tipo distinto'); return;
  }
  if (a && typeof a === 'object') {
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.join('|') !== kb.join('|')) falla(donde + ': campos distintos (' + ka.join(',') + ' / ' + kb.join(',') + ')');
    ka.forEach(function (k) { if (k in b) difiere(a[k], b[k], donde + '.' + k); });
    return;
  }
  if (typeof a === 'function') { falla(donde + ': es una función'); return; }
  if (a !== b) falla(donde + ': «' + a + '» ≠ «' + b + '»');
}

/* 1. Las lecciones de la app, por id. */
var deLaApp = {};
fs.readdirSync(DATOS).filter(function (f) { return /^lessons-\d+\.js$/.test(f); }).sort().forEach(function (f) {
  var suyas;
  try { suyas = lecciones(path.join(DATOS, f)); }
  catch (e) { falla('js/data/' + f + ' no se pudo leer: ' + e.message); return; }
  suyas.forEach(function (l) { deLaApp[l.id] = { leccion: l, archivo: 'js/data/' + f }; });
});

/* 2. Cada borrador contra la suya. */
var iguales = 0, enObra = [];
var archivos = fs.existsSync(BORRADORES)
  ? fs.readdirSync(BORRADORES).filter(function (f) { return /\.js$/.test(f); }).sort()
  : [];

archivos.forEach(function (f) {
  var ruta = 'lab/borradores/' + f;
  var suyas;
  try { suyas = lecciones(path.join(BORRADORES, f)); }
  catch (e) { falla(ruta + ' no se pudo leer: ' + e.message); return; }
  if (!suyas.length) { falla(ruta + ' no trae ninguna lección'); return; }
  suyas.forEach(function (b) {
    var a = deLaApp[b.id];
    if (!a) { falla(ruta + ': la app no tiene la lección ' + b.id); return; }
    if (!a.leccion.intro) { enObra.push(b.id); return; }
    var antes = mal;
    difiere(a.leccion, b, b.id);
    if (mal === antes) iguales++;
    else console.log('    (' + a.archivo + ' frente a ' + ruta + ')');
  });
});

if (enObra.length) console.log('· en obra, todavía sin entrar en la app: ' + enObra.join(', '));

if (mal) {
  console.log('\n✗ ' + mal + ' diferencia(s) entre los borradores y la app. Los guiones del banco ya no prueban lo que se publica.');
  process.exit(1);
}
console.log('✓ borradores al día: ' + iguales + ' lección(es) de la app idénticas a su borrador' +
  (archivos.length ? '' : ' (no hay borradores)') + '.');
