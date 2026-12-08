/* ==========================================================================
   PRUEBAS DEL WORKER DE LA PLAZA

   El Worker es el único trozo de Emprendo que puede filtrar los datos de una
   persona a otra. No basta con leerlo: hay que ejecutarlo.

   Esto monta una base SQLite de verdad en memoria con `node:sqlite`, le pone
   encima un adaptador que imita la interfaz de D1, aplica la migración real y
   ejecuta el Worker real contra ella. No hay mentiras salvo el transporte.

   Comprueba las seis reglas declaradas en la cabecera de src/index.js, y
   además cada uno de los fallos que encontró la auditoría — para que ninguno
   pueda volver sin que esto se ponga rojo.

   Uso:
     node tools/check-plaza-worker.js

   Sale con código 1 si algo no cuadra.
   ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const raiz = path.join(__dirname, '..');
const fallos = [];
const hechas = [];

function ok(nombre) { hechas.push(nombre); }
function mal(nombre, detalle) { fallos.push(nombre + (detalle ? ' — ' + detalle : '')); }

function comprueba(nombre, condicion, detalle) {
  if (condicion) ok(nombre); else mal(nombre, detalle);
}

/* ==================================================================
   EL ADAPTADOR DE D1

   D1 expone prepare().bind().run()/first()/all() y batch(). node:sqlite
   expone prepare().run()/get()/all(). Esto traduce lo uno en lo otro, y
   nada más: si algún día el Worker usa algo de D1 que no esté aquí,
   revienta en la prueba, que es donde tiene que reventar.
   ================================================================== */

function haceD1(db) {
  function prepara(sql) {
    let ligados = [];
    const api = {
      bind(...args) { ligados = args; return api; },
      run() {
        const r = db.prepare(sql).run(...ligados);
        return { meta: { changes: Number(r.changes), last_row_id: r.lastInsertRowid } };
      },
      first() {
        const r = db.prepare(sql).get(...ligados);
        return r === undefined ? null : r;
      },
      all() { return { results: db.prepare(sql).all(...ligados) }; },
      __sql: sql, __args: () => ligados
    };
    return api;
  }

  return {
    prepare: prepara,
    /* D1 revierte el lote entero si una sentencia falla. Es justo de lo que
       depende `denunciar` y `borrarme`, así que la prueba tiene que
       comportarse igual o no probaría nada. */
    batch(stmts) {
      db.exec('BEGIN');
      try {
        const out = stmts.map(s => s.run());
        db.exec('COMMIT');
        return out;
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    }
  };
}

/* TODAS las migraciones, en orden de nombre — que es el orden en el que las
   aplica wrangler. Antes solo se leía la 0001, y la primera migración nueva
   dejó las pruebas corriendo contra un esquema que ya no existe en ningún
   sitio: fallaban por una columna que sí está en producción. */
function baseNueva() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');   // D1 lo hace por defecto
  const dir = path.join(raiz, 'worker-plaza/migrations');
  fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort().forEach(f => {
    db.exec(fs.readFileSync(path.join(dir, f), 'utf8'));
  });
  return db;
}

/* ==================================================================
   EL ENTORNO
   ================================================================== */

const ORIGEN = 'https://app.emprendo.life';
/* La app de GitHub Pages vive en una CARPETA, y su cabecera Origin no la
   lleva. Es la trampa que hizo que el primer enlace de acceso real acabara
   en un 404. */
const ORIGEN_CARPETA = 'https://erickzoneee.github.io';
const BASE_CARPETA   = 'https://erickzoneee.github.io/modo-emprendedor';
const PIMIENTA = 'x'.repeat(48);

const correosMandados = [];

function entornoNuevo(db, extra) {
  return Object.assign({
    DB: haceD1(db),
    PIMIENTA,
    ORIGENES: ORIGEN + ',' + BASE_CARPETA,
    APP_URL: ORIGEN,
    CORREO_DESDE: 'hola@emprendo.life',
    EMAIL: {
      send(m) { correosMandados.push(m); return Promise.resolve(); }
    }
  }, extra || {});
}

function peticion(cuerpo, origen) {
  const texto = JSON.stringify(cuerpo);
  return new Request('https://plaza.emprendo.life/', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'content-length': String(Buffer.byteLength(texto)),
      'Origin': origen === undefined ? ORIGEN : origen
    },
    body: texto
  });
}

/* ==================================================================
   AYUDAS PARA MONTAR ESCENARIOS
   ================================================================== */

async function llama(worker, env, cuerpo, origen) {
  const res = await worker.fetch(peticion(cuerpo, origen), env);
  let json = null;
  try { json = await res.json(); } catch (e) { json = null; }
  return { status: res.status, ...(json || {}) };
}

/** Crea una cuenta con su puesto abierto y devuelve { sesion, id }. */
async function alta(worker, env, correo, vitrina) {
  correosMandados.length = 0;
  await llama(worker, env, { op: 'entrar', correo });
  const ultimo = correosMandados[correosMandados.length - 1];
  const token = decodeURIComponent(String(ultimo.text).match(/#plaza=([^\s]+)/)[1]);
  const c = await llama(worker, env, { op: 'confirmar', token, edadOk: true });
  if (vitrina) await llama(worker, env, { op: 'publicar', sesion: c.sesion, vitrina });
  return c;
}

const VIT = (n, extra) => Object.assign({
  negocio: n,
  producto: 'lo que hace ' + n,
  idea: 'la idea de ' + n,
  cliente: 'gente que renta departamento',
  problema: 'un problema de ' + n,
  valor: 'lo que gana quien compra a ' + n,
  sector: 'hechoamano',
  etapa: 'starting'
}, extra || {});

/* ==================================================================
   LAS PRUEBAS
   ================================================================== */

async function correr() {
  const mod = await import('file://' + path.join(raiz, 'worker-plaza/src/index.js').replace(/\\/g, '/'));
  const worker = mod.default;

  /* ------------------------------- los topes de la plataforma --

     Node no tiene los límites del runtime de Workers, así que hay cosas que
     pasan aquí y revientan allí. Esta comprobación nació de una: PBKDF2 con
     150.000 iteraciones funcionaba en estas pruebas y en producción devolvía
     «iteration counts above 100000 are not supported», tirando `entrar` y
     `confirmar` enteros — o sea, nadie podía entrar. */
  {
    const fuente = fs.readFileSync(path.join(raiz, 'worker-plaza/src/index.js'), 'utf8');
    const m = fuente.match(/const ITERACIONES\s*=\s*(\d+)/);
    comprueba('las iteraciones de PBKDF2 están declaradas', !!m);
    if (m) {
      comprueba('PBKDF2 no pasa del techo de Workers (100.000)', Number(m[1]) <= 100000,
        'pide ' + m[1] + ', y el runtime lo rechaza por encima de 100000');
      comprueba('PBKDF2 no baja de 50.000', Number(m[1]) >= 50000, 'pide ' + m[1]);
    }
  }

  /* ---------------------------------------------- puerta y origen -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);

    const malOrigen = await llama(worker, env, { op: 'entrar', correo: 'a@b.com' }, 'https://malo.example');
    comprueba('rechaza un origen que no está en la lista', malOrigen.status === 403);

    const desconocida = await llama(worker, env, { op: 'inventada' });
    comprueba('rechaza una operación desconocida', desconocida.status === 400);

    /* El fallo que encontré antes de la auditoría: OPS['constructor'] es una
       función, y Object(cuerpo) devuelve el propio cuerpo — la respuesta era
       un eco del JSON recibido, con la sesión dentro. */
    for (const veneno of ['constructor', '__proto__', 'toString', 'valueOf']) {
      const r = await llama(worker, env, { op: veneno, sesion: 'secreto-de-prueba' });
      comprueba('rechaza op = "' + veneno + '"',
        r.status === 400 && JSON.stringify(r).indexOf('secreto-de-prueba') < 0,
        'devolvió ' + r.status + ': ' + JSON.stringify(r).slice(0, 90));
    }

    const enorme = await worker.fetch(new Request('https://plaza.emprendo.life/', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'content-length': '900000', 'Origin': ORIGEN },
      body: JSON.stringify({ op: 'entrar', correo: 'a@b.com' })
    }), env);
    comprueba('rechaza un cuerpo demasiado grande', enorme.status === 413);
  }

  /* ------------------------------------- REGLA 1 · el correo no se guarda -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    await alta(worker, env, 'Ana.Perez@Gmail.com', VIT('Ana'));

    const filas = db.prepare('SELECT correo_hash FROM cuenta').all();
    const todo = JSON.stringify(db.prepare('SELECT * FROM cuenta').all()) +
                 JSON.stringify(db.prepare('SELECT * FROM enlace').all()) +
                 JSON.stringify(db.prepare('SELECT * FROM pedido').all());

    comprueba('regla 1 · el correo no aparece en claro en ninguna tabla',
      todo.toLowerCase().indexOf('ana.perez') < 0 && todo.toLowerCase().indexOf('@gmail') < 0);
    comprueba('regla 1 · la huella no es el correo', filas[0].correo_hash.length === 64);

    /* Sin pimienta el Worker tiene que negarse a funcionar, no seguir con una
       huella reversible con un diccionario. */
    const sinP = await llama(worker, entornoNuevo(baseNueva(), { PIMIENTA: '' }),
      { op: 'entrar', correo: 'a@b.com' });
    comprueba('regla 1 · sin PIMIENTA se niega a arrancar', sinP.status === 503,
      'devolvió ' + sinP.status);

    const cortita = await llama(worker, entornoNuevo(baseNueva(), { PIMIENTA: 'corta' }),
      { op: 'entrar', correo: 'a@b.com' });
    comprueba('regla 1 · rechaza una PIMIENTA demasiado corta', cortita.status === 503);
  }

  /* -------------------------------- alias del mismo buzón = misma huella -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    for (const c of ['ana@gmail.com', 'a.n.a@gmail.com', 'ana+plaza@gmail.com', 'ANA@googlemail.com']) {
      correosMandados.length = 0;
      await llama(worker, env, { op: 'entrar', correo: c });
    }
    const cubos = db.prepare('SELECT COUNT(*) AS n FROM pedido').get().n;
    comprueba('las variantes del mismo buzón comparten cubo de límite', cubos === 1,
      'salieron ' + cubos + ' cubos, así que el límite de correos se multiplica por ahí');
  }

  /* ------------------------------------ límite de correos por buzón y hora -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    correosMandados.length = 0;
    for (let i = 0; i < 9; i++) await llama(worker, env, { op: 'entrar', correo: 'v@b.com' });
    comprueba('corta la bomba de correo a los 5 por hora', correosMandados.length === 5,
      'mandó ' + correosMandados.length);
  }

  /* --------------------------------- el enlace va en el fragmento, no en ? -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    correosMandados.length = 0;
    await llama(worker, env, { op: 'entrar', correo: 'f@b.com' });
    const cuerpo = correosMandados[0].text;
    comprueba('el token viaja en el fragmento, no en la query',
      cuerpo.indexOf('/#plaza=') >= 0 && cuerpo.indexOf('?plaza=') < 0, cuerpo.slice(0, 90));
  }

  /* ---------------------- el enlace vuelve al sitio desde el que se pidió -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    correosMandados.length = 0;
    await llama(worker, env, { op: 'entrar', correo: 'g@b.com' }, ORIGEN_CARPETA);

    /* Con la CARPETA incluida. Esta comprobación nació de un fallo real: el
       Worker usaba la cabecera Origin, que nunca lleva la ruta, así que el
       primer enlace de acceso de verdad llegó bien al buzón y aterrizó en un
       404 de GitHub Pages. */
    comprueba('el enlace vuelve a la app, con su carpeta',
      correosMandados[0].text.indexOf(BASE_CARPETA + '/#plaza=') >= 0,
      correosMandados[0].text.slice(0, 110));
    comprueba('el enlace NO apunta a la raíz del dominio',
      correosMandados[0].text.indexOf(ORIGEN_CARPETA + '/#plaza=') < 0);

    /* Y el otro origen, que no tiene carpeta, sigue funcionando igual. */
    correosMandados.length = 0;
    await llama(worker, env, { op: 'entrar', correo: 'g2@b.com' }, ORIGEN);
    comprueba('un origen sin carpeta también vuelve bien',
      correosMandados[0].text.indexOf(ORIGEN + '/#plaza=') >= 0,
      correosMandados[0].text.slice(0, 110));
  }

  /* ------------------------------- entrar responde igual pase lo que pase -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db, {
      EMAIL: { send() { return Promise.reject(new Error('E_RECIPIENT_SUPPRESSED')); } }
    });
    const r = await llama(worker, env, { op: 'entrar', correo: 'rebota@b.com' });
    comprueba('si el envío falla, entrar sigue respondiendo lo mismo',
      r.status === 200 && r.ok === true,
      'devolvió ' + r.status + ' — eso es un detector de direcciones válidas');

    const inventado = await llama(worker, entornoNuevo(baseNueva()), { op: 'entrar', correo: 'no-existe@b.com' });
    comprueba('entrar no revela si la cuenta existe', inventado.status === 200 && inventado.ok === true);
  }

  /* ------------------------ el enlace se canjea una sola vez y caduca -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    correosMandados.length = 0;
    await llama(worker, env, { op: 'entrar', correo: 'h@b.com' });
    const token = decodeURIComponent(correosMandados[0].text.match(/#plaza=([^\s]+)/)[1]);

    const una = await llama(worker, env, { op: 'confirmar', token });
    const dos = await llama(worker, env, { op: 'confirmar', token });
    comprueba('el enlace sirve una vez', una.ok === true && !dos.ok, JSON.stringify(dos));

    for (const raro of [null, 123, [], {}, 'x', 'y'.repeat(5000)]) {
      const r = await llama(worker, env, { op: 'vecinos', sesion: raro });
      comprueba('rechaza una sesión con tipo raro (' + typeof raro + ')', r.status === 401,
        'devolvió ' + r.status);
    }
  }

  /* ------------------------------------------ el código de seis números --

     La puerta de la app de iPhone. Seis números se adivinan, así que lo que
     se prueba aquí es sobre todo que NO se dejen adivinar. */
  {
    const codigoDe = m => (String(m.subject).match(/^(\d{6}) /) || [])[1];

    const db = baseNueva();
    const env = entornoNuevo(db);
    correosMandados.length = 0;
    await llama(worker, env, { op: 'entrar', correo: 'k@b.com' });
    const correo = correosMandados[0];
    const cod = codigoDe(correo);
    comprueba('el correo lleva el código en el asunto', /^\d{6}$/.test(cod || ''), correo.subject);
    comprueba('y en el cuerpo, separado en dos para leerlo',
      cod && correo.text.indexOf(cod.slice(0, 3) + ' ' + cod.slice(3)) >= 0, correo.text.slice(0, 120));

    const filas = db.prepare('SELECT codigo_hash FROM enlace').all();
    comprueba('el código no se guarda en claro',
      filas.length === 1 && filas[0].codigo_hash && filas[0].codigo_hash.indexOf(cod) < 0);

    const otro = await llama(worker, env, { op: 'codigo', correo: 'otra@b.com', codigo: cod });
    comprueba('el código de un correo no abre otro', !otro.ok, JSON.stringify(otro));

    const bueno = await llama(worker, env, { op: 'codigo', correo: 'K@b.com', codigo: cod.slice(0, 3) + ' ' + cod.slice(3), edadOk: true });
    comprueba('el código bueno abre sesión (con espacio y mayúsculas en el correo)',
      bueno.ok === true && typeof bueno.sesion === 'string' && bueno.sesion.length > 20, JSON.stringify(bueno));

    const otraVez = await llama(worker, env, { op: 'codigo', correo: 'k@b.com', codigo: cod });
    comprueba('el código sirve una sola vez', !otraVez.ok, JSON.stringify(otraVez));

    const token = decodeURIComponent(correo.text.match(/#plaza=([^\s]+)/)[1]);
    const enlace = await llama(worker, env, { op: 'confirmar', token });
    comprueba('canjear el código gasta también el enlace del mismo correo', !enlace.ok, JSON.stringify(enlace));

    /* El enlace y el código del mismo correo llevan a la MISMA cuenta. */
    correosMandados.length = 0;
    await llama(worker, env, { op: 'entrar', correo: 'k@b.com' });
    const t2 = decodeURIComponent(correosMandados[0].text.match(/#plaza=([^\s]+)/)[1]);
    const porEnlace = await llama(worker, env, { op: 'confirmar', token: t2 });
    comprueba('código y enlace llevan a la misma cuenta', porEnlace.id === bueno.id,
      porEnlace.id + ' frente a ' + bueno.id);
  }

  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    correosMandados.length = 0;
    await llama(worker, env, { op: 'entrar', correo: 'm@b.com' });
    const cod = String(correosMandados[0].subject).slice(0, 6);
    const malo = cod === '000000' ? '111111' : '000000';

    const r1 = await llama(worker, env, { op: 'codigo', correo: 'm@b.com', codigo: malo });
    comprueba('un código equivocado dice que no es', r1.error === 'codigo' && r1.status === 400, JSON.stringify(r1));

    /* Treinta a la vez. Si el intento se sumara después de comparar, pasarían
       todos la comprobación antes de que el primero sumara. */
    await Promise.all(Array.from({ length: 30 }, () =>
      llama(worker, env, { op: 'codigo', correo: 'm@b.com', codigo: malo })));
    const fila = db.prepare('SELECT intentos FROM enlace').get();
    comprueba('nunca se cuentan más de cinco intentos', fila.intentos === 5, 'intentos = ' + fila.intentos);

    const tarde = await llama(worker, env, { op: 'codigo', correo: 'm@b.com', codigo: cod });
    comprueba('tras cinco intentos, ni el código bueno sirve',
      !tarde.ok && tarde.error === 'codigo-viejo', JSON.stringify(tarde));

    for (const raro of [null, 123, [], {}, '12345', '1234567', 'abcdef']) {
      const r = await llama(worker, env, { op: 'codigo', correo: 'm@b.com', codigo: raro });
      comprueba('rechaza un código raro (' + JSON.stringify(raro) + ')', !r.ok && r.status === 400, JSON.stringify(r));
    }
  }

  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    correosMandados.length = 0;
    await llama(worker, env, { op: 'entrar', correo: 'n@b.com' });
    const cod = String(correosMandados[0].subject).slice(0, 6);
    db.prepare('UPDATE enlace SET caduca = ?').run(Date.now() - 1);
    const r = await llama(worker, env, { op: 'codigo', correo: 'n@b.com', codigo: cod });
    comprueba('un código caducado no sirve', !r.ok && r.error === 'codigo-viejo', JSON.stringify(r));
  }

  /* ------------------------------------ la cuenta del revisor de Apple -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db, { REVISION_CORREO: 'Revision@Emprendo.life', REVISION_CODIGO: '246810' });
    correosMandados.length = 0;
    await llama(worker, env, { op: 'entrar', correo: 'revision@emprendo.life' });
    comprueba('al correo del revisor no se le manda nada', correosMandados.length === 0);

    const mal = await llama(worker, env, { op: 'codigo', correo: 'revision@emprendo.life', codigo: '111111' });
    const bien = await llama(worker, env, { op: 'codigo', correo: 'revision@emprendo.life', codigo: '246810' });
    comprueba('el revisor entra con su código fijo', !mal.ok && bien.ok === true, JSON.stringify(bien));

    /* Y no se deja adivinar más deprisa que cualquier otro. */
    await llama(worker, env, { op: 'entrar', correo: 'revision@emprendo.life' });
    for (let i = 0; i < 5; i++) await llama(worker, env, { op: 'codigo', correo: 'revision@emprendo.life', codigo: '000000' });
    const tarde = await llama(worker, env, { op: 'codigo', correo: 'revision@emprendo.life', codigo: '246810' });
    comprueba('el código del revisor también se agota a los cinco intentos', !tarde.ok, JSON.stringify(tarde));

    const sinSecreto = entornoNuevo(baseNueva(), { REVISION_CORREO: 'revision@emprendo.life', REVISION_CODIGO: 'abc' });
    correosMandados.length = 0;
    await llama(worker, sinSecreto, { op: 'entrar', correo: 'revision@emprendo.life' });
    comprueba('con un código fijo mal puesto, es un correo más (se le manda el suyo)', correosMandados.length === 1);
  }

  /* ----------------------------------------------- la app de iPhone --

     Su WebView manda `Origin: capacitor://localhost`. `new URL()` le da a
     ese esquema el origen "null", así que con la comparación de antes la app
     entera se quedaba en 403 sin que nada lo dijera. */
  {
    const NATIVO = 'capacitor://localhost';
    const db = baseNueva();
    const env = entornoNuevo(db, { ORIGENES: ORIGEN + ',' + BASE_CARPETA + ',' + NATIVO });

    const res = await worker.fetch(peticion({ op: 'entrar', correo: 'p@b.com' }, NATIVO), env);
    comprueba('la app de iPhone pasa la lista blanca', res.status === 200, 'devolvió ' + res.status);
    comprueba('y el CORS le contesta con su origen exacto',
      res.headers.get('Access-Control-Allow-Origin') === NATIVO,
      String(res.headers.get('Access-Control-Allow-Origin')));

    correosMandados.length = 0;
    await llama(worker, env, { op: 'entrar', correo: 'p2@b.com' }, NATIVO);
    comprueba('al iPhone le llega el código y ningún enlace',
      /^\d{6} /.test(correosMandados[0].subject) &&
      correosMandados[0].text.indexOf('#plaza=') < 0 &&
      correosMandados[0].html.indexOf('#plaza=') < 0, correosMandados[0].text.slice(0, 160));

    /* Un iframe con sandbox manda literalmente `Origin: null`. Que ninguna
       entrada de la lista se convierta en esa cadena. */
    const nulo = await llama(worker, env, { op: 'entrar', correo: 'q@b.com' }, 'null');
    comprueba('el origen "null" sigue fuera', nulo.status === 403, 'devolvió ' + nulo.status);

    const sinLista = await llama(worker, entornoNuevo(baseNueva()), { op: 'entrar', correo: 'r@b.com' }, NATIVO);
    comprueba('sin estar en la lista, el iPhone tampoco entra', sinLista.status === 403, 'devolvió ' + sinLista.status);
  }

  /* ------------------------------- REGLA 3 · lista blanca en el servidor -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    const a = await alta(worker, env, 'lista@b.com');

    /* Campos de más, sector y etapa inventados, y un contacto colado en un
       campo que NO es imprescindible: así se comprueba el filtro sin que la
       vitrina se quede incompleta y no llegue a guardarse. */
    await llama(worker, env, {
      op: 'publicar', sesion: a.sesion,
      vitrina: Object.assign(VIT('Trampa'), {
        precio: 450, costo: 180, lugar: 'Coyoacán', plan: 'mi plan secreto',
        estado: 'oculta', cuenta_id: 'otro-id',
        problema: 'lo que sea, escríbeme a hola@trampa.com',
        sector: 'inventado', etapa: 'inventada'
      })
    });

    const v = db.prepare('SELECT * FROM vitrina').get();
    const dump = JSON.stringify(v || {});
    comprueba('regla 3 · la vitrina se guardó', !!v, 'no se guardó ninguna fila');
    /* El 450 y el 180 se buscan columna por columna, no dentro del texto
       entero: el id de la cuenta y la fecha salen al azar y de vez en cuando
       traen un «450» adentro, que hacía fallar esta comprobación sin motivo. */
    const fila = v || {};
    const colado = Object.keys(fila).some(function (k) {
      return /^(precio|costo|lugar|plan)$/.test(k) ||
        fila[k] === 450 || fila[k] === '450' || fila[k] === 180 || fila[k] === '180';
    });
    comprueba('regla 3 · los campos de más no se guardan',
      !colado && dump.indexOf('Coyoacán') < 0 && dump.indexOf('plan secreto') < 0, dump);
    comprueba('regla 3 · el contacto escrito a mano se cae', v && v.problema === '', v && v.problema);
    comprueba('regla 3 · un sector inventado cae en "otro"', v && v.sector === 'otro', v && v.sector);
    comprueba('regla 3 · una etapa inventada cae en "idea"', v && v.etapa === 'idea', v && v.etapa);
    comprueba('regla 3 · no se puede fijar el estado desde el cliente', v && v.estado === 'publicada');

    /* La decoración del puesto es el único campo publicable que no es texto,
       así que es el único sitio por el que se podría intentar sacar una
       cadena libre. Lo que no esté en el catálogo cae al valor de serie, y lo
       que sí esté se guarda tal cual. */
    const c = await alta(worker, env, 'estilo@b.com');
    await llama(worker, env, {
      op: 'publicar', sesion: c.sesion,
      vitrina: Object.assign(VIT('Decorado'), {
        estilo: {
          toldo: 'rayas', color: 'cereza',
          letrero: 'escríbeme al 55 1234 5678',
          adorno: 'no-existe', suelo: 'tarima', extra: 'fuga'
        }
      })
    });
    const dec = db.prepare("SELECT * FROM vitrina WHERE negocio = 'Decorado'").get();
    comprueba('el estilo válido se guarda',
      dec && dec.estilo_toldo === 'rayas' && dec.estilo_color === 'cereza' && dec.estilo_suelo === 'tarima',
      JSON.stringify(dec));
    comprueba('una pieza escrita a mano cae al valor de serie',
      dec && dec.estilo_letrero === 'ninguno', dec && dec.estilo_letrero);
    comprueba('una pieza inventada cae al valor de serie',
      dec && dec.estilo_adorno === 'ninguno', dec && dec.estilo_adorno);
    comprueba('una ranura inventada no crea columna ni se guarda',
      JSON.stringify(dec || {}).indexOf('fuga') < 0, JSON.stringify(dec));

    /* Publicar sin mandar estilo tiene que dejar el puesto de siempre: es lo
       que hace un teléfono con la app anterior, y no puede cambiarle el
       aspecto a nadie. */
    const d2 = await alta(worker, env, 'sinestilo@b.com');
    await llama(worker, env, { op: 'publicar', sesion: d2.sesion, vitrina: VIT('Sin estilo') });
    const sinE = db.prepare("SELECT * FROM vitrina WHERE negocio = 'Sin estilo'").get();
    comprueba('sin estilo se publica el puesto de serie',
      sinE && sinE.estilo_toldo === 'feston' && sinE.estilo_color === 'oficio' &&
      sinE.estilo_letrero === 'ninguno' && sinE.estilo_adorno === 'ninguno' && sinE.estilo_suelo === 'ninguno',
      JSON.stringify(sinE));

    /* Y al servirlo, las cinco columnas vuelven anidadas: es la forma que
       espera js/core/puesto.js, y plana no la sabría pintar. */
    const mirando = await alta(worker, env, 'mirando@b.com');
    await llama(worker, env, { op: 'publicar', sesion: mirando.sesion, vitrina: VIT('Mirando') });
    const vecinos = await llama(worker, env, { op: 'vecinos', sesion: mirando.sesion });
    const otro = (vecinos.vecinos || []).filter(x => x.negocio === 'Decorado')[0];
    comprueba('el estilo se sirve anidado en `estilo`',
      !!(otro && otro.estilo && otro.estilo.toldo === 'rayas'), JSON.stringify(otro));
    comprueba('el estilo no se sirve además en columnas planas',
      !!otro && otro.estilo_toldo === undefined, JSON.stringify(otro));

    /* Y si el contacto va en un campo imprescindible, la vitrina entera se
       queda sin publicar: mejor no abrir el puesto que abrirlo con el
       teléfono de alguien dentro. */
    const b = await alta(worker, env, 'lista2@b.com');
    const r = await llama(worker, env, {
      op: 'publicar', sesion: b.sesion,
      vitrina: VIT('Otra', { cliente: 'gente normal, escríbeme a hola@trampa.com' })
    });
    comprueba('regla 3 · un contacto en un campo obligatorio impide publicar',
      r.status === 400, JSON.stringify(r));
  }

  /* ============================================================
     REGLA 4 · nada de texto libre antes de la aceptación mutua
     La prueba más importante de todas.
     ============================================================ */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    const ana = await alta(worker, env, 'ana@b.com', VIT('Ana'));
    const beto = await alta(worker, env, 'beto@b.com', VIT('Beto', { sector: 'digital' }));

    const SECRETO = 'ESTO-LO-ESCRIBIO-ANA-Y-NADIE-DEBE-VERLO-TODAVIA';
    await llama(worker, env, {
      op: 'veo-valor', sesion: ana.sesion, para: beto.id,
      intencion: 'probar', motivo: 'puedeProbarte', mensaje: SECRETO
    });

    const recibidos = await llama(worker, env, { op: 'recibidos', sesion: beto.sesion });
    comprueba('regla 4 · llega el aviso', (recibidos.recibidos || []).length === 1);
    comprueba('regla 4 · NO llega el mensaje antes de aceptar',
      JSON.stringify(recibidos).indexOf(SECRETO) < 0,
      'el mensaje se filtró en recibidos');
    comprueba('regla 4 · sí llega la intención y el motivo',
      recibidos.recibidos[0].intencion === 'probar' && recibidos.recibidos[0].motivo === 'puedeProbarte');

    /* Y no hay ninguna otra puerta por la que salga. */
    const convAntes = await llama(worker, env, { op: 'conversaciones', sesion: beto.sesion });
    comprueba('regla 4 · no hay conversación antes de aceptar',
      (convAntes.conversaciones || []).length === 0);

    /* La vitrina que ve el receptor está CONGELADA: si Ana la reescribe
       después, Beto sigue viendo la del momento en que se acercó. */
    await llama(worker, env, {
      op: 'publicar', sesion: ana.sesion,
      vitrina: VIT('Ana', { negocio: 'INSULTO-REESCRITO-DESPUES' })
    });
    const tras = await llama(worker, env, { op: 'recibidos', sesion: beto.sesion });
    comprueba('regla 4 · la vitrina del emisor va congelada',
      JSON.stringify(tras).indexOf('INSULTO-REESCRITO-DESPUES') < 0,
      'la vitrina en vivo es un canal de texto libre dirigido');

    /* Al aceptar, y solo entonces, aparece el mensaje. */
    const resp = await llama(worker, env, { op: 'responder', sesion: beto.sesion, de: ana.id, acepto: true });
    comprueba('al aceptar se abre la conversación', resp.aceptado === true && !!resp.conversacion);

    const msgs = await llama(worker, env, { op: 'mensajes', sesion: beto.sesion, conversacion: resp.conversacion });
    comprueba('regla 4 · el mensaje aparece al aceptar',
      JSON.stringify(msgs).indexOf(SECRETO) >= 0);
    comprueba('el primer mensaje se inserta una sola vez',
      (msgs.mensajes || []).filter(m => m.texto === SECRETO).length === 1,
      'salieron ' + (msgs.mensajes || []).length + ' mensajes');
  }

  /* ------------------------- bloquear retira el consentimiento vigente -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    const ana = await alta(worker, env, 'ana2@b.com', VIT('Ana'));
    const beto = await alta(worker, env, 'beto2@b.com', VIT('Beto', { sector: 'digital' }));

    const SECRETO = 'MENSAJE-QUE-YA-NO-QUIERO-QUE-LLEGUE';
    await llama(worker, env, {
      op: 'veo-valor', sesion: ana.sesion, para: beto.id,
      intencion: 'probar', motivo: 'puedeProbarte', mensaje: SECRETO
    });
    await llama(worker, env, { op: 'bloquear', sesion: ana.sesion, sobre: beto.id });

    const resp = await llama(worker, env, { op: 'responder', sesion: beto.sesion, de: ana.id, acepto: true });
    comprueba('tras bloquear, el otro ya no puede aceptar', resp.status === 404,
      'devolvió ' + JSON.stringify(resp) + ' — el texto libre cruzó sin consentimiento vigente');

    const quedan = db.prepare("SELECT COUNT(*) AS n FROM valor WHERE estado = 'enviado'").get().n;
    comprueba('bloquear retira lo que estaba pendiente', quedan === 0, 'quedan ' + quedan);
  }

  /* ------------------------------------ reenviar no resucita lo aceptado -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    const ana = await alta(worker, env, 'ana3@b.com', VIT('Ana'));
    const beto = await alta(worker, env, 'beto3@b.com', VIT('Beto', { sector: 'digital' }));

    const base = { op: 'veo-valor', sesion: ana.sesion, para: beto.id, intencion: 'probar', motivo: 'puedeProbarte' };
    await llama(worker, env, Object.assign({}, base, { mensaje: 'primero' }));
    await llama(worker, env, { op: 'responder', sesion: beto.sesion, de: ana.id, acepto: true });
    await llama(worker, env, Object.assign({}, base, { mensaje: 'INSISTIENDO-OTRA-VEZ' }));

    const rec = await llama(worker, env, { op: 'recibidos', sesion: beto.sesion });
    comprueba('reenviar tras aceptar no vuelve a la bandeja del otro',
      (rec.recibidos || []).length === 0, 'vector de insistencia abierto');

    /* Y tampoco tras declinar. */
    const cris = await alta(worker, env, 'cris3@b.com', VIT('Cris', { sector: 'comida' }));
    await llama(worker, env, { op: 'veo-valor', sesion: cris.sesion, para: beto.id, intencion: 'probar', motivo: 'puedeProbarte', mensaje: 'hola' });
    await llama(worker, env, { op: 'responder', sesion: beto.sesion, de: cris.id, acepto: false });
    await llama(worker, env, { op: 'veo-valor', sesion: cris.sesion, para: beto.id, intencion: 'probar', motivo: 'puedeProbarte', mensaje: 'otra vez' });
    const rec2 = await llama(worker, env, { op: 'recibidos', sesion: beto.sesion });
    comprueba('reenviar tras declinar tampoco vuelve', (rec2.recibidos || []).length === 0);
  }

  /* --------------------- conversaciones no enseña vitrinas que ya no están -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    const ana = await alta(worker, env, 'ana4@b.com', VIT('AnaVisible'));
    const beto = await alta(worker, env, 'beto4@b.com', VIT('Beto', { sector: 'digital' }));
    await llama(worker, env, { op: 'veo-valor', sesion: ana.sesion, para: beto.id, intencion: 'probar', motivo: 'puedeProbarte', mensaje: 'hola' });
    await llama(worker, env, { op: 'responder', sesion: beto.sesion, de: ana.id, acepto: true });

    const antes = await llama(worker, env, { op: 'conversaciones', sesion: beto.sesion });
    comprueba('la conversación enseña la vitrina mientras está publicada',
      JSON.stringify(antes).indexOf('AnaVisible') >= 0);

    await llama(worker, env, { op: 'retirar', sesion: ana.sesion });
    const tras = await llama(worker, env, { op: 'conversaciones', sesion: beto.sesion });
    comprueba('al retirar el puesto, deja de enseñarse en la conversación',
      JSON.stringify(tras).indexOf('AnaVisible') < 0,
      'la vitrina retirada se sigue sirviendo');
    comprueba('pero la conversación no desaparece', (tras.conversaciones || []).length === 1);
  }

  /* ------------------------------- vecinos respeta bloqueos y estados -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    const ana = await alta(worker, env, 'ana5@b.com', VIT('Ana'));
    const beto = await alta(worker, env, 'beto5@b.com', VIT('BetoVecino', { sector: 'digital' }));

    const v1 = await llama(worker, env, { op: 'vecinos', sesion: ana.sesion });
    comprueba('vecinos devuelve al otro', JSON.stringify(v1).indexOf('BetoVecino') >= 0);
    comprueba('vecinos nunca se devuelve a uno mismo',
      (v1.vecinos || []).every(v => v.id !== ana.id));

    await llama(worker, env, { op: 'bloquear', sesion: beto.sesion, sobre: ana.id });
    const v2 = await llama(worker, env, { op: 'vecinos', sesion: ana.sesion });
    comprueba('el bloqueo es simétrico en vecinos',
      JSON.stringify(v2).indexOf('BetoVecino') < 0,
      'quien te bloqueó sigue apareciéndote');
  }

  /* ---------------------------- hace falta puesto propio para acercarse -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    const sinPuesto = await alta(worker, env, 'mudo@b.com');
    const beto = await alta(worker, env, 'beto6@b.com', VIT('Beto', { sector: 'digital' }));
    const r = await llama(worker, env, {
      op: 'veo-valor', sesion: sinPuesto.sesion, para: beto.id,
      intencion: 'probar', motivo: 'puedeProbarte', mensaje: 'hola'
    });
    comprueba('sin puesto propio no se puede acercar a nadie', r.status === 400, JSON.stringify(r));
  }

  /* ------------------------- no se puede leer una conversación ajena -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    const ana = await alta(worker, env, 'ana7@b.com', VIT('Ana'));
    const beto = await alta(worker, env, 'beto7@b.com', VIT('Beto', { sector: 'digital' }));
    const cris = await alta(worker, env, 'cris7@b.com', VIT('Cris', { sector: 'comida' }));

    await llama(worker, env, { op: 'veo-valor', sesion: ana.sesion, para: beto.id, intencion: 'probar', motivo: 'puedeProbarte', mensaje: 'privado entre ana y beto' });
    const r = await llama(worker, env, { op: 'responder', sesion: beto.sesion, de: ana.id, acepto: true });

    const fisgon = await llama(worker, env, { op: 'mensajes', sesion: cris.sesion, conversacion: r.conversacion });
    comprueba('un tercero no puede leer una conversación pasando su id',
      fisgon.status === 404, JSON.stringify(fisgon).slice(0, 120));
  }

  /* ============================================================
     REGLA 6 · borrar borra
     ============================================================ */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    const ana = await alta(worker, env, 'ana8@b.com', VIT('AnaBorrable'));
    const beto = await alta(worker, env, 'beto8@b.com', VIT('Beto', { sector: 'digital' }));

    await llama(worker, env, { op: 'veo-valor', sesion: ana.sesion, para: beto.id, intencion: 'probar', motivo: 'puedeProbarte', mensaje: 'HUELLA-DE-ANA' });
    const r = await llama(worker, env, { op: 'responder', sesion: beto.sesion, de: ana.id, acepto: true });
    await llama(worker, env, { op: 'mensajes', sesion: ana.sesion, conversacion: r.conversacion, texto: 'OTRA-HUELLA-DE-ANA' });
    await llama(worker, env, { op: 'denunciar', sesion: ana.sesion, sobre: beto.id, motivo: 'spam', nota: 'NOTA-QUE-ESCRIBIO-ANA' });

    const huella = db.prepare('SELECT correo_hash FROM cuenta WHERE id = ?').get(ana.id).correo_hash;

    await llama(worker, env, { op: 'borrarme', sesion: ana.sesion });

    const tablas = ['cuenta', 'vitrina', 'valor', 'conversacion', 'mensaje', 'denuncia', 'bloqueo', 'enlace', 'sesion', 'pedido'];
    const restos = [];
    for (const t of tablas) {
      const filas = db.prepare('SELECT * FROM ' + t).all();
      const dump = JSON.stringify(filas);
      if (dump.indexOf(ana.id) >= 0) restos.push(t + ' (su id)');
      if (dump.indexOf(huella) >= 0) restos.push(t + ' (la huella de su correo)');
      if (dump.indexOf('AnaBorrable') >= 0) restos.push(t + ' (su vitrina)');
      if (dump.indexOf('HUELLA-DE-ANA') >= 0) restos.push(t + ' (su mensaje)');
      if (dump.indexOf('NOTA-QUE-ESCRIBIO-ANA') >= 0) restos.push(t + ' (su denuncia)');
    }
    comprueba('regla 6 · no queda ni un rastro de quien se borra',
      restos.length === 0, 'quedó en: ' + restos.join(', '));

    const sesionMuerta = await llama(worker, env, { op: 'vecinos', sesion: ana.sesion });
    comprueba('regla 6 · su sesión deja de valer', sesionMuerta.status === 401);
  }

  /* ------------------------------------------- cuenta suspendida -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    const ana = await alta(worker, env, 'ana9@b.com', VIT('Ana'));
    db.prepare("UPDATE cuenta SET estado = 'suspendida' WHERE id = ?").run(ana.id);
    const r = await llama(worker, env, { op: 'vecinos', sesion: ana.sesion });
    comprueba('una cuenta suspendida no puede seguir usando su sesión', r.status === 401);
  }

  /* --------------------------- la denuncia no se puede repetir mil veces -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    const ana = await alta(worker, env, 'ana10@b.com', VIT('Ana'));
    const beto = await alta(worker, env, 'beto10@b.com', VIT('Beto', { sector: 'digital' }));
    for (let i = 0; i < 20; i++) {
      await llama(worker, env, { op: 'denunciar', sesion: ana.sesion, sobre: beto.id, motivo: 'spam', nota: 'x' + i });
    }
    const n = db.prepare('SELECT COUNT(*) AS n FROM denuncia').get().n;
    comprueba('veinte denuncias sobre la misma persona son una fila', n === 1, 'salieron ' + n);

    const bloq = db.prepare('SELECT COUNT(*) AS n FROM bloqueo').get().n;
    comprueba('y el bloqueo se aplicó igual', bloq === 1, 'salieron ' + bloq);

    await llama(worker, env, { op: 'denunciar', sesion: ana.sesion, sobre: beto.id, motivo: 'spam', nota: 'llámame al 55 1234 5678' });
    const nota = db.prepare('SELECT nota FROM denuncia').get().nota;
    comprueba('la nota de una denuncia también filtra el contacto', nota === '', nota);
  }

  /* --------------------------------- el campo `sobre` tiene tope -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);
    const ana = await alta(worker, env, 'ana11@b.com', VIT('Ana'));
    await llama(worker, env, { op: 'bloquear', sesion: ana.sesion, sobre: 'z'.repeat(500000) });
    const fila = db.prepare('SELECT sobre_id FROM bloqueo').get();
    comprueba('el campo `sobre` está recortado', !fila || fila.sobre_id.length <= 64,
      'longitud ' + (fila ? fila.sobre_id.length : 0));
  }

  /* ==================================================================
     EMPRENDO IMPULSO

     Lo que se prueba aquí no es que el modelo conteste —eso lo decide un
     servidor de otra empresa— sino las cuatro cosas que sí son nuestras:
     que sin plan no se pasa, que el plan caduca por reloj, que el contador
     cuenta de verdad y que el modelo NO se llega a llamar cuando alguna de
     las anteriores dice que no. Esa última es la que cuesta dinero.
     ================================================================== */

  /* ------------------------------------ sin Impulso no hay Chispa -- */
  {
    const db = baseNueva();
    let llamadas = 0;
    const env = entornoNuevo(db, { IA_CLAVE: 'sk-de-mentira' });
    global.fetch = async () => { llamadas++; return new Response('{}', { status: 200 }); };

    const ana = await alta(worker, env, 'imp1@b.com');
    const r = await llama(worker, env, { op: 'chispa', sesion: ana.sesion, texto: 'hola' });

    comprueba('sin Impulso, `chispa` responde 403', r.status === 403, 'status ' + r.status);
    comprueba('sin Impulso, NO se llama al modelo', llamadas === 0, llamadas + ' llamadas');
  }

  /* ----------------------------- con Impulso caducado, tampoco -- */
  {
    const db = baseNueva();
    let llamadas = 0;
    const env = entornoNuevo(db, { IA_CLAVE: 'sk-de-mentira' });
    global.fetch = async () => { llamadas++; return new Response('{}', { status: 200 }); };

    const ana = await alta(worker, env, 'imp2@b.com');
    // Pagó, pero se le acabó ayer.
    db.prepare("UPDATE cuenta SET plan='impulso', plan_hasta=? WHERE id=?")
      .run(Date.now() - 86400000, ana.id);

    const r = await llama(worker, env, { op: 'chispa', sesion: ana.sesion, texto: 'hola' });
    comprueba('un Impulso caducado no da acceso al modelo', r.status === 403, 'status ' + r.status);
    comprueba('con Impulso caducado, NO se llama al modelo', llamadas === 0, llamadas + ' llamadas');
  }

  /* --------------------------------- con Impulso vivo, contesta -- */
  {
    const db = baseNueva();
    let ultimoCuerpo = null;
    const env = entornoNuevo(db, { IA_CLAVE: 'sk-de-mentira' });
    global.fetch = async (url, opciones) => {
      ultimoCuerpo = JSON.parse(opciones.body);
      return new Response(JSON.stringify({ content: [{ type: 'text', text: 'Te contesto.' }] }),
        { status: 200, headers: { 'content-type': 'application/json' } });
    };

    const ana = await alta(worker, env, 'imp3@b.com');
    db.prepare("UPDATE cuenta SET plan='impulso', plan_hasta=? WHERE id=?")
      .run(Date.now() + 30 * 86400000, ana.id);

    const r = await llama(worker, env, {
      op: 'chispa', sesion: ana.sesion, texto: '¿a cuánto vendo?',
      historial: [
        { rol: 'chispa', texto: 'no deberia ir primero' },
        { rol: 'yo', texto: 'hola' },
        { rol: 'chispa', texto: 'dime' }
      ]
    });

    comprueba('con Impulso vivo, `chispa` contesta', r.ok === true && r.texto === 'Te contesto.', JSON.stringify(r).slice(0, 120));
    comprueba('la respuesta dice cuántas quedan', typeof r.quedanHoy === 'number' && typeof r.quedanMes === 'number');
    comprueba('el primer mensaje que se manda es del usuario',
      ultimoCuerpo && ultimoCuerpo.messages[0].role === 'user',
      ultimoCuerpo ? ultimoCuerpo.messages[0].role : 'sin cuerpo');
    comprueba('no se mandan dos mensajes seguidos del mismo lado',
      ultimoCuerpo && ultimoCuerpo.messages.every((m, i, a) => i === 0 || a[i - 1].role !== m.role));
    comprueba('el último mensaje lleva la pregunta',
      ultimoCuerpo && /a cuánto vendo/.test(ultimoCuerpo.messages[ultimoCuerpo.messages.length - 1].content));

    const uso = db.prepare('SELECT hoy, mes FROM uso_ia WHERE cuenta_id = ?').get(ana.id);
    comprueba('la consulta quedó contada', uso && uso.hoy === 1 && uso.mes === 1,
      uso ? ('hoy ' + uso.hoy + ', mes ' + uso.mes) : 'sin fila');
  }

  /* ------------------------------- el tope del día corta de verdad -- */
  {
    const db = baseNueva();
    let llamadas = 0;
    const env = entornoNuevo(db, { IA_CLAVE: 'sk-de-mentira' });
    global.fetch = async () => {
      llamadas++;
      return new Response(JSON.stringify({ content: [{ type: 'text', text: 'ok' }] }),
        { status: 200, headers: { 'content-type': 'application/json' } });
    };

    const ana = await alta(worker, env, 'imp4@b.com');
    db.prepare("UPDATE cuenta SET plan='impulso', plan_hasta=? WHERE id=?")
      .run(Date.now() + 30 * 86400000, ana.id);
    // Se le ponen 40 gastadas hoy, dentro de la ventana.
    db.prepare('INSERT INTO uso_ia (cuenta_id, hoy, hoy_desde, mes, mes_desde) VALUES (?,40,?,40,?)')
      .run(ana.id, Date.now(), Date.now());

    const r = await llama(worker, env, { op: 'chispa', sesion: ana.sesion, texto: 'una más' });
    comprueba('pasado el tope del día se responde 429', r.status === 429, 'status ' + r.status);
    comprueba('pasado el tope, NO se llama al modelo', llamadas === 0, llamadas + ' llamadas');
    comprueba('el mensaje del tope no suena a error', /Chispa|memoria|Mañana|mañana/.test(String(r.mensaje || '')),
      String(r.mensaje || ''));
  }

  /* -------------------------- la ventana del día se reinicia sola -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db, { IA_CLAVE: 'sk-de-mentira' });
    global.fetch = async () => new Response(JSON.stringify({ content: [{ type: 'text', text: 'ok' }] }),
      { status: 200, headers: { 'content-type': 'application/json' } });

    const ana = await alta(worker, env, 'imp5@b.com');
    db.prepare("UPDATE cuenta SET plan='impulso', plan_hasta=? WHERE id=?")
      .run(Date.now() + 30 * 86400000, ana.id);
    // 40 gastadas, pero hace dos días.
    const hace2dias = Date.now() - 2 * 86400000;
    db.prepare('INSERT INTO uso_ia (cuenta_id, hoy, hoy_desde, mes, mes_desde) VALUES (?,40,?,40,?)')
      .run(ana.id, hace2dias, Date.now());

    const r = await llama(worker, env, { op: 'chispa', sesion: ana.sesion, texto: 'hoy es otro día' });
    comprueba('la ventana del día se reinicia sola sin ningún disparador', r.ok === true, JSON.stringify(r).slice(0, 120));

    const uso = db.prepare('SELECT hoy, mes FROM uso_ia WHERE cuenta_id = ?').get(ana.id);
    comprueba('al reiniciarse el día, el mes NO se reinicia', uso && uso.hoy === 1 && uso.mes === 41,
      uso ? ('hoy ' + uso.hoy + ', mes ' + uso.mes) : 'sin fila');
  }

  /* ------------------------------- sin clave, se dice y no se cobra -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db);           // sin IA_CLAVE
    const ana = await alta(worker, env, 'imp6@b.com');
    db.prepare("UPDATE cuenta SET plan='impulso', plan_hasta=? WHERE id=?")
      .run(Date.now() + 30 * 86400000, ana.id);

    const r = await llama(worker, env, { op: 'chispa', sesion: ana.sesion, texto: 'hola' });
    comprueba('sin clave del modelo se responde 503, no un fallo raro', r.status === 503, 'status ' + r.status);

    const uso = db.prepare('SELECT hoy FROM uso_ia WHERE cuenta_id = ?').get(ana.id);
    comprueba('sin clave NO se le gasta una consulta a nadie', !uso, uso ? ('hoy ' + uso.hoy) : 'sin fila');
  }

  /* --------------------------------------- borrarse borra el uso -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db, { IA_CLAVE: 'sk-de-mentira' });
    global.fetch = async () => new Response(JSON.stringify({ content: [{ type: 'text', text: 'ok' }] }),
      { status: 200, headers: { 'content-type': 'application/json' } });

    const ana = await alta(worker, env, 'imp7@b.com', VIT('Ana'));
    db.prepare("UPDATE cuenta SET plan='impulso', plan_hasta=? WHERE id=?")
      .run(Date.now() + 30 * 86400000, ana.id);
    await llama(worker, env, { op: 'chispa', sesion: ana.sesion, texto: 'hola' });
    await llama(worker, env, { op: 'borrarme', sesion: ana.sesion });

    const quedan = db.prepare('SELECT COUNT(*) AS n FROM uso_ia').get();
    comprueba('borrar la cuenta se lleva su contador de IA por cascada', quedan.n === 0, quedan.n + ' filas');
  }

  /* ------------------------------------- el cupo se puede consultar -- */
  {
    const db = baseNueva();
    const env = entornoNuevo(db, { IA_CLAVE: 'sk-de-mentira' });
    const ana = await alta(worker, env, 'imp8@b.com');

    const sinPlan = await llama(worker, env, { op: 'cupo', sesion: ana.sesion });
    comprueba('sin Impulso, `cupo` lo dice sin errores', sinPlan.ok === true && sinPlan.impulso === false);

    db.prepare("UPDATE cuenta SET plan='impulso', plan_hasta=? WHERE id=?")
      .run(Date.now() + 30 * 86400000, ana.id);
    const conPlan = await llama(worker, env, { op: 'cupo', sesion: ana.sesion });
    comprueba('con Impulso, `cupo` devuelve los dos topes',
      conPlan.impulso === true && conPlan.quedanHoy === conPlan.topeDia && conPlan.quedanMes === conPlan.topeMes,
      JSON.stringify(conPlan));

    const uso = db.prepare('SELECT COUNT(*) AS n FROM uso_ia').get();
    comprueba('consultar el cupo NO gasta una consulta', uso.n === 0, uso.n + ' filas');
  }
}

/* ==================================================================
   EJECUCIÓN
   ================================================================== */

correr().then(() => {
  if (fallos.length) {
    console.error('\n✗ Worker de la Plaza: ' + fallos.length + ' problema(s) de ' +
      (fallos.length + hechas.length) + ' comprobaciones\n');
    fallos.forEach(f => console.error('  · ' + f));
    process.exit(1);
  }
  console.log('✓ Worker de la Plaza: ' + hechas.length + ' comprobaciones, todas en verde.');
  console.log('  Las seis reglas se cumplen ejecutando el código, no leyéndolo.');
}).catch(e => {
  console.error('✗ las pruebas no llegaron a terminar: ' + e.message);
  console.error(e.stack);
  process.exit(1);
});
