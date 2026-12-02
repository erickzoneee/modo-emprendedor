/* ==========================================================================
   VERIFICADOR DE LAS LECCIONES — los datos, antes de que nadie los juegue

   Una lección convertida ya no son cinco preguntas: son de 8 a 12 ejercicios
   de diecisiete tipos, con cinco vecinos que hablan cada uno a su manera y
   una Chispa que dice «tú» si aciertas y «nos» si fallas. Todo eso vive en
   los datos (js/data/lessons-N.js), y los fallos de los datos son callados:
   un campo mal escrito no rompe nada, simplemente no sale; un momento mal
   escrito pinta al vecino en reposo; un chat sin salida se queda ahí.

   Este script lee los datos sin abrir navegador ni cargar ningún juego, y
   comprueba diez cosas (docs/plan-lecciones-juego.md, 9.1):

     1. Nada de lo que no puede cambiar cambió: los 50 ids, su nivel, su
        orden, su xp y el id y el dossier de cada misión.
     2. Cada ejercicio es de un tipo que existe y trae sus campos.
     3. El chat se acaba y se explica.
     4. Los vecinos existen, y sus momentos también.
     5. Una lección convertida está bien armada y enseña (7.5 y 7.2).
     6. Las voces: de quién es cada muletilla, el usted de Don Ramiro, las
        minúsculas de Mau y nada de «tú» en lo que se lee al fallar.
     7. Nadie asume el género de quien juega.
     8. Los límites de palabras.
     9. Las fichas del negocio, solo donde pueden ir.
    10. El inventario de lo heredado (solo con --archivo, sobre un borrador).

   Una lección está CONVERTIDA si tiene `intro`. Las que no, se revisan solo
   en lo que ya valía para ellas: a las 50 de hoy no se les pide nada nuevo.

   Una lección DE PRUEBA es la que lleva `level: 0` (lab/pruebas/). Se le
   revisa todo lo que es de cada ejercicio, pero lo que es del armado —de 8 a
   12, tres juegos nuevos, un `elige`, las tres ideas— sale como aviso: una
   lección de prueba de un solo juego no puede cumplirlo ni tiene por qué.

   Uso:
     node tools/check-lecciones.js                      las lecciones de la app
     node tools/check-lecciones.js --archivo <ruta>     un borrador o una lección de prueba
     node tools/check-lecciones.js --muestra <id|ruta>  la lección como la lee quien juega
                                  [--completa]          las cuatro lecturas enteras
     node tools/check-lecciones.js --prueba             se revisa a sí mismo

   `--muestra prueba-buena` enseña la lección buena que este script trae
   dentro: los ocho ejemplos de la sección 4 del plan, que sirven de molde.

   Sale con código 1 si algo no cuadra.
   ========================================================================== */
'use strict';

var fs = require('fs');
var path = require('path');

var raiz = path.join(__dirname, '..');

function leer(rel) { return fs.readFileSync(path.join(raiz, rel), 'utf8'); }
function hay(rel) { return fs.existsSync(path.join(raiz, rel)); }

/* ==========================================================================
   1 · LA TABLA DE LO QUE NO CAMBIA — escrita a mano

   El progreso de cada persona se guarda por id de lección (engine.js), y la
   misión de después se busca por su id y cae en su dossier. Renombrar una
   lección le borra el avance a quien ya la hizo, y no falla nada.

   Por eso esta tabla no se saca de los datos: se escribe aquí. Cambiarla
   tiene que ser una edición que se vea en el diff.

   [ id, nivel, xp, id de la misión, dossier de la misión ]
   ========================================================================== */
var TABLA = [
  ['n1-01', 1, 20, 'm1-01', null],
  ['n1-02', 1, 20, 'm1-02', null],
  ['n1-03', 1, 20, 'm1-03', null],
  ['n1-04', 1, 25, 'm1-04', 'cliente'],
  ['n1-05', 1, 25, 'm1-05', null],
  ['n1-06', 1, 25, 'm1-06', null],
  ['n1-07', 1, 30, 'm1-07', 'idea'],
  ['n2-01', 2, 25, 'm2-01', null],
  ['n2-02', 2, 25, 'm2-02', null],
  ['n2-03', 2, 25, 'm2-03', null],
  ['n2-04', 2, 30, 'm2-04', 'oferta'],
  ['n2-05', 2, 30, 'm2-05', null],
  ['n2-06', 2, 25, 'm2-06', null],
  ['n2-07', 2, 30, 'm2-07', 'problema'],
  ['n3-01', 3, 25, 'm3-01', null],
  ['n3-02', 3, 25, 'm3-02', null],
  ['n3-03', 3, 30, 'm3-03', null],
  ['n3-04', 3, 30, 'm3-04', 'precio'],
  ['n3-05', 3, 30, 'm3-05', 'numeros'],
  ['n3-06', 3, 25, 'm3-06', 'procesos'],
  ['n4-01', 4, 25, 'm4-01', null],
  ['n4-02', 4, 25, 'm4-02', 'identidad'],
  ['n4-03', 4, 25, 'm4-03', 'canales'],
  ['n4-04', 4, 30, 'm4-04', null],
  ['n4-05', 4, 30, 'm4-05', 'ventas'],
  ['n4-06', 4, 30, 'm4-06', 'ventas'],
  ['n4-07', 4, 30, 'm4-07', 'ventas'],
  ['n5-01', 5, 25, 'm5-01', null],
  ['n5-02', 5, 25, 'm5-02', 'numeros'],
  ['n5-03', 5, 30, 'm5-03', 'numeros'],
  ['n5-04', 5, 30, 'm5-04', null],
  ['n5-05', 5, 30, 'm5-05', null],
  ['n5-06', 5, 30, 'm5-06', null],
  ['n5-07', 5, 25, 'm5-07', null],
  ['n6-01', 6, 25, 'm6-01', null],
  ['n6-02', 6, 25, 'm6-02', null],
  ['n6-03', 6, 30, 'm6-03', null],
  ['n6-04', 6, 25, 'm6-04', 'clientes'],
  ['n6-05', 6, 30, 'm6-05', 'oferta'],
  ['n6-06', 6, 30, 'm6-06', 'clientes'],
  ['n7-01', 7, 30, 'm7-01', 'procesos'],
  ['n7-02', 7, 25, 'm7-02', 'procesos'],
  ['n7-03', 7, 30, 'm7-03', 'procesos'],
  ['n7-04', 7, 30, 'm7-04', 'numeros'],
  ['n7-05', 7, 30, 'm7-05', 'procesos'],
  ['n8-01', 8, 30, 'm8-01', null],
  ['n8-02', 8, 30, 'm8-02', 'plan'],
  ['n8-03', 8, 30, 'm8-03', 'plan'],
  ['n8-04', 8, 30, 'm8-04', 'plan'],
  ['n8-05', 8, 40, 'm8-05', 'plan']
];

function filaDe(id) {
  for (var i = 0; i < TABLA.length; i++) if (TABLA[i][0] === id) return TABLA[i];
  return null;
}

/* ==========================================================================
   4 · LOS CINCO VECINOS — también a mano

   Quiénes son, con qué momentos se les puede pintar y con cuál reaccionan
   cuando fallas si el paso no pide otro. Don Ramiro es la excepción: su
   `fallo` es una risa pensada para el regateo, y en cualquier otro ejercicio
   se leería como burla; por defecto pone `seva` (plan, 5.3).

   La tabla es de aquí, pero no manda sola: cuando existe js/elenco/ se
   compara contra el elenco de verdad y, si no coinciden, este script falla.
   Así ninguna de las dos se queda vieja sin que alguien se entere.
   ========================================================================== */
var COMUNES = ['reposo', 'acierto', 'fallo', 'sorpresa'];
var VECINOS = {
  lupe:   { nombre: 'Doña Lupe',  momentos: COMUNES.concat(['pilon']), alFallar: 'fallo' },
  beto:   { nombre: 'Beto',       momentos: COMUNES.slice(),           alFallar: 'fallo' },
  vale:   { nombre: 'Vale',       momentos: COMUNES.slice(),           alFallar: 'fallo' },
  mau:    { nombre: 'Mau',        momentos: COMUNES.slice(),           alFallar: 'fallo' },
  ramiro: { nombre: 'Don Ramiro', momentos: COMUNES.concat(['seva']),  alFallar: 'seva' }
};
var IDS = ['lupe', 'beto', 'vale', 'mau', 'ramiro'];

function esVecino(id) { return typeof id === 'string' && IDS.indexOf(id) >= 0; }
function nombreDe(id) { return id === 'chispa' ? 'Chispa' : (esVecino(id) ? VECINOS[id].nombre : '«' + id + '»'); }

/* ==========================================================================
   2 · LOS DIECISIETE TIPOS
   ========================================================================== */
var TIPOS_DE_HOY = ['quiz', 'tf', 'multi', 'order', 'match', 'fill', 'slider', 'sim', 'write'];
var TIPOS_NUEVOS = ['arma', 'numero', 'desliza', 'chat', 'error', 'voz', 'regateo', 'elige'];
var TIPOS = TIPOS_DE_HOY.concat(TIPOS_NUEVOS);

/* Los que se contestan con lo que hay en pantalla (7.2, regla 1). */
var DE_RECONOCER = ['tf', 'quiz', 'match', 'desliza', 'error'];

/* Lo que puede llevar cualquier ejercicio (4.2)… */
var CAMPOS_COMUNES = ['type', 'q', 'sub', 'quien', 'dice', 'siAcierta', 'siFalla',
                      'clave', 'caso', 'dificil', 'aplica', 'explain'];
/* …y lo propio de cada tipo (4.3 y 4.4). Un campo que no está aquí es un
   campo mal escrito: hoy cae en silencio, y con esto deja de hacerlo. */
var CAMPOS = {
  quiz:    ['opts'],
  tf:      ['statement', 'ok'],
  multi:   ['opts'],
  order:   ['items'],
  match:   ['pairs'],
  fill:    ['text', 'bank', 'answer'],
  slider:  ['min', 'max', 'step', 'value', 'unit', 'best', 'bands'],
  sim:     ['opts'],
  write:   ['ph', 'minWords', 'hints'],
  arma:    ['fichas', 'trampas', 'tambien'],
  numero:  ['text', 'answer', 'tolera', 'ticket'],
  desliza: ['lados', 'cartas', 'segundos', 'pasa', 'siSobra'],
  chat:    ['abre', 'nodos'],
  error:   ['frases', 'emoji'],
  voz:     ['frase', 'oye'],
  regateo: ['min', 'max', 'step', 'value', 'unit', 'best', 'bands', 'cuenta', 'boton'],
  elige:   ['opts', 'guarda']
};
var CAMPOS_LECCION = ['id', 'level', 'icon', 'title', 'xp', 'min', 'concept', 'cas', 'mission',
                      'intro', 'cierre', 'steps'];
var CAMPOS_VEREDICTO = ['dice', 'explica', 'titulo', 'momento', 'chispa'];
var CAMPOS_OPCION = {
  quiz: ['t', 'ok', 'why'], multi: ['t', 'ok', 'why'], sim: ['t', 'ok', 'effects', 'why'],
  elige: ['t', 'eco', 'guarda']
};

/* ==========================================================================
   6 · LAS VOCES — de quién es cada muletilla (4.6)

   Una interjección por personaje, y el «je» solo de Don Ramiro: lo decidió
   el panel del elenco (lab/elenco/biblia.json). Cada fila: el dueño, cómo se
   escribe y cómo se busca (sin importar mayúsculas ni un acento olvidado).
   ========================================================================== */
var MULETILLAS = [
  ['chispa', '¡Chispas!',            'chispas'],
  ['chispa', 'Va de nuez',           'va de nuez'],
  ['chispa', '¿Y cuánto te queda?',  'y cu[aá]nto te queda'],
  ['lupe',   'Ay, corazón',          'ay,? coraz[oó]n'],
  ['lupe',   '¡Ah, caray!',          'ah,? caray'],
  ['lupe',   'Ándale pues',          '[aá]ndale pues'],
  ['lupe',   '¿Y mi pilón?',         'y mi pil[oó]n'],
  ['lupe',   '¿Cuánto es lo menos?', 'cu[aá]nto es lo menos'],
  ['beto',   '¿Qué crees?',          'qu[eé] crees\\s*\\?'],
  ['beto',   '¡Órale!',              '[oó]rale'],
  ['beto',   '¡De rechupete!',       'de rechupete'],
  ['beto',   'En conchas son…',      'en conchas son'],
  ['vale',   'Literal',              'literal'],
  ['vale',   'Me muero',             'me muero'],
  ['vale',   '¡No manches!',         'no manches'],
  ['mau',    'info?',                'info\\s*\\?'],
  ['mau',    'ahorita te aviso',     'ahorita te aviso'],
  ['mau',    'va va',                'va va'],
  ['ramiro', 'je',                   'je'],
  ['ramiro', 'A ver, a ver…',        'a ver,? a ver'],
  ['ramiro', '¡Épale!',              '[eé]pale'],
  ['ramiro', 'Ni usted ni yo',       'ni usted ni yo'],
  ['ramiro', '¿Y por docena?',       'y por docena']
];

/* Segunda persona. Vale para dos reglas: lo que Chispa no puede decir cuando
   fallas y lo que Don Ramiro no dice nunca. */
var TUTEO = ['tú', 'te', 'ti', 'tu', 'tus', 'contigo'];
/* Los presentes más comunes: por aquí se cuela el «tú» aunque no esté escrito. */
var PRESENTES_DE_TU = ['tienes', 'quieres', 'puedes', 'sabes', 'haces', 'vas', 'necesitas',
                       'vendes', 'cobras', 'hablas'];
/* Los verbos tuteados de Don Ramiro, que habla de usted. */
var VERBOS_TUTEADOS = ['quieres', 'tienes', 'puedes', 'sabes', 'vas', 'dices', 'haces',
                       'mira', 'oye', 'dime', 'fíjate', 'fijate'];
/* La lista de arriba es cerrada, y el tuteo se cuela por cualquier otro
   verbo: «¿Me explicas?», «lo dejas», «le pones», «me dirás». Por eso
   también se busca un pronombre pegado a una palabra que acaba en -as o en
   -es (o en -ás, -és): de usted ese verbo acabaría en -a o en -e («¿Me
   explica?»). «La», «las» y «los» no entran: casi siempre son artículos
   («las piezas», «los martes»). */
var CLITICOS = ['me', 'te', 'nos', 'lo', 'le', 'les', 'se'];
/* Acaban en -as o en -es, van detrás de un pronombre y no son un verbo de
   «tú». Se escriben a mano, una por una, para que se vean en el diff. */
var NO_SON_TUTEO_TRAS_CLITICO = [
  'es',                  // «me es igual», «le es difícil»: ser, de usted
  'más', 'mas',          // «lo más», «lo más que puedo»
  'demás', 'demas',      // «lo demás»
  'antes'                // «lo antes posible»
];
/* Un imperativo abriendo frase es un regaño con buenos modales. */
var IMPERATIVOS = ['Revisa', 'Mira', 'Piensa', 'Recuerda', 'F[ií]jate', 'Preg[uú]ntale', 'Intenta', 'Busca'];
/* Lo que Chispa no dice jamás. */
var REGANOS = [['te equivocaste', 'te equivocaste'], ['fallaste', 'fallaste'],
               ['incorrecto', 'incorrect[oa]'], ['mal hecho', 'mal hecho']];

/* Los pretéritos en -aste y en -iste se buscan por su terminación, y estas
   palabras terminan igual sin ser un «tú». Se escriben a mano, una por una. */
var NO_SON_PRETERITO = ['existe', 'triste', 'chiste', 'insiste', 'resiste', 'consiste', 'persiste',
                        'asiste', 'desiste', 'subsiste', 'despiste', 'alpiste', 'quiste', 'embiste',
                        'contraste', 'gaste', 'desgaste', 'baste', 'engaste', 'traste'];
/* Por la terminación solo se buscan las palabras de seis letras o más: con
   menos, casi todo lo que acaba en -iste es otra cosa («este», «liste»).
   Estos tres pretéritos son cortos y sí son un «tú»: «no viste», «le diste». */
var PRETERITOS_CORTOS = ['viste', 'diste', 'oíste'];

/* ==========================================================================
   7 · EL GÉNERO DE QUIEN JUEGA (4.6) — tres redes, de la fina a la gruesa
   ========================================================================== */

/* Prohibidas siempre. «Mijo», «Tranquilo» y «dueño de negocio» son las tres
   que la biblia mandó quitar de la maqueta. */
var GENERO_SIEMPRE = ['mijo', 'mija', 'mijito', 'mijita', 'tranquilo', 'tranquila', 'bienvenido',
                      'bienvenida', 'campe[oó]n', 'campeona', 'due[nñ][oa] de negocio'];

/* Prohibidas cuando llaman a quien juega: entre comas o pegadas a un signo.
   «A tus amigos les parece buena idea» habla de otros y pasa. */
var GENERO_VOCATIVO = ['amigo', 'amiga', 'jefe', 'jefa', 'g[uü]ero', 'g[uü]era',
                       'se[nñ]or', 'se[nñ]ora', 'se[nñ]orita'];

/* Por patrón: uno de estos verbos, hasta dos palabras de relleno y un
   adjetivo que termina en -o o en -a. */
var GENERO_VERBOS = ['eres', 'estás', 'estas', 'andas', 'serás', 'seras', 'estarás', 'estaras', 'ser', 'soy'];
var GENERO_VERBOS_CON_TE = ['sientes', 'ves', 'vuelves', 'quedas'];   // «te sientes», «te ves»…
var GENERO_RELLENO = ['el', 'la', 'un', 'una', 'lo', 'muy', 'más', 'mas', 'tan', 'bien'];
var GENERO_ADJETIVOS = ['listo', 'lista', 'solo', 'sola', 'seguro', 'segura', 'nuevo', 'nueva',
                        'bueno', 'buena', 'experto', 'experta', 'productivo', 'productiva',
                        'favorito', 'favorita', 'distinto', 'distinta', 'único', 'única'];
/* Terminan como un adjetivo y no lo son: sustantivos y adverbios que la red
   de terminaciones atraparía. A mano, para que se vean en el diff. */
var GENERO_NO_ADJETIVOS = ['por', 'mejor', 'peor', 'mayor', 'menor', 'valor', 'error', 'favor', 'color',
  'sabor', 'amor', 'dolor', 'calor', 'motor', 'factor', 'sector', 'labor', 'rigor', 'humor', 'temor',
  'honor', 'alrededor', 'anterior', 'posterior', 'interior', 'exterior', 'superior', 'inferior',
  'ahora', 'hora', 'mejora', 'demora', 'mercado', 'resultado', 'lado', 'estado', 'pasado',
  'significado', 'cuidado', 'demasiado', 'pedido', 'sentido', 'sonido', 'partido', 'contenido',
  'ruido', 'apellido', 'comida', 'medida', 'salida', 'bebida', 'entrada', 'llamada', 'jornada',
  'temporada', 'pérdida', 'partida', 'subida', 'caída', 'cosa', 'rosa', 'esposa', 'esposo', 'reposo'];

/* Las excepciones, una por una: la frase exacta (en minúsculas) que la red
   atrapa y que, leída por una persona, no asume nada. Añadir una es una
   edición que se ve en el diff, y tiene que traer su porqué al lado. */
var GENERO_EXCEPCIONES = [
];

/* ==========================================================================
   8 · LOS LÍMITES DE PALABRAS (4.6)
   ========================================================================== */
var LIMITES = {
  q: 14, sub: 14,
  globo: 20,        // `dice` al abrir y `abre` del chat
  remate: 14,       // siAcierta.dice, siFalla.dice, fin.dice, cita, dice de banda, cierre.dice, cierre.otra
  explica: 26,      // explica, msg, fin.explica
  corto: 14,        // eco, siSobra, cierre.logro
  titulo: 6, sello: 8,
  why: 22, whyCarta: 10,
  opcion: 12, statement: 16, item: 9, par: 8, banco: 6,
  ficha: 3, carta: 8, yo: 22, el: 14, fraseError: 10, fraseVoz: 22
};
var INTRO_PALABRAS = [6, 18];

/* ==========================================================================
   9 · LAS FICHAS (4.5)
   ========================================================================== */
var FICHAS_PERMITIDAS = ['negocio', 'producto', 'productoCorto', 'cliente', 'clienteCorto',
                         'tuCliente', 'unidad', 'unidades'];
/* Estas dos no son del negocio: las pone el juego, y solo en el `msg` de una
   banda de `regateo`. */
var FICHAS_DEL_REGATEO = ['valor', 'cuenta'];
var ANTES_DE_UNA_FICHA = ['en', 'de', 'para', 'con'];

/* ==========================================================================
   LAS REGLAS, CON NOMBRE

   Cada problema que este script encuentra lleva el nombre de la regla que
   rompe. Sirve para dos cosas: quien lo lee sabe qué buscar en el plan, y
   --prueba puede comprobar que cada lección rota falla por su motivo y no
   por otro. Una regla nueva se apunta aquí, y --prueba exige que tenga su
   lección rota.
   ========================================================================== */
var REGLAS = {
  '1.ids':             'los 50 ids de siempre, ni uno más ni uno menos',
  '1.orden':           'las lecciones siguen en su orden',
  '1.nivel':           'cada lección sigue en su nivel',
  '1.xp':              'cada lección sigue pagando lo mismo',
  '1.mision':          'cada misión conserva su id y su dossier',
  '2.leccion':         'la lección trae sus campos de siempre',
  '2.tipo':            'el tipo del ejercicio existe',
  '2.campo':           'ningún campo mal escrito',
  '2.comun':           'los campos que puede llevar cualquier ejercicio',
  '2.quiz':            'quiz: opciones con una sola correcta',
  '2.tf':              'tf: una afirmación y un booleano',
  '2.multi':           'multi: opciones con al menos una correcta',
  '2.order':           'order: sus elementos, sin repetir ninguno',
  '2.match':           'match: pares de dos, sin repetir un texto en la misma columna',
  '2.fill':            'fill: tantos ___ como respuestas, todas en el banco y sin repetir',
  '2.slider':          'slider y regateo: bandas en orden y best dentro de una banda ok',
  '2.sim':             'sim: opciones con efectos y una sola correcta',
  '2.write':           'write: sus campos',
  '2.arma':            'arma: fichas, trampas y órdenes que valen',
  '2.numero':          'numero: un solo ___ y un número',
  '2.desliza':         'desliza: dos lados distintos y cartas, sin repetir, que van a uno de ellos',
  '2.chat':            'chat: quién escribe, cómo abre y sus nodos',
  '2.error':           'error: una sola frase mala',
  '2.voz':             'voz: tantos corchetes como entradas en oye',
  '2.regateo':         'regateo: el vecino, y lo que dice en cada banda',
  '2.elige':           'elige: opciones con su eco, y con qué nombre se guarda',
  '3.va':              'chat: todo `va` existe',
  '3.gana':            'chat: desde inicio se llega a ganar',
  '3.pierde':          'chat: desde inicio se llega a perder',
  '3.vuelta':          'chat: no hay vueltas',
  '3.turnos':          'chat: cuatro turnos como mucho',
  '3.fin':             'chat: cada forma de perder se explica sola',
  '3.suelto':          'chat: ningún nodo al que nadie llega',
  '4.quien':           'el vecino es uno de los cinco',
  '4.momento':         'el momento es uno de los suyos',
  '4.dice':            'nadie habla sin decir quién es',
  '4.ramiro':          'Don Ramiro no se ríe de un fallo fuera del regateo',
  '4.elenco':          'la tabla de vecinos coincide con el elenco de verdad',
  '5.pasos':           'convertida: de 8 a 12 ejercicios',
  '5.write':           'convertida: sin ejercicio de escribir',
  '5.explain':         'convertida: sin `explain`',
  '5.intro':           'convertida: intro.frase e intro.con',
  '5.primeros':        'convertida: los dos primeros, de reconocer y sin «$» ni «×»',
  '5.seguidos':        'convertida: ningún tipo dos veces seguidas',
  '5.repetido':        'convertida: ningún tipo más de tres veces',
  '5.vecinos':         'convertida: vecino en al menos la mitad',
  '5.nuevos':          'convertida: al menos tres ejercicios de tipo nuevo',
  '5.elige':           'convertida: un solo `elige`, entre los tres últimos',
  '5.claves':          'convertida: las tres ideas clave, cubiertas',
  '5.caso':            'convertida: el caso, cubierto',
  '5.explica':         'convertida: cada ejercicio trae sus dos explicaciones',
  '5.concepto':        'convertida: `concept` y `cas` siguen ahí',
  '5.cierre':          'convertida: el cierre no promete de más',
  '6.dueno':           'cada muletilla, en boca de su dueño',
  '6.usted':           'Don Ramiro habla de usted',
  '6.je':              'el «je» de Don Ramiro no va en un fallo fuera del regateo',
  '6.mau':             'Mau escribe en minúsculas, sin acentos y sin «¿» ni «¡»',
  '6.ojitos':          'solo Mau cierra con 👀',
  '6.tu':              'nada de segunda persona en lo que se lee al fallar',
  '6.regano':          'Chispa no regaña',
  '6.chispa':          'la sorpresa nunca premia y el dinero nunca consuela',
  '6.nos':             '(aviso) la explicación del fallo habla de «nos»',
  '7.siempre':         'género: palabras que no se usan nunca',
  '7.vocativo':        'género: nadie llama «jefa» ni «amigo» a quien juega',
  '7.patron':          'género: «eres», «estás», «ser»… seguidos de un adjetivo en -o o -a',
  '8.palabras':        'límite de palabras',
  '8.cuantos':         'cuántos pares, fichas, cartas, opciones, frases o partes caben',
  '9.fuera':           'las fichas del negocio, solo en `elige`',
  '9.prohibida':       'solo las fichas permitidas (nunca {tuProducto})',
  '9.lugar':           'una ficha va detrás de «en», «de», «para», «con» o de dos puntos',
  '9.valor':           '{valor} y {cuenta}, solo en el `msg` de una banda de regateo',
  '10.inventario':     'cada texto heredado tiene su renglón en el inventario'
};

/* ==========================================================================
   UTILIDADES DE TEXTO
   ========================================================================== */

/* `\b` de JavaScript no sabe de acentos ni de eñes: para él «ñ» corta una
   palabra. Aquí las palabras se cortan con las letras del español. */
var LETRAS = 'a-záéíóúüñ';

/** Una expresión que encuentra `cuerpo` como palabra o giro entero. */
function entera(cuerpo) {
  return new RegExp('(^|[^' + LETRAS + '0-9])(?:' + cuerpo + ')(?![' + LETRAS + '0-9])', 'i');
}

/** Las palabras de un texto, en minúsculas y con dónde empieza y acaba cada una. */
function trozos(texto) {
  var t = String(texto).toLowerCase(), re = new RegExp('[' + LETRAS + ']+', 'g'), out = [], m;
  while ((m = re.exec(t))) out.push({ w: m[0], desde: m.index, hasta: m.index + m[0].length });
  return out;
}

/** Cuántas palabras tiene. Un «·», un «=» o un emoji sueltos no cuentan; los
    corchetes de `voz` y las negritas tampoco estorban. */
function palabras(texto) {
  return String(texto).replace(/[*\[\]]/g, ' ').trim().split(/\s+/).filter(function (p) {
    return new RegExp('[' + LETRAS + '0-9]', 'i').test(p);
  }).length;
}

var ACENTOS = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u' };
function sinAcentos(s) {
  return String(s).toLowerCase().replace(/[áéíóúü]/g, function (c) { return ACENTOS[c]; });
}

function esTexto(x) { return typeof x === 'string' && x.trim() !== ''; }
function esNumero(x) { return typeof x === 'number' && isFinite(x); }
function esObjeto(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
function lista(x) { return Array.isArray(x) ? x : []; }
/** Los objetos de una lista. Para pintar un borrador a medias sin reventar:
    lo que falte ya lo dice la revisión, con su regla. */
function objetos(x) { return lista(x).filter(esObjeto); }
function corta(s, n) { s = String(s); n = n || 60; return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function limpio(x) { return JSON.parse(JSON.stringify(x)); }

/** Recorre todas las cadenas de un objeto, con su ruta: `steps[3].siFalla.dice`. */
function cadenas(obj, ruta, fn) {
  if (typeof obj === 'string') { fn(obj, ruta); return; }
  if (Array.isArray(obj)) { obj.forEach(function (x, i) { cadenas(x, ruta + '[' + i + ']', fn); }); return; }
  if (esObjeto(obj)) Object.keys(obj).forEach(function (k) { cadenas(obj[k], ruta ? ruta + '.' + k : k, fn); });
}

/** Qué tan lejos está una palabra de otra, para sugerir el campo que se quiso escribir. */
function distancia(a, b) {
  var fila = [], i, j;
  for (j = 0; j <= b.length; j++) fila[j] = j;
  for (i = 1; i <= a.length; i++) {
    var previo = fila[0]; fila[0] = i;
    for (j = 1; j <= b.length; j++) {
      var guarda = fila[j];
      fila[j] = Math.min(fila[j] + 1, fila[j - 1] + 1, previo + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      previo = guarda;
    }
  }
  return fila[b.length];
}
function parecido(campo, permitidos) {
  var mejor = null, d = 3;
  permitidos.forEach(function (p) {
    var x = distancia(campo.toLowerCase(), p.toLowerCase());
    if (x < d) { d = x; mejor = p; }
  });
  return mejor ? ' (¿quisiste escribir «' + mejor + '»?)' : '';
}

/* ==========================================================================
   EL INFORME — lo que falla y lo que solo se avisa
   ========================================================================== */
function Informe() { this.fallos = []; this.avisos = []; }
Informe.prototype.falla = function (regla, donde, msg) {
  this.fallos.push({ regla: regla, donde: donde, msg: msg });
};
Informe.prototype.avisa = function (regla, donde, msg) {
  this.avisos.push({ regla: regla, donde: donde, msg: msg });
};

function renglon(p) { return '  · ' + p.donde + ' — [' + p.regla + '] ' + p.msg; }

/** Dónde está algo, dicho para una persona: «n1-06 · paso 4 (arma) · siFalla.dice». */
function donde(l, ruta) {
  var id = (l && l.id) || '(sin id)';
  if (!ruta) return id;
  var m = /^steps\[(\d+)\]\.?(.*)$/.exec(ruta);
  if (!m) return id + ' · ' + ruta;
  var s = lista(l.steps)[+m[1]];
  return id + ' · paso ' + (+m[1] + 1) + ' (' + ((s && s.type) || '?') + ')' + (m[2] ? ' · ' + m[2] : '');
}

/* ==========================================================================
   QUÉ SE LEE, QUIÉN LO DICE Y CUÁNDO

   Casi todas las reglas de voz y de límites se hacen la misma pregunta de
   cada texto: ¿quién lo dice?, ¿se lee al fallar?, ¿qué límite le toca? Esta
   función la contesta una sola vez para todos los tipos. Las voces son:

     vecino   lo dice `quien` (o `cierre.quien`)
     chispa   lo dice Chispa: explicaciones, títulos, ecos
     tu       lo dice quien juega: sus respuestas del chat, la frase de `voz`
     app      nadie en particular: consignas, opciones, fichas

   `nuevo` distingue los campos que no existían antes de este plan. En una
   lección sin convertir solo a esos se les piden límites y voz: a lo de hoy
   no se le exige nada nuevo.
   `nos` marca los cuatro sitios en que Chispa habla cuando fallas (4.6).
   ========================================================================== */
function bandaDe(s, v) {
  var b = lista(s.bands);
  for (var i = 0; i < b.length; i++) if (esObjeto(b[i]) && v <= b[i].max) return b[i];
  return b[b.length - 1] || null;
}
/** La banda buena de un deslizador: la que contiene el rango ideal. */
function bandaBuena(s) {
  return Array.isArray(s.best) && esNumero(s.best[0]) ? bandaDe(s, s.best[0]) : null;
}

function frases(l) {
  var out = [];
  function pon(paso, ruta, texto, voz, campo, mas) {
    if (typeof texto !== 'string') return;
    var e = { paso: paso, ruta: paso < 0 ? ruta : 'steps[' + paso + '].' + ruta, corta: ruta,
              texto: texto, voz: voz, campo: campo, nuevo: true, alFallar: false, nos: false, quien: null };
    if (mas) Object.keys(mas).forEach(function (k) { e[k] = mas[k]; });
    out.push(e);
  }

  if (esObjeto(l.intro)) pon(-1, 'intro.frase', l.intro.frase, 'chispa', 'intro');

  lista(l.steps).forEach(function (s, i) {
    if (!esObjeto(s)) return;
    var q = s.quien;
    var viejo = { nuevo: TIPOS_DE_HOY.indexOf(s.type) < 0 };   // campos que ya existían en los tipos de hoy

    pon(i, 'q', s.q, 'app', 'q', viejo);
    pon(i, 'sub', s.sub, 'app', 'sub', viejo);
    pon(i, 'dice', s.dice, 'vecino', 'globo', { quien: q });

    ['siAcierta', 'siFalla'].forEach(function (lado) {
      var r = s[lado], f = lado === 'siFalla';
      if (!esObjeto(r)) return;
      pon(i, lado + '.dice', r.dice, 'vecino', 'remate', { quien: q, alFallar: f });
      pon(i, lado + '.explica', r.explica, 'chispa', 'explica', { alFallar: f, nos: f });
      pon(i, lado + '.titulo', r.titulo, 'chispa', 'titulo', { alFallar: f });
      pon(i, lado + '.sello', r.sello, 'app', 'sello', { alFallar: f });
    });

    if (s.type === 'quiz' || s.type === 'multi' || s.type === 'sim') {
      lista(s.opts).forEach(function (o, k) {
        if (!esObjeto(o)) return;
        var mala = o.ok === false;
        pon(i, 'opts[' + k + '].t', o.t, 'app', 'opcion', { nuevo: false });
        pon(i, 'opts[' + k + '].why', o.why, 'chispa', 'why', { nuevo: false, alFallar: mala, nos: mala });
      });
    }
    if (s.type === 'elige') {
      lista(s.opts).forEach(function (o, k) {
        if (!esObjeto(o)) return;
        pon(i, 'opts[' + k + '].t', o.t, 'app', 'opcion');
        pon(i, 'opts[' + k + '].eco', o.eco, 'chispa', 'corto');
      });
    }
    if (s.type === 'tf') pon(i, 'statement', s.statement, 'app', 'statement', { nuevo: false });
    if (s.type === 'order') {
      lista(s.items).forEach(function (t, k) { pon(i, 'items[' + k + ']', t, 'app', 'item', { nuevo: false }); });
    }
    if (s.type === 'match') {
      lista(s.pairs).forEach(function (p, k) {
        lista(p).forEach(function (t, j) { pon(i, 'pairs[' + k + '][' + j + ']', t, 'app', 'par', { nuevo: false }); });
      });
    }
    if (s.type === 'fill') {
      pon(i, 'text', s.text, 'app', null, { nuevo: false });
      lista(s.bank).forEach(function (t, k) { pon(i, 'bank[' + k + ']', t, 'app', 'banco', { nuevo: false }); });
    }
    if (s.type === 'slider' || s.type === 'regateo') {
      var buena = bandaBuena(s), reg = s.type === 'regateo';
      lista(s.bands).forEach(function (b, k) {
        if (!esObjeto(b)) return;
        var mala = b !== buena;
        pon(i, 'bands[' + k + '].label', b.label, 'app', null, { nuevo: reg });
        pon(i, 'bands[' + k + '].msg', b.msg, 'chispa', 'explica', { nuevo: reg, alFallar: mala, nos: mala });
        if (reg) {
          pon(i, 'bands[' + k + '].dice', b.dice, 'vecino', 'remate', { quien: q, alFallar: mala });
          pon(i, 'bands[' + k + '].cita', b.cita, 'vecino', 'remate', { quien: q, alFallar: mala });
        }
      });
    }
    if (s.type === 'arma') {
      lista(s.fichas).forEach(function (t, k) { pon(i, 'fichas[' + k + ']', t, 'app', 'ficha'); });
      lista(s.trampas).forEach(function (t, k) { pon(i, 'trampas[' + k + ']', t, 'app', 'ficha'); });
    }
    if (s.type === 'numero') pon(i, 'text', s.text, 'app', null);
    if (s.type === 'desliza') {
      lista(s.lados).forEach(function (d, k) { if (esObjeto(d)) pon(i, 'lados[' + k + '].t', d.t, 'app', null); });
      lista(s.cartas).forEach(function (c, k) {
        if (!esObjeto(c)) return;
        pon(i, 'cartas[' + k + '].t', c.t, 'app', 'carta');
        pon(i, 'cartas[' + k + '].why', c.why, 'chispa', 'whyCarta');
      });
      pon(i, 'siSobra', s.siSobra, 'chispa', 'corto');
    }
    if (s.type === 'chat') {
      pon(i, 'abre', s.abre, 'vecino', 'globo', { quien: q });
      if (esObjeto(s.nodos)) {
        Object.keys(s.nodos).forEach(function (n) {
          lista(s.nodos[n]).forEach(function (o, k) {
            if (!esObjeto(o)) return;
            var r = 'nodos.' + n + '[' + k + ']', pierde = o.va === 'pierde';
            pon(i, r + '.yo', o.yo, 'tu', 'yo');
            pon(i, r + '.el', o.el, 'vecino', 'el', { quien: q });
            if (esObjeto(o.fin)) {
              pon(i, r + '.fin.explica', o.fin.explica, 'chispa', 'explica', { alFallar: pierde, nos: pierde });
              pon(i, r + '.fin.dice', o.fin.dice, 'vecino', 'remate', { quien: q, alFallar: pierde });
              pon(i, r + '.fin.titulo', o.fin.titulo, 'chispa', 'titulo', { alFallar: pierde });
              pon(i, r + '.fin.sello', o.fin.sello, 'app', 'sello', { alFallar: pierde });
            }
          });
        });
      }
    }
    if (s.type === 'error') {
      lista(s.frases).forEach(function (f, k) { if (esObjeto(f)) pon(i, 'frases[' + k + '].t', f.t, 'app', 'fraseError'); });
    }
    if (s.type === 'voz') pon(i, 'frase', s.frase, 'tu', 'fraseVoz');
  });

  if (esObjeto(l.cierre)) {
    var c = l.cierre;
    pon(-1, 'cierre.titulo', c.titulo, 'chispa', 'titulo');
    pon(-1, 'cierre.dice', c.dice, 'vecino', 'remate', { quien: c.quien });
    pon(-1, 'cierre.logro', c.logro, 'chispa', 'corto');
    pon(-1, 'cierre.otra', c.otra, 'vecino', 'remate', { quien: c.quien, alFallar: true });
  }
  return out;
}

/* ==========================================================================
   1 · NADA DE LO QUE NO PUEDE CAMBIAR CAMBIÓ
   ========================================================================== */

/** Compara una lección con su fila. Vale para la app y para un borrador. */
function contraSuFila(l, inf) {
  var f = filaDe(l.id);
  if (!f) return;
  if (l.level !== f[1]) {
    inf.falla('1.nivel', l.id, 'está en el nivel ' + l.level + ' y era del ' + f[1] + ': el mapa la cambiaría de sitio');
  }
  if (l.xp !== f[2]) {
    inf.falla('1.xp', l.id, 'paga ' + l.xp + ' XP y pagaba ' + f[2] + '. Si es a propósito, cambia la TABLA de este script');
  }
  var m = esObjeto(l.mission) ? l.mission : {};
  if (m.id !== f[3]) {
    inf.falla('1.mision', l.id, 'su misión se llama «' + m.id + '» y era «' + f[3] + '»: quien ya la entregó la perdería');
  }
  if ((m.dossier === undefined ? null : m.dossier) !== f[4]) {
    inf.falla('1.mision', l.id, 'su misión guarda en el dossier «' + m.dossier + '» y era «' + f[4] + '»');
  }
}

function revisarTabla(lecciones, inf) {
  var ids = lecciones.map(function (l) { return l.id; });
  var deSiempre = TABLA.map(function (f) { return f[0]; });

  deSiempre.forEach(function (id) {
    if (ids.indexOf(id) < 0) {
      inf.falla('1.ids', id, 'ya no existe. Renombrar o quitar una lección le borra el avance a quien la hizo');
    }
  });
  ids.forEach(function (id, i) {
    if (deSiempre.indexOf(id) < 0) {
      inf.falla('1.ids', String(id), 'no está en la TABLA de este script. Una lección nueva se apunta ahí, a mano');
    }
    if (ids.indexOf(id) !== i) inf.falla('1.ids', String(id), 'está dos veces');
  });

  /* El orden solo se mira si están las mismas: si falta una, el aviso de
     arriba ya lo dice y este sería ruido. */
  var mismas = ids.length === deSiempre.length && deSiempre.every(function (id) { return ids.indexOf(id) >= 0; });
  if (mismas) {
    for (var i = 0; i < ids.length; i++) {
      if (ids[i] !== deSiempre[i]) {
        inf.falla('1.orden', ids[i], 'está en el lugar ' + (i + 1) + ', donde iba «' + deSiempre[i] + '»: la ruta cambia de orden');
        break;
      }
    }
  }
  lecciones.forEach(function (l) { contraSuFila(l, inf); });
}

/* ==========================================================================
   2 · CADA EJERCICIO ES DE UN TIPO QUE EXISTE Y TRAE SUS CAMPOS
   ========================================================================== */

function camposDe(obj, permitidos, inf, sitio, de) {
  Object.keys(obj).forEach(function (k) {
    if (permitidos.indexOf(k) < 0) {
      inf.falla('2.campo', sitio, 'el campo «' + k + '» no existe en ' + de + parecido(k, permitidos));
    }
  });
}

function huecos(texto) { return (String(texto).match(/___/g) || []).length; }

/* Dos textos que en pantalla se leen igual: sin los espacios de sobra (el
   navegador los junta) y sin mirar mayúsculas. */
function comoSeLee(t) { return String(t).replace(/\s+/g, ' ').trim().toLowerCase(); }

/** Los textos de una lista que salen más de una vez, cada uno una sola vez
    y escrito como la primera vez que apareció. */
function repetidos(textos) {
  var vistos = Object.create(null), out = [];   // sin prototipo: una ficha puede decir «constructor»
  lista(textos).forEach(function (t) {
    if (typeof t !== 'string') return;
    var k = comoSeLee(t);
    if (vistos[k] === 1) out.push(t.replace(/\s+/g, ' ').trim());
    vistos[k] = (vistos[k] || 0) + 1;
  });
  return out;
}
function entreComillas(textos) { return textos.map(function (t) { return '«' + corta(t, 40) + '»'; }).join(', '); }

/** Lo que comparten `slider` y `regateo`. */
function esquemaDeslizador(s, F) {
  var numeros = ['min', 'max', 'step', 'value'].every(function (k) {
    if (!esNumero(s[k])) { F('`' + k + '` tiene que ser un número'); return false; }
    return true;
  });
  if (numeros) {
    if (!(s.min < s.max)) F('`min` (' + s.min + ') tiene que ser menor que `max` (' + s.max + ')');
    if (!(s.step > 0)) F('`step` tiene que ser mayor que cero');
    if (s.value < s.min || s.value > s.max) F('`value` (' + s.value + ') cae fuera del deslizador');
  }
  if (typeof s.unit !== 'string') F('falta `unit` (puede ser una cadena vacía)');

  var bestBien = Array.isArray(s.best) && s.best.length === 2 && esNumero(s.best[0]) && esNumero(s.best[1]) &&
                 s.best[0] <= s.best[1];
  if (!bestBien) F('`best` tiene que ser [desde, hasta], dos números en orden');

  if (!Array.isArray(s.bands) || !s.bands.length) { F('faltan las bandas'); return; }
  var enOrden = true, previa = -Infinity;
  s.bands.forEach(function (b, k) {
    if (!esObjeto(b) || !esNumero(b.max) || !esTexto(b.label) || !esTexto(b.msg) ||
        ['ok', 'warn', 'bad'].indexOf(b.tone) < 0) {
      F('la banda ' + (k + 1) + ' tiene que traer `max` (número), `label`, `msg` y `tone` («ok», «warn» o «bad»)');
      enOrden = false;
      return;
    }
    if (!(b.max > previa)) {
      F('las bandas no están en orden: la ' + (k + 1) + ' termina en ' + b.max + ' y la anterior en ' + previa);
      enOrden = false;
    }
    previa = b.max;
  });
  if (!enOrden) return;
  if (numeros && previa < s.max) {
    F('la última banda termina en ' + previa + ' y el deslizador llega a ' + s.max);
  }
  if (bestBien) {
    var a = bandaDe(s, s.best[0]), b = bandaDe(s, s.best[1]);
    if (a !== b || a.tone !== 'ok') {
      F('`best` [' + s.best.join(', ') + '] no cae dentro de una banda «ok»: el rango ideal y la banda buena dirían cosas distintas');
    }
  }
}

function esquemaOpciones(s, F, conWhy, conEfectos) {
  if (!Array.isArray(s.opts) || s.opts.length < 2) { F('hacen falta al menos dos opciones en `opts`'); return null; }
  var buenas = 0, bien = true;
  s.opts.forEach(function (o, k) {
    if (!esObjeto(o) || !esTexto(o.t) || typeof o.ok !== 'boolean') {
      F('la opción ' + (k + 1) + ' tiene que traer `t` y `ok` (true o false)'); bien = false; return;
    }
    if (o.ok) buenas++;
    if (conWhy && !esTexto(o.why)) F('la opción ' + (k + 1) + ' no trae `why`: «Explicar mi error» se queda sin qué decir');
    if (conEfectos && (!esObjeto(o.effects) || !Object.keys(o.effects).every(function (e) { return esNumero(o.effects[e]); }))) {
      F('la opción ' + (k + 1) + ' tiene que traer `effects`, con números');
    }
  });
  return bien ? buenas : null;
}

var ESQUEMA = {
  quiz: function (s, F) {
    var buenas = esquemaOpciones(s, F, true, false);
    if (buenas !== null && buenas !== 1) F('tiene ' + buenas + ' opciones correctas y lleva una sola');
  },
  tf: function (s, F) {
    if (!esTexto(s.statement)) F('falta `statement`, la afirmación');
    if (typeof s.ok !== 'boolean') F('`ok` tiene que ser true o false: es si la afirmación es verdadera');
  },
  multi: function (s, F) {
    var buenas = esquemaOpciones(s, F, false, false);
    if (buenas !== null && buenas < 1) F('no tiene ninguna opción correcta');
  },
  order: function (s, F) {
    if (!Array.isArray(s.items) || s.items.length < 2 || !s.items.every(esTexto)) {
      F('`items` tiene que ser una lista de al menos dos textos, escritos en el orden correcto'); return;
    }
    /* El motor no deja poner una ficha cuyo texto ya está puesto (lesson.js,
       exOrder): con dos iguales, el último hueco no se llena nunca y
       «Comprobar» no se enciende. */
    var rep = repetidos(s.items);
    if (rep.length) F('`items` repite ' + entreComillas(rep) + ': la segunda no se deja poner y el ejercicio no se puede terminar');
  },
  match: function (s, F) {
    if (!Array.isArray(s.pairs) || s.pairs.length < 2) { F('`pairs` tiene que traer al menos dos pares'); return; }
    var bien = true;
    s.pairs.forEach(function (p, k) {
      if (!Array.isArray(p) || p.length !== 2 || !p.every(esTexto)) { F('el par ' + (k + 1) + ' tiene que ser [izquierda, derecha]'); bien = false; }
    });
    if (!bien) return;
    /* El motor apunta cada par hecho por el texto de la izquierda (lesson.js,
       exMatch: `done[...]`): con dos izquierdas iguales cuenta uno solo y el
       ejercicio no se termina. Dos derechas iguales sí se terminan, pero son
       dos celdas que no se distinguen: unir cualquiera vale, y el par ya no
       pregunta nada. */
    var izq = repetidos(s.pairs.map(function (p) { return p[0]; }));
    var der = repetidos(s.pairs.map(function (p) { return p[1]; }));
    if (izq.length) F('la columna izquierda repite ' + entreComillas(izq) + ': los pares se apuntan por ese texto y el ejercicio no se puede terminar');
    if (der.length) F('la columna derecha repite ' + entreComillas(der) + ': son dos celdas que no se distinguen, y el par ya no pregunta nada');
  },
  fill: function (s, F) {
    if (!esTexto(s.text)) { F('falta `text`'); return; }
    if (!Array.isArray(s.answer) || !s.answer.every(esTexto)) { F('`answer` tiene que ser una lista de textos'); return; }
    if (!Array.isArray(s.bank) || !s.bank.every(esTexto)) { F('`bank` tiene que ser una lista de textos'); return; }
    if (huecos(s.text) !== s.answer.length) {
      F('el texto tiene ' + huecos(s.text) + ' huecos (___) y hay ' + s.answer.length + ' respuestas');
    }
    s.answer.forEach(function (a) {
      if (s.bank.indexOf(a) < 0) F('la respuesta «' + corta(a, 40) + '» no está en el banco: no se podría completar');
    });
    /* Igual que en `order`: una palabra del banco que ya está en un hueco no
       se deja poner otra vez (lesson.js, exFill). Así que ni el banco puede
       traer dos iguales ni la respuesta puede pedir la misma dos veces. */
    var rep = repetidos(s.bank);
    if (rep.length) F('el banco repite ' + entreComillas(rep) + ': la segunda no se deja poner');
    var dosVeces = repetidos(s.answer);
    if (dosVeces.length) F('la respuesta pide dos veces ' + entreComillas(dosVeces) + ': una palabra puesta no se deja poner otra vez, y el ejercicio no se puede terminar');
  },
  slider: function (s, F) { esquemaDeslizador(s, F); },
  sim: function (s, F) {
    var buenas = esquemaOpciones(s, F, true, true);
    if (buenas !== null && buenas !== 1) F('tiene ' + buenas + ' opciones correctas y lleva una sola');
  },
  write: function (s, F) {
    if (!esTexto(s.sub)) F('falta `sub`');
    if (!esTexto(s.ph)) F('falta `ph`, el ejemplo');
    if (!esNumero(s.minWords) || s.minWords < 1) F('`minWords` tiene que ser un número');
    if (!Array.isArray(s.hints) || !s.hints.every(esTexto)) F('`hints` tiene que ser una lista de textos');
  },

  arma: function (s, F) {
    if (!Array.isArray(s.fichas) || s.fichas.length < 2 || !s.fichas.every(esTexto)) {
      F('`fichas` tiene que ser una lista de al menos dos textos, en el orden correcto'); return;
    }
    if (s.trampas !== undefined && (!Array.isArray(s.trampas) || !s.trampas.every(esTexto))) {
      F('`trampas` tiene que ser una lista de textos');
    }
    /* Dos fichas iguales sí valen: arma.js las lleva por su lugar en el banco
       y compara el texto armado, así que «de» puede salir dos veces. Lo que
       no vale es una ficha y una trampa que se leen igual —aunque cambie una
       mayúscula o un espacio—: se vería la misma ficha dos veces, una buena
       y otra no, y acertar sería echar un volado. */
    var deFichas = s.fichas.map(comoSeLee);
    lista(s.trampas).forEach(function (t) {
      if (typeof t === 'string' && deFichas.indexOf(comoSeLee(t)) >= 0) {
        F('«' + t + '» es ficha y trampa a la vez: no se sabría cuál se tocó');
      }
    });
    if (s.tambien !== undefined) {
      if (!Array.isArray(s.tambien)) { F('`tambien` tiene que ser una lista de órdenes: [[ … ], [ … ]]'); return; }
      var deVerdad = s.fichas.slice().sort().join('\u0001');
      s.tambien.forEach(function (orden, k) {
        if (!Array.isArray(orden) || orden.slice().sort().join('\u0001') !== deVerdad) {
          F('el orden ' + (k + 1) + ' de `tambien` no usa las mismas fichas que `fichas`: nunca se podría armar');
        }
      });
    }
  },
  numero: function (s, F) {
    if (!esTexto(s.text) || huecos(s.text) !== 1) F('`text` lleva un solo hueco (___) y tiene ' + huecos(s.text || ''));
    if (!esNumero(s.answer)) F('`answer` tiene que ser un número, sin comillas (' + JSON.stringify(s.answer) + ')');
    if (s.tolera !== undefined && (!esNumero(s.tolera) || s.tolera < 0)) F('`tolera` tiene que ser un número, cero o más');
    /* El teclado del ejercicio son once botones: del 0 al 9 y borrar (4.4).
       No hay punto ni signo de menos, así que la respuesta —o algo dentro de
       lo que `tolera` deja pasar— tiene que ser un entero que se pueda
       teclear. Un 12.5 se vería bien en los datos y no se podría acertar. */
    if (esNumero(s.answer)) {
      var holgura = esNumero(s.tolera) && s.tolera > 0 ? s.tolera : 0;
      if (Math.ceil(Math.max(0, s.answer - holgura)) > s.answer + holgura) {
        F('`answer` (' + s.answer + ') no se puede escribir: el teclado del ejercicio solo tiene cifras, sin punto ni signo de menos');
      }
    }
    if (s.ticket !== undefined) {
      var bien = Array.isArray(s.ticket) && s.ticket.every(function (r) {
        return Array.isArray(r) && r.length === 2 && r.every(esTexto);
      });
      if (!bien) F('`ticket` tiene que ser una lista de renglones [concepto, cantidad], los dos como texto');
    }
  },
  desliza: function (s, F) {
    var lados = [];
    if (!Array.isArray(s.lados) || s.lados.length !== 2 ||
        !s.lados.every(function (d) { return esObjeto(d) && esTexto(d.id) && esTexto(d.t); })) {
      F('`lados` son dos, cada uno con `id` y `t`'); return;
    }
    lados = [s.lados[0].id, s.lados[1].id];
    if (lados[0] === lados[1]) F('los dos lados se llaman igual («' + lados[0] + '»)');
    else if (comoSeLee(s.lados[0].t) === comoSeLee(s.lados[1].t)) {
      F('los dos lados dicen «' + s.lados[0].t.trim() + '»: son dos botones que no se distinguen');
    }
    s.lados.forEach(function (d) { camposSueltos(d, ['id', 't'], F, 'un lado'); });
    if (!Array.isArray(s.cartas) || !s.cartas.length) { F('faltan las `cartas`'); return; }
    /* desliza.js lleva cada carta por su lugar, así que una repetida no
       atora el juego como en `order`. Pero es un error de copiar y pegar: si
       las dos van al mismo lado, es la misma pregunta dos veces; si van a
       lados distintos, una de las dos se falla siempre. */
    var vaDe = Object.create(null);
    s.cartas.forEach(function (c, k) {
      if (!esObjeto(c) || !esTexto(c.t)) return;
      var clave = comoSeLee(c.t);
      if (!vaDe[clave]) { vaDe[clave] = { k: k, va: c.va }; return; }
      var antes = vaDe[clave];
      F('la carta ' + (k + 1) + ' repite la ' + (antes.k + 1) + ' («' + corta(c.t.replace(/\s+/g, ' ').trim(), 40) + '»)' +
        (antes.va === c.va ? ': es la misma pregunta dos veces' : ' y la manda al otro lado: una de las dos se fallaría siempre'));
    });
    s.cartas.forEach(function (c, k) {
      if (!esObjeto(c) || !esTexto(c.t)) { F('la carta ' + (k + 1) + ' no trae `t`'); return; }
      if (lados.indexOf(c.va) < 0) {
        F('la carta ' + (k + 1) + ' va a «' + c.va + '», que no es ninguno de los dos lados (' + lados.join(', ') + ')');
      }
      if (c.emoji !== undefined && typeof c.emoji !== 'string') F('el `emoji` de la carta ' + (k + 1) + ' no es un texto');
      if (c.why !== undefined && !esTexto(c.why)) F('el `why` de la carta ' + (k + 1) + ' está vacío');
      camposSueltos(c, ['emoji', 't', 'va', 'why'], F, 'una carta');
    });
    if (s.segundos !== undefined && (!esNumero(s.segundos) || s.segundos < 0)) F('`segundos` es un número (0 = sin reloj)');
    if (s.pasa !== undefined && (!esNumero(s.pasa) || s.pasa < 1 || s.pasa > s.cartas.length || s.pasa % 1)) {
      F('`pasa` (' + s.pasa + ') tiene que ser un entero entre 1 y las ' + s.cartas.length + ' cartas');
    }
    if (s.siSobra !== undefined && !esTexto(s.siSobra)) F('`siSobra` está vacío');
  },
  chat: function (s, F) {
    if (!esTexto(s.quien)) F('un chat necesita `quien`: alguien tiene que estar escribiendo');
    if (!esTexto(s.abre)) F('falta `abre`, el primer mensaje');
    if (!esObjeto(s.nodos) || !Array.isArray(s.nodos.inicio)) { F('faltan los `nodos`, empezando por `inicio`'); return; }
    Object.keys(s.nodos).forEach(function (n) {
      if (n === 'gana' || n === 'pierde') F('un nodo no puede llamarse «' + n + '»: así se llaman los dos finales');
      if (!Array.isArray(s.nodos[n]) || !s.nodos[n].length) { F('el nodo «' + n + '» no trae opciones'); return; }
      s.nodos[n].forEach(function (o, k) {
        var cual = 'la opción ' + (k + 1) + ' de «' + n + '»';
        if (!esObjeto(o) || !esTexto(o.yo) || !esTexto(o.el) || !esTexto(o.va)) {
          F(cual + ' tiene que traer `yo`, `el` y `va`'); return;
        }
        camposSueltos(o, ['yo', 'el', 'va', 'fin'], F, cual);
        if (o.fin !== undefined) {
          if (!esObjeto(o.fin)) { F('el `fin` de ' + cual + ' tiene que ser un objeto'); return; }
          if (o.va !== 'gana' && o.va !== 'pierde') F(cual + ' trae `fin` y no termina la plática: ese texto no saldría nunca');
          camposSueltos(o.fin, ['explica', 'dice', 'titulo', 'sello'], F, 'el `fin` de ' + cual);
          ['explica', 'dice', 'titulo', 'sello'].forEach(function (k2) {
            if (o.fin[k2] !== undefined && !esTexto(o.fin[k2])) F('`fin.' + k2 + '` de ' + cual + ' está vacío');
          });
        }
      });
    });
  },
  error: function (s, F) {
    if (!Array.isArray(s.frases) || s.frases.length < 2) { F('faltan las `frases`'); return; }
    var malas = 0;
    s.frases.forEach(function (f, k) {
      if (!esObjeto(f) || !esTexto(f.t)) { F('la frase ' + (k + 1) + ' no trae `t`'); return; }
      if (f.mal !== undefined && typeof f.mal !== 'boolean') F('el `mal` de la frase ' + (k + 1) + ' tiene que ser true');
      if (f.mal === true) malas++;
      camposSueltos(f, ['t', 'mal'], F, 'una frase');
    });
    if (malas !== 1) F('tiene ' + malas + ' frases con `mal: true` y lleva una sola');
    if (s.emoji !== undefined && typeof s.emoji !== 'string') F('`emoji` tiene que ser un texto');
  },
  voz: function (s, F) {
    if (!esTexto(s.frase)) { F('falta `frase`'); return; }
    var partes = s.frase.match(/\[[^\[\]]+\]/g) || [];
    if (!partes.length) { F('la frase no trae ninguna parte entre corchetes'); return; }
    if (!Array.isArray(s.oye) || !s.oye.every(function (o) { return Array.isArray(o) && o.length && o.every(esTexto); })) {
      F('`oye` tiene que ser una lista de listas de palabras: [[ … ], [ … ]]'); return;
    }
    if (partes.length !== s.oye.length) {
      F('la frase tiene ' + partes.length + ' partes entre corchetes y `oye` trae ' + s.oye.length + ' entradas'); return;
    }
    /* Cada parte se enciende cuando se oye una de sus palabras, comparando sin
       acentos. Si ninguna está en la parte, decir la frase tal cual no la
       encendería nunca. */
    partes.forEach(function (p, k) {
      var dicha = sinAcentos(p);
      var alguna = s.oye[k].some(function (w) { return dicha.indexOf(sinAcentos(w)) >= 0; });
      if (!alguna) F('ninguna palabra de `oye[' + k + ']` (' + s.oye[k].join(', ') + ') está en la parte ' + p + ': no se encendería al decirla');
    });
  },
  regateo: function (s, F, F2) {
    esquemaDeslizador(s, F2);
    if (!esTexto(s.quien)) F('un regateo necesita `quien`: alguien tiene que regatear');
    var pideCuenta = false;
    lista(s.bands).forEach(function (b, k) {
      if (!esObjeto(b)) return;
      ['dice', 'cita', 'momento'].forEach(function (c) {
        if (!esTexto(b[c])) F('la banda ' + (k + 1) + ' no trae `' + c + '`');
      });
      if (typeof b.msg === 'string' && b.msg.indexOf('{cuenta}') >= 0) pideCuenta = true;
    });
    if (s.cuenta !== undefined) {
      var c = s.cuenta;
      var deTotal = esObjeto(c) && esNumero(c.de) && esTexto(c.etiqueta);
      var dePrecio = esObjeto(c) && esNumero(c.precio) && esNumero(c.costo) && esNumero(c.piezas) && esTexto(c.pieza);
      if (!deTotal && !dePrecio) F('`cuenta` es { de, etiqueta } o { precio, costo, piezas, pieza }');
      else camposSueltos(c, deTotal ? ['de', 'etiqueta'] : ['precio', 'costo', 'piezas', 'pieza'], F, '`cuenta`');
    } else if (pideCuenta) {
      F('una banda escribe {cuenta} y el paso no trae `cuenta`: saldría la llave en pantalla');
    }
    if (s.boton !== undefined && !esTexto(s.boton)) F('`boton` está vacío');
  },
  elige: function (s, F) {
    if (!Array.isArray(s.opts) || s.opts.length < 2) { F('hacen falta al menos dos opciones en `opts`'); return; }
    var algunaGuarda = false;
    s.opts.forEach(function (o, k) {
      if (!esObjeto(o) || !esTexto(o.t)) { F('la opción ' + (k + 1) + ' no trae `t`'); return; }
      if (!esTexto(o.eco)) F('la opción ' + (k + 1) + ' no trae `eco`: es lo que contesta Chispa al elegirla');
      if (o.guarda !== undefined && o.guarda !== false) F('en una opción, `guarda` solo puede ser false («esta no se apunta»)');
      if (o.guarda !== false) algunaGuarda = true;
    });
    if (algunaGuarda && !esTexto(s.guarda)) F('falta `guarda`: con qué nombre se apunta lo elegido en el emprendimiento');
  }
};

/* Campos de más en un objeto de dentro de un paso. Va con la regla del tipo:
   el aviso sale junto a los demás de ese ejercicio. */
function camposSueltos(obj, permitidos, F, de) {
  Object.keys(obj).forEach(function (k) {
    if (permitidos.indexOf(k) < 0) F('el campo «' + k + '» no existe en ' + de + parecido(k, permitidos));
  });
}

function revisarEsquema(l, inf) {
  var aqui = donde(l);
  if (!esTexto(l.id)) inf.falla('2.leccion', aqui, 'falta `id`');
  if (!esTexto(l.title)) inf.falla('2.leccion', aqui, 'falta `title`');
  if (!esNumero(l.level)) inf.falla('2.leccion', aqui, 'falta `level`');
  if (!esNumero(l.xp) || l.xp <= 0) inf.falla('2.leccion', aqui, '`xp` tiene que ser un número mayor que cero');
  if (!esNumero(l.min) || l.min <= 0) {
    inf.falla('2.leccion', aqui, '`min` tiene que ser un número mayor que cero: el mapa lo enseña y el motor lo suma');
  }
  if (!Array.isArray(l.steps) || !l.steps.length) { inf.falla('2.leccion', aqui, 'no trae ejercicios en `steps`'); return; }
  camposDe(l, CAMPOS_LECCION, inf, aqui, 'una lección');
  if (l.intro !== undefined) {
    if (!esObjeto(l.intro)) inf.falla('2.leccion', aqui, '`intro` tiene que ser { frase, con }');
    else camposDe(l.intro, ['frase', 'con'], inf, donde(l, 'intro'), '`intro`');
  }
  if (l.cierre !== undefined) {
    if (!esObjeto(l.cierre)) inf.falla('2.leccion', aqui, '`cierre` tiene que ser un objeto');
    else camposDe(l.cierre, ['quien', 'si', 'titulo', 'dice', 'logro', 'otra'], inf, donde(l, 'cierre'), '`cierre`');
  }

  l.steps.forEach(function (s, i) {
    var sitio = donde(l, 'steps[' + i + ']');
    if (!esObjeto(s)) { inf.falla('2.tipo', sitio, 'no es un ejercicio'); return; }
    if (TIPOS.indexOf(s.type) < 0) {
      inf.falla('2.tipo', sitio, 'el tipo «' + s.type + '» no existe' + parecido(String(s.type), TIPOS) +
                '. Los diecisiete: ' + TIPOS.join(', '));
      return;
    }

    /* — los campos que puede llevar cualquiera — */
    var C = function (msg) { inf.falla('2.comun', sitio, msg); };
    if (!esTexto(s.q)) C('falta `q`, la consigna');
    if (s.sub !== undefined && typeof s.sub !== 'string') C('`sub` tiene que ser un texto');
    if (s.dice !== undefined && !esTexto(s.dice)) C('`dice` está vacío');
    if (s.clave !== undefined && [0, 1, 2].indexOf(s.clave) < 0) {
      C('`clave` es 0, 1 o 2 —cuál de las tres ideas de `concept.keys` enseña— y aquí vale ' + JSON.stringify(s.clave));
    }
    ['caso', 'dificil', 'aplica'].forEach(function (k) {
      if (s[k] !== undefined && s[k] !== true) C('`' + k + '` solo puede ser true (o no estar)');
    });
    if (s.aplica !== undefined && s.type !== 'elige') {
      C('`aplica` solo lo lleva `elige`: cualquier otro tipo tendría una respuesta «correcta» sobre un negocio que la app no conoce');
    }
    if (s.explain !== undefined && typeof s.explain !== 'string') C('`explain` tiene que ser un texto');

    var veredicto = CAMPOS_VEREDICTO.concat(s.type === 'chat' ? ['sello'] : []);
    ['siAcierta', 'siFalla'].forEach(function (lado) {
      var r = s[lado];
      if (r === undefined) return;
      if (!esObjeto(r)) { C('`' + lado + '` tiene que ser un objeto: { dice, explica, titulo, momento, chispa }'); return; }
      camposDe(r, veredicto, inf, sitio + ' · ' + lado, '`' + lado + '`' + (s.type === 'chat' ? '' : ' (`sello` es solo del chat)'));
      ['dice', 'explica', 'titulo', 'momento', 'sello'].forEach(function (k) {
        if (r[k] !== undefined && !esTexto(r[k])) C('`' + lado + '.' + k + '` está vacío');
      });
      if (r.chispa !== undefined && ['dinero', 'sorpresa'].indexOf(r.chispa) < 0) {
        C('`' + lado + '.chispa` solo puede ser «dinero» o «sorpresa», y aquí vale ' + JSON.stringify(r.chispa));
      }
    });

    /* — los campos del tipo — */
    var permitidos = CAMPOS_COMUNES.concat(CAMPOS[s.type]);
    Object.keys(s).forEach(function (k) {
      if (permitidos.indexOf(k) >= 0) return;
      inf.falla('2.campo', sitio, 'el campo «' + k + '» no existe en un `' + s.type + '`' + parecido(k, permitidos));
    });
    if ((s.type === 'voz' || s.type === 'elige') && s.siFalla !== undefined) {
      inf.falla('2.campo', sitio, 'un `' + s.type + '` no lleva `siFalla`: aquí no se falla, y ese texto no saldría nunca');
    }
    if (CAMPOS_OPCION[s.type]) {
      lista(s.opts).forEach(function (o, k) {
        if (esObjeto(o)) camposDe(o, CAMPOS_OPCION[s.type], inf, sitio + ' · opts[' + k + ']', 'una opción de `' + s.type + '`');
      });
    }
    if (s.type === 'slider' || s.type === 'regateo') {
      var deBanda = ['max', 'label', 'tone', 'msg'].concat(s.type === 'regateo' ? ['momento', 'dice', 'cita'] : []);
      lista(s.bands).forEach(function (b, k) {
        if (esObjeto(b)) camposDe(b, deBanda, inf, sitio + ' · bands[' + k + ']', 'una banda de `' + s.type + '`');
      });
    }

    var regla = '2.' + s.type;
    ESQUEMA[s.type](s,
      function (msg) { inf.falla(regla, sitio, msg); },
      function (msg) { inf.falla('2.slider', sitio, msg); });
  });
}

/* ==========================================================================
   3 · EL CHAT SE ACABA Y SE EXPLICA
   ========================================================================== */

/** Todas las pláticas posibles, de `inicio` a su final. Cada ruta es la lista
    de opciones elegidas; `fin` dice en qué acabó: 'gana', 'pierde', 'vuelta'
    (regresó a un nodo por el que ya había pasado) o 'roto' (un `va` que no
    existe). */
function rutasDelChat(s) {
  var rutas = [];
  if (!esObjeto(s.nodos) || !Array.isArray(s.nodos.inicio)) return rutas;
  function anda(nodo, pasos, vistos) {
    lista(s.nodos[nodo]).forEach(function (o, k) {
      if (!esObjeto(o)) return;
      var camino = pasos.concat([{ nodo: nodo, k: k, o: o }]);
      if (o.va === 'gana' || o.va === 'pierde') rutas.push({ pasos: camino, fin: o.va });
      else if (!Object.prototype.hasOwnProperty.call(s.nodos, o.va)) rutas.push({ pasos: camino, fin: 'roto' });
      else if (vistos.indexOf(o.va) >= 0) rutas.push({ pasos: camino, fin: 'vuelta' });
      else anda(o.va, camino, vistos.concat([o.va]));
    });
  }
  anda('inicio', [], ['inicio']);
  return rutas;
}

function revisarChat(l, inf) {
  lista(l.steps).forEach(function (s, i) {
    if (!esObjeto(s) || s.type !== 'chat' || !esObjeto(s.nodos) || !Array.isArray(s.nodos.inicio)) return;
    var sitio = donde(l, 'steps[' + i + ']');
    var rutas = rutasDelChat(s);
    var alcanzados = { inicio: true }, rotos = {}, vueltas = {};

    rutas.forEach(function (r) {
      r.pasos.forEach(function (p) { alcanzados[p.nodo] = true; });
      var ultimo = r.pasos[r.pasos.length - 1];
      if (r.fin === 'roto') rotos[ultimo.nodo + '[' + ultimo.k + '] → ' + ultimo.o.va] = true;
      if (r.fin === 'vuelta') vueltas[ultimo.nodo + ' → ' + ultimo.o.va] = true;
    });

    Object.keys(rotos).forEach(function (r) {
      inf.falla('3.va', sitio, 'la opción ' + r + ' lleva a un nodo que no existe: la plática se quedaría sin salida');
    });
    Object.keys(vueltas).forEach(function (v) {
      inf.falla('3.vuelta', sitio, 'hay una vuelta (' + v + '): se puede platicar sin terminar nunca');
    });
    if (!rutas.some(function (r) { return r.fin === 'gana'; })) {
      inf.falla('3.gana', sitio, 'desde `inicio` no hay forma de llegar a «gana»: este chat no se puede acertar');
    }
    if (!rutas.some(function (r) { return r.fin === 'pierde'; })) {
      inf.falla('3.pierde', sitio, 'desde `inicio` no hay forma de llegar a «pierde»: si no se puede fallar, no es un ejercicio');
    }

    var larga = 0;
    rutas.forEach(function (r) { if (r.fin === 'gana' || r.fin === 'pierde') larga = Math.max(larga, r.pasos.length); });
    if (larga > 4) inf.falla('3.turnos', sitio, 'la plática más larga tiene ' + larga + ' turnos y caben cuatro');

    Object.keys(s.nodos).forEach(function (n) {
      if (!alcanzados[n]) inf.falla('3.suelto', sitio, 'al nodo «' + n + '» no llega ninguna opción: es texto que nadie va a leer');
    });

    /* Cada forma de perder se explica sola. Con una sola salida que pierde,
       `siFalla.explica` basta; con más de una, diría algo falso en alguna. */
    var pierden = [];
    Object.keys(s.nodos).forEach(function (n) {
      lista(s.nodos[n]).forEach(function (o, k) {
        if (esObjeto(o) && o.va === 'pierde') pierden.push({ n: n, k: k, o: o });
      });
    });
    if (pierden.length > 1) {
      pierden.forEach(function (p) {
        if (!esObjeto(p.o.fin) || !esTexto(p.o.fin.explica)) {
          inf.falla('3.fin', sitio, 'se pierde por ' + pierden.length + ' caminos y la opción ' + (p.k + 1) + ' de «' + p.n +
                    '» no trae su `fin.explica`: Chispa explicaría algo que no pasó');
        }
      });
    }
  });
}

/* ==========================================================================
   4 · LOS VECINOS EXISTEN
   ========================================================================== */

function revisarVecinos(l, inf, lasFrases) {
  if (esObjeto(l.intro) && l.intro.con !== undefined && esTexto(l.intro.con) && !esVecino(l.intro.con)) {
    inf.falla('4.quien', donde(l, 'intro.con'), '«' + l.intro.con + '» no es un vecino. Son: ' + IDS.join(', '));
  }
  if (esObjeto(l.cierre) && esTexto(l.cierre.quien) && !esVecino(l.cierre.quien)) {
    inf.falla('4.quien', donde(l, 'cierre.quien'), '«' + l.cierre.quien + '» no es un vecino. Son: ' + IDS.join(', '));
  }

  lista(l.steps).forEach(function (s, i) {
    if (!esObjeto(s)) return;
    var sitio = donde(l, 'steps[' + i + ']');
    var hayQuien = s.quien !== undefined;

    if (hayQuien && !esVecino(s.quien)) {
      inf.falla('4.quien', sitio, '«' + s.quien + '» no es un vecino' + parecido(String(s.quien), IDS) +
                '. Son: ' + IDS.join(', ') + '. Chispa no va aquí: ella está siempre, en el pie');
    }

    /* Nadie habla sin decir quién es. En `chat` y `regateo` la falta de
       `quien` ya la dice su esquema, una vez y no una por frase. */
    if (!hayQuien && s.type !== 'chat' && s.type !== 'regateo') {
      var mudos = lasFrases.filter(function (e) { return e.paso === i && e.voz === 'vecino'; })
                           .map(function (e) { return '`' + e.corta + '`'; });
      if (mudos.length) {
        inf.falla('4.dice', sitio, mudos.join(', ') + ' no ' + (mudos.length > 1 ? 'van' : 'va') +
                  ' sin `quien`: es lo que dice un vecino, y falta decir cuál');
      }
    }

    /* Los momentos: en los dos veredictos y en las bandas del regateo. */
    var momentos = [];
    ['siAcierta', 'siFalla'].forEach(function (lado) {
      if (esObjeto(s[lado]) && esTexto(s[lado].momento)) momentos.push({ ruta: lado + '.momento', m: s[lado].momento, banda: false });
    });
    if (s.type === 'regateo') {
      lista(s.bands).forEach(function (b, k) {
        if (esObjeto(b) && esTexto(b.momento)) momentos.push({ ruta: 'bands[' + k + '].momento', m: b.momento, banda: true });
      });
    }
    momentos.forEach(function (x) {
      if (!hayQuien) {
        inf.falla('4.momento', sitio + ' · ' + x.ruta, 'pide el momento «' + x.m + '» y el paso no dice de quién');
        return;
      }
      if (!esVecino(s.quien)) return;   // ya se dijo arriba
      var suyos = VECINOS[s.quien].momentos;
      if (suyos.indexOf(x.m) < 0) {
        inf.falla('4.momento', sitio + ' · ' + x.ruta, VECINOS[s.quien].nombre + ' no tiene el momento «' + x.m + '»' +
                  parecido(x.m, suyos) + ': se pintaría en reposo, como si no reaccionara. Los suyos: ' + suyos.join(', '));
        return;
      }
      if (s.quien === 'ramiro' && x.m === 'fallo' && !x.banda) {
        inf.falla('4.ramiro', sitio + ' · ' + x.ruta, 'el `fallo` de Don Ramiro es una risa pensada para el regateo; ' +
                  'fuera de una banda de `regateo` se lee como burla. Sin `momento`, pone `seva`');
      }
    });
  });
}

/* ---------- la tabla contra el elenco de verdad ---------- */

/** Carga el elenco sin navegador y devuelve lo que este script necesita
    saber de él, o `null` si todavía no hay de dónde leerlo. Lanza si existe
    pero no se puede cargar: un verificador que no puede leer el elenco no
    tiene por qué ser el último en enterarse. */
function elencoDeVerdad() {
  if (!hay('js/elenco')) return null;
  var archivos = ['datos.js', 'dibujo.js'].concat(IDS.map(function (i) { return i + '.js'; }));
  var ventana = {};
  archivos.forEach(function (f) { new Function('window', leer('js/elenco/' + f))(ventana); });
  var E = ventana.Elenco;
  if (!E || !E.ELENCO) throw new Error('js/elenco/ no publicó `window.Elenco`');
  /* Lo que se le pregunta al elenco es lo que promete su manual
     (js/elenco/LEEME.md). Si falta, se dice cuál: comparar contra un
     elenco a medias daría un «coincide» que no lo es. */
  ['ids', 'nombre', 'momentos', 'reaccion'].forEach(function (f) {
    if (typeof E[f] !== 'function') throw new Error('`Elenco.' + f + '` no es una función');
  });

  var real = { origen: 'js/elenco', ids: E.ids(), nombre: {}, momentos: {}, alFallar: {}, habla: {} };
  real.ids.forEach(function (id) {
    var p = E.ELENCO[id] || {};
    real.nombre[id] = E.nombre(id);
    real.momentos[id] = E.momentos(id);
    real.alFallar[id] = E.reaccion(id, false).momento;
    real.habla[id] = lista(p.habla);
  });
  if (E.CHISPA) real.habla.chispa = lista(E.CHISPA.habla);
  return real;
}

function compararElenco(real, inf) {
  var sitio = real.origen || 'el elenco';
  IDS.forEach(function (id) {
    if (real.ids.indexOf(id) < 0) inf.falla('4.elenco', sitio, 'la tabla de este script tiene a «' + id + '» y el elenco no');
  });
  real.ids.forEach(function (id) {
    if (!esVecino(id)) {
      inf.falla('4.elenco', sitio, 'el elenco tiene a «' + id + '» y la tabla VECINOS de este script no: apúntalo a mano');
      return;
    }
    var mio = VECINOS[id];
    if (real.nombre[id] !== mio.nombre) {
      inf.falla('4.elenco', sitio, '«' + id + '» se llama «' + real.nombre[id] + '» en el elenco y «' + mio.nombre + '» en la tabla');
    }
    var suyos = lista(real.momentos[id]).slice().sort().join(', '), mios = mio.momentos.slice().sort().join(', ');
    if (suyos !== mios) {
      inf.falla('4.elenco', sitio, 'los momentos de «' + id + '» no coinciden: el elenco tiene [' + suyos + '] y la tabla [' + mios + ']');
    }
    if (real.alFallar[id] !== undefined && real.alFallar[id] !== mio.alFallar) {
      inf.falla('4.elenco', sitio, 'al fallar, «' + id + '» pone «' + real.alFallar[id] + '» en el elenco y «' + mio.alFallar + '» en la tabla');
    }
  });
  /* Las muletillas del elenco tienen que tener dueño aquí, y el mismo. Si
     alguien le cambia la muletilla a un vecino, la regla 6 se queda vigilando
     una frase que ya nadie dice. */
  Object.keys(real.habla).forEach(function (id) {
    real.habla[id].forEach(function (frase) {
      var duenos = duenosDe(frase).map(function (m) { return m[0]; });
      if (duenos.indexOf(id) < 0) {
        inf.falla('4.elenco', sitio, 'la muletilla «' + frase + '» de «' + id + '» no está en MULETILLAS de este script con ese dueño');
      }
    });
  });
}

/* ==========================================================================
   5 · UNA CONVERTIDA ESTÁ BIEN ARMADA Y ENSEÑA (7.5 y 7.2)
   ========================================================================== */

function revisarConvertida(l, inf, dePrueba) {
  var aqui = donde(l), pasos = lista(l.steps), n = pasos.length;

  /* Lo que es del armado de la lección entera. En una lección de prueba
     (level 0) sale como aviso: ver la cabecera de este archivo. */
  function arma(regla, sitio, msg) {
    if (dePrueba) inf.avisa(regla, sitio, msg + ' (es una lección de prueba: no falla)');
    else inf.falla(regla, sitio, msg);
  }
  var tipo = function (i) { return esObjeto(pasos[i]) ? pasos[i].type : undefined; };

  if (n < 8 || n > 12) arma('5.pasos', aqui, 'tiene ' + n + ' ejercicios y una convertida lleva de 8 a 12');

  pasos.forEach(function (s, i) {
    if (!esObjeto(s)) return;
    var sitio = donde(l, 'steps[' + i + ']');
    if (s.type === 'write') {
      inf.falla('5.write', sitio, 'el ejercicio de escribir no entra en una convertida (7.4): lo que pedía lo pide la misión o lo recoge `elige`');
    }
    if (s.explain !== undefined) {
      inf.falla('5.explain', sitio, 'trae `explain`. En una convertida no se muestra: su texto se muda a `siAcierta.explica` ' +
                'o a `siFalla.explica`, en la voz de Chispa, o se da de baja en el inventario');
    }
  });

  /* — intro — */
  var intro = esObjeto(l.intro) ? l.intro : {};
  if (!esTexto(intro.frase)) inf.falla('5.intro', aqui, 'falta `intro.frase`: la frase con la que Chispa presenta la idea');
  if (!esTexto(intro.con)) inf.falla('5.intro', aqui, 'falta `intro.con`: el vecino que se asoma («Hoy te toca con…»)');

  /* — los dos primeros se contestan con lo que hay en pantalla — */
  [0, 1].forEach(function (i) {
    if (!esObjeto(pasos[i])) return;
    var sitio = donde(l, 'steps[' + i + ']');
    if (DE_RECONOCER.indexOf(pasos[i].type) < 0) {
      arma('5.primeros', sitio, 'es de los dos primeros y es un `' + pasos[i].type + '`: tienen que ser de reconocer (' +
           DE_RECONOCER.join(', ') + ')');
    }
    var cuentas = [];
    cadenas(pasos[i], '', function (t, ruta) { if (/[$×]/.test(t)) cuentas.push('`' + ruta + '`'); });
    if (cuentas.length) {
      arma('5.primeros', sitio, 'es de los dos primeros y lleva «$» o «×» en ' + cuentas.join(', ') +
           ': se contestan sin cuentas, con la frase de Chispa y el globo del vecino');
    }
  });

  /* — la mezcla — */
  var veces = {};
  pasos.forEach(function (s, i) {
    var t = tipo(i);
    if (!t) return;
    veces[t] = (veces[t] || 0) + 1;
    if (i > 0 && tipo(i - 1) === t) {
      arma('5.seguidos', donde(l, 'steps[' + i + ']'), 'es un `' + t + '` y el anterior también: ningún tipo va dos veces seguidas');
    }
  });
  Object.keys(veces).forEach(function (t) {
    if (veces[t] > 3) arma('5.repetido', aqui, 'el tipo `' + t + '` sale ' + veces[t] + ' veces y caben tres');
  });

  var conVecino = pasos.filter(function (s) { return esObjeto(s) && s.quien !== undefined; }).length;
  if (conVecino < Math.ceil(n / 2)) {
    arma('5.vecinos', aqui, 'solo ' + conVecino + ' de ' + n + ' ejercicios llevan vecino y hace falta al menos la mitad: ' +
         'quien te habla es alguien del barrio, no un párrafo');
  }
  var nuevos = pasos.filter(function (s) {
    return esObjeto(s) && s.type !== 'elige' && TIPOS_NUEVOS.indexOf(s.type) >= 0;
  }).length;
  if (nuevos < 3) {
    arma('5.nuevos', aqui, 'solo ' + nuevos + ' ejercicios son de tipo nuevo y hacen falta tres, sin contar `elige`: ' +
         'si no, es el cuestionario de siempre con dos vecinos pegados');
  }

  var eliges = [];
  pasos.forEach(function (s, i) { if (tipo(i) === 'elige') eliges.push(i); });
  if (eliges.length !== 1) arma('5.elige', aqui, 'tiene ' + eliges.length + ' `elige` y lleva exactamente uno');
  else if (eliges[0] < n - 3) {
    arma('5.elige', donde(l, 'steps[' + eliges[0] + ']'), 'el `elige` va entre los tres últimos y está en el lugar ' + (eliges[0] + 1) + ' de ' + n);
  }

  /* — las tres ideas y el caso — */
  var keys = esObjeto(l.concept) ? lista(l.concept.keys) : [];
  [0, 1, 2].forEach(function (k) {
    if (!pasos.some(function (s) { return esObjeto(s) && s.clave === k; })) {
      arma('5.claves', aqui, 'ningún ejercicio dice enseñar la idea ' + (k + 1) + ' (`clave: ' + k + '`)' +
           (esTexto(keys[k]) ? ': «' + corta(keys[k], 70) + '»' : ''));
    }
  });
  if (!pasos.some(function (s) { return esObjeto(s) && s.caso === true; })) {
    arma('5.caso', aqui, 'ningún ejercicio dice enseñar el caso (`caso: true`)');
  }

  /* — el veredicto enseña: las dos explicaciones — */
  pasos.forEach(function (s, i) {
    if (!esObjeto(s) || TIPOS.indexOf(s.type) < 0 || s.type === 'write' || s.type === 'elige') return;
    var sitio = donde(l, 'steps[' + i + ']');
    var acierta = esObjeto(s.siAcierta) && esTexto(s.siAcierta.explica);
    var falla = esObjeto(s.siFalla) && esTexto(s.siFalla.explica);
    if (s.type === 'slider' || s.type === 'regateo') {
      /* Aquí la explicación es el `msg` de la banda en la que cayó. Una
         `explica` suelta no saldría nunca, y alguien creería que sí. */
      if (acierta || falla) {
        inf.falla('5.explica', sitio, 'en un `' + s.type + '` la explicación va en el `msg` de cada banda: ' +
                  'no lleva `siAcierta.explica` ni `siFalla.explica`');
      }
      return;
    }
    if (!acierta) inf.falla('5.explica', sitio, 'falta `siAcierta.explica`: lo que dice Chispa, de «tú», cuando se acierta');
    if (s.type === 'voz') return;   // aquí no se falla
    if (!falla) inf.falla('5.explica', sitio, 'falta `siFalla.explica`: la respuesta en una frase, de «nos», cuando se falla');
  });

  /* — concept y cas siguen ahí: ahora son la hoja «La idea completa» — */
  var c = l.concept, cas = l.cas;
  if (!esObjeto(c) || !esTexto(c.title) || !Array.isArray(c.body) || !c.body.length ||
      !Array.isArray(c.keys) || c.keys.length !== 3 || !c.keys.every(esTexto)) {
    arma('5.concepto', aqui, '`concept` tiene que seguir entero —título, párrafos y sus tres ideas—: es la hoja «La idea completa»');
  }
  if (!esObjeto(cas) || !esTexto(cas.title) || !esTexto(cas.text)) {
    arma('5.concepto', aqui, '`cas` tiene que seguir ahí, con su título y su texto: va en la hoja «La idea completa»');
  }

  /* — el cierre no promete de más — */
  if (esObjeto(l.cierre)) {
    var ci = l.cierre, sitioC = donde(l, 'cierre');
    if (!esTexto(ci.quien)) inf.falla('5.cierre', sitioC, 'falta `cierre.quien`: el vecino que acompaña a Chispa al terminar');
    if (ci.titulo !== undefined || ci.logro !== undefined) {
      if (!esNumero(ci.si) || ci.si % 1 || ci.si < 0 || ci.si >= n) {
        inf.falla('5.cierre', sitioC, 'con `titulo` o `logro` hace falta `cierre.si`: el índice, desde 0, del ejercicio que lo sostiene ' +
                  '(aquí vale ' + JSON.stringify(ci.si) + ' y hay ' + n + '). Sin él, quien falla todo leería el logro');
      }
    }
    if (ci.logro !== undefined && !esTexto(ci.otra)) {
      inf.falla('5.cierre', sitioC, 'hay `logro` y falta `cierre.otra`: lo que dice el vecino cuando ese ejercicio no se acertó');
    }
  }
}

/* ==========================================================================
   6 · LAS VOCES
   ========================================================================== */

/** Las muletillas con dueño que aparecen en un texto. */
function duenosDe(texto) {
  return MULETILLAS.filter(function (m) { return entera(m[2]).test(texto); });
}

/** Por dónde tutea Don Ramiro en un texto: las palabras sueltas («te»,
    «quieres») y los pronombres pegados a un verbo de «tú» («me explicas»).
    Cada una entre comillas, lista para el mensaje. */
function tuteoDeRamiro(texto) {
  var p = trozos(texto), t = String(texto).toLowerCase(), out = [];
  p.forEach(function (x, i) {
    if (TUTEO.indexOf(x.w) >= 0 || VERBOS_TUTEADOS.indexOf(x.w) >= 0) { out.push('«' + x.w + '»'); return; }
    var sig = p[i + 1];
    if (CLITICOS.indexOf(x.w) < 0 || !sig) return;
    /* Pegados de verdad: solo espacio en medio. «Se, es decir» no cuenta. */
    if (!/^\s+$/.test(t.slice(x.hasta, sig.desde))) return;
    if (CLITICOS.indexOf(sig.w) >= 0 || NO_SON_TUTEO_TRAS_CLITICO.indexOf(sig.w) >= 0) return;
    if (/(as|es|ás|és)$/.test(sig.w)) out.push('«' + x.w + ' ' + sig.w + '»');
  });
  return out;
}

function revisarVoces(l, inf, lasFrases, convertida) {
  lasFrases.forEach(function (e) {
    var sitio = donde(l, e.ruta);
    var cuenta = convertida || e.nuevo;   // a lo de hoy no se le exige nada nuevo

    /* — cada muletilla, en boca de su dueño — */
    var habla = e.voz === 'vecino' ? (esVecino(e.quien) ? e.quien : null) : (e.voz === 'chispa' ? 'chispa' : null);
    if (habla && cuenta) {
      duenosDe(e.texto).forEach(function (m) {
        if (m[0] !== habla) {
          inf.falla('6.dueno', sitio, '«' + m[1] + '» es de ' + nombreDe(m[0]) + ' y aquí habla ' + nombreDe(habla) +
                    ': «' + corta(e.texto) + '»');
        }
      });
    }

    /* — solo Mau cierra con 👀 — */
    if (cuenta && e.texto.indexOf('👀') >= 0) {
      if (habla !== 'mau') inf.falla('6.ojitos', sitio, 'los 👀 son de Mau, y aquí no escribe él: «' + corta(e.texto) + '»');
      else if (!/👀\s*$/.test(e.texto)) inf.falla('6.ojitos', sitio, 'Mau cierra con 👀: van al final del mensaje, no en medio');
    }

    if (e.voz === 'vecino' && e.quien === 'ramiro') {
      var tuteos = tuteoDeRamiro(e.texto);
      if (tuteos.length) {
        inf.falla('6.usted', sitio, 'Don Ramiro habla de usted y aquí tutea (' + tuteos.join(', ') + '): «' + corta(e.texto) + '»');
      }
      /* El plan lo dice de `siFalla.dice` (4.6). Aquí vale para todo lo que
         Don Ramiro dice cuando se falla: también el `fin.dice` de una salida
         del chat que pierde —que es el `siFalla.dice` de esa salida— y el
         `cierre.otra`, que sale cuando el ejercicio del logro no se acertó.
         Lo de `cierre` cuenta como regateo si `cierre.si` apunta a uno. */
      var paso = lista(l.steps)[e.paso >= 0 ? e.paso : (esObjeto(l.cierre) ? l.cierre.si : -1)];
      var enRegateo = esObjeto(paso) && paso.type === 'regateo';
      if (e.alFallar && !enRegateo && entera('je').test(e.texto)) {
        inf.falla('6.je', sitio, 'el «je» de Don Ramiro en un fallo, fuera del regateo, se lee como burla: «' + corta(e.texto) + '»');
      }
    }

    if (e.voz === 'vecino' && e.quien === 'mau') {
      var peros = [];
      if (/[A-ZÁÉÍÓÚÑÜ]/.test(e.texto)) peros.push('mayúsculas');
      if (/[áéíóúÁÉÍÓÚ]/.test(e.texto)) peros.push('acentos');
      if (/[¿¡]/.test(e.texto)) peros.push('«¿» o «¡»');
      if (peros.length) {
        inf.falla('6.mau', sitio, 'Mau escribe en minúsculas, sin acentos y sin signos de apertura, y aquí hay ' +
                  peros.join(' y ') + ': «' + corta(e.texto) + '»');
      }
    }

    if (e.voz === 'chispa' && cuenta) {
      REGANOS.forEach(function (r) {
        if (entera(r[1]).test(e.texto)) {
          inf.falla('6.regano', sitio, 'Chispa nunca dice «' + r[0] + '»: «' + corta(e.texto) + '»');
        }
      });
    }

    /* — si fallas, habla de «nos»: nada de segunda persona — */
    if (e.nos && convertida) {
      var tues = [];
      trozos(e.texto).forEach(function (p) {
        if (TUTEO.indexOf(p.w) >= 0 || PRESENTES_DE_TU.indexOf(p.w) >= 0 || PRETERITOS_CORTOS.indexOf(p.w) >= 0) tues.push('«' + p.w + '»');
        /* -íste, con acento, es el de «leíste», «creíste», «caíste». */
        else if (/(aste|iste|íste)$/.test(p.w) && p.w.length > 5 && NO_SON_PRETERITO.indexOf(p.w) < 0) tues.push('«' + p.w + '»');
      });
      var manda = new RegExp('(^|[.!?…:;¡¿«“"(]\\s*)(' + IMPERATIVOS.join('|') + ')(?![' + LETRAS + '])', 'i').exec(e.texto);
      if (manda) tues.push('el imperativo «' + manda[2] + '»');
      if (tues.length) {
        inf.falla('6.tu', sitio, 'esto se lee al fallar y habla de «tú» (' + tues.join(', ') + '): «' + corta(e.texto, 80) +
                  '». Se escribe de «nos» o hablando de la opción, no de la persona');
      } else if (/siFalla\.explica$/.test(e.corta) &&
                 !trozos(e.texto).some(function (p) { return p.w === 'nos' || /(mos|monos)$/.test(p.w); })) {
        inf.avisa('6.nos', sitio, 'no trae ni un «nos» ni un verbo en -mos: «' + corta(e.texto, 80) + '». Léelo: ¿suena a que fallamos juntos?');
      }
    }
  });

  /* — la sorpresa nunca premia; el dinero nunca consuela — */
  lista(l.steps).forEach(function (s, i) {
    if (!esObjeto(s)) return;
    if (esObjeto(s.siAcierta) && s.siAcierta.chispa === 'sorpresa') {
      inf.falla('6.chispa', donde(l, 'steps[' + i + '].siAcierta.chispa'), '`chispa: \'sorpresa\'` nunca va al acertar: la sorpresa es para los giros, no premia');
    }
    if (esObjeto(s.siFalla) && s.siFalla.chispa === 'dinero') {
      inf.falla('6.chispa', donde(l, 'steps[' + i + '].siFalla.chispa'), '`chispa: \'dinero\'` nunca va al fallar: es para cuando se cobró o se cerró una venta');
    }
  });
}

/* ==========================================================================
   7 · NADIE ASUME EL GÉNERO DE QUIEN JUEGA
   ========================================================================== */

function esAdjetivoConGenero(w) {
  if (GENERO_NO_ADJETIVOS.indexOf(w) >= 0) return false;
  if (GENERO_ADJETIVOS.indexOf(w) >= 0) return true;
  return w.length > 4 && /(ado|ada|ido|ida|oso|osa|or|ora)$/.test(w);
}

/** Lo que las tres redes atrapan en un texto: [{ regla, trozo, msg }].
    `esDeVecino`: el texto lo dice un vecino, y entonces «soy» habla de él y
    no de quien juega. */
function generoEn(texto, esDeVecino) {
  var out = [], plano = String(texto).replace(/\*/g, '');

  GENERO_SIEMPRE.forEach(function (g) {
    var m = entera(g).exec(plano);
    if (m) out.push({ regla: '7.siempre', trozo: m[0].replace(/^[^a-záéíóúüñ]/i, ''), msg: 'no se usa nunca: asume el género de quien juega' });
  });

  GENERO_VOCATIVO.forEach(function (g) {
    var re = new RegExp('(^|[,¿¡.!?…:;]\\s*)(' + g + ')(?=\\s*[,?!.…:;]|\\s*$)', 'i');
    var m = re.exec(plano);
    if (m) out.push({ regla: '7.vocativo', trozo: m[2], msg: 'llama así a quien juega, y asume su género' });
  });

  var p = trozos(plano), t = plano.toLowerCase();
  function pegadas(a, b) { return /^\s+$/.test(t.slice(p[a].hasta, p[b].desde)); }
  for (var i = 0; i < p.length; i++) {
    var j = -1;
    if (GENERO_VERBOS.indexOf(p[i].w) >= 0) {
      if (p[i].w === 'soy' && esDeVecino) continue;
      j = i + 1;
    } else if (p[i].w === 'te' && p[i + 1] && GENERO_VERBOS_CON_TE.indexOf(p[i + 1].w) >= 0 && pegadas(i, i + 1)) {
      j = i + 2;
    }
    if (j < 0) continue;
    /* Hasta dos palabras de relleno: un artículo, un «muy», un adverbio en -mente. */
    for (var salto = 0; salto <= 2 && j < p.length && pegadas(j - 1, j); salto++, j++) {
      if (esAdjetivoConGenero(p[j].w)) {
        out.push({ regla: '7.patron', trozo: t.slice(p[i].desde, p[j].hasta),
                   msg: 'asume el género de quien juega. Se escribe hablando de la cosa, no de la persona' });
        break;
      }
      if (GENERO_RELLENO.indexOf(p[j].w) < 0 && !/mente$/.test(p[j].w)) break;
    }
  }
  return out.filter(function (h) { return GENERO_EXCEPCIONES.indexOf(h.trozo.toLowerCase()) < 0; });
}

function revisarGenero(l, inf, lasFrases, convertida) {
  var deVecino = {};
  lasFrases.forEach(function (e) { if (e.voz === 'vecino') deVecino[e.ruta] = true; });
  var n = 0;
  cadenas(l, '', function (texto, ruta) {
    generoEn(texto, !!deVecino[ruta]).forEach(function (h) {
      n++;
      var msg = '«' + h.trozo + '» ' + h.msg + ': «' + corta(texto, 90) + '»';
      /* En las convertidas falla, en todo el texto, también el heredado. En
         las demás se cuenta y se lista: se corrigen al convertirlas. */
      if (convertida) inf.falla(h.regla, donde(l, ruta), msg);
      else inf.avisa(h.regla, donde(l, ruta), msg);
    });
  });
  return n;
}

/* ==========================================================================
   8 · LOS LÍMITES DE PALABRAS
   ========================================================================== */

function revisarLimites(l, inf, lasFrases, convertida) {
  lasFrases.forEach(function (e) {
    if (!(convertida || e.nuevo)) return;
    var n = palabras(e.texto), sitio = donde(l, e.ruta);
    if (e.campo === 'intro') {
      if (n < INTRO_PALABRAS[0] || n > INTRO_PALABRAS[1]) {
        inf.falla('8.palabras', sitio, 'tiene ' + n + ' palabras y la frase de Chispa lleva de ' + INTRO_PALABRAS[0] + ' a ' +
                  INTRO_PALABRAS[1] + ': «' + corta(e.texto, 80) + '»');
      }
      return;
    }
    var tope = e.campo && LIMITES[e.campo];
    if (tope && n > tope) {
      inf.falla('8.palabras', sitio, 'tiene ' + n + ' palabras y caben ' + tope + ': «' + corta(e.texto, 80) + '»');
    }
  });

  lista(l.steps).forEach(function (s, i) {
    if (!esObjeto(s)) return;
    var sitio = donde(l, 'steps[' + i + ']');
    var C = function (msg) { inf.falla('8.cuantos', sitio, msg); };
    var n;
    if (s.type === 'match' && convertida) {
      n = lista(s.pairs).length;
      if (n < 3 || n > 5) C('tiene ' + n + ' pares y van de 3 a 5');
    }
    if (s.type === 'arma') {
      n = lista(s.fichas).length + lista(s.trampas).length;
      if (n > 10) C('tiene ' + n + ' fichas contando las trampas y caben 10: tienen que entrar en dos renglones');
    }
    if (s.type === 'desliza') {
      n = lista(s.cartas).length;
      if (n < 4 || n > 8) C('tiene ' + n + ' cartas y van de 4 a 8');
    }
    if (s.type === 'error') {
      n = lista(s.frases).length;
      if (n < 3 || n > 6) C('tiene ' + n + ' frases y van de 3 a 6');
    }
    if (s.type === 'voz' && esTexto(s.frase)) {
      n = (s.frase.match(/\[[^\[\]]+\]/g) || []).length;
      if (n < 2 || n > 4) C('la frase tiene ' + n + ' partes entre corchetes y van de 2 a 4');
    }
    if (s.type === 'chat' && esObjeto(s.nodos)) {
      Object.keys(s.nodos).forEach(function (nodo) {
        n = lista(s.nodos[nodo]).length;
        if (n < 2 || n > 3) C('el nodo «' + nodo + '» tiene ' + n + ' opciones y van 2 o 3');
      });
    }
  });
}

/* ==========================================================================
   9 · LAS FICHAS
   ========================================================================== */

function revisarFichas(l, inf) {
  cadenas(l, '', function (texto, ruta) {
    var re = /\{([^{}]*)\}/g, m;
    while ((m = re.exec(texto))) {
      var nombre = m[1], sitio = donde(l, ruta);
      var enPaso = /^steps\[(\d+)\]\.(.+)$/.exec(ruta);
      var paso = enPaso ? lista(l.steps)[+enPaso[1]] : null;
      var campo = enPaso ? enPaso[2] : ruta;
      /* Personalize.text() también acepta la ficha con mayúscula inicial. */
      var base = nombre.charAt(0).toLowerCase() + nombre.slice(1);

      if (FICHAS_DEL_REGATEO.indexOf(nombre) >= 0) {
        if (!(paso && paso.type === 'regateo' && /^bands\[\d+\]\.msg$/.test(campo))) {
          inf.falla('9.valor', sitio, '{' + nombre + '} la pone el juego, y solo en el `msg` de una banda de `regateo`: aquí saldría la llave en pantalla');
        }
        continue;
      }
      if (base === 'tuProducto') {
        inf.falla('9.prohibida', sitio, '{tuProducto} escribe siempre «tus » delante: con una oferta en singular se lee «tus servicio de limpieza». Usa {productoCorto}');
        continue;
      }
      if (FICHAS_PERMITIDAS.indexOf(base) < 0) {
        inf.falla('9.prohibida', sitio, '{' + nombre + '} no es una ficha permitida' + parecido(nombre, FICHAS_PERMITIDAS) +
                  '. Son: ' + FICHAS_PERMITIDAS.map(function (f) { return '{' + f + '}'; }).join(', '));
        continue;
      }
      var enSuSitio = paso && paso.type === 'elige' && /^(q|sub|opts\[\d+\]\.(t|eco))$/.test(campo);
      if (!enSuSitio) {
        inf.falla('9.fuera', sitio, '{' + nombre + '} es una ficha del negocio y solo va en un `elige`, en `q`, `sub`, `t` o `eco`: ' +
                  'en cualquier otro sitio saldría la llave tal cual');
        continue;
      }
      /* El cliente puede ser «una mamá joven» o «dueños de taller», y el
         producto, singular o plural: una ficha no puede ser el sujeto de un
         verbo. Va detrás de una preposición o de dos puntos. */
      var antes = texto.slice(0, m.index).replace(/\s+$/, '');
      var previa = (antes.match(new RegExp('([' + LETRAS + ']+)$', 'i')) || [])[1];
      var bien = /:$/.test(antes) || (previa && ANTES_DE_UNA_FICHA.indexOf(previa.toLowerCase()) >= 0);
      if (!bien) {
        inf.falla('9.lugar', sitio, '{' + nombre + '} va detrás de «en», «de», «para», «con» o de dos puntos, nunca de sujeto: «' +
                  corta(texto, 80) + '»');
      }
    }
  });
}

/* ==========================================================================
   10 · EL INVENTARIO DE LO HEREDADO (solo con --archivo)

   «No se tira ni una línea» vale para el concepto y el caso. Para lo demás,
   alguien tiene que decidir línea por línea y dejarlo escrito: cada borrador
   abre con un comentario HEREDADO que dice qué fue de cada `explain`, cada
   `why` y cada `write` de la lección de hoy (7.4).
   ========================================================================== */

/** Los textos de una lección de hoy que alguien tiene que decidir. */
function heredado(hoy) {
  var out = [];
  lista(hoy.steps).forEach(function (s, i) {
    if (!esObjeto(s)) return;
    if (esTexto(s.explain)) out.push({ clase: 'explain', texto: s.explain, paso: i + 1 });
    lista(s.opts).forEach(function (o) {
      if (esObjeto(o) && esTexto(o.why)) out.push({ clase: 'why', texto: o.why, paso: i + 1 });
    });
    if (s.type === 'write' && esTexto(s.q)) out.push({ clase: 'write', texto: s.q, paso: i + 1 });
  });
  return out;
}

function aplana(s) { return String(s).replace(/\*/g, '').replace(/\s+/g, ' ').toLowerCase(); }

/** Las cuatro primeras palabras: por ellas se busca cada texto en el inventario. */
function llave(texto) {
  return aplana(texto).trim().split(' ').slice(0, 4).join(' ').replace(/[.,;:…!?]+$/, '');
}

function revisarInventario(hoy, fuente, inf, sitio) {
  var bloques = (fuente.match(/\/\*[\s\S]*?\*\//g) || []).filter(function (b) { return /HEREDADO/.test(b); });
  /* Si un archivo trae varios inventarios, vale el que nombra a esta lección. */
  var suyos = bloques.filter(function (b) { return b.indexOf(hoy.id) >= 0; });
  var inventario = aplana((suyos.length ? suyos : bloques).join('\n'));
  if (!inventario) {
    inf.falla('10.inventario', sitio, 'el borrador no trae su comentario HEREDADO: qué fue de cada `explain`, cada `why` y cada `write` de la lección de hoy');
    return;
  }
  heredado(hoy).forEach(function (h) {
    if (inventario.indexOf(llave(h.texto)) < 0) {
      inf.falla('10.inventario', sitio, 'falta el renglón de ' + h.clase + ' «' + corta(h.texto, 60) + '» (paso ' + h.paso +
                ' de hoy). Se busca por sus cuatro primeras palabras: «' + llave(h.texto) + '». Di a dónde se muda o por qué se quita');
    }
  });
}

/* ==========================================================================
   UNA LECCIÓN, ENTERA
   ========================================================================== */

/** `opc.dePrueba`: se revisa como lección de prueba (lo del armado, en aviso). */
function revisarLeccion(l, inf, opc) {
  opc = opc || {};
  if (!esObjeto(l)) {
    inf.falla('2.leccion', '(sin id)', 'no es una lección: se esperaba un objeto con `id`, `steps` y lo demás');
    return { convertida: false, genero: 0 };
  }
  var convertida = l.intro !== undefined;
  var lasFrases = frases(l);

  revisarEsquema(l, inf);
  if (!Array.isArray(l.steps)) return { convertida: convertida, genero: 0 };
  revisarChat(l, inf);
  revisarVecinos(l, inf, lasFrases);
  if (convertida) revisarConvertida(l, inf, !!opc.dePrueba);
  revisarVoces(l, inf, lasFrases, convertida);
  var genero = revisarGenero(l, inf, lasFrases, convertida);
  revisarLimites(l, inf, lasFrases, convertida);
  revisarFichas(l, inf);
  return { convertida: convertida, genero: genero };
}

/* ==========================================================================
   UN WINDOW DE MENTIRA — el mismo truco de check-gratis.js

   Los datos son scripts clásicos que se cuelgan de `window`. Aquí se
   ejecutan con uno falso: config.js publica `addLessons` y los ocho archivos
   de lecciones lo llaman. No se carga ningún juego ni nada de la app.
   ========================================================================== */

var ARCHIVOS_DE_DATOS = ['js/data/lessons-1.js', 'js/data/lessons-2.js', 'js/data/lessons-3.js',
                         'js/data/lessons-4.js', 'js/data/lessons-5.js', 'js/data/lessons-6.js',
                         'js/data/lessons-7.js', 'js/data/lessons-8.js'];

/** Ejecuta un archivo de datos. Si no se deja —una coma de más, o un archivo
    que llama a algo que aquí no existe—, dice cuál es: los datos son solo
    datos, y no pueden depender de `Elenco`, de `document` ni de nada. */
function ejecuta(fuente, ventana, nombre) {
  try { new Function('window', fuente)(ventana); }
  catch (e) {
    throw new Error(nombre + ' no se pudo ejecutar (' + e.message + '). Un archivo de lecciones solo llama a ' +
                    '`window.addLessons([ … ])`: no puede usar nada más de la app');
  }
}

function leccionesDeLaApp() {
  var ventana = {};
  ['js/data/config.js'].concat(ARCHIVOS_DE_DATOS).forEach(function (f) {
    ejecuta(leer(f), ventana, f);
  });
  if (!Array.isArray(ventana.LESSONS)) throw new Error('los datos no publicaron `window.LESSONS`');
  return ventana.LESSONS;
}

/** Un archivo suelto: un borrador o una lección de prueba. Devuelve las
    lecciones que registra y su texto (el inventario vive en un comentario). */
function archivoSuelto(ruta) {
  var abs = path.isAbsolute(ruta) ? ruta : (fs.existsSync(path.resolve(ruta)) ? path.resolve(ruta) : path.join(raiz, ruta));
  if (!fs.existsSync(abs)) throw new Error('no existe el archivo ' + ruta);
  var fuente = fs.readFileSync(abs, 'utf8');
  /* Dentro del proyecto, la ruta corta; fuera de él, la entera. */
  var relativa = path.relative(raiz, abs).replace(/\\/g, '/');
  var nombre = /^\.\./.test(relativa) || path.isAbsolute(relativa) ? abs.replace(/\\/g, '/') : relativa;
  var ventana = {};
  ejecuta(leer('js/data/config.js'), ventana, 'js/data/config.js');
  ventana.LESSONS = [];
  ejecuta(fuente, ventana, nombre);
  return { lecciones: lista(ventana.LESSONS), fuente: fuente, ruta: nombre };
}

/* ==========================================================================
   --muestra · LA LECCIÓN COMO LA LEE QUIEN JUEGA

   Hay cosas que una red de palabras no puede ver: si la explicación de una
   salida del chat es verdad, si una ficha del negocio suena bien con «una
   mamá joven», si las frases de fallo, leídas seguidas, suenan a regaño.
   Eso lo ve una persona, y esto se lo pone delante.
   ========================================================================== */

/* Las cuatro lecturas. Los rellenos de «sin negocio» son los de
   js/core/venture.js: «lo que vendes», «tus clientes». */
var LECTURAS = [
  { nombre: 'sin negocio',
    t: { negocio: 'tu negocio', producto: 'tu producto o servicio', productoCorto: 'lo que vendes',
         cliente: 'tus clientes', clienteCorto: 'tu cliente', tuCliente: 'tu cliente ideal',
         unidad: 'venta', unidades: 'ventas' } },
  { nombre: 'con un producto en plural (velas aromáticas hechas a mano)',
    t: { negocio: 'Luz de Barrio', producto: 'velas aromáticas hechas a mano', productoCorto: 'velas aromáticas hechas a mano',
         cliente: 'tus clientes', clienteCorto: 'tu cliente', tuCliente: 'tu cliente ideal',
         unidad: 'pieza', unidades: 'piezas' } },
  { nombre: 'con un producto en singular (servicio de limpieza a domicilio)',
    t: { negocio: 'Brillo Total', producto: 'servicio de limpieza a domicilio', productoCorto: 'servicio de limpieza a domicilio',
         cliente: 'tus clientes', clienteCorto: 'tu cliente', tuCliente: 'tu cliente ideal',
         unidad: 'servicio', unidades: 'servicios' } },
  { nombre: 'con cliente (velas, para «una mamá joven»)',
    t: { negocio: 'Luz de Barrio', producto: 'velas aromáticas hechas a mano', productoCorto: 'velas aromáticas hechas a mano',
         cliente: 'una mamá joven', clienteCorto: 'una mamá joven', tuCliente: 'una mamá joven',
         unidad: 'pieza', unidades: 'piezas' } }
];

/** Lo mismo que Personalize.text(): {ficha} y {Ficha}, y fuera los dobles espacios. */
function conFichas(str, t) {
  var out = String(str);
  Object.keys(t).forEach(function (k) {
    out = out.split('{' + k + '}').join(t[k]);
    out = out.split('{' + k.charAt(0).toUpperCase() + k.slice(1) + '}').join(t[k].charAt(0).toUpperCase() + t[k].slice(1));
  });
  return out.replace(/\s{2,}/g, ' ').trim();
}

function pesos(n) { return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

/** El momento con el que reacciona el vecino de un paso. */
function momentoAl(s, acierta) {
  var r = acierta ? s.siAcierta : s.siFalla;
  if (esObjeto(r) && esTexto(r.momento)) return r.momento;
  if (acierta) return 'acierto';
  return esVecino(s.quien) ? VECINOS[s.quien].alFallar : 'fallo';
}

/** Un paso, renglón por renglón, con las fichas de una lectura. */
function pintaPaso(l, s, i, t) {
  var out = [];
  function T(x) { return conFichas(x === undefined ? '' : x, t); }
  function pon(sangria, texto) { out.push(new Array(sangria + 1).join(' ') + texto); }
  var quien = s.quien !== undefined ? nombreDe(s.quien) : null;

  var marcas = [];
  if (quien) marcas.push('con ' + quien);
  if (s.clave !== undefined) marcas.push('idea ' + (s.clave + 1));
  if (s.caso) marcas.push('el caso');
  if (s.dificil) marcas.push('difícil');
  if (s.aplica) marcas.push('tu negocio');
  pon(2, (i + 1) + ' · ' + String(s.type).toUpperCase() + (marcas.length ? ' · ' + marcas.join(' · ') : ''));

  if (esTexto(s.dice)) pon(6, quien + ': «' + T(s.dice) + '»');
  if (esTexto(s.abre)) pon(6, quien + ' escribe: «' + T(s.abre) + '»');
  if (esTexto(s.q)) pon(6, T(s.q));
  if (esTexto(s.sub)) pon(6, '(' + T(s.sub) + ')');

  switch (s.type) {
    case 'quiz': case 'multi': case 'sim':
      objetos(s.opts).forEach(function (o) {
        pon(8, (o.ok ? '(✓) ' : '( ) ') + T(o.t));
        if (esTexto(o.why)) pon(12, '↳ ' + T(o.why));
      });
      break;
    case 'elige':
      objetos(s.opts).forEach(function (o) {
        pon(8, '( ) ' + T(o.t));
        pon(12, '↳ Chispa: ' + T(o.eco) + (o.guarda === false ? '   [no se guarda]' : ''));
      });
      if (esTexto(s.guarda)) pon(8, 'Se guarda en tu emprendimiento como «' + s.guarda + '»');
      break;
    case 'tf':
      pon(8, '«' + T(s.statement) + '»  → es ' + (s.ok ? 'VERDADERO' : 'FALSO'));
      break;
    case 'order':
      lista(s.items).forEach(function (x, k) { pon(8, (k + 1) + '. ' + T(x)); });
      break;
    case 'match':
      lista(s.pairs).forEach(function (p) { pon(8, T(lista(p)[0]) + '  ↔  ' + T(lista(p)[1])); });
      break;
    case 'fill':
      pon(8, T(s.text));
      pon(8, 'banco: ' + lista(s.bank).join(' · '));
      pon(8, 'respuesta: ' + lista(s.answer).join(' · '));
      break;
    case 'numero':
      lista(s.ticket).forEach(function (r) { pon(8, '│ ' + lista(r).join('  …  ')); });
      pon(8, T(s.text) + '   → ' + s.answer + (s.tolera ? ' (± ' + s.tolera + ')' : ''));
      break;
    case 'slider': case 'regateo':
      pon(8, 'de ' + s.min + ' a ' + s.max + (s.unit || '') + ', de ' + s.step + ' en ' + s.step +
             '; empieza en ' + s.value + '; ideal: ' + lista(s.best).join(' a '));
      var buena = bandaBuena(s);
      lista(s.bands).forEach(function (b) {
        if (!esObjeto(b)) return;
        pon(8, 'hasta ' + b.max + ' · ' + b.label + ' (' + b.tone + ')' + (b.momento ? ' · ' + quien + ': ' + b.momento : ''));
        if (esTexto(b.dice)) pon(12, 'mientras mueves: «' + T(b.dice) + '»');
        if (esTexto(b.cita)) pon(12, 'al cerrar: «' + T(b.cita) + '»');
        /* {valor} y {cuenta} los pone el juego; aquí va un ejemplo para leerlo. */
        var v = b === buena && Array.isArray(s.best) ? s.best[1] : b.max;
        var msg = String(b.msg || '');
        var ejemplo = /\{valor\}|\{cuenta\}/.test(msg);
        msg = msg.split('{valor}').join(v + (s.unit || ''));
        if (esObjeto(s.cuenta) && esNumero(s.cuenta.de)) msg = msg.split('{cuenta}').join(pesos(s.cuenta.de * v / 100));
        pon(12, 'Chispa: ' + T(msg) + (ejemplo ? '   [ejemplo con ' + v + (s.unit || '') + ']' : ''));
      });
      if (esTexto(s.boton)) pon(8, 'botón: «' + s.boton + '»');
      break;
    case 'arma':
      pon(8, 'se arma: ' + lista(s.fichas).join(' · '));
      if (lista(s.trampas).length) pon(8, 'trampas: ' + lista(s.trampas).join(' · '));
      lista(s.tambien).forEach(function (o) { pon(8, 'también vale: ' + lista(o).join(' · ')); });
      break;
    case 'desliza':
      pon(8, objetos(s.lados).map(function (d) { return '[' + d.t + ']'; }).join('  o  ') +
             (s.segundos ? '   · reloj de ' + s.segundos + ' s' : '   · sin reloj'));
      objetos(s.cartas).forEach(function (c) {
        var lado = objetos(s.lados).filter(function (d) { return d.id === c.va; })[0];
        pon(8, (c.emoji ? c.emoji + ' ' : '') + T(c.t) + '  → ' + (lado ? lado.t : c.va) + (esTexto(c.why) ? '   (' + T(c.why) + ')' : ''));
      });
      if (esTexto(s.siSobra)) pon(8, 'si sobra tiempo, Chispa: ' + T(s.siSobra));
      break;
    case 'chat':
      pon(8, rutasDelChat(s).length + ' pláticas posibles: van enteras más abajo');
      break;
    case 'error':
      objetos(s.frases).forEach(function (f) { pon(8, (f.mal ? '(✗) ' : '( ) ') + T(f.t)); });
      break;
    case 'voz':
      pon(8, 'se dice: «' + T(s.frase) + '»');
      pon(8, 'se oye: ' + lista(s.oye).map(function (o) { return lista(o).join('/'); }).join(' · '));
      break;
    case 'write':
      pon(8, '(escribir, mínimo ' + s.minWords + ' palabras) ej.: ' + corta(T(s.ph), 80));
      break;
  }

  [['siAcierta', '✓ si acierta', true], ['siFalla', '✗ si falla', false]].forEach(function (x) {
    var r = s[x[0]];
    if (!esObjeto(r)) return;
    var cabeza = x[1] + (esTexto(r.titulo) ? ' · «' + T(r.titulo) + '»' : '') +
                 (r.chispa ? ' · Chispa: ' + r.chispa : '') + (esTexto(r.sello) ? ' · sello: ' + r.sello : '');
    pon(6, cabeza);
    if (esTexto(r.explica)) pon(10, 'Chispa: ' + T(r.explica));
    if (esTexto(r.dice)) pon(10, quien + ' (' + momentoAl(s, x[2]) + '): «' + T(r.dice) + '»');
  });
  if (esTexto(s.explain)) pon(6, 'explain: ' + T(s.explain));
  return out;
}

function muestra(l, completa) {
  if (!esObjeto(l)) return ['(no es una lección: no hay nada que enseñar)'];
  var out = [], convertida = l.intro !== undefined, pasos = lista(l.steps);
  function pon(x) { out.push(x === undefined ? '' : x); }
  function titulo(x) { pon(''); pon('── ' + x + ' ' + new Array(Math.max(3, 74 - x.length)).join('─')); }

  pon('════ ' + l.id + ' · ' + l.title + ' ════');
  pon((convertida ? 'convertida' : 'sin convertir') + ' · ' + pasos.length + ' ejercicios · ' + l.xp + ' XP · ' + l.min + ' min');

  LECTURAS.forEach(function (lec, n) {
    titulo('LECTURA ' + (n + 1) + ' DE ' + LECTURAS.length + ' — ' + lec.nombre);
    var entera = n === 0 || completa, cambian = 0;
    if (entera && convertida && esObjeto(l.intro)) {
      pon('  Chispa presenta: «' + conFichas(l.intro.frase || '', lec.t) + '»   · hoy te toca con ' + nombreDe(l.intro.con));
    }
    if (entera && esObjeto(l.concept)) {
      pon('  ' + (convertida ? 'La idea completa (a un toque): ' : 'Concepto: ') + '«' + l.concept.title + '»' +
          (esObjeto(l.cas) ? '  ·  caso: «' + l.cas.title + '»' : ''));
    }
    pasos.forEach(function (s, i) {
      if (!esObjeto(s)) return;
      var aqui = pintaPaso(l, s, i, lec.t);
      /* De la segunda lectura en adelante solo se repite lo que cambia con el
         negocio: lo demás se lee igual y taparía lo que hay que mirar. */
      if (!entera && aqui.join('\n') === pintaPaso(l, s, i, LECTURAS[0].t).join('\n')) return;
      cambian++;
      pon('');
      aqui.forEach(pon);
    });
    if (!entera) {
      pon('');
      pon(cambian ? '  (los demás ejercicios se leen igual que en la lectura 1; con --completa salen todos)'
                  : '  (ningún ejercicio cambia con el negocio: se lee igual que la lectura 1)');
    }
    if (entera && esObjeto(l.cierre)) {
      var c = l.cierre;
      pon('');
      pon('  Cierre, con ' + nombreDe(c.quien) + (esNumero(c.si) ? ' · si se acertó el paso ' + (c.si + 1) : ''));
      if (esTexto(c.titulo)) pon('      «' + c.titulo + '»');
      if (esTexto(c.dice)) pon('      ' + nombreDe(c.quien) + ': «' + c.dice + '»');
      if (esTexto(c.logro)) pon('      logro: ' + c.logro);
      if (esTexto(c.otra)) pon('      si no se acertó, ' + nombreDe(c.quien) + ': «' + c.otra + '»');
    }
  });

  /* — cada idea con los ejercicios que dicen enseñarla — */
  titulo('LAS IDEAS Y QUIÉN DICE ENSEÑARLAS');
  var keys = esObjeto(l.concept) ? lista(l.concept.keys) : [];
  function quienes(prueba) {
    var n = 0;
    pasos.forEach(function (s, i) {
      if (!esObjeto(s) || !prueba(s)) return;
      n++;
      pon('      paso ' + (i + 1) + ' (' + s.type + '): ' + (s.q || ''));
      if (esObjeto(s.siAcierta) && esTexto(s.siAcierta.explica)) pon('          ✓ ' + s.siAcierta.explica);
      if (esObjeto(s.siFalla) && esTexto(s.siFalla.explica)) pon('          ✗ ' + s.siFalla.explica);
      /* En un deslizador la explicación no va en el veredicto: es el `msg` de
         la banda en la que se cayó. Sin esto, la idea que enseña un `regateo`
         se quedaba aquí sin una sola frase que leer. */
      if (s.type === 'slider' || s.type === 'regateo') {
        var buena = bandaBuena(s);
        objetos(s.bands).forEach(function (b) {
          if (esTexto(b.msg)) pon('          ' + (b === buena ? '✓ ' : '✗ ') + '«' + b.label + '»: ' + b.msg);
        });
      }
    });
    if (!n) pon('      (ningún ejercicio)');
  }
  keys.forEach(function (k, n) {
    pon('  Idea ' + (n + 1) + ' — «' + k + '»');
    quienes(function (s) { return s.clave === n; });
  });
  if (esObjeto(l.cas)) {
    pon('  El caso — «' + l.cas.title + '»');
    quienes(function (s) { return s.caso === true; });
  }

  /* — todo lo que se lee al fallar, seguido — */
  titulo('TODO LO QUE SE LEE AL FALLAR, SEGUIDO');
  var alFallar = frases(l).filter(function (e) { return e.alFallar; });
  alFallar.forEach(function (e) {
    var voz = e.voz === 'vecino' ? nombreDe(e.quien) : (e.voz === 'chispa' ? 'Chispa' : 'sello');
    pon('  ' + (e.paso >= 0 ? 'paso ' + (e.paso + 1) : 'cierre') + ' · ' + e.corta + ' · ' + voz + ': ' + conFichas(e.texto, LECTURAS[0].t));
  });
  if (!alFallar.length) pon('  (nada: ningún ejercicio trae todavía su texto de fallo)');

  /* — cada ruta del chat, entera, con la explicación en la que termina — */
  var chats = [];
  pasos.forEach(function (s, i) { if (esObjeto(s) && s.type === 'chat') chats.push(i); });
  if (chats.length) titulo('EL CHAT, PLÁTICA POR PLÁTICA');
  chats.forEach(function (i) {
    var s = pasos[i], el = nombreDe(s.quien), rutas = rutasDelChat(s);
    rutas.forEach(function (r, n) {
      var final = { gana: 'GANA', pierde: 'PIERDE', vuelta: 'NO TERMINA (da una vuelta)', roto: 'SE ROMPE (un `va` que no existe)' }[r.fin];
      pon('');
      pon('  paso ' + (i + 1) + ' · plática ' + (n + 1) + ' de ' + rutas.length + ' · ' + r.pasos.length + ' turnos · ' + final);
      pon('      ' + el + ': ' + s.abre);
      r.pasos.forEach(function (p) {
        pon('      Tú: ' + p.o.yo);
        pon('      ' + el + ': ' + p.o.el);
      });
      if (r.fin !== 'gana' && r.fin !== 'pierde') return;
      var ultimo = r.pasos[r.pasos.length - 1].o;
      var fin = esObjeto(ultimo.fin) ? ultimo.fin : {};
      var lado = (r.fin === 'gana' ? s.siAcierta : s.siFalla) || {};
      /* Lo de la salida manda sobre lo del paso (resultado `propio`, 3.4). */
      ['titulo', 'explica', 'dice', 'sello'].forEach(function (k) {
        var texto = esTexto(fin[k]) ? fin[k] : lado[k], deDonde = esTexto(fin[k]) ? 'de esta salida' : 'del paso';
        if (!esTexto(texto)) return;
        var quienLoDice = { titulo: 'título', explica: 'Chispa explica', dice: el + ', después', sello: 'sello' }[k];
        pon('      → ' + quienLoDice + ': ' + texto + '   [' + deDonde + ']');
      });
    });
  });

  /* — con qué momento reacciona cada vecino — */
  titulo('CON QUÉ MOMENTO REACCIONA CADA VECINO');
  var algun = false;
  pasos.forEach(function (s, i) {
    if (!esObjeto(s) || s.quien === undefined) return;
    algun = true;
    var linea = '  paso ' + (i + 1) + ' (' + s.type + ') · ' + nombreDe(s.quien) + ': abre en reposo';
    if (s.type === 'regateo') {
      var buena = bandaBuena(s);
      linea += objetos(s.bands).map(function (b) {
        return ' · «' + b.label + '» → ' + b.momento + (b === buena ? ' (al proponer: acierto)' : '');
      }).join('');
    } else {
      linea += ' · si acierta → ' + momentoAl(s, true);
      if (s.type !== 'voz' && s.type !== 'elige') linea += ' · si falla → ' + momentoAl(s, false);
    }
    pon(linea);
  });
  if (esObjeto(l.cierre) && l.cierre.quien) { algun = true; pon('  cierre · ' + nombreDe(l.cierre.quien) + ' acompaña a Chispa al terminar'); }
  if (!algun) pon('  (ningún ejercicio lleva vecino)');

  return out;
}

/* ==========================================================================
   --prueba · EL VERIFICADOR SE REVISA A SÍ MISMO

   Un verificador que da verde con todo es peor que no tener ninguno. Aquí
   van una lección buena y una rota por cada regla. La buena tiene que pasar
   limpia, y cada rota tiene que fallar por su motivo y solo por ese: si una
   rota no falla, la regla no vigila; si falla por otra cosa, la regla está
   mal dicha.
   ========================================================================== */

/* LA LECCIÓN BUENA. Los ocho ejercicios de la sección 4 del plan van tal
   cual, del tercero al décimo. Delante llevan dos de los tipos de hoy —un
   `tf` y un `match`—, por dos razones: los dos primeros tienen que ser de
   reconocer y sin «$» ni «×», y de los ocho ejemplos solo `desliza` lo
   cumple (el `error` de Vale trae «$450»); y así la lección buena prueba
   también que un ejercicio de hoy cabe en una convertida.

   Vienen de seis lecciones distintas, así que las ideas no casan entre sí.
   No importa: aquí se prueba la forma, no el contenido. */
function leccionBuena() {
  return {
    id: 'prueba-buena', level: 0, icon: '🧪', title: 'Lección de prueba: los ocho ejemplos del plan', xp: 25, min: 6,
    concept: {
      tag: 'Concepto', title: 'Si no hay competencia, desconfía',
      body: [
        'Que existan competidores es **buena noticia**: significa que hay dinero moviéndose. El problema no es competir, es competir sin diferencia, porque entonces solo queda bajar el precio.',
        'Diferenciarse no es ser mejor en todo. Es **marcar una diferencia clara en algo que a tu cliente le importa**: rapidez, garantía, especialización, trato, formato o dónde te encuentra.'
      ],
      keys: [
        'Sin competencia = probablemente sin mercado.',
        'Diferencia real = la que el cliente puede notar y nombrar.',
        '“Mejor calidad” no es diferencia: todos lo dicen.'
      ]
    },
    cas: {
      emoji: '🚚', title: 'Igual producto, otra promesa',
      text: 'Dos talleres imprimen las mismas piezas al mismo precio. Uno dice “calidad garantizada”. El otro dice “si tu pieza rota llega antes de las 10 am, la tienes lista hoy a las 6 pm”. El segundo cobra 40% más y tiene lista de espera. No cambió el producto: cambió la promesa.'
    },
    intro: { frase: 'Si no hay competencia, desconfía: donde hay negocio, hay vecinos.', con: 'lupe' },
    cierre: { quien: 'lupe', si: 3,
              titulo: '¡Doña Lupe ya te compró!',
              dice: 'Apúntame seis para mañana… y el pilón, que sean siete.',
              logro: 'Defendiste tu precio sin bajarlo.',
              otra: 'Mañana me lo vuelves a explicar, corazón. Aquí ando.' },
    steps: [
      /* 1 — de hoy, para abrir */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 0,
        quien: 'vale',
        dice: 'Literal mil likes en mi foto. ¡Esto ya es negocio!',
        statement: 'Si a mucha gente le gusta tu idea, va a funcionar.',
        ok: false,
        siAcierta: { dice: '¡No manches! Entonces mis likes no son ventas.',
                     explica: 'Viste la diferencia: un like sale gratis; pagar cuesta.' },
        siFalla:   { dice: 'Me muero… yo también lo creía.',
                     explica: 'Era falso: los cumplidos salen gratis. Contemos solo lo que cuesta dinero, tiempo o compromiso.' } },

      /* 2 — de hoy, para abrir */
      { type: 'match', q: 'Une cada diferencia con su ejemplo', clave: 1,
        pairs: [
          ['Especialización', 'Solo piezas para máquinas de coser antiguas'],
          ['Velocidad', 'Cotización en 15 minutos, siempre'],
          ['Garantía', 'Si se rompe en 6 meses, la repongo']
        ],
        siAcierta: { explica: 'Las uniste todas: cada diferencia se puede comprobar.' },
        siFalla:   { explica: 'Una diferencia se nota y se comprueba: busquemos el número o el plazo en cada ejemplo.' } },

      /* 3 — `desliza`, n1-01 (plan, 4.4) */
      { type: 'desliza', q: '¿Señal de verdad o puro cumplido?', clave: 2,
        lados: [{ id: 'cumplido', t: 'Cumplido' }, { id: 'senal', t: 'Señal' }],
        cartas: [
          { emoji: '💸', t: 'Ya paga por resolverlo, aunque mal', va: 'senal',    why: 'Si ya gasta, el problema existe' },
          { emoji: '👏', t: 'A su familia le parece buena idea',  va: 'cumplido', why: 'Los cumplidos son gratis' },
          { emoji: '😤', t: 'Se queja sin que le pregunten',      va: 'senal',    why: 'Nadie se queja de lo que no le duele' },
          { emoji: '✨', t: 'Suena innovador cuando lo cuentan',  va: 'cumplido', why: 'Sonar bien no es vender' },
          { emoji: '🧰', t: 'Ya improvisó un remedio casero',     va: 'senal',    why: 'Si lo parchó a mano, le urge' },
          { emoji: '❤️', t: 'Le dio like a la publicación',       va: 'cumplido', why: 'Un like no es un pedido' }
        ],
        segundos: 30,
        siSobra:   'Y te sobró tiempo: ya las distingues sin pensarlo.',
        siAcierta: { explica: 'Separaste lo que cuesta de lo que sale gratis. Eso es leer señales.' },
        siFalla:   { explica: 'Preguntémonos si le costó dinero, tiempo o esfuerzo. Si no le costó nada, es cumplido.' } },

      /* 4 — `arma`, n1-06, Doña Lupe */
      { type: 'arma', q: 'Contesta a Doña Lupe', clave: 1,
        quien: 'lupe',
        dice: 'Ay, corazón, ¿por qué tu pan está más caro que el de la esquina? Convénceme.',
        fichas: ['Es', 'de', 'masa madre', 'y', 'dura', '3 días'],
        trampas: ['ni modo', 'barato'],
        siAcierta: { dice: '¿Dura tres días? Ándale pues, así sí. Apúntame seis.',
                     explica: 'No bajaste el precio: dijiste qué lo hace distinto.' },
        siFalla:   { dice: '¡Ay, no! Con eso no abro el monedero.',
                     explica: 'Era «Es de masa madre y dura 3 días». Decimos qué lo hace distinto, sin bajar el precio.' } },

      /* 5 — `numero`, n1-05, Beto */
      { type: 'numero', q: '¿Cuánto le entra a Beto en una semana?', clave: 1,
        quien: 'beto',
        dice: '¿Qué crees? Me compran 40 vecinos, dos veces por semana, y cada vez dejan $25.',
        text: 'A Beto le entran $___ a la semana.',
        answer: 2000,
        ticket: [['Vecinos que le compran', '40'], ['Veces por semana', '× 2'],
                 ['Lo que dejan cada vez', '× $25'], ['Le entra a la semana', '?']],
        siAcierta: { dice: '¡De rechupete! Dos mil a la semana: eso sí lo apunto.',
                     explica: '40 × 2 × $25 = $2,000. Hiciste tu primera cuenta servilleta.' },
        siFalla:   { dice: 'No pasa nada: yo tardé un año en sacar esa cuenta.',
                     explica: 'Eran $2,000: multiplicamos cuántos compran, cada cuánto y cuánto dejan.' } },

      /* 6 — `chat`, n1-02, Mau */
      { type: 'chat', q: 'Averigua qué le duele a Mau', clave: 1,
        quien: 'mau',
        abre: 'q onda, otra vez me quede sin comer por andar en la moto',
        nodos: {
          inicio: [
            { yo: '¡Tengo una idea! Comida saludable a domicilio. ¿Te late?',
              el: 'va va suena bien jaja', va: 'cumplido' },
            { yo: 'Uy. ¿Y qué haces cuando te pasa eso?',
              el: 'pues me compro unas papas en la tienda y ya', va: 'apano' }
          ],
          cumplido: [
            { yo: 'Entonces, ¿me comprarías?',
              el: 'mmm deja lo pienso y ahorita te aviso 👀', va: 'pierde',
              fin: { explica: 'Le contamos la idea antes de oír su problema, y contestó por cortesía.',
                     dice: 'q onda, todavia andas con lo de la comida?' } },
            { yo: 'Oye, ¿y hoy qué haces cuando te quedas sin comer?',
              el: 'me compro unas papas en la tienda y ya', va: 'apano' }
          ],
          apano: [
            { yo: '¿Y cuánto se te va en eso a la semana?',
              el: 'como 150 pesos, y sigo con hambre', va: 'gana' },
            { yo: 'Qué mal. Bueno, luego platicamos.',
              el: 'va', va: 'pierde',
              fin: { explica: 'Nos faltó el número: preguntemos cuánto le cuesta ese apaño.' } }
          ]
        },
        siAcierta: { sello: 'PROBLEMA CON NÚMERO · $150 a la semana', titulo: '¡Lo cazaste!',
                     explica: 'Preguntaste qué hace hoy y cuánto le cuesta. Ya tienes un problema con número.',
                     dice: 'oye y tu vendes comida o que? info? 👀' },
        siFalla:   { sello: 'Visto · Mau dejó de contestar', titulo: 'Nos quedamos sin el dato',
                     explica: 'Sin saber qué hace hoy y cuánto le cuesta, tenemos un cumplido, no un problema.',
                     dice: 'q onda, sigues por ahi? ya no supe en que quedamos', chispa: 'sorpresa' } },

      /* 7 — `error`, n1-07, Vale */
      { type: 'error', q: '¿Qué frase hace que la apuesta de Vale no se pueda comprobar?', clave: 2,
        quien: 'vale',
        dice: 'Literal ya escribí mi apuesta. ¿Tú le ves algo raro?',
        frases: [
          { t: 'Creo que quienes buscan regalo para el 10 de mayo' },
          { t: 'pagarán $450 por una blusa bordada a mano,' },
          { t: 'y lo sabré cuando les guste mucho', mal: true },
          { t: 'antes del 30 de abril.' }
        ],
        siAcierta: { dice: '¡No manches! Tienes ojo. Ya puse «cuando 5 me dejen anticipo».',
                     explica: 'Viste lo que no se puede contar: «que les guste» no es señal; un anticipo, sí.' },
        siFalla:   { dice: 'Me muero… yo también me iba con esa.',
                     explica: 'Era «cuando les guste mucho»: sin un número no sabemos si acertamos.' } },

      /* 8 — `voz`, n1-04, Beto. No lleva siFalla: aquí no se falla. */
      { type: 'voz', q: 'Dile a Beto a quién le vendes', clave: 1,
        quien: 'beto',
        dice: '¿Qué crees? Yo decía «le vendo a todo el mundo». Ahora dime la tuya.',
        frase: 'Le vendo a [dueños de perros grandes] que necesitan [placas que no se borren], y los encuentro en [grupos de adiestramiento].',
        oye: [['perros'], ['placas'], ['adiestramiento', 'grupos']],
        siAcierta: { dice: '¡De rechupete! A esa gente sí sé dónde encontrarla.',
                     explica: 'Dijiste a quién, qué necesita y dónde está. Con eso ya puedes salir a buscar.' } },

      /* 9 — `regateo`, n1-07, Don Ramiro */
      { type: 'regateo', q: '¿Cuánto anticipo le pides a Don Ramiro?', clave: 0, caso: true,
        sub: 'El pedido completo son $6,000.',
        quien: 'ramiro',
        dice: 'A ver, a ver… le encargo diez docenas para el viernes. ¿Cuánto quiere que le deje hoy?',
        min: 0, max: 100, step: 10, value: 0, unit: '%', best: [30, 50],
        cuenta: { de: 6000, etiqueta: 'Te deja hoy' },
        boton: 'Proponer',
        bands: [
          { max: 20, label: 'Pura palabra', tone: 'bad', momento: 'fallo',
            dice: 'Je. Y eso que yo no dije nada.',
            cita: 'Je, je… hasta me dio pena. Pídame algo que me duela soltar.',
            msg:  'Con {valor} de anticipo, si cancela no pierde casi nada. Pidamos entre 30 y 50%: eso sí es señal.' },
          { max: 50, label: 'Señal de verdad', tone: 'ok', momento: 'sorpresa',
            dice: 'Ni usted ni yo: una parte hoy y el resto al entregar.',
            cita: 'Trato hecho: una parte hoy y el resto el viernes. Palabra es palabra.',
            msg:  'Pediste {valor}: te deja {cuenta} hoy. Un anticipo le cuesta algo; por eso cuenta como señal.' },
          { max: 100, label: 'Demasiado por delante', tone: 'warn', momento: 'seva',
            dice: 'Casi todo por delante, y apenas nos conocemos…',
            cita: 'Así mejor lo dejamos. Ahí nos vemos.',
            msg:  'Quien compra por primera vez se espanta si le pedimos más de la mitad. Con 30 a 50% ya tenemos señal.' }
        ] },

      /* 10 — `elige`, n1-06 */
      { type: 'elige', aplica: true,
        q: '¿Con qué te vas a distinguir?',
        sub: 'Piensa en {productoCorto}. Aquí no hay respuesta mala.',
        opts: [
          { t: 'Entrego más rápido',                eco: 'Rapidez. Ahora ponle número: ¿en cuántas horas o días?' },
          { t: 'Doy una garantía clara',            eco: 'Garantía. Dila con plazo, para que se pueda comprobar.' },
          { t: 'Atiendo a un solo tipo de cliente', eco: 'Especialización. Mientras más preciso el cliente, más se nota.' },
          { t: 'Todavía no lo sé',                  eco: 'Se vale. La misión de hoy es para encontrarlo.', guarda: false }
        ],
        guarda: 'Mi diferencia',
        siAcierta: { titulo: 'Anotado' } }
    ],
    mission: {
      id: 'mp-buena', title: 'Radiografía de la competencia', dossier: null,
      brief: 'Investiga 3 competidores reales. Anota qué prometen, qué cobran y qué NO están haciendo.',
      fields: [{ key: 'c1', label: 'Competidor 1 — qué promete y qué cobra', type: 'text', ph: 'Taller X — “calidad”, $200 la pieza, 7 días' }],
      rubric: [{ id: 'a', label: 'Anotaste precios concretos', check: 'number' }],
      reward: { xp: 40, coins: 25 }
    }
  };
}

/* Dónde está cada ejemplo dentro de la buena. */
var P = { tf: 0, match: 1, desliza: 2, arma: 3, numero: 4, chat: 5, error: 6, voz: 7, regateo: 8, elige: 9 };

/* Ejercicios de hoy, escritos como irían en una convertida. Sirven para dos
   cosas: metidos en la buena tienen que seguir pasando, y rotos de a uno
   prueban las reglas de los tipos que los ocho ejemplos no traen. */
var DE_HOY = {
  quiz: function () {
    return { type: 'quiz', q: '¿Con qué empieza un negocio?', clave: 2,
      quien: 'beto', dice: '¿Qué crees? Yo abrí porque el domingo nadie vendía pastel.',
      opts: [
        { t: 'Con una idea que nadie haya tenido', ok: false, why: 'Casi ningún negocio es del todo original: lo que cuenta es el problema.' },
        { t: 'Con un problema que alguien quiere resolver hoy', ok: true, why: 'El problema existe antes que la idea, y por eso alguien paga.' },
        { t: 'Con dinero para invertir', ok: false, why: 'El dinero sin un problema detrás acaba en inventario que nadie compra.' }
      ],
      siAcierta: { dice: '¡De rechupete! Así empecé yo.', explica: 'Pusiste primero el problema: de ahí sale quién paga.' },
      siFalla:   { dice: 'No pasa nada: yo también empecé al revés.',
                   explica: 'Primero va el problema: busquemos a quién le duele antes de pensar en la idea.' } };
  },
  multi: function () {
    return { type: 'multi', q: '¿Cuáles son señales de un problema real?',
      opts: [
        { t: 'Ya gastan dinero en resolverlo, aunque mal', ok: true },
        { t: 'Se quejan sin que nadie pregunte', ok: true },
        { t: 'Suena innovador al contarlo', ok: false },
        { t: 'A la familia le parece buena idea', ok: false }
      ],
      siAcierta: { explica: 'Elegiste lo que cuesta algo: gasto y queja. Eso es señal.' },
      siFalla:   { explica: 'Las señales cuestan algo: contemos el gasto y la queja, no los aplausos.' } };
  },
  order: function () {
    return { type: 'order', q: 'Ordena los pasos del radar',
      items: ['Observa dónde se pierde tiempo o dinero', 'Anota la queja con sus palabras',
              'Pregunta qué hace hoy para resolverlo', 'Averigua cuánto le cuesta ese apaño'],
      siAcierta: { explica: 'Fuiste de mirar a contar: así un problema acaba con número.' },
      siFalla:   { explica: 'Vamos de mirar a contar: primero observamos y al final le ponemos número.' } };
  },
  fill: function () {
    return { type: 'fill', q: 'Completa a quién le vendes',
      text: 'Le vendo a ___ que necesitan ___ .',
      bank: ['dueños de perros grandes', 'placas que no se borren', 'todos', 'algo bonito'],
      answer: ['dueños de perros grandes', 'placas que no se borren'],
      siAcierta: { explica: 'Nombraste un grupo y lo que necesita: ya se puede salir a buscarlo.' },
      siFalla:   { explica: 'Era un grupo y su necesidad: «todos» y «algo bonito» no nos dicen a quién buscar.' } };
  },
  slider: function () {
    return { type: 'slider', q: '¿Cuántas semanas te das para probar tu apuesta?',
      min: 1, max: 24, step: 1, value: 12, unit: ' semanas', best: [2, 4],
      bands: [
        { max: 1, label: 'Muy corto', tone: 'warn', msg: 'En una semana casi no alcanzamos a hablar con suficientes personas.' },
        { max: 4, label: 'Ideal', tone: 'ok', msg: 'De 2 a 4 semanas: te alcanza para juntar señales sin encariñarte con la idea.' },
        { max: 24, label: 'Demasiado', tone: 'bad', msg: 'Con más de un mes sin señales, lo que hacemos es aplazar el veredicto.' }
      ] };
  },
  sim: function () {
    return { type: 'sim', q: 'Un competidor baja su precio. ¿Qué haces?', caso: true,
      quien: 'vale', dice: 'Literal la de enfrente ya bajó sus blusas. ¿Y ahora?',
      opts: [
        { t: 'Bajar el mío todavía más', ok: false, effects: { dinero: -3, clientes: 1 },
          why: 'Así empieza una carrera hacia abajo: se gana volumen y se pierde margen.' },
        { t: 'Mantener el precio y enseñar una garantía', ok: true, effects: { dinero: 1, clientes: 1 },
          why: 'Se compite por valor: quien paga bien se queda.' },
        { t: 'No hacer nada y esperar', ok: false, effects: { dinero: -1, clientes: -2 },
          why: 'El silencio deja que el cliente decida solo con el precio.' }
      ],
      siAcierta: { dice: '¡No manches! Entonces presumo mi bordado.', explica: 'Subiste el valor en vez de bajar el precio.' },
      siFalla:   { dice: 'Me muero… yo iba a hacer lo mismo.',
                   explica: 'Cuando alguien baja el precio, subimos el valor: una garantía que se vea.' } };
  },
  tf: function () {
    return { type: 'tf', q: '¿Verdadero o falso?', clave: 2,
      statement: 'Un mercado pequeño siempre es mala señal.', ok: false,
      siAcierta: { explica: 'Lo viste: pocos clientes que vuelven seguido pueden bastar.' },
      siFalla:   { explica: 'Era falso: pocos clientes que compran seguido nos pueden dejar más que muchos que compran una vez.' } };
  },
  write: function () {
    return { type: 'write', q: 'Escribe un problema que hayas visto',
      sub: 'Algo que le molestó a alguien cerca.', ph: 'En mi colonia no hay dónde imprimir un domingo…',
      minWords: 10, hints: ['¿A quién le pasa?', '¿Cada cuánto le pasa?'] };
  }
};

/* UNA LECCIÓN DE HOY, sin convertir: cinco ejercicios, `explain`, el de
   escribir al final. Tiene que pasar sin que se le pida nada nuevo, aunque
   sus `why` hablen de «tú» y su consigna sea larga. */
function leccionDeHoy() {
  return {
    id: 'prueba-hoy', level: 0, icon: '🌱', title: 'Lección de prueba: como las de hoy', xp: 20, min: 5,
    concept: { tag: 'Concepto', title: 'Un negocio nace cuando alguien paga',
      body: ['Emprender empieza con **un problema que le molesta a alguien lo suficiente como para pagar por resolverlo**.'],
      keys: ['Sin problema no hay negocio.', 'La idea se cambia; el cliente se elige.', 'Lo primero que se busca es un dolor.'] },
    cas: { emoji: '🧁', title: 'Dos panaderías, una sobrevive', text: 'Vendían lo mismo. Resolvían algo distinto.' },
    steps: [
      { type: 'quiz', q: '¿Cuál de estas frases describe mejor el inicio de un negocio, si lo piensas con calma y sin prisa?',
        opts: [
          { t: 'Tener una idea original que nadie haya hecho', ok: false, why: 'Casi ningún negocio exitoso es 100% original.' },
          { t: 'Detectar un problema que alguien quiere resolver hoy', ok: true, why: 'Exacto. El problema existe antes que tu idea.' },
          { t: 'Conseguir dinero para invertir', ok: false, why: 'Gastaste tu capital antes de saber si alguien lo quiere.' }
        ],
        explain: 'Primero el problema. Luego el cliente. Al final, la solución.' },
      { type: 'tf', q: 'Verdadero o falso', statement: 'Si a mucha gente le “gusta” tu idea, significa que va a funcionar.',
        ok: false, explain: 'Los cumplidos son gratis. Solo el dinero cuenta como señal.' },
      { type: 'multi', q: '¿Cuáles de estas son señales de un problema real? (elige todas)',
        opts: [
          { t: 'La gente ya gasta dinero en resolverlo, aunque mal', ok: true },
          { t: 'Suena innovador cuando lo cuentas', ok: false }
        ],
        explain: 'Gasto actual y queja espontánea: las señales más confiables.' },
      { type: 'sim', q: 'Tienes 8 semanas libres. ¿Qué haces primero?',
        opts: [
          { t: 'Producir 200 unidades para tener inventario', ok: false, effects: { dinero: -3 }, why: 'Revisa la cuenta: es el error más caro.' },
          { t: 'Hablar con 15 personas que tienen el problema', ok: true, effects: { aprendizaje: 3 }, why: 'Saliste con información y posibles compradores.' }
        ],
        explain: 'En la etapa de descubrimiento, tu recurso es el tiempo, no el dinero.' },
      { type: 'write', q: 'Escribe un problema que hayas visto esta semana',
        sub: 'Algo que te molestó a ti o a alguien cerca.', ph: 'En mi colonia no hay dónde imprimir…',
        minWords: 10, hints: ['¿A quién le pasa?'] }
    ],
    mission: { id: 'mp-hoy', title: 'El radar de problemas', dossier: null, brief: 'Anota 3 quejas.', fields: [], rubric: [], reward: { xp: 30, coins: 15 } }
  };
}

/** La buena, con un paso cambiado por otro. */
function conPaso(i, paso) { var l = leccionBuena(); l.steps[i] = paso; return l; }

/* Mensajes de Mau para alargar o torcer el chat: en minúsculas y sin acentos. */
function opcionDeMau(va, conFin) {
  var o = { yo: '¿Y eso te pasa seguido?', el: 'casi diario la verdad', va: va };
  if (conFin) o.fin = { explica: 'Nos despedimos sin el dato: preguntemos cuánto le cuesta antes de cerrar.' };
  return o;
}

/* LAS ROTAS. Cada una: la regla que tiene que romper, qué se rompió, y cómo.
   `sobre` dice qué se revisa: una lección (lo normal), la tabla de las 50,
   el inventario o la comparación con el elenco. */
var ROTAS = [
  /* ---------- 1 · lo que no cambia ---------- */
  { regla: '1.ids', que: 'se renombró n1-06', sobre: 'tabla',
    rompe: function (L) { L[5].id = 'n1-06b'; } },
  { regla: '1.orden', que: 'n1-01 y n1-02 cambiaron de lugar', sobre: 'tabla',
    rompe: function (L) { var a = L[0]; L[0] = L[1]; L[1] = a; } },
  { regla: '1.nivel', que: 'n1-04 pasó al nivel 2', sobre: 'tabla',
    rompe: function (L) { L[3].level = 2; } },
  { regla: '1.xp', que: 'n1-04 pasó a pagar 99', sobre: 'tabla',
    rompe: function (L) { L[3].xp = 99; } },
  { regla: '1.mision', que: 'la misión de n1-04 dejó de guardar en «cliente»', sobre: 'tabla',
    rompe: function (L) { L[3].mission.dossier = null; } },

  /* ---------- 2 · tipos y campos ---------- */
  { regla: '2.leccion', que: 'la lección perdió `min`',
    rompe: function (l) { delete l.min; } },
  { regla: '2.tipo', que: 'un paso es de tipo «eror»',
    rompe: function (l) { l.steps[P.error].type = 'eror'; } },
  { regla: '2.campo', que: '`trampa` en vez de `trampas`',
    rompe: function (l) { l.steps[P.arma].trampa = ['de volada']; } },
  { regla: '2.campo', que: 'un `voz` con `siFalla`',
    rompe: function (l) { l.steps[P.voz].siFalla = { explica: 'Nos faltó decir dónde los encontramos.' }; } },
  { regla: '2.comun', que: '`clave: 3`',
    rompe: function (l) { l.steps[P.arma].clave = 3; } },
  { regla: '2.quiz', que: 'un quiz con dos correctas',
    hace: function () { var q = DE_HOY.quiz(); q.opts[0].ok = true; return conPaso(P.error, q); } },
  { regla: '2.tf', que: 'un tf con `ok: \'no\'`',
    rompe: function (l) { l.steps[P.tf].ok = 'no'; } },
  { regla: '2.multi', que: 'un multi sin ninguna correcta',
    hace: function () { var m = DE_HOY.multi(); m.opts[0].ok = false; m.opts[1].ok = false; return conPaso(P.error, m); } },
  { regla: '2.order', que: 'un order con un solo elemento',
    hace: function () { var o = DE_HOY.order(); o.items = [o.items[0]]; return conPaso(P.error, o); } },
  { regla: '2.order', que: 'un order con dos elementos iguales (uno con mayúscula y espacios de más)',
    hace: function () { var o = DE_HOY.order(); o.items[3] = '  observa dónde se  pierde tiempo o dinero'; return conPaso(P.error, o); } },
  { regla: '2.match', que: 'un par con un solo lado',
    rompe: function (l) { l.steps[P.match].pairs[0] = ['Especialización']; } },
  { regla: '2.match', que: 'dos pares con la misma izquierda',
    rompe: function (l) { l.steps[P.match].pairs[2][0] = 'especialización '; } },
  { regla: '2.match', que: 'dos pares con la misma derecha',
    rompe: function (l) { l.steps[P.match].pairs[2][1] = 'Cotización en 15 minutos, siempre'; } },
  { regla: '2.fill', que: 'un fill con dos huecos y tres respuestas',
    hace: function () { var f = DE_HOY.fill(); f.answer.push('todos'); return conPaso(P.error, f); } },
  { regla: '2.fill', que: 'un banco con la misma palabra dos veces',
    hace: function () { var f = DE_HOY.fill(); f.bank.push('Todos'); return conPaso(P.error, f); } },
  { regla: '2.fill', que: 'una respuesta que pide la misma palabra en los dos huecos',
    hace: function () { var f = DE_HOY.fill(); f.answer[1] = f.answer[0]; return conPaso(P.error, f); } },
  { regla: '2.slider', que: 'un slider con las bandas fuera de orden',
    hace: function () { var s = DE_HOY.slider(); s.bands[1].max = 30; return conPaso(P.error, s); } },
  { regla: '2.slider', que: 'un regateo con `best` fuera de la banda «ok»',
    rompe: function (l) { l.steps[P.regateo].best = [30, 70]; } },
  { regla: '2.sim', que: 'un sim con una opción sin `effects`',
    hace: function () { var s = DE_HOY.sim(); delete s.opts[2].effects; return conPaso(P.error, s); } },
  { regla: '2.write', que: 'un write sin `minWords` (en una lección de hoy)', base: 'hoy',
    rompe: function (l) { delete l.steps[4].minWords; } },
  { regla: '2.arma', que: 'un orden de `tambien` al que le faltan fichas',
    rompe: function (l) { l.steps[P.arma].tambien = [['Es', 'de', 'masa madre']]; } },
  { regla: '2.arma', que: 'una trampa que se lee igual que una ficha',
    rompe: function (l) { l.steps[P.arma].trampas = ['ni modo', 'Masa  madre ']; } },
  { regla: '2.numero', que: 'la respuesta de `numero` entre comillas',
    rompe: function (l) { l.steps[P.numero].answer = '2000'; } },
  { regla: '2.numero', que: 'una respuesta con decimales, que el teclado de cifras no puede escribir',
    rompe: function (l) { l.steps[P.numero].answer = 12.5; } },
  { regla: '2.desliza', que: 'una carta que va a un lado que no existe',
    rompe: function (l) { l.steps[P.desliza].cartas[0].va = 'señal'; } },
  { regla: '2.desliza', que: 'una carta repetida que va al otro lado',
    rompe: function (l) { l.steps[P.desliza].cartas[5].t = 'Ya paga por resolverlo, aunque mal'; } },
  { regla: '2.desliza', que: 'los dos lados dicen lo mismo',
    rompe: function (l) { l.steps[P.desliza].lados[1].t = 'cumplido'; } },
  { regla: '2.chat', que: 'un chat sin `abre`',
    rompe: function (l) { delete l.steps[P.chat].abre; } },
  { regla: '2.error', que: 'dos frases con `mal: true`',
    rompe: function (l) { l.steps[P.error].frases[0].mal = true; } },
  { regla: '2.voz', que: 'tres partes entre corchetes y dos entradas en `oye`',
    rompe: function (l) { l.steps[P.voz].oye.pop(); } },
  { regla: '2.regateo', que: 'una banda de regateo sin `cita`',
    rompe: function (l) { delete l.steps[P.regateo].bands[0].cita; } },
  { regla: '2.elige', que: 'una opción de `elige` sin `eco`',
    rompe: function (l) { delete l.steps[P.elige].opts[0].eco; } },

  /* ---------- 3 · el chat ---------- */
  { regla: '3.va', que: 'una opción lleva a un nodo que no existe',
    rompe: function (l) { l.steps[P.chat].nodos.apano[1] = opcionDeMau('adios', false); } },
  { regla: '3.gana', que: 'ninguna plática llega a «gana»',
    rompe: function (l) { l.steps[P.chat].nodos.apano[0] = opcionDeMau('pierde', true); } },
  { regla: '3.pierde', que: 'ninguna plática llega a «pierde»',
    rompe: function (l) {
      var n = l.steps[P.chat].nodos;
      n.cumplido[0] = opcionDeMau('gana', false); n.apano[1] = opcionDeMau('gana', false);
    } },
  { regla: '3.vuelta', que: 'una opción regresa a `inicio`',
    rompe: function (l) { l.steps[P.chat].nodos.apano[1] = opcionDeMau('inicio', false); } },
  { regla: '3.turnos', que: 'una plática de cinco turnos',
    rompe: function (l) {
      var n = l.steps[P.chat].nodos;
      n.apano[0] = opcionDeMau('mas1', false);
      n.mas1 = [opcionDeMau('mas2', false), opcionDeMau('pierde', true)];
      n.mas2 = [opcionDeMau('gana', false), opcionDeMau('pierde', true)];
    } },
  { regla: '3.fin', que: 'dos formas de perder y una sin su `fin.explica`',
    rompe: function (l) { delete l.steps[P.chat].nodos.apano[1].fin; } },
  { regla: '3.suelto', que: 'un nodo al que no llega ninguna opción',
    rompe: function (l) { l.steps[P.chat].nodos.sobra = [opcionDeMau('gana', false), opcionDeMau('pierde', true)]; } },

  /* ---------- 4 · los vecinos ---------- */
  { regla: '4.quien', que: '`quien: \'lupita\'`',
    rompe: function (l) { l.steps[P.arma].quien = 'lupita'; } },
  { regla: '4.momento', que: 'Doña Lupe con el momento «pilón», con acento',
    rompe: function (l) { l.steps[P.arma].siAcierta.momento = 'pilón'; } },
  { regla: '4.momento', que: 'un momento con su nombre viejo («feliz»)',
    rompe: function (l) { l.steps[P.arma].siAcierta.momento = 'feliz'; } },
  { regla: '4.dice', que: '`dice` sin `quien`',
    rompe: function (l) { delete l.steps[P.arma].quien; } },
  { regla: '4.ramiro', que: 'Don Ramiro con `momento: \'fallo\'` fuera de una banda',
    rompe: function (l) { l.steps[P.regateo].siFalla = { momento: 'fallo' }; } },
  { regla: '4.elenco', que: 'el elenco de verdad ya no trae el `seva` de Don Ramiro', sobre: 'elenco',
    rompe: function (real) { real.momentos.ramiro = COMUNES.slice(); } },
  { regla: '4.elenco', que: 'en el elenco de verdad hay un vecino nuevo', sobre: 'elenco',
    rompe: function (real) { real.ids.push('chuy'); real.nombre.chuy = 'Chuy'; real.momentos.chuy = COMUNES.slice(); } },

  /* ---------- 5 · una convertida bien armada ---------- */
  { regla: '5.pasos', que: 'siete ejercicios',
    rompe: function (l) { l.steps = [0, 1, 2, 3, 5, 8, 9].map(function (i) { return l.steps[i]; }); } },
  { regla: '5.write', que: 'un ejercicio de escribir',
    hace: function () { return conPaso(P.error, DE_HOY.write()); } },
  { regla: '5.explain', que: 'un paso conserva su `explain`',
    rompe: function (l) { l.steps[P.arma].explain = 'La diferencia se tiene que poder notar y nombrar.'; } },
  { regla: '5.intro', que: 'falta `intro.con`',
    rompe: function (l) { delete l.intro.con; } },
  { regla: '5.primeros', que: 'el primer ejercicio trae un «$»',
    rompe: function (l) { l.steps[P.tf].statement = 'Si vendes a $10, tu idea va a funcionar.'; } },
  { regla: '5.primeros', que: 'el segundo ejercicio es un `order`',
    hace: function () { var o = DE_HOY.order(); o.clave = 1; return conPaso(P.match, o); } },
  { regla: '5.seguidos', que: 'dos `tf` seguidos',
    hace: function () { return conPaso(P.match, DE_HOY.tf()); } },
  { regla: '5.repetido', que: 'cuatro `tf`',
    rompe: function (l) { l.steps[P.desliza] = DE_HOY.tf(); l.steps[P.numero] = DE_HOY.tf(); l.steps[P.error] = DE_HOY.tf(); } },
  { regla: '5.vecinos', que: 'solo cuatro de diez ejercicios llevan vecino',
    rompe: function (l) {
      [P.tf, P.arma, P.numero].forEach(function (i) {
        delete l.steps[i].quien; delete l.steps[i].dice;
        delete l.steps[i].siAcierta.dice; delete l.steps[i].siFalla.dice;
      });
    } },
  { regla: '5.nuevos', que: 'solo dos ejercicios de tipo nuevo',
    rompe: function (l) {
      l.steps[P.desliza] = DE_HOY.quiz(); l.steps[P.numero] = DE_HOY.order(); l.steps[P.error] = DE_HOY.sim();
      l.steps[P.voz] = DE_HOY.fill(); l.steps[P.regateo] = DE_HOY.multi(); l.steps[P.regateo].clave = 0;
    } },
  { regla: '5.elige', que: 'sin `elige`',
    rompe: function (l) { l.steps.pop(); } },
  { regla: '5.elige', que: 'el `elige` en el tercer lugar',
    rompe: function (l) { var e = l.steps.pop(); l.steps.splice(2, 0, e); l.cierre.si = 4; } },
  { regla: '5.claves', que: 'nadie enseña la idea 1',
    rompe: function (l) { delete l.steps[P.tf].clave; delete l.steps[P.regateo].clave; } },
  { regla: '5.caso', que: 'nadie enseña el caso',
    rompe: function (l) { delete l.steps[P.regateo].caso; } },
  { regla: '5.explica', que: 'falta `siFalla.explica`',
    rompe: function (l) { delete l.steps[P.arma].siFalla.explica; } },
  { regla: '5.explica', que: 'un slider con `siFalla.explica` fuera de sus bandas',
    hace: function () { var s = DE_HOY.slider(); s.siFalla = { explica: 'Probemos con un plazo de 2 a 4 semanas.' }; return conPaso(P.error, s); } },
  { regla: '5.concepto', que: 'la lección perdió `cas`',
    rompe: function (l) { delete l.cas; } },
  { regla: '5.cierre', que: 'un `logro` sin `otra`',
    rompe: function (l) { delete l.cierre.otra; } },
  { regla: '5.cierre', que: 'un `logro` sin `cierre.si`',
    rompe: function (l) { delete l.cierre.si; } },

  /* ---------- 6 · las voces ---------- */
  { regla: '6.dueno', que: 'Doña Lupe dice «¡Órale!», que es de Beto',
    rompe: function (l) { l.steps[P.arma].siAcierta.dice = '¡Órale! Así sí. Apúntame seis.'; } },
  { regla: '6.dueno', que: 'Chispa dice «¡De rechupete!»',
    rompe: function (l) { l.steps[P.arma].siAcierta.explica = '¡De rechupete! Dijiste qué lo hace distinto.'; } },
  { regla: '6.usted', que: 'Don Ramiro tutea',
    rompe: function (l) { l.steps[P.regateo].dice = 'A ver, a ver… ¿cuánto quieres que te deje hoy?'; } },
  { regla: '6.usted', que: 'Don Ramiro tutea con un verbo que no está en la lista («¿Me explicas…?»)',
    rompe: function (l) { l.steps[P.regateo].dice = 'A ver, a ver… ¿me explicas por qué tan caro?'; } },
  { regla: '6.usted', que: 'Don Ramiro tutea en futuro, en una banda («se lo dirás»)',
    rompe: function (l) { l.steps[P.regateo].bands[1].cita = 'Trato hecho. Mañana se lo dirás a mi compadre.'; } },
  { regla: '6.je', que: 'Don Ramiro se ríe en un fallo que no es regateo',
    rompe: function (l) {
      var s = l.steps[P.tf];
      s.quien = 'ramiro';
      s.dice = 'A ver, a ver… a mí todos me dicen que les gusta.';
      s.siAcierta.dice = 'Así sí: palabra es palabra.';
      s.siFalla.dice = 'Je. Eso mismo creía yo.';
    } },
  { regla: '6.je', que: 'Don Ramiro se ríe en el `cierre.otra`, que sale cuando no se acertó',
    rompe: function (l) {
      l.cierre.quien = 'ramiro';
      l.cierre.dice = 'Trato hecho. Palabra es palabra.';
      l.cierre.otra = 'Je. Mañana me lo explica otra vez.';
    } },
  { regla: '6.mau', que: 'Mau con mayúscula y acento',
    rompe: function (l) { l.steps[P.chat].abre = 'Q onda, otra vez me quedé sin comer'; } },
  { regla: '6.ojitos', que: 'Vale cierra con 👀',
    rompe: function (l) { l.steps[P.error].siAcierta.dice = '¡No manches! Tienes ojo 👀'; } },
  { regla: '6.tu', que: 'Chispa dice «olvidaste» al fallar',
    rompe: function (l) { l.steps[P.arma].siFalla.explica = 'Nos faltó algo: olvidaste decir qué lo hace distinto.'; } },
  { regla: '6.tu', que: 'Chispa dice «no viste» al fallar (un pretérito corto)',
    rompe: function (l) { l.steps[P.arma].siFalla.explica = 'Nos faltó algo: no viste qué lo hace distinto.'; } },
  { regla: '6.tu', que: 'Chispa dice «creíste» al fallar (un pretérito con acento)',
    rompe: function (l) { l.steps[P.tf].siFalla.explica = 'Era falso, aunque lo creíste: contemos solo lo que cuesta.'; } },
  { regla: '6.tu', que: 'un `why` de opción mala que abre con «Revisa»',
    hace: function () { var q = DE_HOY.quiz(); q.opts[2].why = 'Revisa la cuenta: sin problema, el dinero acaba en inventario.'; return conPaso(P.error, q); } },
  { regla: '6.tu', que: 'la banda mala de un regateo habla de «tú»',
    rompe: function (l) { l.steps[P.regateo].bands[2].msg = 'Si pides más de la mitad, quien compra por primera vez se espanta.'.replace('pides', 'le pides a tu cliente'); } },
  { regla: '6.regano', que: 'un título que dice «Incorrecto»',
    rompe: function (l) { l.steps[P.arma].siFalla.titulo = 'Incorrecto'; } },
  { regla: '6.chispa', que: '`chispa: \'sorpresa\'` al acertar',
    rompe: function (l) { l.steps[P.arma].siAcierta.chispa = 'sorpresa'; } },
  { regla: '6.chispa', que: '`chispa: \'dinero\'` al fallar',
    rompe: function (l) { l.steps[P.arma].siFalla.chispa = 'dinero'; } },
  { regla: '6.nos', que: 'una explicación de fallo sin «nos» ni verbo en -mos', aviso: true,
    rompe: function (l) { l.steps[P.arma].siFalla.explica = 'Era «Es de masa madre y dura 3 días».'; } },

  /* ---------- 7 · el género ---------- */
  { regla: '7.siempre', que: 'Beto dice «Tranquilo»',
    rompe: function (l) { l.steps[P.numero].siFalla.dice = 'Tranquilo: yo tardé un año en sacar esa cuenta.'; } },
  { regla: '7.vocativo', que: 'Doña Lupe dice «jefa»',
    rompe: function (l) { l.steps[P.arma].dice = '¿Por qué tan caro tu pan, jefa? Convénceme.'; } },
  { regla: '7.patron', que: 'el concepto heredado dice «ser claramente distinto»',
    rompe: function (l) { l.concept.body[1] = 'Diferenciarse es ser claramente distinto en algo que a tu cliente le importa.'; } },
  { regla: '7.patron', que: 'una opción dice «Soy nuevo en esto»',
    rompe: function (l) { l.steps[P.elige].opts[3].t = 'Soy nuevo en esto'; } },
  { regla: '7.patron', que: 'en una lección de hoy solo se lista', base: 'hoy', aviso: true,
    rompe: function (l) { l.steps[3].opts[0].why = 'Te sientes productivo, pero no aprendiste nada del mercado.'; } },

  /* ---------- 8 · los límites ---------- */
  { regla: '8.palabras', que: 'una consigna de 17 palabras',
    rompe: function (l) { l.steps[P.arma].q = 'Contesta a Doña Lupe con una frase que diga por qué tu pan vale lo que vale'; } },
  { regla: '8.palabras', que: 'una frase de Chispa de cuatro palabras',
    rompe: function (l) { l.intro.frase = 'Donde hay negocio, vecinos.'; } },
  { regla: '8.cuantos', que: 'seis pares',
    rompe: function (l) {
      l.steps[P.match].pairs.push(['Trato', 'Contesto en una hora'], ['Formato', 'Lo llevo a domicilio'], ['Lugar', 'Estoy junto al mercado']);
    } },

  /* ---------- 9 · las fichas ---------- */
  { regla: '9.fuera', que: 'una ficha del negocio en un `arma`',
    rompe: function (l) { l.steps[P.arma].q = 'Contesta a Doña Lupe sobre el precio de {productoCorto}'; } },
  { regla: '9.prohibida', que: '{tuProducto}',
    rompe: function (l) { l.steps[P.elige].sub = 'Piensa en {tuProducto}. Aquí no hay respuesta mala.'; } },
  { regla: '9.prohibida', que: 'una llave que no es ficha',
    rompe: function (l) { l.steps[P.elige].sub = 'Piensa en {produto}. Aquí no hay respuesta mala.'; } },
  { regla: '9.lugar', que: 'una ficha de sujeto',
    rompe: function (l) { l.steps[P.elige].sub = 'Tu apuesta: que {productoCorto} guste. Aquí no hay respuesta mala.'; } },
  { regla: '9.valor', que: '{valor} fuera de una banda',
    rompe: function (l) { l.steps[P.arma].siAcierta.explica = 'Con {valor} ya lo dijiste todo.'; } },

  /* ---------- 10 · el inventario ---------- */
  { regla: '10.inventario', que: 'al inventario le falta el renglón de un `why`', sobre: 'inventario',
    rompe: function (renglones) { renglones.splice(1, 1); } },
  { regla: '10.inventario', que: 'el borrador no trae inventario', sobre: 'inventario',
    rompe: function (renglones) { renglones.length = 0; } }
];

/** El inventario completo de una lección de hoy, como lo escribiría quien la convierte. */
function renglonesDeInventario(hoy) {
  return heredado(hoy).map(function (h) {
    return '   ' + h.clase + ' «' + h.texto.split(/\s+/).slice(0, 6).join(' ') + '…»   → paso 2, siFalla.explica';
  });
}
function comentarioDeInventario(id, renglones) {
  return renglones.length ? '/* HEREDADO — ' + id + '\n' + renglones.join('\n') + '\n*/\n' : '/* un borrador sin inventario */\n';
}

/** Lo que este script sabe del elenco, con la forma de `elencoDeVerdad()`. */
function elencoDeLaTabla() {
  var real = { origen: 'un elenco de mentira', ids: IDS.slice(), nombre: {}, momentos: {}, alFallar: {}, habla: {} };
  IDS.forEach(function (id) {
    real.nombre[id] = VECINOS[id].nombre;
    real.momentos[id] = VECINOS[id].momentos.slice();
    real.alFallar[id] = VECINOS[id].alFallar;
    real.habla[id] = [];
  });
  return real;
}

function leccionesDeLaTabla() {
  return TABLA.map(function (f) { return { id: f[0], level: f[1], xp: f[2], mission: { id: f[3], dossier: f[4] } }; });
}

function correrPrueba() {
  var mal = 0;
  function ok(msg) { console.log('  ✓ ' + msg); }
  function ko(msg) { mal++; console.log('  ✗ ' + msg); }
  function reglasDe(lista2) {
    var vistas = [];
    lista2.forEach(function (p) { if (vistas.indexOf(p.regla) < 0) vistas.push(p.regla); });
    return vistas;
  }
  function limpia(nombre, inf, sinAvisos) {
    if (inf.fallos.length) {
      ko(nombre + ': tenía que pasar y falla');
      inf.fallos.forEach(function (p) { console.log('      ' + renglon(p)); });
    } else if (sinAvisos && inf.avisos.length) {
      ko(nombre + ': pasa, pero con avisos que no debería tener');
      inf.avisos.forEach(function (p) { console.log('      ' + renglon(p)); });
    } else ok(nombre);
  }

  /* ---------- las que tienen que pasar ---------- */
  console.log('Las que tienen que pasar');
  var inf = new Informe();
  revisarLeccion(leccionBuena(), inf);
  limpia('la lección buena: dos de hoy para abrir y los ocho ejemplos de la sección 4', inf, true);

  /* Las excepciones del tuteo tras pronombre, de usted y en boca de Don
     Ramiro: si una deja de valer, esto falla antes que una lección de verdad. */
  inf = new Informe();
  var deUsted = leccionBuena();
  deUsted.steps[P.regateo].dice = 'A ver, a ver… me es igual: lo más que le encargo son diez docenas, lo demás después.';
  deUsted.steps[P.regateo].bands[1].cita = 'Trato hecho: se lo dejo lo antes posible. ¿Me explica cómo le pago?';
  revisarLeccion(deUsted, inf);
  limpia('Don Ramiro de usted, con pronombres: «me es», «lo más», «lo demás», «lo antes», «me explica», «le pago»', inf, true);

  Object.keys(DE_HOY).forEach(function (t) {
    if (t === 'write') return;   // en una convertida no entra: es una de las rotas
    inf = new Informe();
    /* `tf` y `quiz` son de reconocer: van de segundo. Los demás, en medio. */
    var paso = DE_HOY[t]();
    if (t === 'tf') paso = (function () { var l = leccionBuena(); l.steps[P.error] = paso; return l; })();
    else paso = conPaso(P.error, paso);
    revisarLeccion(paso, inf);
    limpia('la buena con un `' + t + '` de hoy en vez del `error`', inf, true);
  });

  inf = new Informe();
  revisarLeccion(leccionDeHoy(), inf);
  limpia('una lección de hoy, sin convertir: no se le pide nada nuevo', inf, true);

  inf = new Informe();
  revisarTabla(leccionesDeLaTabla(), inf);
  limpia('las 50 de la tabla, en su orden', inf, true);

  inf = new Informe();
  compararElenco(elencoDeLaTabla(), inf);
  limpia('un elenco igual que la tabla de vecinos', inf, true);

  var hoy = leccionDeHoy();
  inf = new Informe();
  revisarInventario(hoy, comentarioDeInventario(hoy.id, renglonesDeInventario(hoy)), inf, hoy.id);
  limpia('un borrador con su inventario completo (' + heredado(hoy).length + ' renglones)', inf, true);

  /* Una lección de prueba (level 0) de un solo juego: lo del armado, en aviso. */
  inf = new Informe();
  var chica = leccionBuena();
  chica.steps = [chica.steps[P.arma], chica.steps[P.numero], chica.steps[P.arma]];
  chica.cierre.si = 0;
  revisarLeccion(chica, inf, { dePrueba: true });
  if (inf.fallos.length) {
    ko('una lección de prueba de tres ejercicios: tenía que pasar con avisos y falla');
    inf.fallos.forEach(function (p) { console.log('      ' + renglon(p)); });
  } else if (reglasDe(inf.avisos).indexOf('5.pasos') < 0) {
    ko('una lección de prueba de tres ejercicios: pasa, pero no avisa de que le faltan ejercicios');
  } else {
    ok('una lección de prueba de tres ejercicios: pasa, y lo del armado sale en ' + inf.avisos.length + ' avisos (' + reglasDe(inf.avisos).join(', ') + ')');
  }

  /* ---------- las rotas ---------- */
  console.log('\nLas rotas: cada una falla por su regla, y solo por esa');
  var probadas = {};
  ROTAS.forEach(function (r) {
    var inf2 = new Informe();
    try {
      if (r.sobre === 'tabla') {
        var L = leccionesDeLaTabla(); r.rompe(L); revisarTabla(L, inf2);
      } else if (r.sobre === 'elenco') {
        var real = elencoDeLaTabla(); r.rompe(real); compararElenco(real, inf2);
      } else if (r.sobre === 'inventario') {
        var h = leccionDeHoy(), renglones = renglonesDeInventario(h);
        r.rompe(renglones);
        revisarInventario(h, comentarioDeInventario(h.id, renglones), inf2, h.id);
      } else {
        var l = r.hace ? r.hace() : (r.base === 'hoy' ? leccionDeHoy() : leccionBuena());
        if (r.rompe) r.rompe(l);
        revisarLeccion(l, inf2);
      }
    } catch (e) {
      ko('[' + r.regla + '] ' + r.que + ': el verificador reventó (' + e.message + ')');
      return;
    }
    probadas[r.regla] = true;

    var fallan = reglasDe(inf2.fallos), avisan = reglasDe(inf2.avisos);
    if (r.aviso) {
      /* Reglas que solo avisan: no puede fallar nada, y el aviso tiene que salir. */
      if (fallan.length) ko('[' + r.regla + '] ' + r.que + ': solo tenía que avisar y falla por ' + fallan.join(', '));
      else if (avisan.indexOf(r.regla) < 0) ko('[' + r.regla + '] ' + r.que + ': no avisó');
      else ok('[' + r.regla + '] ' + r.que + ' → avisa, sin fallar: ' + inf2.avisos.filter(function (p) { return p.regla === r.regla; })[0].msg);
      return;
    }
    if (fallan.length === 1 && fallan[0] === r.regla) {
      ok('[' + r.regla + '] ' + r.que + ' → ' + inf2.fallos[0].msg);
    } else if (!fallan.length) {
      ko('[' + r.regla + '] ' + r.que + ': tenía que fallar y pasó');
    } else {
      ko('[' + r.regla + '] ' + r.que + ': tenía que fallar solo por ' + r.regla + ' y falla por ' + fallan.join(', '));
      inf2.fallos.forEach(function (p) { console.log('      ' + renglon(p)); });
    }
  });

  /* ---------- ninguna regla sin su rota ---------- */
  var huerfanas = Object.keys(REGLAS).filter(function (k) { return !probadas[k]; });
  var inventadas = Object.keys(probadas).filter(function (k) { return !REGLAS[k]; });
  console.log('');
  if (huerfanas.length) ko('reglas sin lección rota: ' + huerfanas.join(', '));
  if (inventadas.length) ko('lecciones rotas de reglas que no están en REGLAS: ' + inventadas.join(', '));

  if (mal) {
    console.error('✗ la prueba del verificador: ' + mal + ' problema(s)');
    return 1;
  }
  console.log('✓ el verificador se sostiene: la buena pasa y las ' + ROTAS.length + ' rotas fallan cada una por su regla (' +
              Object.keys(REGLAS).length + ' reglas, todas con su lección rota).');
  return 0;
}

/* ==========================================================================
   LOS MODOS
   ========================================================================== */

/** La tabla de vecinos contra el elenco de verdad. Devuelve una frase para el resumen. */
function revisarElenco(inf) {
  var real;
  try { real = elencoDeVerdad(); }
  catch (e) {
    inf.falla('4.elenco', 'js/elenco', 'no se pudo cargar el elenco de verdad para compararlo con la tabla de este script: ' + e.message);
    return 'el elenco no se pudo leer';
  }
  if (!real) return 'todavía no hay js/elenco/: la tabla de vecinos no se comparó con nada';
  compararElenco(real, inf);
  return 'la tabla de vecinos coincide con ' + real.origen + '/';
}

function imprime(inf, tituloAvisos) {
  if (inf.avisos.length) {
    console.log(tituloAvisos || 'Avisos (no fallan):');
    inf.avisos.forEach(function (p) { console.log(renglon(p)); });
    console.log('');
  }
}

function modoApp() {
  var inf = new Informe(), lecciones = leccionesDeLaApp();
  var ejercicios = 0, convertidas = 0, genero = 0;

  /* Un `addLessons([ …, , … ])` con una coma de más deja un hueco en la
     lista. Se dice aquí, con su regla, en vez de reventar más abajo. */
  var vacias = lecciones.filter(function (l) { return !esObjeto(l); }).length;
  if (vacias) {
    inf.falla('2.leccion', 'js/data/', 'la lista de lecciones trae ' + vacias + ' entrada(s) que no son una lección: ' +
              '¿una coma de más en un `addLessons([ … ])`?');
    lecciones = lecciones.filter(esObjeto);
  }

  revisarTabla(lecciones, inf);
  lecciones.forEach(function (l) {
    var r = revisarLeccion(l, inf, { dePrueba: false });
    ejercicios += lista(l.steps).length;
    if (r.convertida) convertidas++; else genero += r.genero;
  });
  var elenco = revisarElenco(inf);

  imprime(inf, 'Se listan y no fallan (las frases que asumen género se corrigen al convertir cada lección):');
  if (inf.fallos.length) {
    console.error('✗ las lecciones: ' + inf.fallos.length + ' problema(s)\n');
    inf.fallos.forEach(function (p) { console.error(renglon(p)); });
    return 1;
  }
  console.log('✓ las lecciones están en orden: ' + lecciones.length + ' lecciones y ' + ejercicios + ' ejercicios, ' +
              convertidas + ' convertida(s); ' + genero + ' frase(s) que asumen género en las que faltan por convertir; ' + elenco + '.');
  return 0;
}

function modoArchivo(ruta) {
  var suelto = archivoSuelto(ruta), inf = new Informe();
  if (!suelto.lecciones.length) {
    console.error('✗ ' + suelto.ruta + ' no registró ninguna lección: tiene que llamar a `window.addLessons([ … ])`');
    return 1;
  }
  var deLaApp = null, resumen = [];

  suelto.lecciones.forEach(function (l) {
    if (!esObjeto(l)) { inf.falla('2.leccion', suelto.ruta, 'registró algo que no es una lección'); return; }
    var fila = filaDe(l.id);
    var dePrueba = !fila && l.level === 0;
    revisarLeccion(l, inf, { dePrueba: dePrueba });
    resumen.push((l.id || '(sin id)') + (dePrueba ? ' (de prueba)' : '') + ', ' + lista(l.steps).length + ' ejercicios');

    if (!fila) {
      if (!dePrueba) {
        inf.falla('1.ids', donde(l), 'no es una de las 50 lecciones ni una lección de prueba (`level: 0`): ' +
                  'las lecciones de prueba y los borradores nunca se cargan en la app');
      }
      return;
    }
    /* Un borrador de una de las 50: lo que no cambia, y su inventario. */
    contraSuFila(l, inf);
    deLaApp = deLaApp || leccionesDeLaApp();
    var hoy = deLaApp.filter(function (x) { return x.id === l.id; })[0];
    if (l.intro !== undefined && hoy && hoy.intro === undefined) revisarInventario(hoy, suelto.fuente, inf, donde(l));
  });
  var elenco = revisarElenco(inf);

  imprime(inf);
  if (inf.fallos.length) {
    console.error('✗ ' + suelto.ruta + ': ' + inf.fallos.length + ' problema(s)\n');
    inf.fallos.forEach(function (p) { console.error(renglon(p)); });
    return 1;
  }
  console.log('✓ ' + suelto.ruta + ' está en orden: ' + resumen.join('; ') + '; ' + elenco + '.');
  return 0;
}

function modoMuestra(cual, completa) {
  var lecciones;
  if (cual === 'prueba-buena') lecciones = [leccionBuena()];
  else if (/[\\/]|\.js$/.test(cual)) lecciones = archivoSuelto(cual).lecciones;
  else lecciones = leccionesDeLaApp().filter(function (l) { return esObjeto(l) && l.id === cual; });
  lecciones = lecciones.filter(esObjeto);
  if (!lecciones.length) {
    console.error('✗ no encontré «' + cual + '»: pasa el id de una lección (n1-06), la ruta de un archivo ' +
                  '(lab/borradores/n1-06.js) o `prueba-buena`, la lección que este script trae dentro');
    return 1;
  }
  lecciones.forEach(function (l, i) {
    if (i) console.log('\n');
    muestra(l, completa).forEach(function (r) { console.log(r); });
  });
  return 0;
}

function uso() {
  console.error('Uso:\n' +
    '  node tools/check-lecciones.js                      las lecciones de la app\n' +
    '  node tools/check-lecciones.js --archivo <ruta>     un borrador o una lección de prueba\n' +
    '  node tools/check-lecciones.js --muestra <id|ruta>  la lección como la lee quien juega (--completa: las cuatro lecturas enteras)\n' +
    '  node tools/check-lecciones.js --prueba             se revisa a sí mismo');
  return 1;
}

/* ================================= Salida ================================= */

var args = process.argv.slice(2);
var codigo;
try {
  if (!args.length) codigo = modoApp();
  else if (args[0] === '--prueba' && args.length === 1) codigo = correrPrueba();
  else if (args[0] === '--archivo' && args.length === 2) codigo = modoArchivo(args[1]);
  else if (args[0] === '--muestra' && args[1] && args[1].indexOf('--') !== 0) {
    codigo = modoMuestra(args[1], args.indexOf('--completa') >= 0);
  }
  else codigo = uso();
} catch (e) {
  console.error('✗ no se pudieron comprobar las lecciones: ' + e.message);
  codigo = 1;
}
process.exit(codigo);
