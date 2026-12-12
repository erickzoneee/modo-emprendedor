/* ==========================================================================
   VERIFICADOR DE LAS VOCES DE LA MISIÓN REAL — sin abrir el navegador

   En la misión real (js/screens/mission.js) el vecino de cada lección
   pregunta con su voz cada paso; las líneas viven en js/data/mision-voces.js
   (window.MISION_VOCES). Una línea mal escrita no da error: sale Chispa en su
   lugar, o el vecino habla con la voz de otro. Este script avisa antes.

   LO QUE COMPRUEBA (docs/plan-interfaz.md, 3.3)
     1. mision-voces.js carga sin errores, es ES5 y deja MISION_VOCES.
     2. Están las 7 misiones del nivel 1 (m1-01 … m1-07) y cada `quien`
        existe en el Elenco (js/elenco/datos.js).
     3. Cada una trae `entrada` y una línea por cada campo de esa misión, y
        ningún key de más: cada key existe en los `fields` de la misión
        (js/data/lessons-1.js). Las líneas no van vacías.
     4. Mau escribe en minúsculas: ni una mayúscula en sus líneas.
     5. Don Ramiro trata de usted: nada de «tú», «tu» ni «te».
     6. La muletilla del vecino (Elenco `habla[]`) sale como mucho una vez
        por línea.
     7. `quien` coincide con el vecino que presenta la lección (intro.con).

   Uso: node tools/check-voces-mision.js   (sale con 1 si algo falla)
   ========================================================================== */
'use strict';

var fs = require('fs');
var path = require('path');
var vm = require('vm');

var RAIZ = path.join(__dirname, '..');
var problemas = 0;
function mal(msg) { problemas++; console.log('  ✗ ' + msg); }
function leer(rel) { return fs.readFileSync(path.join(RAIZ, rel), 'utf8'); }

var ventana = { console: console };
ventana.window = ventana;
ventana.document = { addEventListener: function () {}, createElement: function () { return {}; } };
vm.createContext(ventana);

function carga(rel) {
  try { vm.runInContext(leer(rel), ventana, { filename: rel }); return true; }
  catch (e) { mal(rel + ' no carga: ' + e.message); return false; }
}

console.log('Voces de la misión real (js/data/mision-voces.js)');

/* 1 — carga y ES5 */
var fuente = leer('js/data/mision-voces.js');
var sinComentarios = fuente.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
if (/=>|\blet\s|\bconst\s|`|\bclass\s/.test(sinComentarios)) mal('mision-voces.js no es ES5 (flechas, let, const, clases o comilla invertida)');

carga('js/data/config.js');
carga('js/data/lessons-1.js');
carga('js/elenco/datos.js');
if (!carga('js/data/mision-voces.js')) { console.log('FALLA'); process.exit(1); }

var V = ventana.MISION_VOCES;
var E = ventana.Elenco;
var L = ventana.LESSONS || [];
if (!V || typeof V !== 'object') { mal('mision-voces.js no deja window.MISION_VOCES'); process.exit(1); }
if (!E || typeof E.existe !== 'function') { mal('no se pudo cargar el Elenco'); process.exit(1); }

var porMision = {};
L.forEach(function (l) { if (l && l.mission && l.mission.id) porMision[l.mission.id] = l; });

function texto(s) { return typeof s === 'string' && s.trim().length > 0; }
function cuenta(hay, aguja) {
  var n = 0, i = 0, h = hay.toLowerCase(), a = aguja.toLowerCase();
  while ((i = h.indexOf(a, i)) >= 0) { n++; i += a.length; }
  return n;
}
/* La muletilla sin sus signos: «¿Qué crees?» se cuenta como «qué crees». */
function nucleo(m) { return String(m).replace(/^[¡¿«"\s]+|[!?.…»"\s]+$/g, ''); }

var ESPERADAS = ['m1-01', 'm1-02', 'm1-03', 'm1-04', 'm1-05', 'm1-06', 'm1-07'];
var lineas = 0;

ESPERADAS.forEach(function (id) {
  if (!Object.prototype.hasOwnProperty.call(V, id)) { mal(id + ': falta en MISION_VOCES'); return; }
});

Object.keys(V).forEach(function (id) {
  var v = V[id];
  var l = porMision[id];
  if (!l) { mal(id + ': no es la misión de ninguna lección'); return; }
  if (!v || typeof v !== 'object') { mal(id + ': no es un objeto'); return; }

  /* 2 y 7 — quién habla */
  if (!E.existe(v.quien)) { mal(id + ': «' + v.quien + '» no está en el Elenco'); return; }
  if (l.intro && l.intro.con && l.intro.con !== v.quien) {
    mal(id + ': habla «' + v.quien + '» y la lección ' + l.id + ' la presenta «' + l.intro.con + '»');
  }

  /* 3 — entrada y un key por campo */
  var keys = (l.mission.fields || []).map(function (f) { return f.key; });
  var dichas = [];
  if (!texto(v.entrada)) mal(id + ': falta la entrada');
  else dichas.push(['entrada', v.entrada]);
  var c = v.campos || {};
  Object.keys(c).forEach(function (k) {
    if (keys.indexOf(k) < 0) mal(id + ': el campo «' + k + '» no existe en la misión (' + keys.join(', ') + ')');
    if (!texto(c[k])) mal(id + '.' + k + ': línea vacía');
    else dichas.push([k, c[k]]);
  });
  keys.forEach(function (k) {
    if (!Object.prototype.hasOwnProperty.call(c, k)) mal(id + ': falta la línea del campo «' + k + '»');
  });

  var habla = (E.ELENCO[v.quien] && E.ELENCO[v.quien].habla) || [];
  dichas.forEach(function (par) {
    var donde = id + '.' + par[0], s = par[1];
    lineas++;
    /* 4 — Mau en minúsculas */
    if (v.quien === 'mau' && s !== s.toLowerCase()) mal(donde + ': Mau escribe en minúsculas: «' + s + '»');
    /* 5 — Don Ramiro de usted */
    if (v.quien === 'ramiro' && /(^|[^a-záéíóúñü])(tú|tu|te)([^a-záéíóúñü]|$)/i.test(s)) mal(donde + ': Don Ramiro trata de usted: «' + s + '»');
    /* 6 — la muletilla, una vez como mucho */
    habla.forEach(function (m) {
      var n = nucleo(m);
      if (n && cuenta(s, n) > 1) mal(donde + ': repite su muletilla «' + m + '»');
    });
  });
});

console.log('  ' + Object.keys(V).length + ' misiones · ' + lineas + ' líneas');
if (problemas) { console.log('FALLA: ' + problemas + ' problema(s)'); process.exit(1); }
console.log('OK');
process.exit(0);
