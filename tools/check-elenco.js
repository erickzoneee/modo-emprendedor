/* ==========================================================================
   VERIFICADOR DEL ELENCO — los cinco vecinos, sin abrir el navegador

   Los personajes son SVG armado con cadenas en js/elenco/, y sus manías son
   CSS en css/elenco/. Un dibujo roto no da error: se ve un hueco, o media
   cara, o un vecino que no reacciona, y solo lo nota quien llega justo a esa
   lección. Este script pinta a cada quien en todos sus momentos y avisa de lo
   que rompería la pantalla.

   LO QUE COMPRUEBA

   El módulo:
     1. Carga entero —datos.js, dibujo.js, los cinco personajes y escena.js,
        en ese orden— sin errores, y en `window` deja UN solo nombre: Elenco.
        Se ejecuta de verdad, en un contexto aparte donde el objeto global es
        la ventana, así que un `var` suelto fuera de su envoltura se ve.
     2. Los archivos de js/elenco/ son ES5 (sin flechas, let, const ni comilla
        invertida) y ninguno usa Object.assign: para eso está Elenco.viste().
     3. Pedir un vecino que no existe no revienta: no pinta nada.
     4. Cada quien reacciona con momentos que tiene y con gestos que existen.

   Cada personaje, en cada uno de sus momentos:
     5. El dibujo se arma sin error y sus etiquetas cierran.
     6. No lleva `id`, degradados, máscaras, filtros ni url(): el mismo vecino
        se pinta muchas veces en una pantalla y los ids chocarían.
     7. No se coló un NaN, un undefined ni un null, y no pesa de más.
     8. La cara que declara para ese momento existe.

   Las hojas:
     9. css/elenco/base.css: todo selector empieza por .pj y toda animación se
        llama pj-algo. Es lo que le permite vivir junto a las hojas de la app
        (`respira` ya existe en css/iconos.css).
    10. La hoja de cada quien solo toca a su personaje (.pj--<id>), sus
        animaciones se llaman <id>-algo, y toda animación que se usa existe:
        una renombrada a medias deja algo quieto sin avisar.
    11. Ningún bucle va tan rápido que maree.

   Uso:
     node tools/check-elenco.js           los cinco
     node tools/check-elenco.js lupe      solo uno (lo común se revisa siempre)

   Sale con código 1 si algo falla. Hay que volver a correrlo cada vez que se
   toque un personaje.
   ========================================================================== */
'use strict';

var fs = require('fs');
var path = require('path');
var vm = require('vm');

var raiz = path.join(__dirname, '..');
var IDS = ['lupe', 'beto', 'vale', 'mau', 'ramiro'];
var ARCHIVOS = ['datos.js', 'dibujo.js'].concat(IDS.map(function (id) { return id + '.js'; })).concat(['escena.js']);
var GESTOS = ['', 'brinca', 'niega'];
var PESO_MAXIMO = 14000;

var pedido = process.argv[2];
if (pedido && IDS.indexOf(pedido) < 0) {
  console.error('No conozco a «' + pedido + '». Los vecinos son: ' + IDS.join(', ') + '.');
  process.exit(1);
}
var pedidos = pedido ? [pedido] : IDS;

var problemas = 0;
function mal(t) { problemas++; console.log('  ✗ ' + t); }

function leer(rel) { return fs.readFileSync(path.join(raiz, rel), 'utf8'); }
function leerSiHay(rel) {
  try { return leer(rel); } catch (e) { mal('falta ' + rel); return ''; }
}

/* ==========================================================================
   El módulo
   ========================================================================== */

console.log('el módulo');

/* Un contexto aparte cuyo objeto global ES la ventana: lo que un archivo
   deje fuera de su envoltura (un `var`, una función) aparece como propiedad,
   igual que aparecería en `window` dentro del navegador. */
var avisos = [];
var ventana = { console: { warn: function (t) { avisos.push(String(t)); }, log: function () {}, error: function () {} } };
ventana.window = ventana;
vm.createContext(ventana);
var deAntes = Object.keys(ventana);

var cargo = true;
ARCHIVOS.forEach(function (f) {
  if (!cargo) return;
  var rel = 'js/elenco/' + f, src = leerSiHay(rel);
  if (!src) {
    /* si faltaba, leerSiHay ya lo dijo; si está pero vacío, se dice aquí */
    if (fs.existsSync(path.join(raiz, rel))) mal(rel + ' está vacío');
    cargo = false;
    return;
  }
  try {
    vm.runInContext(src, ventana, { filename: rel });
  } catch (e) {
    mal(rel + ' no carga: ' + e.message);
    cargo = false;
  }
});
if (!cargo) {
  console.log('\nNo se pudo cargar el elenco: lo demás no se puede revisar.');
  process.exit(1);
}

var nuevos = Object.keys(ventana).filter(function (k) { return deAntes.indexOf(k) < 0; });
if (nuevos.join(',') !== 'Elenco') {
  mal('en window tendría que quedar un solo nombre nuevo, Elenco, y quedaron: ' + (nuevos.join(', ') || '(ninguno)'));
}
var E = ventana.Elenco;
if (!E) {
  console.log('\nNo existe window.Elenco: lo demás no se puede revisar.');
  process.exit(1);
}

['ids', 'existe', 'nombre', 'momentos', 'persona', 'reaccion', 'gesto', 'viste', 'nodo', 'escena'].forEach(function (k) {
  if (typeof E[k] !== 'function') mal('falta Elenco.' + k + '()');
});
if (!E.CHISPA || !E.CHISPA.hoja || !Array.isArray(E.CHISPA.hoja.acierto) || !Array.isArray(E.CHISPA.hoja.fallo)) {
  mal('Elenco.CHISPA.hoja tiene que traer los títulos del pie: acierto y fallo');
}
if (E.ids && E.ids().join(',') !== IDS.join(',')) {
  mal('Elenco.ids() dice ' + E.ids().join(', ') + ' y aquí se esperaba ' + IDS.join(', ') + ' (si cambió el elenco, cambia también la lista de este verificador)');
}

/* ES5 y sin Object.assign. Se mira el código sin comentarios ni cadenas,
   para que un «let» dentro de una frase no cuente. */
function soloCodigo(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, "''")
    .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');
}
ARCHIVOS.forEach(function (f) {
  var codigo = soloCodigo(leer('js/elenco/' + f));
  if (/=>/.test(codigo)) mal(f + ': hay una función flecha (=>); aquí todo es ES5');
  if (/(^|[^\w$.])(let|const)\s+[A-Za-z_$[{]/.test(codigo)) mal(f + ': hay un let o un const; aquí todo es var');
  if (codigo.indexOf('`') >= 0) mal(f + ': hay una comilla invertida; aquí las cadenas se suman con +');
  if (/\bclass\s+[A-Za-z_$]/.test(codigo)) mal(f + ': hay una class; aquí todo es ES5');
  if (/Object\s*\.\s*assign/.test(codigo)) mal(f + ': usa Object.assign, que no es ES5; para vestir a un personaje está E.viste(id, { … })');
});

/* Un id que no existe —o uno que también es propiedad de cualquier objeto,
   como «constructor»— no pinta nada y no lanza. */
['nadie', 'constructor', '', undefined].forEach(function (id) {
  try {
    if (E.existe(id)) mal('Elenco.existe(' + JSON.stringify(id) + ') dice que sí');
    if (E.persona(id, 'reposo') !== '') mal('Elenco.persona(' + JSON.stringify(id) + ') tendría que devolver una cadena vacía');
    if (E.nombre(id) !== '') mal('Elenco.nombre(' + JSON.stringify(id) + ') tendría que devolver una cadena vacía');
    if (E.momentos(id).length) mal('Elenco.momentos(' + JSON.stringify(id) + ') tendría que venir vacío');
  } catch (e) {
    mal('pedir al vecino ' + JSON.stringify(id) + ' lanza: ' + e.message);
  }
});

/* ==========================================================================
   Las hojas — lo que hace falta para leerlas
   ========================================================================== */

function sinComentarios(css) { return css.replace(/\/\*[\s\S]*?\*\//g, ''); }

function animacionesDefinidas(limpio) {
  var out = [], re = /@keyframes\s+([\w-]+)/g, m;
  while ((m = re.exec(limpio))) out.push(m[1]);
  return out;
}

/* Los selectores de la hoja, uno por uno, sin lo que hay dentro de los
   @keyframes ni la línea del @media. */
function selectores(limpio) {
  var sinKf = limpio.replace(/@keyframes\s+[\w-]+\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  var out = [];
  sinKf.replace(/@media[^{]*\{/g, '').split('}').forEach(function (regla) {
    var cabeza = regla.split('{')[0].replace(/\s+/g, ' ').replace(/^ | $/g, '');
    if (!cabeza) return;
    cabeza.split(',').forEach(function (s) { out.push(s.replace(/^ | $/g, '')); });
  });
  return out;
}

/* Los nombres de animación que la hoja USA, sacados de cada `animation:`.
   Se quita todo lo que no es un nombre: tiempos, curvas, repeticiones. */
var PALABRAS = ['infinite', 'both', 'forwards', 'backwards', 'alternate', 'alternate-reverse', 'reverse', 'normal',
  'none', 'linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out', 'step-start', 'step-end', 'running', 'paused',
  'important', 'inherit', 'initial', 'unset'];
function animacionesUsadas(limpio) {
  var out = [], re = /animation(?:-name)?\s*:\s*([^;}]+)/g, m;
  while ((m = re.exec(limpio))) {
    m[1].replace(/[\w-]+\([^)]*\)/g, ' ').split(/[\s,!]+/).forEach(function (t) {
      if (/^-?[a-zA-Z_][\w-]*$/.test(t) && PALABRAS.indexOf(t) < 0 && out.indexOf(t) < 0) out.push(t);
    });
  }
  return out;
}

function buclesRapidos(limpio, quien) {
  var re = /animation:\s*[\w-]+\s+(\d*\.?\d+)s[^;]*infinite/g, m;
  while ((m = re.exec(limpio))) {
    var seg = parseFloat(m[1]);
    if (seg < 1.2) mal(quien + ': un bucle de ' + seg + ' s es demasiado rápido (marea)');
  }
}

/* ---------- la hoja común ---------- */

var base = sinComentarios(leerSiHay('css/elenco/base.css'));
var deBase = animacionesDefinidas(base);

deBase.forEach(function (n) {
  if (n.indexOf('pj-') !== 0) mal('base.css: @keyframes ' + n + ' debe llamarse pj-' + n + ' (un nombre suelto choca con las hojas de la app)');
});
selectores(base).forEach(function (s) {
  if (!/^\.pj([^\w]|$)/.test(s)) mal('base.css: el selector «' + s + '» no empieza por .pj (tocaría cosas que no son del elenco)');
});
animacionesUsadas(base).forEach(function (n) {
  if (n.indexOf('pj-') !== 0) mal('base.css: usa la animación ' + n + ', que no empieza por pj-');
  else if (deBase.indexOf(n) < 0) mal('base.css: usa la animación ' + n + ', que no está definida');
});
if (!/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/.test(base)) {
  mal('base.css: falta apagar las animaciones con prefers-reduced-motion');
}
buclesRapidos(base, 'base.css');

/* ==========================================================================
   Cada personaje
   ========================================================================== */

function cuenta(s, re) { return (s.match(re) || []).length; }

pedidos.forEach(function (id) {
  console.log(id);
  if (!E.existe(id)) { mal('no existe en ELENCO'); return; }
  var p = E.ELENCO[id];
  if (typeof E.DETALLES[id] !== 'function') { mal('no tiene dibujo: falta DETALLES.' + id + ' en js/elenco/' + id + '.js'); return; }
  var momentos = E.momentos(id);

  momentos.forEach(function (m) {
    var s;
    avisos.length = 0;
    try { s = E.persona(id, m); } catch (e) { mal(m + ': ' + e.message); return; }
    if (!s) { mal(m + ': no se pintó nada' + (avisos.length ? ' (' + avisos.join(' ') + ')' : '')); return; }
    ['g', 'svg', 'text'].forEach(function (tag) {
      var abre = cuenta(s, new RegExp('<' + tag + '[\\s>]', 'g')), cierra = cuenta(s, new RegExp('</' + tag + '>', 'g'));
      if (abre !== cierra) mal(m + ': <' + tag + '> abre ' + abre + ' y cierra ' + cierra);
    });
    if (s.indexOf('momento--' + m + ' ') < 0) mal(m + ': se pintó como otro momento (¿está en `extras`?)');
    if (/\sid="/.test(s)) mal(m + ': hay un id="" (se repetiría en cada copia del personaje)');
    var prohibida = s.match(/<(linearGradient|radialGradient|clipPath|mask|filter|image|use|foreignObject|script|style)\b/);
    if (prohibida) mal(m + ': etiqueta no permitida <' + prohibida[1] + '>');
    if (/NaN|undefined|null|Infinity/.test(s)) mal(m + ': hay un NaN/undefined/null en el dibujo');
    if (/url\(/.test(s)) mal(m + ': hay un url(), que necesita ids');
    if (s.length > PESO_MAXIMO) mal(m + ': el dibujo pesa ' + s.length + ' caracteres (máximo ' + PESO_MAXIMO + ')');
    /* la cara con nombre de ese momento tiene que existir, o se pinta la neutral sin avisar */
    var cara = p.caras && p.caras[m];
    if (!cara) mal(m + ': `caras` no dice qué cara lleva en este momento');
    else if (!E.ANIMOS[cara]) mal(m + ': la cara «' + cara + '» no existe en ANIMOS (dibujo.js)');
  });

  /* cómo reacciona: con momentos que tiene y con gestos que existen */
  [true, false].forEach(function (acerto) {
    var r = E.reaccion(id, acerto), cuando = acerto ? 'al acertar' : 'al fallar';
    if (!r || momentos.indexOf(r.momento) < 0) mal(cuando + ' reacciona con el momento «' + (r && r.momento) + '», que no tiene');
    else if (GESTOS.indexOf(r.gesto) < 0) mal(cuando + ' hace el gesto «' + r.gesto + '», que no existe');
  });
  momentos.forEach(function (m) {
    if (GESTOS.indexOf(E.gesto(id, m)) < 0) mal('en ' + m + ' hace el gesto «' + E.gesto(id, m) + '», que no existe');
  });

  /* el CSS de cada quien solo puede tocar a su personaje */
  var limpio = sinComentarios(leerSiHay('css/elenco/' + id + '.css'));
  var suyas = animacionesDefinidas(limpio);
  suyas.filter(function (n) { return n.indexOf(id + '-') !== 0; }).forEach(function (n) {
    mal('@keyframes ' + n + ' debe llamarse ' + id + '-' + n);
  });
  var propio = new RegExp('^\\.pj--' + id + '(?![\\w-])');
  selectores(limpio).forEach(function (s) {
    if (!propio.test(s)) mal('selector fuera de su personaje: ' + s);
  });
  animacionesUsadas(limpio).forEach(function (n) {
    if (suyas.indexOf(n) < 0 && deBase.indexOf(n) < 0) mal('usa la animación ' + n + ', que no existe ni en su hoja ni en base.css');
  });
  buclesRapidos(limpio, id + '.css');
});

console.log(problemas ? '\n' + problemas + ' problema(s).' : '\nTodo en orden.');
process.exit(problemas ? 1 : 0);
