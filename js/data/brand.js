/* ==========================================================================
   MARCA Y ENTORNO — la única fuente de los nombres

   Hasta ahora el nombre de la app vivía escrito a mano en dieciocho archivos y
   el de la mascota en veinticuatro. Cambiar de marca era un reemplazo global a
   ciegas, y entre esas ocurrencias hay cuatro que NO son texto: son claves de
   almacenamiento y nombres de caché. Reemplazarlas junto con las demás borra
   el progreso de todo el mundo.

   Este archivo separa las dos cosas:

     · IDENTIDAD  — lo que el usuario lee. Cambiarlo es seguro.
     · CLAVES     — lo que el navegador guarda. Cambiarlo exige migración.

   Se carga el primero de todos, antes que Store, porque Store lee de aquí.
   Y funciona igual dentro del service worker, que lo trae con importScripts:
   por eso se cuelga de `self` y no de `window`.

   Lo que TODAVÍA no lee de aquí, a propósito:
     · Las etiquetas <meta> de index.html. Las lee un robot de WhatsApp o de
       Facebook que nunca ejecuta JavaScript, así que tienen que estar escritas
       en el HTML. Se cambian a mano en la Fase 4.
     · assets/og-image.png, que lleva el nombre dibujado dentro.
   ========================================================================== */
(function (raiz) {
  'use strict';

  /* ------------------------------ Identidad ------------------------------
     Esto es texto para leer. Cambiarlo no rompe nada guardado.
     En la Fase 4 pasa a ser 'EMPRENDO'. */

  var IDENTIDAD = {
    nombre: 'Modo Emprendedor',
    nombreCorto: 'Emprendedor',
    mascota: 'Chispa',
    eslogan: 'Aprende. Construye. Vende.',

    /* El logotipo va aparte del nombre, y a propósito dice ya la marca nueva.

       La pantalla de arranque es lo único que lo usa. Es el sitio donde el
       cambio de marca no cuesta nada: no hay texto alrededor con el que
       chocar, no hay nada guardado que dependa de él y es la primera imagen
       que ve el usuario, que es justo la que interesa mover primero.

       Hasta la Fase 4 habrá una incoherencia visible —el arranque dice
       EMPRENDO y el resto de la app sigue diciendo Modo Emprendedor—. Está
       aceptada: la alternativa era renombrar treinta y ocho cadenas repartidas
       por dieciocho archivos dentro de un cambio que solo iba de animar una
       pantalla. En la Fase 4, `nombre` alcanza a `logotipo` y esto sobra. */
    logotipo: 'EMPRENDO'
  };

  /* ------------------------------- Claves -------------------------------

     CUIDADO. Estas cadenas no son nombres: son direcciones. El navegador
     guarda el progreso bajo ellas y no entiende de marcas. Cambiar una sin
     migrarla equivale a borrar el progreso de todos los que ya la tenían,
     porque el estado sigue ahí pero nadie vuelve a preguntar por él.

     La Fase 4 las cambia, y por eso la Fase 4 necesita antes una migración
     que copie de la clave vieja a la nueva. El motor que lo permite está en
     js/core/store.js desde la fase anterior.
     ---------------------------------------------------------------------- */

  var CLAVES = {
    estado: 'modo-emprendedor:v1',
    ia: 'modo-emprendedor:ai',
    worker: 'modo-emprendedor:worker',
    /* Lo de la Plaza que NO es suyo: a quién le dijo "veo valor", qué
       vitrinas ajenas ha visto, qué conversaciones tiene abiertas.

       Vive fuera del estado a propósito, y es importante. `Store.exportJSON()`
       vuelca el estado entero, y ese archivo el usuario lo manda por WhatsApp
       para no perder su progreso. Con estos datos dentro, cada respaldo
       llevaría los identificadores y los mensajes de otras personas metidos
       en un archivo que viaja por ahí. Lo suyo —su vitrina— sí va en el
       respaldo, porque es suyo. Esto no. */
    plaza: 'modo-emprendedor:plaza',

    /* Las conversaciones de la Plaza que escondió en este teléfono. Va al
       lado de la de arriba y no dentro, porque js/core/plaza.js guarda aquel
       objeto entero cada vez que escribe y se llevaría por delante lo que le
       metieran desde fuera. Y fuera del estado por lo mismo que la Plaza: son
       identificadores de conversaciones con otras personas, y el respaldo
       viaja por WhatsApp. Solo la toca js/core/plaza-nube.js, que la borra
       al salir de la cuenta o al borrarla. */
    plazaOcultas: 'modo-emprendedor:plaza:ocultas',

    /* El pase de Impulso. Fuera del estado por dos razones distintas, y las
       dos importan:

       · `Store.exportJSON()` vuelca el estado entero y ese archivo se manda
         por WhatsApp. Un pase ahí dentro es Impulso viajando por un chat.
       · `Store.reset()` escribe los valores por defecto encima de todo. Si el
         pase viviera ahí, «Reiniciar todo» le borraría a un suscriptor lo que
         pagó. Aquí no lo alcanza, igual que no alcanza a su cuenta.

       Y una tercera que no es de almacenamiento: el pase no es un dato de la
       app, es una firma del servidor. No tiene nada que hacer en un objeto
       cuyo importador acepta lo que le pongan. */
    impulso: 'modo-emprendedor:impulso'
  };

  /* Prefijo de las cachés de la PWA. El service worker borra las que empiezan
     así y respeta las demás —las del modelo de IA local, que pesan cientos de
     megas—. Al renombrar, el prefijo nuevo se añade DELANTE y el viejo se
     queda en la lista hasta que ya no quede nadie con cachés antiguas. */
  var CACHE_PREFIJOS = ['modo-emprendedor-'];

  var ARCHIVO_RESPALDO = 'modo-emprendedor-respaldo.json';

  /* ------------------------------ Dominios ------------------------------

     Hoy los tres apuntan a GitHub Pages porque emprendo.mx todavía no está
     comprado. Cuando lo esté, se cambian aquí y en ningún otro sitio.

     `api` vacío significa que la IA gratuita no tiene servidor asignado y el
     usuario tiene que pegar la dirección a mano. Eso se arregla en la Fase 2,
     que es también donde esta cadena deja de estar vacía.

     Ojo con `app`: mover la app a otro dominio es cambiar de origen, y el
     navegador no deja que el origen nuevo lea lo que guardó el viejo. Ese
     traslado necesita un puente aparte, no basta con cambiar esta línea.
     Está documentado en docs/arquitectura.md.
     ---------------------------------------------------------------------- */

  var DOMINIOS = {
    sitio: 'https://erickzoneee.github.io/modo-emprendedor',
    app: 'https://erickzoneee.github.io/modo-emprendedor',
    api: '',

    /* La Plaza. Esta sí está puesta, porque el Worker ya existe y tiene su
       dominio propio. No hace falta que nadie pegue nada a mano.

       Ojo: el Worker solo acepta peticiones desde los orígenes de su lista
       blanca. Si algún día la app se sirve desde otro sitio, hay que añadirlo
       en `ORIGENES` de worker-plaza/wrangler.jsonc — con su carpeta, si la
       tiene. Ahí acaba la dirección a la que vuelve el enlace del correo. */
    plaza: 'https://plaza.emprendo.life',

    /* El Worker que cobra (worker-pago/). Vacío hasta que esté desplegado, y
       vacío significa que Impulso no existe: la app no enseña la pantalla de
       cobro, nadie ve un precio y nadie ve un botón que no lleva a ningún
       sitio. Es el mismo criterio que `api`.

       Va aparte de `plaza` aunque compartan base de datos: son dos Workers
       distintos con dos despliegues distintos, y el de pago tiene una puerta
       —el webhook— que la Plaza no puede tener. */
    pago: 'https://pago.emprendo.life'
  };

  raiz.BRAND = {
    nombre: IDENTIDAD.nombre,
    nombreCorto: IDENTIDAD.nombreCorto,
    mascota: IDENTIDAD.mascota,
    eslogan: IDENTIDAD.eslogan,
    logotipo: IDENTIDAD.logotipo,
    claves: CLAVES,
    cachePrefijos: CACHE_PREFIJOS,
    archivoRespaldo: ARCHIVO_RESPALDO,
    dominios: DOMINIOS,

    /** ¿Hay servidor de IA gratuita configurado de fábrica? Hasta la Fase 2, no. */
    hayApi: function () { return !!DOMINIOS.api; }
  };
})(typeof self !== 'undefined' ? self : window);
