/* ==========================================================================
   VERIFICADOR DE LOS JUEGOS — el código de los ocho juegos y sus altas

   Un juego que falta no da error: la lección pinta «Este ejercicio no cargó»
   y sigue. Una clase sin dibujar tampoco: se ve un botón desnudo. Y un juego
   que se registrara con `sinVida` se regalaría a sí mismo no costar vidas
   sin que nadie lo decidiera. Nada de eso lo ve quien abre la app en su
   computadora con todo en caché: lo ve quien llega a esa lección. Este
   script lo mira sin abrir navegador (docs/plan-lecciones-juego.md, 9.2).

   LO QUE COMPRUEBA

     1. Cada tipo nuevo tiene su juego, y sus altas: js/juegos/<tipo>.js
        existe y llama a Juegos.registrar('<tipo>', …); index.html lo carga
        detrás de js/screens/lesson.js y antes de js/app.js; está en el
        PRECACHE de sw.js y en las pantallas de contenido de check-gratis.js.
        Todo tipo que usen los datos —las 50 lecciones, las de prueba y los
        borradores— tiene quien lo corra. Y la ropa es una sola hoja,
        css/juegos.css, cargada detrás de components.css, screens.css y las
        seis del elenco.
     2. Los juegos están limpios. ES5 (sin flechas, let, const, comilla
        invertida ni class con nombre). La primera línea de su envoltura es
        la guarda de 3.1. Cargados en un window de mentira no dejan ni un
        nombre nuevo, y sin window.Juegos no hacen nada ni lanzan. No nombran
        Engine, Store, Venture ni Impulso: lo que cuesta algo lo decide la
        lección.
     3. Solo voz y elige registran con opciones, y las dos llevan sinVida y
        sinNota. Es la tabla JUEGOS de aquí abajo, escrita a mano.
     4. Toda clase jg- y lesson- que escribe un juego está dibujada en
        css/juegos.css; la hoja respeta prefers-reduced-motion y sus
        animaciones se llaman jg-algo; y lo que se toca mide 44 px de alto:
        los botones de los juegos, las piezas de hoy que se arreglaron (el
        hueco de «ordenar», el de «completar», los «−» y «+» del deslizador
        y el altavoz de la consigna) y el pulgar del regateo.
     5. Toda imagen que nombren los juegos, el elenco o lesson.js existe y
        está en el PRECACHE: check-precache.js solo mira .js y .css.

   CÓMO MIDE LOS 44 PX
   Para cada cosa que se toca se toman sus clases tal como las escribe el
   código y se buscan en components.css, captura.css, screens.css y
   juegos.css todas las reglas que le aplican. Gana la de más fuerza y, a
   igual fuerza, la que va después: la cascada de verdad, en pequeño. Se
   mide dos veces, sin y con las reglas de dentro de un @media, y vale la
   peor. Las reglas que dependen de un antepasado (#phone[data-screen=…],
   .q-head-row) se cuentan como si aplicaran, que es lo que pasa dentro de
   la lección. Así no da verde un botón con `btn--sm` (40 px) ni un `.range`
   de 12 px que nadie agrandó.

   Uso:
     node tools/check-juegos.js
     node tools/check-juegos.js --detalle    además, cuánto mide cada cosa que se toca y qué regla lo decide

   Sale con código 1 si algo no cuadra. Hay que correrlo cada vez que se
   toque un juego, css/juegos.css, index.html o sw.js.
   ========================================================================== */
'use strict';

var fs = require('fs');
var path = require('path');
var vm = require('vm');

var raiz = path.join(__dirname, '..');
var DETALLE = process.argv.indexOf('--detalle') >= 0;

/* La tabla. Un juego nuevo se añade aquí a mano, con sus opciones de
   registro. `null` quiere decir «registra sin opciones»: es lo normal.
   Solo dos tipos no cuestan vida ni entran en la nota, y lo dice esta
   tabla, no el archivo del juego (plan, 3.1). */
var JUEGOS = {
  error:   null,
  arma:    null,
  numero:  null,
  desliza: null,
  chat:    null,
  voz:     { sinVida: true, sinNota: true },
  regateo: null,
  elige:   { sinVida: true, sinNota: true }
};
var TIPOS = Object.keys(JUEGOS);

/* Los nueve tipos de hoy los corre la propia lección (lesson.js, DE_HOY). */
var DE_HOY = ['quiz', 'tf', 'multi', 'order', 'match', 'fill', 'slider', 'sim', 'write'];

var ELENCO_CSS = ['base', 'lupe', 'beto', 'vale', 'mau', 'ramiro'];
var MINIMO = 44;

/* Las clases jg- que un juego escribe sin que css/juegos.css las vista:
   nombran una pieza para encontrarla o para leer el código, no para
   pintarla. Es una lista cerrada y escrita a mano, como JUEGOS: una clase
   que se escriba sin estar dibujada ni aquí falla, una de aquí que ya no se
   escriba falla, y una de aquí que ya esté dibujada también (sobra en la
   lista). Si una de estas necesita ropa, se le da en css/juegos.css y se
   quita de aquí. */
var GANCHOS = {
  'jg-num__valor':       'numero: la cifra dentro del hueco; la viste .jg-num__marcador, que la envuelve',
  'jg-lado__t':          'desliza: el texto de cada botón de lado; lo viste .jg-lado',
  'jg-desliza__emo':     'desliza: el emoji de cada fila corregida; va en línea con el texto',
  'jg-voz':              'voz: la raíz del juego; la compone .col, de components.css',
  'jg-voz__parte-t':     'voz: el texto de cada parte de la frase; lo viste .jg-voz__parte',
  'jg-voz__mic-t':       'voz: la etiqueta del micrófono; la viste .jg-voz__mic',
  'jg-voz__ya-t':        'voz: el texto de «Ya la dije»; voz.js lo busca para cambiarlo',
  'jg-regateo__banda-t': 'regateo: el texto de la banda; lo viste .jg-regateo__banda',
  'jg-regateo__paso':    'regateo: los «−» y «+»; los viste .lesson-paso, el del motor'
};

var problemas = 0;
function mal(t) { problemas++; console.log('  ✗ ' + t); }
function bien(t) { console.log('  ✓ ' + t); }

function leer(rel) { return fs.readFileSync(path.join(raiz, rel), 'utf8'); }
function existe(rel) { return fs.existsSync(path.join(raiz, rel)); }
function leerSiHay(rel) {
  try { return leer(rel); } catch (e) { mal('falta ' + rel); return ''; }
}

/* El código sin comentarios. Las cadenas se quedan: de ahí salen las clases.
   Un comentario largo se cambia por sus mismos saltos de línea, para que
   los números de línea de los avisos sigan siendo los del archivo. */
function sinComentarios(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\n]/g, ' '); })
    .replace(/(^|[^:\\'"])\/\/[^\n]*/g, '$1');
}
/* Y sin cadenas, para que un «let» o un «Store» dentro de una frase no cuente. */
function soloCodigo(src) {
  return sinComentarios(src).replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, "''");
}
/* Las cadenas de un código sin comentarios, con lo que llevan justo delante. */
function cadenas(src) {
  var out = [], re = /'((?:\\.|[^'\\\n])*)'|"((?:\\.|[^"\\\n])*)"/g, m;
  while ((m = re.exec(src))) {
    out.push({ texto: m[1] != null ? m[1] : m[2], antes: src.slice(Math.max(0, m.index - 40), m.index), en: m.index });
  }
  return out;
}
function linea(src, i) { return src.slice(0, i).split('\n').length; }

/* Lo que carga index.html, en orden y sin lo que esté comentado. */
function cargaIndex() {
  var html = leer('index.html').replace(/<!--[\s\S]*?-->/g, '');
  var scripts = [], hojas = [], re = /<script[^>]+src="([^"]+)"|<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g, m;
  while ((m = re.exec(html))) {
    if (m[1]) scripts.push(m[1]); else hojas.push(m[2]);
  }
  return { scripts: scripts, hojas: hojas };
}

/* Las rutas del PRECACHE, como las lee check-precache.js. */
function precache() {
  var bloque = /var PRECACHE = \[([\s\S]*?)\];/.exec(leer('sw.js'));
  if (!bloque) { mal('no encontré el arreglo PRECACHE en sw.js'); return []; }
  var out = [], re = /'([^']+)'/g, m;
  while ((m = re.exec(bloque[1]))) out.push(m[1]);
  return out;
}

var index = cargaIndex();
var enSW = precache();

/* ==========================================================================
   1 · Cada tipo nuevo tiene su juego, y sus altas
   ========================================================================== */

console.log('1 · cada tipo tiene su juego y sus altas');

var enCarpeta = fs.readdirSync(path.join(raiz, 'js/juegos')).filter(function (f) { return /\.js$/.test(f); })
  .map(function (f) { return f.replace(/\.js$/, ''); });
enCarpeta.forEach(function (t) {
  if (TIPOS.indexOf(t) < 0) mal('js/juegos/' + t + '.js no está en la tabla JUEGOS de este verificador: añádelo, con sus opciones de registro');
});
TIPOS.forEach(function (t) {
  if (enCarpeta.indexOf(t) < 0) mal('el tipo «' + t + '» no tiene juego: falta js/juegos/' + t + '.js');
});

/* La lista de tipos nuevos de check-lecciones.js y la de aquí son la misma. */
(function () {
  var m = /var TIPOS_NUEVOS = \[([^\]]*)\]/.exec(leerSiHay('tools/check-lecciones.js'));
  if (!m) { mal('no encontré TIPOS_NUEVOS en tools/check-lecciones.js'); return; }
  var suyos = (m[1].match(/'[^']+'/g) || []).map(function (s) { return s.slice(1, -1); });
  suyos.forEach(function (t) { if (TIPOS.indexOf(t) < 0) mal('check-lecciones.js acepta el tipo «' + t + '» y aquí no hay juego para él'); });
  TIPOS.forEach(function (t) { if (suyos.indexOf(t) < 0) mal('aquí hay un juego «' + t + '» que check-lecciones.js no acepta en los datos'); });
})();

var posLesson = index.scripts.indexOf('js/screens/lesson.js');
var posApp = index.scripts.indexOf('js/app.js');
if (posLesson < 0) mal('index.html no carga js/screens/lesson.js');
if (posApp < 0) mal('index.html no carga js/app.js');

var gratis = leerSiHay('tools/check-gratis.js');
var bloqueGratis = (/var PANTALLAS_DE_CONTENIDO = \{([\s\S]*?)\};/.exec(gratis) || [])[1] || '';
if (!bloqueGratis) mal('no encontré PANTALLAS_DE_CONTENIDO en tools/check-gratis.js');

TIPOS.forEach(function (t) {
  var rel = 'js/juegos/' + t + '.js';
  if (!existe(rel)) return;
  var codigo = sinComentarios(leer(rel));
  var llamadas = codigo.match(/Juegos\s*\.\s*registrar\s*\(\s*['"]([^'"]*)['"]/g) || [];
  if (!llamadas.length) mal(rel + ' no llama a Juegos.registrar(\'' + t + '\', …)');
  else if (llamadas.length > 1) mal(rel + ' llama ' + llamadas.length + ' veces a Juegos.registrar: un archivo, un juego');
  else if (llamadas[0].indexOf("'" + t + "'") < 0 && llamadas[0].indexOf('"' + t + '"') < 0) mal(rel + ' se registra con otro tipo: ' + llamadas[0]);

  var veces = index.scripts.filter(function (s) { return s === rel; }).length;
  var pos = index.scripts.indexOf(rel);
  if (!veces) mal('index.html no carga ' + rel + ': las lecciones que lo usen pintarán «Este ejercicio no cargó»');
  else if (veces > 1) mal('index.html carga ' + rel + ' ' + veces + ' veces');
  else if (posLesson >= 0 && pos < posLesson) mal('index.html carga ' + rel + ' antes de js/screens/lesson.js: window.Juegos todavía no existe y el juego no se registra');
  else if (posApp >= 0 && pos > posApp) mal('index.html carga ' + rel + ' después de js/app.js');

  if (enSW.indexOf('./' + rel) < 0) mal(rel + ' no está en el PRECACHE de sw.js: sin conexión, ese juego no carga');
  if (bloqueGratis && bloqueGratis.indexOf("'" + rel + "'") < 0) mal(rel + ' no está en PANTALLAS_DE_CONTENIDO de tools/check-gratis.js (un juego no consulta Impulso, y ese verificador lo vigila)');
});

/* La ropa: una sola hoja, y detrás de las que pisa. */
(function () {
  var hojas = index.hojas;
  var pos = hojas.indexOf('css/juegos.css');
  if (pos < 0) { mal('index.html no carga css/juegos.css: los juegos salen sin ropa y los arreglos de las 50 lecciones no llegan'); }
  else {
    ['css/components.css', 'css/screens.css'].concat(ELENCO_CSS.map(function (n) { return 'css/elenco/' + n + '.css'; }))
      .forEach(function (h) {
        var p = hojas.indexOf(h);
        if (p < 0) mal('index.html no carga ' + h);
        else if (p > pos) mal('index.html carga ' + h + ' detrás de css/juegos.css, y varias reglas de juegos.css ganan solo por ir después');
      });
  }
  if (enSW.indexOf('./css/juegos.css') < 0) mal('css/juegos.css no está en el PRECACHE de sw.js');
  if (existe('css/juegos')) mal('existe la carpeta css/juegos/: la ropa de los juegos va dentro de css/juegos.css, bajo su rótulo');
  hojas.forEach(function (h) {
    if (/^css\/juegos\/./.test(h)) mal('index.html carga ' + h + ': la ropa de los juegos va dentro de css/juegos.css');
  });
})();

/* Todo tipo que usen los datos tiene quien lo corra. Se ejecutan como lo
   hacen check-gratis.js y check-lecciones.js: un window de mentira donde
   addLessons solo apunta. */
(function () {
  function corre(archivos, conConfig) {
    var ventana = { LESSONS: [] };
    ventana.addLessons = function (arr) { ventana.LESSONS.push.apply(ventana.LESSONS, arr || []); };
    var origen = [];
    archivos.forEach(function (rel) {
      var antes = ventana.LESSONS.length;
      try { new Function('window', leer(rel))(ventana); }
      catch (e) { mal(rel + ' no se pudo ejecutar: ' + e.message); return; }
      for (var i = antes; i < ventana.LESSONS.length; i++) origen[i] = rel;
    });
    if (conConfig && !ventana.LESSONS.length) mal('los datos de las lecciones salieron vacíos');
    return ventana.LESSONS.map(function (l, i) { return { leccion: l, archivo: origen[i] }; });
  }
  var app = ['js/data/lessons-1.js', 'js/data/lessons-2.js', 'js/data/lessons-3.js', 'js/data/lessons-4.js',
             'js/data/lessons-5.js', 'js/data/lessons-6.js', 'js/data/lessons-7.js', 'js/data/lessons-8.js'];
  function carpeta(rel) {
    if (!existe(rel)) return [];
    return fs.readdirSync(path.join(raiz, rel)).filter(function (f) { return /\.js$/.test(f); })
      .map(function (f) { return rel + '/' + f; });
  }
  var todas = corre(app, true).concat(corre(carpeta('lab/pruebas').concat(carpeta('lab/borradores')), false));
  var usados = {};
  todas.forEach(function (x) {
    var l = x.leccion;
    if (!l || typeof l !== 'object') return;
    (l.steps || []).forEach(function (st, n) {
      var t = st && st.type;
      if (DE_HOY.indexOf(t) >= 0) return;
      if (TIPOS.indexOf(t) >= 0) { usados[t] = true; return; }
      mal(x.archivo + ', ' + l.id + ', ejercicio ' + (n + 1) + ': el tipo «' + t + '» no lo corre nadie (ni la lección ni un juego)');
    });
  });
  bien(todas.length + ' lecciones leídas; tipos nuevos en uso: ' + (Object.keys(usados).join(', ') || 'ninguno'));
})();

/* ==========================================================================
   2 y 3 · Los juegos están limpios, y solo dos registran con opciones
   ========================================================================== */

console.log('2 · los juegos están limpios · 3 · sus opciones de registro');
var antesDe2 = problemas;

var GUARDA = /^\s*\(\s*function\s*\(\s*w\b[^)]*\)\s*\{\s*(['"])use strict\1\s*;?\s*if\s*\(\s*!\s*w\.Juegos\s*\|\|\s*!\s*w\.UI\s*\)\s*return\s*;/;

function ventanaDeMentira(conJuegos, registros) {
  function nada() { return null; }
  var ventana = {
    console: { log: nada, warn: nada, error: nada, info: nada },
    document: { createElement: nada, createElementNS: nada, getElementById: nada, addEventListener: nada },
    navigator: {},
    setTimeout: nada, clearTimeout: nada, setInterval: nada, clearInterval: nada,
    UI: { el: nada, qs: nada, qsa: function () { return []; }, shuffle: function (a) { return a; } }
  };
  ventana.window = ventana;
  if (conJuegos) {
    ventana.Juegos = {
      registrar: function (tipo, crea, opciones) {
        registros.push({ tipo: tipo, crea: crea, opciones: opciones, n: arguments.length });
        return true;
      },
      tiene: function () { return false; },
      tipos: function () { return []; }
    };
  }
  return ventana;
}

TIPOS.forEach(function (t) {
  var rel = 'js/juegos/' + t + '.js';
  if (!existe(rel)) return;
  var src = leer(rel);
  var codigo = soloCodigo(src);

  if (/=>/.test(codigo)) mal(rel + ': hay una función flecha (=>); aquí todo es ES5');
  if (/(^|[^\w$.])(let|const)\s+[A-Za-z_$[{]/.test(codigo)) mal(rel + ': hay un let o un const; aquí todo es var');
  if (codigo.indexOf('`') >= 0) mal(rel + ': hay una comilla invertida; aquí las cadenas se suman con +');
  if (/\bclass\s+[A-Za-z_$]/.test(codigo)) mal(rel + ': hay una class; aquí todo es ES5');

  if (!GUARDA.test(sinComentarios(src).replace(/^\s+/, ''))) {
    mal(rel + ': la primera línea de la envoltura tiene que ser la guarda, if (!w.Juegos || !w.UI) return; (plan, 3.1)');
  }

  /* Lo que cuesta algo lo decide la lección. Se mira el código con sus
     cadenas, sin los comentarios: un window['Store'] también cuenta. */
  var limpio = sinComentarios(src);
  ['Engine', 'Store', 'Venture'].forEach(function (n) {
    var m = new RegExp('\\b' + n + '\\b').exec(limpio);
    if (m) mal(rel + ':' + linea(limpio, m.index) + ' nombra ' + n + ': un juego no quita vidas, ni da puntos, ni guarda por su cuenta');
  });
  var imp = /Impulso/.exec(limpio);
  if (imp) mal(rel + ':' + linea(limpio, imp.index) + ' nombra Impulso: un juego es igual para quien paga y para quien no');

  /* Cargado de verdad, con un window de mentira cuyo objeto global ES la
     ventana: un var suelto fuera de la envoltura aparecería como nombre nuevo. */
  var registros = [];
  var ventana = ventanaDeMentira(true, registros);
  vm.createContext(ventana);
  var deAntes = Object.keys(ventana);
  try {
    vm.runInContext(src, ventana, { filename: rel });
  } catch (e) {
    mal(rel + ' no carga en un window de mentira: ' + e.message);
    return;
  }
  var nuevos = Object.keys(ventana).filter(function (k) { return deAntes.indexOf(k) < 0; });
  if (nuevos.length) mal(rel + ' deja nombres nuevos en window: ' + nuevos.join(', '));

  if (registros.length !== 1) { mal(rel + ' se registró ' + registros.length + ' veces al cargarse (tendría que ser una)'); return; }
  var r = registros[0];
  if (r.tipo !== t) mal(rel + ' se registró como «' + r.tipo + '»');
  if (typeof r.crea !== 'function') mal(rel + ' se registró sin la función que construye el juego');

  var quiere = JUEGOS[t];
  if (!quiere) {
    if (r.n > 2 || r.opciones !== undefined) {
      mal(rel + ' se registra con opciones (' + JSON.stringify(r.opciones) + '): solo voz y elige registran con { sinVida: true, sinNota: true }. ' +
        'Si este tipo de verdad no cuesta vida, se decide en el plan y se cambia la tabla JUEGOS de este verificador');
    }
  } else {
    var o = r.opciones;
    var claves = (o && typeof o === 'object') ? Object.keys(o).sort().join(',') : '';
    if (!o || o.sinVida !== true || o.sinNota !== true || claves !== 'sinNota,sinVida') {
      mal(rel + ' tiene que registrarse con { sinVida: true, sinNota: true }, las dos y nada más, y se registra con ' + JSON.stringify(o));
    }
  }

  /* La guarda funciona: con el lesson.js viejo de la caché no hay
     window.Juegos, y el juego no hace nada ni deja nada. */
  var sinNada = ventanaDeMentira(false, []);
  vm.createContext(sinNada);
  var antes2 = Object.keys(sinNada);
  try {
    vm.runInContext(src, sinNada, { filename: rel });
    var dejo = Object.keys(sinNada).filter(function (k) { return antes2.indexOf(k) < 0; });
    if (dejo.length) mal(rel + ' sin window.Juegos deja nombres en window: ' + dejo.join(', '));
  } catch (e) {
    mal(rel + ' lanza si no hay window.Juegos (un lesson.js viejo de la caché): ' + e.message);
  }
});

if (problemas === antesDe2) bien(TIPOS.length + ' juegos en ES5, con su guarda, sin nombres nuevos y con las opciones de la tabla');

/* ==========================================================================
   4 · Lo que se escribe está dibujado, y lo que se toca mide 44 px
   ========================================================================== */

console.log('4 · las clases, el movimiento y los 44 px');
var antesDe4 = problemas;

function sinComentariosCSS(css) { return css.replace(/\/\*[\s\S]*?\*\//g, ''); }

/* Una hoja, regla por regla: { sels, decls, media, orden }. Los @keyframes
   se saltan; un @media o un @supports pasa su condición a lo de dentro. */
var ORDEN = 0;
function reglasDe(css, hoja) {
  var out = [];
  function bloque(texto, media) {
    var i = 0;
    while (i < texto.length) {
      var abre = texto.indexOf('{', i);
      if (abre < 0) break;
      var cabeza = texto.slice(i, abre).replace(/\s+/g, ' ').replace(/^ | $/g, '');
      var nivel = 1, j = abre + 1;
      while (j < texto.length && nivel) {
        if (texto[j] === '{') nivel++;
        else if (texto[j] === '}') nivel--;
        j++;
      }
      var dentro = texto.slice(abre + 1, j - 1);
      if (/^@keyframes/.test(cabeza)) { /* nada */ }
      else if (/^@(media|supports)/.test(cabeza)) bloque(dentro, (media ? media + ' and ' : '') + cabeza);
      else if (cabeza && cabeza[0] !== '@') {
        var decls = {};
        dentro.split(';').forEach(function (d) {
          var k = d.indexOf(':');
          if (k < 0) return;
          var prop = d.slice(0, k).replace(/\s+/g, '').toLowerCase();
          var valor = d.slice(k + 1).replace(/\s+/g, ' ').replace(/^ | $/g, '');
          decls[prop] = valor;
        });
        out.push({ sels: cabeza.split(',').map(function (s) { return s.replace(/^ | $/g, ''); }), decls: decls, media: media, orden: ORDEN++, hoja: hoja });
      }
      i = j;
    }
  }
  bloque(sinComentariosCSS(css), null);
  return out;
}

var cssJuegos = leerSiHay('css/juegos.css');
var limpioJuegos = sinComentariosCSS(cssJuegos);
var REGLAS = [];
/* El kit del molde videojuego también viste lo que se toca (la carta gorda
   de elige, plan 13.4): sus reglas cuentan al medir. */
['css/components.css', 'css/captura.css', 'css/screens.css', 'css/vj-kit.css'].forEach(function (h) {
  REGLAS = REGLAS.concat(reglasDe(leerSiHay(h), h));
});
var reglasJuegos = reglasDe(cssJuegos, 'css/juegos.css');
REGLAS = REGLAS.concat(reglasJuegos);

/* Las clases que dibuja css/juegos.css. */
var dibujadas = {};
reglasJuegos.forEach(function (r) {
  r.sels.forEach(function (s) {
    (s.match(/\.-?[_a-zA-Z][\w-]*/g) || []).forEach(function (c) { dibujadas[c.slice(1)] = true; });
  });
});

/* Las clases jg- y lesson- que escribe un archivo: de sus cadenas, salvo las
   que son un id (getElementById('lesson-foot') no es una clase). Una que
   acaba en - o en _ es un prefijo al que el código le suma algo
   ('jg-lado--' + lado): basta con que haya alguna dibujada que empiece así. */
function clasesEscritas(src) {
  var out = [];
  cadenas(sinComentarios(src)).forEach(function (c) {
    if (/(getElementById\s*\(\s*|\bid\s*:\s*|\.id\s*=\s*)$/.test(c.antes)) return;
    var re = /(^|[\s.])((?:jg|lesson)-[\w-]*)/g, m;
    while ((m = re.exec(c.texto))) out.push(m[2]);
  });
  return out;
}

var ganchosVistos = {};
TIPOS.forEach(function (t) {
  var rel = 'js/juegos/' + t + '.js';
  if (!existe(rel)) return;
  var vistas = {};
  clasesEscritas(leer(rel)).forEach(function (c) {
    if (vistas[c]) return;
    vistas[c] = true;
    var prefijo = /[-_]$/.test(c);
    var ok = prefijo
      ? Object.keys(dibujadas).some(function (d) { return d.indexOf(c) === 0 && d.length > c.length; })
      : !!dibujadas[c];
    if (GANCHOS[c]) {
      ganchosVistos[c] = true;
      if (ok) mal('la clase «' + c + '» ya está dibujada en css/juegos.css: quítala de GANCHOS en este verificador');
      return;
    }
    if (!ok) mal(rel + ' escribe la clase «' + c + (prefijo ? '…' : '') + '» y no está dibujada en css/juegos.css ' +
      '(si solo sirve para encontrar la pieza, va en GANCHOS de este verificador, con su porqué)');
  });
});
Object.keys(GANCHOS).forEach(function (c) {
  if (!ganchosVistos[c]) mal('GANCHOS nombra «' + c + '», que ya no escribe ningún juego: quítala de la lista');
});

/* El movimiento. */
(function () {
  var definidas = [], re = /@keyframes\s+([\w-]+)/g, m;
  while ((m = re.exec(limpioJuegos))) definidas.push(m[1]);
  definidas.forEach(function (n) {
    if (!/^(jg|lesson)-/.test(n)) mal('css/juegos.css: @keyframes ' + n + ' tiene que llamarse jg-algo (un nombre suelto choca con las hojas de la app)');
  });
  var usa = /animation(?:-name)?\s*:/.test(limpioJuegos);
  if ((usa || definidas.length) && !/prefers-reduced-motion/.test(limpioJuegos)) {
    mal('css/juegos.css anima y no dice nada de prefers-reduced-motion');
  }
  var PALABRAS = ['infinite', 'both', 'forwards', 'backwards', 'alternate', 'alternate-reverse', 'reverse', 'normal',
    'none', 'linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out', 'step-start', 'step-end', 'running', 'paused',
    'important', 'inherit', 'initial', 'unset'];
  var ru = /animation(?:-name)?\s*:\s*([^;}]+)/g;
  while ((m = ru.exec(limpioJuegos))) {
    m[1].replace(/[\w-]+\([^)]*\)/g, ' ').split(/[\s,!]+/).forEach(function (n) {
      if (/^-?[a-zA-Z_][\w-]*$/.test(n) && PALABRAS.indexOf(n) < 0 && definidas.indexOf(n) < 0) {
        mal('css/juegos.css usa la animación ' + n + ', que no está definida en esa hoja');
      }
    });
  }
})();

/* ---------- La cascada, en pequeño ---------- */

/* Los trozos de un selector, y el último: lo que de verdad se pinta. Los
   corchetes se vacían antes, para que un espacio dentro de uno no parta. */
function trozos(sel) {
  return sel.replace(/\[[^\]]*\]/g, '[]').replace(/^\s+|\s+$/g, '').split(/\s*[>+~]\s*|\s+/);
}
function sujeto(sel) {
  var p = trozos(sel);
  return p[p.length - 1];
}
/* Los antepasados que siempre están: la pantalla de la lección. */
var SIEMPRE = ['#phone[]', 'html', 'body', ':root'];
function fuerza(sel) {
  var s = sel.replace(/\[[^\]]*\]/g, '[]');
  var ids = (s.match(/#[\w-]+/g) || []).length;
  var clases = (s.match(/\.[\w-]+|\[\]|:(?!:)[\w-]+/g) || []).length;
  var tipos = (s.replace(/[.#:][\w-]+|\[\]/g, ' ').match(/(^|[\s>+~])[a-zA-Z][\w-]*/g) || []).length;
  return ids * 10000 + clases * 100 + tipos;
}
/* ¿Le aplica esta regla a un elemento con estas clases y esta etiqueta?
   Con `seguro`, solo si lo que pide de los antepasados se cumple siempre:
   la pantalla de la lección, o los que la propia pieza declara (el altavoz
   vive siempre dentro de .q-head-row). Sin `seguro` cuentan todas, también
   las que solo valen en una convertida o en una variante del juego. */
function aplica(sel, cosa, pseudo, seguro) {
  var clases = cosa.clases, etiqueta = cosa.etiqueta;
  if (seguro) {
    var suyos = (cosa.ancestros || []).map(function (c) { return '.' + c; });
    var ok = trozos(sel).slice(0, -1).every(function (a) { return SIEMPRE.indexOf(a) >= 0 || suyos.indexOf(a) >= 0; });
    if (!ok) return false;
  }
  if (pseudo) { if (sel.indexOf(pseudo) < 0) return false; }
  else if (sel.indexOf('::') >= 0) return false;
  var suj = sujeto(sel).replace(/::?[\w-]+(\([^)]*\))?/g, '');
  var tag = /^[a-zA-Z][\w-]*/.exec(suj);
  if (tag && tag[0].toLowerCase() !== etiqueta) return false;
  var suyas = (suj.match(/\.-?[_a-zA-Z][\w-]*/g) || []).map(function (c) { return c.slice(1); });
  if (!suyas.length) return false;
  return suyas.every(function (c) { return clases.indexOf(c) >= 0; });
}
/* En px; un `rem` cuenta 16 px, el mínimo de la letra de la raíz que pone el
   molde videojuego (css/vj-kit.css: clamp(16px, …, 28px)), que es el peor
   caso para un alto que se toca.
   `max(44px, 2.3rem)` vale lo más grande de sus medidas y `min(…)` lo más
   chico (P4 los usa para apretar en la compu sin bajar de 44 px). Si alguna
   parte no se entiende, no se cuenta nada. */
function px(valor) {
  var v = String(valor || '').replace(/^\s+|\s+$/g, '').replace(/\s*!important$/, '');
  var f = /^(max|min)\((.*)\)$/.exec(v);
  if (f) {
    var partes = f[2].split(','), vals = [];
    for (var i = 0; i < partes.length; i++) {
      var n = px(partes[i]);
      if (n === null) return null;
      vals.push(n);
    }
    return vals.length ? Math[f[1]].apply(Math, vals) : null;
  }
  var m = /^(\d*\.?\d+)(px|rem)$/.exec(v);
  if (!m) return null;
  return parseFloat(m[1]) * (m[2] === 'rem' ? 16 : 1);
}
/* Cuánto mide de alto (o de ancho) en cuatro lecturas: sin o con las
   reglas de dentro de un @media, y solo con los antepasados seguros o con
   todos. Devuelve la peor, con las reglas que la deciden. */
function mide(cosa, eje, pseudo) {
  var props = eje === 'ancho' ? ['min-width', 'width'] : ['min-height', 'height'];
  var peor = null;
  [[false, true], [false, false], [true, true], [true, false]].forEach(function (lectura) {
    var conMedia = lectura[0], seguro = lectura[1];
    var total = 0, quien = [];
    props.forEach(function (prop) {
      var gana = null;
      REGLAS.forEach(function (r) {
        if (r.media && !conMedia) return;
        if (!(prop in r.decls)) return;
        r.sels.forEach(function (s) {
          if (!aplica(s, cosa, pseudo, seguro)) return;
          var imp = /!important/.test(r.decls[prop]) ? 1 : 0;
          var clave = [imp, fuerza(s), r.orden];
          if (!gana || clave[0] > gana.clave[0] || (clave[0] === gana.clave[0] && (clave[1] > gana.clave[1] ||
              (clave[1] === gana.clave[1] && clave[2] > gana.clave[2])))) {
            gana = { clave: clave, valor: r.decls[prop], sel: s, hoja: r.hoja, media: r.media };
          }
        });
      });
      var v = gana ? px(gana.valor) : null;
      if (v != null && v > total) total = v;
      if (gana) quien.push(prop + ': ' + gana.valor + ' («' + gana.sel + '», ' + gana.hoja + (gana.media ? ', ' + gana.media : '') + ')');
    });
    if (!peor || total < peor.px) peor = { px: total, quien: quien.join(' · ') || 'nada le da medida' };
  });
  return peor;
}

/* Las formas que puede tomar la expresión de una clase, tal como la escriben
   los juegos: cadenas sumadas con + y, entre paréntesis, un `x ? 'a' : 'b'`.
   'jg-lado jg-lado--' + (k ? 'der' : 'izq') da dos: «jg-lado jg-lado--der»
   y «jg-lado jg-lado--izq». Lo que no es una cadena (una variable) no
   aporta clases. */
function partirArriba(texto, sep) {
  var out = [], nivel = 0, desde = 0, enCadena = null;
  for (var i = 0; i < texto.length; i++) {
    var ch = texto[i];
    if (enCadena) { if (ch === '\\') i++; else if (ch === enCadena) enCadena = null; continue; }
    if (ch === "'" || ch === '"') enCadena = ch;
    else if (ch === '(') nivel++;
    else if (ch === ')') nivel--;
    else if (nivel === 0 && sep.indexOf(ch) >= 0) { out.push(texto.slice(desde, i)); desde = i + 1; }
  }
  out.push(texto.slice(desde));
  return out.map(function (s) { return s.replace(/^\s+|\s+$/g, ''); });
}
function formas(expr) {
  function deTermino(t) {
    var lit = /^(['"])((?:\\.|(?!\1)[^\\])*)\1$/.exec(t);
    if (lit) return [lit[2]];
    if (/^\(.*\)$/.test(t)) {
      var dentro = t.slice(1, -1);
      var pq = partirArriba(dentro, '?');
      if (pq.length === 2) {
        var lados = partirArriba(pq[1], ':');
        if (lados.length === 2) return [].concat(deTermino(lados[0]), deTermino(lados[1]));
      }
      return formas(dentro);
    }
    return [''];
  }
  var todas = [''];
  partirArriba(expr, '+').forEach(function (t) {
    var alt = deTermino(t), nuevas = [];
    todas.forEach(function (a) { alt.forEach(function (b) { nuevas.push(a + b); }); });
    todas = nuevas;
  });
  return todas;
}

/* Lo que se toca: cada elemento de esas etiquetas que crea un archivo con
   UI.el, una vez por cada forma de su clase. La expresión de la clase se
   lee hasta la primera coma fuera de una cadena y de un paréntesis. */
function tocables(rel, etiquetas) {
  var src = sinComentarios(leer(rel));
  var out = [], re = new RegExp("el\\(\\s*'(" + etiquetas.join('|') + ")'\\s*,\\s*\\{[\\s\\S]{0,80}?\\bclass\\s*:\\s*", 'g'), m;
  while ((m = re.exec(src))) {
    var expr = partirArriba(src.slice(re.lastIndex, re.lastIndex + 400), ',\n')[0];
    formas(expr).forEach(function (f) {
      var clases = f.split(/\s+/).filter(function (c, i, a) { return c && a.indexOf(c) === i; });
      out.push({ etiqueta: m[1], clases: clases, donde: rel + ':' + linea(src, m.index) });
    });
  }
  return out;
}

function exige(cosa, que, eje, pseudo) {
  var r = mide(cosa, eje || 'alto', pseudo);
  if (r.px < MINIMO) {
    mal(que + ' (' + cosa.donde + ', clases «' + cosa.clases.join(' ') + '») mide ' + (r.px || 'sin medida de') + ' px de ' +
      (eje || 'alto') + (pseudo ? ' en ' + pseudo : '') + ' y se toca con el dedo: tienen que ser ' + MINIMO + '. Lo decide: ' + r.quien);
    return false;
  }
  if (DETALLE) console.log('    ' + r.px + ' px de ' + (eje || 'alto') + (pseudo ? ' en ' + pseudo : '') + ' · ' + que + ' · ' + cosa.donde + ' «' + cosa.clases.join(' ') + '» · ' + r.quien);
  return true;
}

var medidos = 0;
TIPOS.forEach(function (t) {
  var rel = 'js/juegos/' + t + '.js';
  if (!existe(rel)) return;
  var lista = tocables(rel, ['button', 'input']);
  if (!lista.length) mal(rel + ': no encontré ningún botón que se toque. Si de verdad no tiene, este verificador necesita saberlo');
  lista.forEach(function (b) {
    medidos++;
    exige(b, 'un ' + (b.etiqueta === 'input' ? 'control' : 'botón') + ' de «' + t + '»');
  });
});

/* Las piezas de hoy que se arreglaron para las 50 lecciones (plan, sección
   2). Se buscan en lesson.js tal como las escribe: si una cambia de clase,
   aquí se nota. */
(function () {
  var rel = 'js/screens/lesson.js';
  if (!existe(rel)) { mal('falta ' + rel); return; }
  var todas = tocables(rel, ['button', 'span', 'div']);
  [['lesson-quita', 'el hueco de «ordenar» con su ficha'],
   ['lesson-hueco', 'el hueco de «completar»'],
   ['lesson-paso', 'el «−» o el «+» del deslizador']].forEach(function (par) {
    var suyas = todas.filter(function (x) { return x.clases.indexOf(par[0]) >= 0; });
    if (!suyas.length) { mal(rel + ' ya no escribe la clase ' + par[0] + ' (' + par[1] + '): si cambió de nombre, cámbialo aquí y en css/juegos.css'); return; }
    suyas.forEach(function (x) { medidos++; exige(x, par[1]); });
    if (par[0] === 'lesson-paso') suyas.forEach(function (x) { exige(x, par[1], 'ancho'); });
  });
  /* El altavoz de la consigna lo crea Speech.button, que le pone speak-btn;
     la lección lo cuelga dentro de .q-head-row. */
  medidos++;
  exige({ etiqueta: 'button', clases: ['speak-btn'], ancestros: ['q-head-row'], donde: 'el altavoz de la consigna, .q-head-row .speak-btn' }, 'el altavoz de la consigna');
})();

/* El pulgar del regateo: el de .range mide 30, y dentro del juego, 44. */
(function () {
  var rango = { etiqueta: 'input', clases: ['range', 'jg-regateo__rango'], donde: 'js/juegos/regateo.js, el deslizador' };
  ['::-webkit-slider-thumb', '::-moz-range-thumb'].forEach(function (p) {
    medidos++;
    exige(rango, 'el pulgar del regateo', 'alto', p);
    exige(rango, 'el pulgar del regateo', 'ancho', p);
  });
})();

if (problemas === antesDe4) bien('todas las clases dibujadas y ' + medidos + ' cosas que se tocan, de ' + MINIMO + ' px o más');

/* ==========================================================================
   5 · Las imágenes que se nombran existen y viajan con la app
   ========================================================================== */

console.log('5 · las imágenes');

(function () {
  var archivos = TIPOS.map(function (t) { return 'js/juegos/' + t + '.js'; })
    .concat(fs.readdirSync(path.join(raiz, 'js/elenco')).filter(function (f) { return /\.js$/.test(f); }).map(function (f) { return 'js/elenco/' + f; }))
    .concat(['js/screens/lesson.js']);
  var vistas = 0;
  archivos.forEach(function (rel) {
    if (!existe(rel)) return;
    var src = sinComentarios(leer(rel));
    cadenas(src).forEach(function (c) {
      var re = /(?:^|[^\w./-])((?:\.\/)?[\w./-]+\.(?:png|jpe?g|gif|webp|avif|svg))(?![\w])/gi, m;
      while ((m = re.exec(' ' + c.texto))) {
        var ruta = m[1].replace(/^\.\//, '');
        if (/^(https?:|data:|\/\/)/.test(ruta)) continue;
        vistas++;
        if (!existe(ruta)) mal(rel + ':' + linea(src, c.en) + ' nombra la imagen ' + ruta + ', que no existe');
        else if (enSW.indexOf('./' + ruta) < 0) mal(rel + ':' + linea(src, c.en) + ' nombra la imagen ' + ruta + ', que no está en el PRECACHE: sin conexión no sale');
      }
    });
  });
  bien(vistas ? vistas + ' imagen(es) nombrada(s)' : 'ningún juego, ni el elenco, ni lesson.js nombran imágenes todavía');
})();

console.log(problemas ? '\n' + problemas + ' problema(s).' : '\nTodo en orden.');
process.exit(problemas ? 1 : 0);
