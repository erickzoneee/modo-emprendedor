# El elenco — reglas de dibujo

Los personajes de Emprendo son SVG plano generado con JavaScript. Cada uno tiene **dos archivos propios**: `js/elenco/<id>.js` (cómo se ve) y `css/elenco/<id>.css` (cómo se mueve mientras espera). Todo lo demás es compartido.

El elenco es un módulo de la app. Deja **un solo nombre global, `window.Elenco`**, y sus hojas no tocan nada que no empiece por `.pj`: así puede cargarse junto a todo lo demás sin pisar a nadie. Nació en el laboratorio (`lab/elenco/`), y de ahí solo quedan la biblia y la hoja de personajes, que leen estos mismos archivos.

| Archivo | Qué es |
|---|---|
| `js/elenco/datos.js` | Textos del elenco (edad, lema, muletillas, frases), cómo reacciona cada quien (`GESTOS`) y los datos de Chispa. Publica `window.Elenco` |
| `js/elenco/dibujo.js` | La cabeza, el torso, las caras y las piezas sueltas. Cuelga de `Elenco` a `persona()`, `DETALLES` y las funciones de dibujo |
| `js/elenco/<id>.js` | Un personaje: `lupe`, `beto`, `vale`, `mau`, `ramiro` |
| `js/elenco/escena.js` | El vecino ya como nodo, con su globo, y cómo reacciona: `Elenco.nodo()` y `Elenco.escena()`. Es el único que toca el DOM |
| `css/elenco/base.css` | Lo que hacen todos: respirar, parpadear, brincar, negar. Y la escena: el marco, el globo y el avatar |
| `css/elenco/<id>.css` | Las manías de un personaje |
| `tools/check-elenco.js` | Revisión sin navegador |
| `lab/elenco/biblia.json` | Lo que decidió el panel de diseño. Cada personaje está en `final.personajes`; las líneas de los juegos, en `final.guion`. No es código de la app |
| `lab/elenco/index.html` | La hoja de personajes: pinta a cada quien en todos sus momentos |

**El orden de carga importa**: `datos.js`, `dibujo.js`, los cinco personajes y, al final, `escena.js`. Las hojas: `base.css` antes que las de personaje. `lab/juegos.html` usa estos mismos archivos. Chispa no está aquí: dentro de la lección es la dibujada (`js/core/mascot.js`), y en la maqueta, una foto 3D por pose.

## Lo que ofrece `Elenco`

| | |
|---|---|
| `Elenco.ids()` | `['lupe', 'beto', 'vale', 'mau', 'ramiro']` |
| `Elenco.existe(id)`, `Elenco.nombre(id)` | Si ese id es un vecino, y cómo se llama («Doña Lupe»; cadena vacía si no existe) |
| `Elenco.momentos(id)` | `['reposo', 'acierto', 'fallo', 'sorpresa']` más los suyos (`pilon`, `seva`) |
| `Elenco.persona(id, momento)` | La cadena SVG. Con un id que no existe devuelve una cadena vacía y avisa en la consola; un momento que el personaje no conoce se pinta como `reposo` |
| `Elenco.reaccion(id, acerto)` | `{ momento, gesto }`: cómo reacciona ese vecino **por defecto** al acertar o al fallar |
| `Elenco.gesto(id, momento)` | El gesto que acompaña a un momento: `'brinca'`, `'niega'` o `''` (ninguno) |
| `Elenco.nodo(id, momento, ancho)` | El dibujo, ya como nodo. `ancho` en px, o `'avatar'` para el círculo de 40 px |
| `Elenco.escena({ quien, dice, forma, momento })` | `{ node, quien, momento(m, gesto), di(texto), leer() }`. `forma`: `'globo'` (con su globo; la de siempre), `'solo'` (grande, sin globo) o `'avatar'` (un círculo de 40 px). `momento()` repinta al vecino y le pone su gesto —el suyo para ese momento si no se dice otro; con `''`, ninguno—; `di()` cambia lo que dice; `leer()` devuelve «Doña Lupe dice: …» para la lectura en voz alta |
| `Elenco.CHISPA` | Sus datos. `hoja.acierto` y `hoja.fallo` son los títulos del pie de la lección; `caras` dice qué cara de la Chispa dibujada le toca en cada momento; `fotos`, qué foto 3D usa la maqueta |

Las seis primeras filas viven en `datos.js` y `dibujo.js` y no necesitan navegador: son las que usan los verificadores. `nodo` y `escena` viven en `escena.js`.

Quien use el elenco pregunta por `window.Elenco` **al pintar, nunca al cargarse**: si no está, la pantalla sale sin vecino y sigue.

### Cómo reacciona cada quien, por defecto

Sale de `GESTOS`, en `datos.js`:

| | Al acertar | Al fallar |
|---|---|---|
| Doña Lupe | `acierto`, brinca | `fallo`, niega |
| Beto, Vale, Mau | `acierto`, brinca | `fallo`, sin gesto |
| **Don Ramiro** | `acierto`, brinca | **`seva`, sin gesto** |

Don Ramiro es la excepción a propósito. Su `fallo` es una risa («Je, je… hasta me dio pena»), pensada para el regateo en el que le regalaste el precio; en cualquier otro ejercicio se leería como burla, que es lo que prohíbe la regla 8. Fuera del regateo, un fallo con él se ve como «no me convence»: pone la calculadora boca abajo y se hace a un lado (`seva`). Su `fallo` queda para los regateos que lo pidan, y ahí sí brinca: es la risa.

Con «reducir movimiento» el gesto no se ve y basta el cambio de pose: el objeto de cada vecino está dibujado para leerse quieto (regla 5).

## El lienzo

- El lienzo útil mide 120 × 146. Arriba lleva 14 unidades libres (de y −14 a 0) para que quepan los brincos: **ahí no se dibuja**.
- No hay piernas: el personaje vive de la cintura para arriba.
- Cabeza: círculo con centro en `(60, 53)` y radio `29` (va de x 31 a 89, de y 24 a 82). El pelo tiene que cubrir la cabeza hasta arriba (y 24), no dejar una franja de piel en la coronilla.
- Ojos en `(49, 54)` y `(71, 54)`. Cejas hacia y 40–46. Boca hacia y 66–73. Orejas en `(31, 58)` y `(89, 58)`.
- Cuello: de y 74 a 90. La sombra del piso está en y 141.
- Torso, según `cuerpo`:
  - `normal`: hombros en `(35, 104)` y `(85, 104)`; a la altura de la cadera (y 128) va de x 27 a 93.
  - `ancho`: hombros en `(29, 102)` y `(91, 102)`; en y 128 va de x 19 a 101.
  - `flaco`: hombros en `(39, 102)` y `(81, 102)`; en y 128 va de x 32 a 88.
- «Izquierda del cuadro» es la izquierda de quien mira (x pequeñas).
- En la pose quieta todo cabe en x de 3 a 117 y en y de 3 a 143. Cuenta el grosor del trazo, los giros y lo que se mueve en el tic.

## El archivo `<id>.js`

```js
(function (E) { 'use strict';
  var ELENCO = E.ELENCO, DETALLES = E.DETALLES, tono = E.tono, brazo = E.brazo, mano = E.mano,
      palma = E.palma, flor = E.flor, palomita = E.palomita, tache = E.tache, corazon = E.corazon,
      globo = E.globo, OSCURO = E.OSCURO, LINEA = E.LINEA;

  E.viste('lupe', {
    piel: '#C98A5E', pelo: '#C3C7D0', cejas: '#8E929C', ropa: '#C8433A',
    cuerpo: 'normal',                 // normal | ancho | flaco
    caras: { reposo: 'sospecha', acierto: 'feliz', fallo: 'aburrido', sorpresa: 'sorpresa' },
    extras: ['pilon']                 // momentos propios además de los cuatro
    // opcionales: rubor (0–1, o false), orejas: false, grosorCeja, bocaY, ojosY, sinBoca: true
  });

  DETALLES.lupe = function (p, momento) {
    return { atras: '…', cuerpo: '…', cara: '…', pelo: '…', frente: '…', brazos: '…' };
  };
})(window.Elenco);
```

La cabecera (las cuatro primeras líneas) y el cierre son los mismos para los cinco: no hay que pensar cuál necesita qué. Lo que va en medio no deja nada fuera de su envoltura. Es ES5: `var`, `function`, cadenas sumadas con `+`. Para vestir al personaje se usa `E.viste(id, { … })` y no `Object.assign`; lo vigila el verificador.

`DETALLES.<id>(p, momento)` recibe los datos del personaje y el **momento**, y devuelve trozos de SVG por capa. Momentos: `reposo`, `acierto`, `fallo`, `sorpresa`, más los que se declaren en `extras`. Si llega un momento que el personaje no conoce, `persona()` lo pinta como `reposo`.

`caras` dice qué cara con nombre (ver `ANIMOS` en `dibujo.js`) se dibuja en cada momento. Tiene que nombrar la cara que de verdad se ve: de ahí sale la clase `animo--…` del `<svg>`.

### Capas (de atrás hacia delante)

| Capa | Dónde queda | Para qué |
|---|---|---|
| `fondo` | Detrás de todo. **Quieta**: no respira ni se inclina | Un aro de luz con su tripié |
| `espalda` | Detrás del torso. Respira con el cuerpo, pero **no** se mueve con la cabeza | Mochilas, bultos |
| `atras` | Detrás del torso. Se mueve con la cabeza | Chongos, pelo largo |
| `cuerpo` | Sobre el torso, debajo de la cabeza y los brazos | Mandil, chaleco, bordados, tirantes |
| `oreja` | Entre las orejas y la cabeza | Aretes, lo que va detrás de la oreja |
| `cara` | Sobre ojos y boca | Lentes, bigote, pecas, arrugas |
| `pelo` | Pelo de delante | Fleco, rizos, patillas |
| `frente` | Lo último de la cabeza (encima de las cejas) | Gorros, diademas |
| `brazos` | Delante de todo. Respira con el cuerpo | Brazos, manos y lo que traen en ellas |
| `encima` | Encima de todo. **Quieta** | Globitos, palomitas, corazones que flotan |

Además de capas, se puede devolver:

| Clave | Efecto |
|---|---|
| `animo: 'sospecha'` | Usa otra cara con nombre solo en este momento |
| `rostro: ['abiertos', 'tristes', 'leve']` | Cara a la medida: `[ojos, cejas, boca]`. Úsalo solo si ninguna cara con nombre sirve |
| `mirada: [dx, dy]` | Mueve las pupilas. Por separado: dx de −3 a 1.3, dy de −4.5 a 1.7. Si mueves las dos a la vez, quédate en dos tercios de cada tope, o la pupila asoma por la esquina. Cuenta también lo que mueva el CSS |
| `sinOjos`, `sinCejas`, `sinBoca: true` | No dibuja esa parte (se dibuja a mano en `cara`) |
| `inclina: -5` | Inclina todo el cuerpo esos grados, con el pie en `(60, 141)`. El torso se alarga solo por debajo del piso para que no se vea el corte |
| `desliza: -8` | Mueve todo el cuerpo esas unidades en x. La sombra lo acompaña |
| `opacidad: .45` | Vuelve translúcido todo el cuerpo (no afecta a `fondo` ni a `encima`) |

Piezas de cara disponibles: ojos `abiertos`, `grandes`, `chicos`, `felices` (arcos ^^), `medio` (párpado a media asta), `enojados`; cejas `neutras`, `planas`, `arriba`, `enojadas`, `una` (una arriba y otra plana), `tristes`; bocas `leve`, `sonrisa`, `grande`, `chueca`, `mueca`, `o`, `fruncida`, `plana`, `ladeada`. La `mueca` se lee como enojo o puchero: aquí nadie es villano, úsala poco.

### Funciones que ya existen

- `tono(hex, f)`: aclara (`f > 0`) u oscurece (`f < 0`) un color `#RRGGBB`. No acepta `#fff`: siempre seis cifras.
- `brazo(d, color, grosor)`: un brazo es un trazo grueso con contorno. `d` puede doblar en el codo: `'M35 104 L14 117 L33 129'`. Grosor habitual: de 11.5 a 13.
- `mano(x, y, piel, r)`: un círculo. No hay dedos ni pulgares: nada puede depender de ellos.
- `palma(x, y, piel, r)`: mano abierta, con la palma más clara. Radio de 8 en adelante. Todas las manos abiertas del elenco usan esta.
- `flor(x, y, escala)`: la flor que borda Vale (cinco pétalos rosa mexicano, centro amarillo, una hoja).
- `palomita(x, y, escala, color)`, `tache(x, y, escala, color)`, `corazon(x, y, escala, color)`.
- `globo(x, y, ancho, alto, color, 'izq' | 'der')`: globito de chat con su pico hacia abajo.
- Constantes: `OSCURO` (pupilas) y `LINEA` (contorno suave).

Todas llegan por la cabecera del archivo; fuera de él se llaman `Elenco.tono`, `Elenco.brazo`…

## Reglas de dibujo

1. **Prohibido**: `id`, degradados, `clipPath`, `mask`, `filter`, `<use>`, `<image>`, `url(...)`. El mismo personaje se pinta muchas veces en una página y los ids chocarían.
2. Colores en `#RRGGBB` (o `rgba()` para un velo). Lo blanco necesita contorno y lo muy oscuro un borde claro: todo tiene que verse sobre fondo blanco (`#FFFFFF`) y sobre fondo casi negro (`#151F30`).
3. **Tiene que leerse a 60 px de ancho.** Un detalle más fino que 1.6 unidades desaparece. Como mucho diez formas por accesorio.
4. La silueta tiene que distinguirse de los otros cuatro en todos los momentos: cada quien posa distinto y nadie pierde su firma (el gorro de Beto, el chongo de Doña Lupe, el aro de Vale, los rizos de Mau, el bigote de Don Ramiro).
5. El objeto «semáforo» de la biblia cambia de estado según el momento. Es lo más importante del personaje: se tiene que notar a 110 px sin leer nada.
6. Texto: evítalo. Si hace falta («va», «?»), `<text>` con `font-family="Nunito, sans-serif" font-weight="900"` y tamaño de 9 en adelante.
7. No copies a nadie: ni personajes de Duolingo ni de ninguna caricatura, marca o imagen conocida. Las estrellas de cuatro puntas son de Chispa.
8. Aquí nadie es villano. Un fallo se ve como «no me convences» o «a mí me pasó igual», nunca como furia ni como burla.

## El archivo `<id>.css` (las manías)

- Todos los selectores empiezan por `.pj--<id>`. Todos los `@keyframes` se llaman `<id>-algo`.
- El `<svg>` lleva las clases `pj pj--<id> momento--<momento> animo--<cara>`: se puede animar distinto cada momento, por ejemplo `.pj--lupe.momento--acierto .moneda`.
- Solo se anima `transform` y `opacity`. Bucles de 3 a 7 segundos, y cada vaivén completo de 3 segundos o más; nada que parpadee rápido.
- Para girar algo sobre un punto del lienzo: `transform-box: view-box; transform-origin: 60px 84px;` (en unidades del lienzo). Para girarlo sobre su propio centro: `transform-box: fill-box; transform-origin: center;`. Una pieza metida en un `<g transform="translate(…)">` gira sobre sí misma con `fill-box`.
- El giro o el traslado fijo de una pieza va en un `<g>` de fuera, y la clase que se anima en un `<g>` de dentro sin atributo `transform`: así el CSS nunca pisa la pose.
- Un brazo que solo mueve el antebrazo se dibuja en dos tramos: el brazo fijo y un `<g>` con el tramo del codo a la mano, que gira desde el codo. Girar el brazo entero desde el hombro lo deja como un palo.
- Lo que entra con `opacity: 0` se queda invisible si la animación no corre (movimiento reducido): la pose quieta tiene que entenderse sola.
- Ya existen y no se redefinen: `.cuerpo` respira, `.cabeza` gira desde el cuello `(60, 84)`, `.parpadea` parpadea (con `@keyframes pj-parpadeo`, de 4.6 s), `.pupilas` agrupa las pupilas, `.boca` y `.cejas` agrupan lo suyo, `.pose` es el cuerpo entero y `.sombra` la sombra del piso.
- Las reacciones `brinca` y `niega` se aplican a `.cuerpo` cuando el jugador contesta: suben 12 unidades o se mueven 5 a cada lado. Si se anima `.cuerpo` en reposo no pasa nada: la reacción manda.
- El tic de espera es para `reposo`. En `acierto` y `fallo` basta con una entrada corta, o ninguna.
- Las animaciones comunes se llaman `pj-respira`, `pj-brinca`, `pj-niega` y `pj-parpadeo`. Si una pieza tuya tiene que parpadear con el ojo (las pestañas de Vale), usa `pj-parpadeo` con ese nombre.
- En `base.css` todo selector empieza por `.pj` y toda animación por `pj-`. No es manía: `respira` ya existe en `css/iconos.css`, y la hoja que cargara después deformaba a la otra.

## Cómo probar

1. Sin navegador (obligatorio): `node tools/check-elenco.js <id>` tiene que decir «Todo en orden». Sin id revisa a los cinco. Además del dibujo y de la hoja de cada quien, comprueba que el módulo entero cargue dejando un solo nombre en `window`, que `base.css` no se salga de `.pj` y que nadie use `Object.assign`.
2. En el navegador: `http://localhost:4321/lab/elenco/index.html?id=<id>` pinta al personaje en todos sus momentos: grande en oscuro y en claro, a 110 px y 60 px, y en silueta. Con `&quieto=1` se detienen las animaciones. En `localhost` la página vuelve a leer los archivos cada vez que se recarga, y si algo falla sale un recuadro rojo con el error.
3. Si el panel del navegador de la app no está a la vista, sus capturas fallan. Sirve igual Edge sin ventana sobre la misma dirección (`msedge --headless --screenshot=…`), guardando las imágenes fuera del proyecto.

## Si entra un vecino nuevo

Además de sus dos archivos: sus textos en `ELENCO` y su fila en `GESTOS` (`datos.js`), su id en la lista de `tools/check-elenco.js`, en la de `lab/elenco/index.html` y en las etiquetas de `lab/juegos.html`, y sus dos archivos dados de alta en `index.html` y en el `PRECACHE` de `sw.js` (lo comprueba `node tools/check-precache.js`). `tools/check-lecciones.js` lleva su propia tabla de vecinos y momentos, escrita a mano: también hay que añadirlo ahí.
