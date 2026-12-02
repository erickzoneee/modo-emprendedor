# Plan: las lecciones se vuelven juegos

**Estado:** plan, **segunda versión**, corregida después de dos críticos (uno de código y otro de
producto), **y puesto al día con lo que el código hace hoy**.

- **Hechas las tandas A, B y C** (sección 8): el motor de la lección y su contrato, el elenco como
  módulo, los tres verificadores, el banco de pruebas, los ocho juegos, las altas en `index.html` y
  en `sw.js` (`v1.32.0`), el mapa, y la lección piloto en borrador (`lab/borradores/n1-06.js`). Dos
  revisores intentaron romperlo y lo que encontraron está corregido.
- **Hecha la tanda D: el nivel 1 está convertido.** Las siete lecciones viven en
  `js/data/lessons-1.js`, idénticas campo por campo a sus borradores (que los jugó el banco con sus
  tres guiones cada uno), con la crítica del nivel aplicada: ya no abren las siete con un verdadero o
  falso, el chat de n1-02 ya no premia contar la idea primero, n1-07 ya no repite los mil likes de
  n1-01, y las muletillas de cada vecino salen como mucho una vez por lección (salvo el piloto).
  `check-lecciones.js` cuenta 7 convertidas.
- **Publicado el 2 de diciembre de 2026**, todo junto, en la `v1.32.0` («Qué se publica y cuándo»,
  sección 8). El dueño pidió escribir las siete sin esperar a jugar la primera; las juega ya
  publicadas, en la app o en el banco (`lab/leccion.html?leccion=n1-0X`).
- **`lab/borradores/` se queda.** Cada borrador lleva los tres guiones con que el banco juega su
  lección, y son la única prueba de punta a punta del nivel 1. `tools/check-borradores.js` vigila que
  cada borrador siga idéntico a su lección de la app. Pendiente: que el banco pueda jugar una lección
  de la app con un archivo que traiga solo los guiones, para no guardar dos copias.
**Maqueta aprobada:** [`lab/juegos.html`](../lab/juegos.html) — diez teléfonos, ocho juegos que se pueden jugar.
**Elenco:** [`js/elenco/`](../js/elenco/LEEME.md) — cinco vecinos y su manual; la biblia y la hoja de personajes se quedan en `lab/elenco/`.
**Base:** cuatro lectores sobre el código real (lección, datos, interfaz, infraestructura) y lectura
propia de `lesson.js` entero, `juegos.html` entero, el elenco, `dictado.js`, `mascot.js`, `ui.js`,
`sw.js` y los verificadores. Rama `lecciones-juego`, sobre `c9a0c43`. Conté los datos ejecutándolos:
50 lecciones, 255 ejercicios; en el nivel 1, 34 ejercicios, 27 `explain`, 29 `why` de opciones malas
y 7 de escribir. Para esta versión comprobé en el código cada afirmación de los dos críticos.

**Lo que cambió en esta versión**, en una pantalla:

- El contrato gana `pausa`, `L.lee`, el resultado `propio` y una guarda de carga; un juego que
  truena ya no deja la lección en blanco (sección 3).
- Tres piezas de hoy no cumplían «todo con toques y 44 px» y el plan decía que sí: se arreglan
  para las 50 lecciones (sección 2 y tanda A).
- «Número» lleva su propio teclado; el chat puede explicar cada forma de perder; los pares
  perdonan un dedo mal puesto; el regateo de ejemplo es otro (sección 4).
- El ejercicio que habla de tu negocio deja de ser un quiz con respuesta «correcta» y pasa a ser
  un tipo propio, `elige`, sin respuesta mala (4.5).
- Una lección convertida tiene que **enseñar antes de preguntar**, y hay reglas y un inventario
  para que nada de lo escrito hoy se pierda sin que alguien lo decida (sección 7).
- El verificador de datos se adelanta a la tanda A; hay una puerta entre A y B; el nivel 1
  empieza por **una** lección que tú juegas antes de que se escriban las otras seis (sección 8).
- De cuatro preguntas para ti quedan tres, dichas con lo que se ve (sección 12).

---

## 1. Decisiones tomadas

### 1.1 Las del director (no se discuten; el plan las respeta)

| # | Decidido | Consecuencia en este plan |
|---|---|---|
| 1 | **Primero el motor y el nivel 1 como piloto** | Las tandas A, B y C dejan el motor puesto y sin estrenar: ninguna lección cambia de contenido hasta que la tanda D convierta el nivel 1. Los niveles 2 a 8 siguen con sus ejercicios de hoy |
| 2 | **No cambian ids, ni el número (50), ni la ruta** | No hay migración de nada. El progreso se guarda por id de lección y nada más (`js/core/engine.js:259-266`); cambiar lo que pasa dentro no toca a quien ya la terminó |
| 3 | **Una frase de Chispa, 8 a 12 ejercicios cortos, lo fallado regresa, y se termina** | La pantalla de concepto, la de caso y la de «aplicado a tu idea» dejan de ser pantallas y pasan a una hoja que se abre con un toque. **Eso obliga a enseñar dentro de los ejercicios**, y tiene sus reglas (7.2) |
| 4 | **Seis juegos nuevos, más los nueve de hoy** | De los ocho juegos de la maqueta, cinco son tipos nuevos, dos son variantes de un tipo que ya existe y uno ya existe. Y uno más que la maqueta no traía: `elige`, el que habla de tu negocio (1.2 y sección 4) |
| 5 | **El elenco entra como módulo propio** | Un solo nombre global, `Elenco`, y dos carpetas: `js/elenco/` y `css/elenco/` (sección 5) |
| 6 | **Chispa sigue las reglas de la maqueta y es UNA** | Sección 6. Recomiendo cuál, digo en qué no se va a ver igual, y dejo el cambio a un solo sitio |
| 7 | **Nada depende de la IA ni de la red** | En una lección convertida no se llama a `Personalize.exampleAI` (hoy sí: `js/screens/lesson.js:562`) y «dilo en voz alta» funciona aunque el teléfono no pueda escuchar |
| 8 | **Vidas y energía, como hoy. Hablar nunca cuesta una vida y siempre se puede saltar** | `Engine.loseHeart()` sigue siendo la única puerta (`js/core/engine.js:194-207`). La lección decide cuándo no llamarla; un juego no puede. **La regla es la de hoy; el ritmo no**: hoy una lección tiene como mucho cuatro ejercicios que pueden fallar contra cinco vidas, y una convertida puede tener hasta once (7.3) |
| 9 | **No se pierde accesibilidad; todo con toques y blancos de 44 px** | El veredicto se anuncia al lector de pantalla, que hoy no lo hace (no hay ningún `aria-live` en `lesson.js`; el único de la app es la capa de avisos, `index.html:138`). Y tres piezas de hoy que no cumplen se arreglan **para las 50 lecciones**: los huecos de «ordenar» y de «completar» pasan a ser botones, y el deslizador gana «−» y «+» (sección 2) |
| 10 | **ES5, IIFE, sin compilación, altas a mano, verificador nuevo** | 23 archivos nuevos dados de alta en `index.html` y en `PRECACHE`. Tres verificadores: `tools/check-lecciones.js` (los datos), `tools/check-juegos.js` (el código de los juegos y sus altas) y `tools/check-elenco.js` (sección 9) |
| 11 | **Trabajo repartido sin pisarse** | Cuatro tandas y una puerta entre la A y la B. Dentro de cada una nadie comparte archivo (sección 8) |

### 1.2 Las del arquitecto

| Tema | Decidido | Consecuencia |
|---|---|---|
| **Cómo se sabe que una lección está convertida** | Por tener `intro`. Nada más | `id`, `xp`, `concept`, `cas`, `mission` y `steps` siguen llamándose igual: el mapa lee `steps.length` y `concept.title` (`js/screens/home.js:572`, `:576`) |
| **El contrato del ejercicio** | No cambia: **se amplía**. Las cinco claves de hoy (`node`, `check`, `hint`, `startEnabled`, `label`) valen igual; se añaden `leer`, `salir`, `pausa` y `sinBoton` | Los nueve ejercicios en producción no se reescriben. El `switch` de `paint()` se queda; cambia su `default:` (`lesson.js:426`) y se envuelve entero para que un constructor que lance no deje la pantalla vacía |
| **Tipos nuevos y variantes** | Nuevos: `arma`, `desliza`, `chat`, `error`, `voz` y `elige`. Variantes: `numero` (de `fill`) y `regateo` (de `slider`). Los **pares de la maqueta son el `match` de hoy** | Variante quiere decir «hereda los campos del tipo padre y añade los suyos». Aun así cada uno va en su archivo: nadie toca `exFill` ni `exSlider` para hacer un juego nuevo |
| **Los pares** | En una convertida, `match` **perdona un par mal unido**; al segundo cuenta como fallo | En la maqueta los pares no se pueden fallar (`lab/juegos.html:877-880`); hoy cualquier intento de más cuesta una vida (`lesson.js:979`, `:481`). Queda en medio, y te lo digo en la sección 12 |
| **Lo fallado regresa** | Una sola vez, al final, en el orden en que se falló. **No vuelve a costar vida** y no regresa otra vez | La lección tiene un largo máximo conocido: los ejercicios más, como mucho, otros tantos |
| **La nota y el «¡Perfecto!»** | Solo cuenta el primer intento, como hoy. El repaso no sube ni baja la nota guardada | `score` y `perfect` significan lo mismo que antes (`engine.js:255-263`); las insignias y el reto semanal no notan el cambio |
| **Cuánto paga una lección convertida** | `2 × xp` y 15 más si no hubo fallos, como hoy. Cada ejercicio vale `xp ÷ ejercicios con nota` y **solo se cobra si se acierta a la primera**. El repaso no paga, igual que hoy no paga un ejercicio fallado (`lesson.js:465-468`) | A igual proporción de aciertos, los mismos puntos que hoy: n1-07 con 3 fallos de 5 paga hoy 42; convertida, con 6 de 10, paga 42. La primera versión de este plan cobraba el repaso entero y esa lección habría pagado 60 |
| **El pie sigue siendo el pie** | No se trae la hoja que sube y tapa de la maqueta (`lab/juegos.html:165-169`). El pie de hoy ya reserva su hueco, se desplaza, lleva altavoz y «Explicar mi error» (`lesson.js:171-242`) | En las convertidas el pie lleva a Chispa donde hoy hay un emoji (`lesson.js:196`), y la frase del vecino |
| **Qué Chispa** | **El dibujo de hoy (`Mascot.svg`)** en esta entrega. Era la recomendación; el director la aplicó, y el dueño puede cambiarla cuando juegue (sección 12) | Es la única opción en la que «un solo Chispa» es verdad sin tocar nada más. Pero el dibujo no cumple solo cuatro de las reglas que se escribieron para las fotos: sección 6 |
| **Dónde queda el concepto y el caso** | En una hoja, **«La idea completa»**, a un toque desde tres sitios: la presentación, la barra de arriba y el pie cuando fallas | No se tira ni una línea de `concept` ni de `cas` |
| **Cómo enseña una lección sin la tarjeta de concepto** | Cada ejercicio enseña una cosa y trae lo que hace falta para contestarlo: en el globo del vecino o en el ticket. Las tres ideas clave y el caso tienen que estar cubiertos por ejercicios. Los dos primeros se contestan solo con la frase de Chispa | Sin esto, quien no abra la hoja falla por algo que nadie le enseñó y pierde una vida (7.2) |
| **El ejercicio que habla de tu negocio** | Un tipo propio, `elige`: una elección **sin respuesta mala**, que no cuesta vida, no cuenta en la nota y se guarda en tu emprendimiento por la misma puerta que hoy la reflexión (`lesson.js:1574-1576`) | La app no sabe nada de tu negocio como para decirte que te equivocaste. Lo que sí sabe es preguntarte y apuntarlo |
| **El ejercicio de escribir** | No entra en las convertidas (la decisión 3 pide ejercicios cortos). No te lo pregunto: te digo qué se pierde (7.4) | En seis de las siete lecciones la misión de después pide lo mismo. En n1-06 no, y por eso su misión gana un renglón |
| **El reloj de «desliza»** | Da ritmo, no castiga: si se acaba, se sigue jugando; si te sobra, Chispa te lo dice. Se detiene mientras algo tapa el juego. Con «reducir movimiento» no sale | Cambia algo de la maqueta, donde el reloj corta el juego (`lab/juegos.html:908`). Aplicado así por decisión del director: si se acaba el reloj no se pierde vida; el dueño puede cambiarlo cuando juegue (sección 12) |
| **«Dilo en voz alta»** | Nunca falla y no entra en la nota ni en los puntos. Si el teléfono no puede escuchar, se vuelve «dilo y toca *Ya la dije*» | Quien no puede hablar no pierde nada: ni vida, ni puntos, ni el «¡Perfecto!» |
| **«Número»** | Lleva su propio teclado de botones dentro del ejercicio. No abre el del teléfono | El teclado de números del iPhone no tiene tecla para terminar, y «Comprobar» se queda debajo (4.4) |
| **Las voces viven en los datos** | Todo lo que dice un vecino o Chispa sobre el contenido se escribe en `lessons-N.js`, no dentro de un juego | El verificador puede leerlo: dueño de cada interjección, el «usted» de Don Ramiro, las minúsculas de Mau, las palabras que asumen género, el «nos» de Chispa al fallar |
| **CSS** | Prefijo `jg-` para los juegos (libre hoy: lo busqué en `css/` y en `js/`) y `lesson-`, que ya es el de la lección (`css/screens.css:522-558`), para lo que añade el motor. Un solo `css/juegos.css`. El elenco conserva `pj` | La regla `.btn` de la maqueta (`lab/juegos.html:153-161`) **no se copia**: pisaría el botón de toda la app (`css/components.css:7-58`). Y no se toca `components.css`: lo que haya que corregir de una pieza de hoy se corrige solo dentro de la lección |
| **Lo que se ve arriba** | El corazón y la barra verde de hoy (`lesson.js:76-90`). No entran el ⚡ ni la barra naranja de la maqueta | Es lo que dice la decisión 8, también en cómo se ve |
| **El aviso de «se acabó la energía»** | En una lección convertida sale **una vez**, no en cada fallo | Hoy sale en cada fallo con cero vidas (`lesson.js:490`); con el doble de ejercicios sería un modal cada veinte segundos |
| **Cómo se prueba antes del alta** | Un banco de pruebas, `lab/leccion.html`, que abre la app real, le cuelga un juego o el borrador de una lección, y **guarda en una copia**, no en tu progreso | Los juegos se pueden hacer a la vez sin que nadie toque `index.html` hasta la tanda C, y tú puedes jugar un borrador sin gastar vidas de verdad |
| **El nivel 1 empieza por una lección** | Se escribe primero **n1-06** (la que calca la maqueta: Doña Lupe, «arma», el cierre). La juegas. Con tu visto bueno se escriben las otras seis | Si el largo, el tono o la mezcla no te convencen, se rehace una y no siete |
| **Quien ya pasó el nivel 1** | Ve una marca en la ficha de cada lección convertida y, una sola vez, una tarjeta de Chispa en el mapa | Sin eso, la primera entrega no se nota: para verla habría que saber que hay que volver a una lección ya hecha y tocar «Repasar lección» (`home.js:613`) |

---

## 2. Lo que el código ya regala

Antes de inventar nada, esto ya existe:

| Ya existe | Dónde | Qué significa aquí |
|---|---|---|
| **Un contrato chico entre ejercicio y lección** | El constructor devuelve `{ node, check, hint, startEnabled }` y `check()` devuelve `null` o `{ ok, title, explain, details }` — `lesson.js:429-437`, `:458-491` | No hay que diseñar un contrato: hay que publicarlo y ampliarlo |
| **Una sola puerta que quita vidas** | `Engine.loseHeart()` — `engine.js:194-207`. Un solo llamador en toda la app (`lesson.js:481`) | «Hablar no cuesta vida» y «el repaso no cuesta vida» son no llamarla |
| **Un solo camino por el que se ganan puntos** | `Engine.addXP()` en `finish()` — `lesson.js:1410-1412`, `engine.js:160-178` | Reescalar los puntos es una línea; no hay un segundo sitio que se entere tarde |
| **El progreso es por lección, no por ejercicio** | `state.lessons[id] = { done, score, perfect, at, attempts }` — `engine.js:259-266` | Cambiar los ejercicios no migra nada |
| **Una puerta para guardar algo del negocio** | `Venture.recordDecision(clave, valor, meta)` — `js/core/venture.js:550-565`. La lección ya la usa para la reflexión (`lesson.js:1574-1576`), y una clave que no es un logro —como hoy `reflexion:…`— no dispara la invitación a compartir (`venture.js:580-595`) | `elige` guarda sin inventar nada |
| **Barajar con semilla** | `UI.shuffle(arr, semilla)` — `js/core/ui.js:440-448` | Las fichas salen revueltas igual cada vez… y distinto cuando regresan, con otra semilla |
| **Chispa hablando, ya compuesta** | `UI.chispaDice(momento, cuerpo, opts)` — `ui.js:119-136` | La presentación de una frase es llamar a esto |
| **Siete caras de Chispa y cómo cambiarlas** | `Mascot.svg`, `MOODS`, `setMood` — `js/core/mascot.js:145-222`, `:252`, `:279-286` | «Triste medio segundo y luego explica» es un `setMood` con temporizador |
| **«Explicar mi error»** | `explicarError()` y `whyList()` — `lesson.js:274-380` | Los ejercicios con opciones siguen teniendo la explicación honda |
| **Las hojas y los avisos saben avisar al cerrarse** | `UI.sheet(c, { onClose })` — `ui.js:217-248`; `UI.modal(c, { onClose })` — `ui.js:168-191`; `UI.confirm()` devuelve una promesa — `ui.js:266-286` | Pausar un juego mientras algo lo tapa no necesita nada nuevo de `ui.js` |
| **Escuchar y leer** | `Dictado.escuchar({ onParcial, onTexto, onFallo })` — `js/core/dictado.js:110-179`; `Speech.autoSpeak` — `js/core/speech.js:346-353` | «Dilo en voz alta» no necesita nada nuevo del teléfono |
| **Las piezas de CSS** | `.token` (`components.css:365-381`), `.opt` (`:280-345`), `.match-cell` (`css/screens.css:700-714`), `.range` y `.slider-box` (`components.css:484-506`, `screens.css:683-695`), `.btn` de 52 px (`components.css:17`), `.icon-btn` de 44 (`:71-72`) | Fichas, opciones, pares y deslizador ya están dibujados. **No todos miden lo que pide un dedo**: ver abajo |
| **Movimiento reducido para toda la app** | `css/tokens.css:127-134` | Lo que se anima por CSS ya se apaga solo |
| **Fichas `{productoCorto}`, `{cliente}`, `{negocio}`** | `Personalize.text()` — `js/core/personalize.js:41-50`; con relleno neutro si falta el dato: «lo que vendes», «tus clientes» (`venture.js:894-897`) | El ejercicio que habla de tu negocio no necesita IA |
| **El elenco ya casi cumple** | Cada CSS de personaje empieza por `.pj--<id>` y sus animaciones por `<id>-` (`lab/elenco/LEEME.md:104`, lo vigila `revisa.js:44-52`). Ninguna regla de `css/` nombra ninguna de las clases que escriben los dibujos | Solo hay que arreglar `base.css`, que es el que no cumple |
| **Una revisión del elenco sin navegador** | `lab/elenco/revisa.js` | Se muda a `tools/` y gana tres comprobaciones |
| **`armar-www.js` copia lo que diga `PRECACHE`** | `tools/armar-www.js:42-57`, creando las carpetas que falten (`:54`) | **No hay que tocarlo.** Lo que esté en `PRECACHE` llega al iPhone |
| **Moldes de verificador** | Ejecutar los datos en un `window` de mentira (`tools/check-gratis.js:79-123`), contar palabras y vetar giros por frase (`tools/check-motor.js:198-222`), clases dibujadas y blancos de 44 px (`tools/check-captura.js:663-693`) | Sirven para tres de las comprobaciones. El detector de género, las rutas del chat, el dueño de cada interjección y el inventario de lo heredado se escriben de cero: no es «juntar tres moldes» |
| **Los iconos no entran donde no deben** | `js/core/iconos.js:146` no toca nada dentro de `svg` ni de `.sin-iconos` | Los vecinos no se rompen, y un chat puede conservar sus emojis |
| **La pantalla sabe que es una lección** | `#phone[data-screen="lesson"]` — `js/app.js:171-172` | Una regla de CSS que solo valga en la lección no necesita JavaScript ni tocar `components.css` |
| **La clave del guardado se lee una vez** | `store.js:9` la toma de `BRAND.claves.estado` (`js/data/brand.js:66`, `:158`) al cargarse, y `brand.js` carga antes (`index.html:109`, `:146`) | El banco de pruebas puede cambiarla entre un archivo y el otro y jugar sobre una copia, sin tocar la app |
| **El guardado conserva lo que no conoce** | `merge()` copia también las claves que no están en los valores de fábrica (`store.js:311-326`) | Una marca de «ya lo vi» no obliga a tocar `store.js` |

**Tres piezas de hoy que no cumplen la decisión 9.** La primera versión de este plan decía que
ya medían lo que pide un dedo. No:

| Pieza | Qué pasa hoy | Arreglo (lo hace A1, vale para las 50 lecciones) |
|---|---|---|
| El deslizador | Pista de 12 px y pulgar de 30 (`components.css:484-500`). `exSlider` no ofrece otra forma de mover el valor que arrastrarlo (`lesson.js:1069-1072`) | Dos botones, «−» y «+», de 44 px, que mueven un `step`. Arrastrar queda como extra |
| El hueco de «ordenar» | Quitar una ficha ya puesta es tocar un `<div>` con `onclick` (`lesson.js:850-858`): con teclado o lector de pantalla no se puede deshacer, y hay que comprobar y perder la vida | Pasa a `<button type="button">` con `aria-label` «Quitar: …» |
| El hueco de «completar» | Un `<span class="chip">` con `onclick` (`lesson.js:1002-1012`) y 7 px de relleno (`components.css:250-252`): unos 34 px de alto | Pasa a `<button>` con `aria-label` y `min-height: 44px` |

Las reglas de tamaño van en `css/juegos.css` bajo `#phone[data-screen="lesson"]`, no en
`components.css`: así no cambia ni un píxel fuera de la lección. Al probarlo salió una cuarta
pieza: el altavoz que va junto a cada consigna (`.speak-btn`, 40 px de alto en `components.css`)
medía 50 × 39 dentro de la lección; la misma hoja le da 44.

### Lo que cambia en las 50 lecciones publicadas

Arreglar esas piezas, y lo que salió al revisarlas, toca también a las lecciones sin convertir.
Esta es la lista entera, aceptada por el director: **es lo único que puede notar quien use la app
después de publicar las tandas A, B y C.** Cualquier otra diferencia con `main` es un fallo.

| | Qué cambia |
|---|---|
| a | Los huecos de «ordenar» y de «completar» son botones: se pueden quitar con el teclado |
| b | El deslizador tiene «−» y «+». Tras el veredicto se cierran ellos y la barra, y la barra apagada se ve igual que antes (no se atenúa) |
| c | El altavoz de la cabecera mide 44 px y el nombre de la banda del deslizador se lee mejor |
| d | El foco va a la consigna en cada paso; el anillo solo se ve si se venía usando el teclado |
| e | El aviso de «Se acabó la energía» ya no se pierde detrás de otra ventana |
| f | El lector de pantalla oye el veredicto (región viva) después de «Comprobar» |
| g | La lectura en voz alta ya no canta la respuesta: «ordenar» lee los elementos revueltos, «emparejar» lee las dos columnas y «completar» lee la frase con sus huecos y sus palabras. Y las opciones de quiz, multi y sim se leen en el orden en que se ven, con su letra |
| h | «$10.» se lee «10 pesos» (antes «10. pesos»), en toda la app |
| i | Escape cierra una hoja (`UI.sheet`), igual que ya cerraba un aviso, en toda la app |
| j | Con ratón cambian dos cursores: las filas de «ordenar» y los huecos ya corregidos |

Todo lo demás —puntos, nota, vidas, guardado, textos, orden de las opciones en pantalla, pantalla
final, mapa, perfil— sale idéntico a `main`. Se comprobó jugando las 50 en la rama y en una copia
de `main`, acertando, fallando y alternando con negocio, y comparando resultado, DOM y lecturas.

Tres cosas que los revisores encontraron y el director dio por buenas tal cual: que la lectura en
voz alta cambie en los ejercicios de ordenar, emparejar y completar (es la letra g: antes cantaba
la solución), que el lector de pantalla anuncie el veredicto (la f) y que cambien esos dos
cursores (la j).

Una cosa más toca a las 50 y **no se ve**: las dos hojas que abre la lección —de ellas, en una sin
convertir solo existe «Explicar mi error»— dejan inerte lo de debajo, meten el foco en su título y
lo devuelven al cerrarse (3.6). Con el dedo o con el ratón no cambia nada; el anillo de ese foco
solo se dibuja con teclado.

Y una propiedad que vale oro: **`lesson.js` ya decide todo lo que cuesta algo** —vidas, puntos, nota, racha— en dos funciones, `onPrimary()` y `finish()`. Un juego escrito contra el contrato no tiene por qué saber nada de eso, y el verificador comprueba que ni lo intente.

---

## 3. El contrato entre un ejercicio y la lección

**Puesta al día después de la puerta.** El motor y el juego de referencia ya corrieron juntos, y esta sección dice ahora lo que el código hace de verdad. Nada de lo que prometía la versión anterior dejó de valer; lo que sigue es lo que antes solo se descubría leyendo `lesson.js`, y quien escribe un juego tiene que saberlo:

- `Juegos.registrar` devuelve `true` o `false`, y la tarjeta de «no cargó» sale también si `check()` lanza o devuelve algo que no se entiende, y si un resultado —por `check()` o por `L.resolver()`— no trae `ok` verdadero o falso ni `saltado: true` (3.1).
- `L.activo()` exige además que la lección siga en pantalla; lo que un juego pide después de dejar de ser el paso en curso no hace nada; y `L.listo`, `L.comprobar` y `L.resolver` tampoco hacen nada **dentro de `crea()`** (3.2).
- La cabecera pinta **avisos → consigna → vecino**; el `sub` del paso manda sobre el que le pase el juego; y todo juego la pide una vez (3.2).
- `L.personaje` devuelve también `quien` y `leer`, y lo que diga el vecino se lee en voz alta aunque el juego lo coloque sin globo (3.2).
- `leer()` devuelve solo lo propio del juego: los avisos, la consigna, la aclaración y «Fulano dice: …» ya los lee la lección (3.3).
- `pausa()` solo se le manda a un paso que todavía se puede contestar, y un paso puede nacer en pausa (3.3).
- Con `sinBoton` no hay pie mientras se juega, y por tanto tampoco 💡 (3.3).
- El título que entrega un juego registrado sí se usa cuando el paso no trae el suyo; el del paso gana siempre, también con `propio`; `saltado` es solo para tipos sin nota (3.4).
- Cuando `L.comprobar()` da el veredicto, el foco pasa al botón del pie; cuando lo da `L.resolver()`, la región de anuncios se vacía y la lectura del veredicto espera a que termine la que esté sonando, con un tope de 4 s (3.2 y 3.6).
- Un ejercicio que no carga sale de la nota **y** del reparto de los puntos (3.5).
- En pantallas cortas el pie del veredicto tapa parte del ejercicio corregido, así que la corrección que importe se dice también con palabras; y sobre fondo suave, en tema oscuro, se escribe con el color vivo (3.9, reglas 7, 12 y 13).

Y lo que añadió la corrección final de la tanda C, después de los dos revisores:

- Al dar el veredicto, el vecino cambia de momento y de gesto, pero **su globo se queda con lo que decía**: la frase de reacción va solo en el pie (3.5).
- Con un juego sin botón, la ✕ pregunta antes de salir **en cuanto se ha tocado algo suyo**: un botón del juego, o lo primero que anuncie o mande leer (3.2, `L.anuncia` y `L.lee`).
- Las hojas que abre la lección dejan inerte lo de debajo, reciben el foco y lo devuelven; Escape las cierra (3.6).
- En pausa no se contesta nada: `desliza` y `chat` ya no mandan una tarjeta ni un mensaje mientras algo los tapa (3.3).

### 3.1 Cómo se registra

`lesson.js` publica un solo nombre, `window.Juegos`, justo antes de registrar su ruta (`lesson.js:1594`). Cada juego nuevo vive en `js/juegos/<tipo>.js`, se carga **después** de `lesson.js` y se registra al cargarse:

```js
window.Juegos.registrar(tipo, crea, opciones);
//   tipo      'arma' | 'numero' | 'desliza' | 'chat' | 'error' | 'voz' | 'regateo' | 'elige'
//   crea      function (paso, L) { … return { node, check, … }; }
//   opciones  { sinVida: true, sinNota: true }   solo las usan 'voz' y 'elige', y siempre las dos
```

`registrar` devuelve `true` si el juego quedó registrado y `false` si se ignoró. Se ignora, con un aviso en la consola: registrar dos veces el mismo tipo (se queda el primero), uno de los nueve de hoy, uno de los pasos propios de la lección (`intro`, `concept`, `case`, `apply`, `done`), o llamar sin tipo o sin función. `Juegos.tiene(tipo)` y `Juegos.tipos()` existen para el banco de pruebas.

**La guarda de carga.** La primera línea de cada juego es `if (!w.Juegos || !w.UI) return;`. La navegación va por red primero (`sw.js:244-250`) y todo lo demás por caché primero (`sw.js:294-306`): en la primera carga después de publicar, quien ya tenía la v1.31 recibe el `index.html` nuevo con el `lesson.js` viejo de su caché, sin `window.Juegos`, y cada juego lanzaría un error al registrarse. No se rompería nada a la vista —el `lesson.js` viejo salta los tipos que no conoce (`lesson.js:426`)—, pero serían ocho errores en consola por persona y por despliegue.

**Si algo falla, la lección no se traba.** Si un paso pide un tipo que nadie registró, **o si `crea()` lanza** —un dato mal formado, un fallo del juego—, la lección pinta «Este ejercicio no cargó. Seguimos con el siguiente.» con su botón «Continuar», no lo cuenta —ni en la nota ni en el reparto de los puntos: su parte no la podría ganar nadie— y deja el error en la consola. Pasa lo mismo si lo que devuelve `crea()` no trae `node`, si no trae `check` ni dice `sinBoton` (no habría forma de contestarlo), si `check()` lanza, y si `check()` devuelve algo que no es `null` ni un objeto. Un `L.resolver()` con algo que no es un objeto se ignora con un error en la consola, y el juego sigue.

**Un resultado mal formado tampoco se juzga.** Un objeto que no trae `ok: true` u `ok: false` —un booleano, no `'false'` ni `1`— ni `saltado: true` es un juego con un error: juzgado tal cual, `{}` costaba una vida y `{ ok: 'false' }` contaba como acierto. Llegue por `check()` o por `L.resolver()`, la lección lo trata como un ejercicio que no cargó: deja el error en la consola, cambia el juego por la tarjeta de «no cargó» con su «Continuar», no quita vida y lo saca de la nota y del reparto de los puntos. Los nueve ejercicios de hoy devuelven siempre `ok` verdadero o falso, así que a las lecciones sin convertir esto no les cambia nada. Una pista (`hint`) que lanza no se cobra. Hoy un tipo desconocido pinta «…» y pasa sin decir nada (`lesson.js:426`), y un constructor que lance deja el cuerpo vacío, porque `paint()` lo borra (`:405`) antes de construir el paso (`:411-427`). Se envuelve el `switch` entero, no solo el `default:`: protege también a los nueve de hoy. Que nada de esto llegue a publicarse es trabajo de los verificadores (sección 9).

**Quién decide que un tipo no cuesta vida.** Las opciones las escribe el archivo del juego, así que nada impediría que otro juego se registrara con `sinVida`, ni que `voz` lo olvidara. Lo impide una tabla escrita a mano en `tools/check-juegos.js`: solo `voz` y `elige` registran con opciones, y los dos llevan las dos.

### 3.2 Qué recibe

`paso` es el objeto del ejercicio tal como está en `lessons-N.js`. **Es de solo lectura**: es el mismo objeto que vive en `window.LESSONS`, y un juego que lo ordene o le escriba algo rompe el repaso y la siguiente vez que se abra la lección. La única excepción es el paso que trae `aplica` (el `elige`): ese llega como una **copia** con las fichas del negocio ya puestas en `q`, en `sub` y en el `t` y el `eco` de cada opción; el original se queda con sus llaves.

`L` es lo único que el juego sabe de la lección:

| Miembro | Para qué |
|---|---|
| `L.activo()` | `true` mientras este juego sea el paso en pantalla, se pueda contestar (todavía no hay veredicto) **y la lección siga en pantalla**. **Todo manejador y todo temporizador empieza con `if (!L.activo()) return;`**. Sustituye al `if (S.phase !== 'answer') return` de los ejercicios de hoy. Se decide **por identidad, no por contador**: al construir cada paso la lección crea una ficha nueva y `activo()` compara contra ella; `exit()` y `finish()` la borran después de llamar a `salir`. Así el temporizador de un juego de la lección anterior no puede coincidir con el primer paso de la siguiente, aunque el estado se cree de nuevo en cada `render()`. Es `false` después del veredicto, al cambiar de paso, al salir y al terminar |
| `L.listo(si, etiqueta)` | Enciende o apaga el botón del pie y, si se da, le cambia el texto. Es `enablePrimary`. **No hace nada dentro de `crea()`** —la lección pinta el pie después de construir el paso y lo dejaría como estaba—: para que el botón nazca encendido se devuelve `startEnabled` (3.3). Tampoco hace nada si el juego ya no está activo |
| `L.comprobar()` | Lo mismo que tocar el botón del pie, y por eso **no hace nada si el botón está apagado**: primero `L.listo(true)`. Para la tecla Intro cuando hay teclado de verdad. No hace nada dentro de `crea()` ni si el juego ya no está activo. Si da veredicto y el foco estaba dentro del ejercicio (o en ningún sitio), la lección lo pasa al botón del pie, que ahora dice «Continuar»: es donde acabaría tocándolo, y el siguiente Intro sigue. Si el resultado fue un salto o el juego se cayó, el foco no se toca |
| `L.resolver(resultado)` | Para los juegos sin botón: entrega el resultado. La lección lo juzga igual que el de `check()`. Solo vale una vez —después ya hay veredicto y el juego no está activo—, y no dentro de `crea()`: un juego que ya nace resuelto no es un juego |
| `L.cabecera(paso, sub, opc)` | La cabecera completa, en este orden: los avisos («Va de nuez», «Ejercicio difícil»), **la consigna** con su aclaración y su altavoz, y **el vecino con su globo** si el paso trae `quien`. Es el orden de la maqueta y el que le sirve al lector de pantalla: el foco cae en la consigna y lo siguiente que se encuentra es lo que dice el vecino. Es el `qHead` de hoy. `sub` es la aclaración **por defecto**: si el paso trae su propio `sub`, manda el del paso. Con `opc.sinPersonaje` no pinta al vecino. **Todo juego la pide una vez**, aunque sea con `{ sinPersonaje: true }`: la consigna que ella crea es adonde va el foco al pintar el paso (3.6) |
| `L.personaje(forma)` | El vecino del paso, para colocarlo a mano: `'globo'` (con su globo), `'solo'` (grande, sin globo) o `'avatar'` (un círculo de 40 px). Devuelve `{ node, quien, momento(m, gesto), di(texto), leer() }` —es la escena de `Elenco.escena` (5.3)—, o `null` si el paso no trae `quien`, si ese vecino no existe o si el elenco no cargó: **el juego tiene que saber pintarse sin vecino**. `momento(m)` sin segundo argumento pone el gesto propio de ese momento; con `''`, `false` o `null`, ninguno. **La lección reacciona —el momento y el gesto del veredicto— sobre la última escena creada con `L.cabecera()` o `L.personaje()`**, y no le escribe nada en el globo: lo que el vecino dice al reaccionar va en el pie. Si un juego necesita la cara del vecino más veces (un avatar por mensaje), las demás se piden con `Elenco.nodo()`, que no se apunta. **Ojo con `'solo'` y `'avatar'`:** no tienen globo, pero la lectura en voz alta dice igual «Fulano dice: …» con el `dice` del paso. Un juego que coloque al vecino sin globo pinta él `paso.dice`, o sus datos no traen `dice` |
| `L.anuncia(texto)` | Se lo dice al lector de pantalla sin mover el foco, por la región `#lesson-anuncio`. Lo que llega junto se dice junto. No hace nada si el juego ya no es el paso en pantalla. **En un juego sin botón, lo primero que anuncie o mande leer ya construido cuenta como «ya se empezó»**: desde ahí la ✕ pregunta antes de salir (4.7). Lo mismo un toque en cualquier botón del juego que no sea de su cabecera |
| `L.lee(texto)` | Lo lee en voz alta **si quien juega tiene encendida la lectura automática** (`Speech.autoSpeak`, `js/core/speech.js:346-353`). Acepta una frase o una lista. Hoy esa lectura solo ocurre al pintar el paso: sin esto, quien la usa no oye el segundo mensaje del chat ni la segunda tarjeta. Una llamada corta a la anterior (`speech.js:319-326`), así que lo que llega junto se manda junto. No lee nada si el juego ya no es el paso en pantalla, **ni mientras algo lo tapa** o la app está en segundo plano |
| `L.semilla()` | Un entero para `UI.shuffle`. Cambia cuando el ejercicio regresa, para que no se resuelva de memoria por posición |
| `L.aLaVista(nodo)` | Ya con el veredicto, baja lo justo para que `nodo` se vea encima del pie, que acaba de crecer. Espera 140 ms a que el pie se asiente; no hace nada si el paso ya no está en pantalla ni si `nodo` ya se ve. Lo usa el `chat` con su sello. Para lo de antes del veredicto no hace falta: con el vecino en la cabecera y en una pantalla baja, la lección ya lleva el juego a la vista al pintar el paso |
| `L.repaso` | `true` si el ejercicio regresó |
| `L.quieto()` | `true` con «reducir movimiento» |
| `L.util` | `{ fmtVal, bandFor, bandDetails }`, las tres ayudas del deslizador, para `regateo` |

### 3.3 Qué devuelve

| Clave | Obligatoria | Qué es |
|---|---|---|
| `node` | Sí | El nodo del ejercicio. La lección lo cuelga y le da la animación de entrada. Dentro va, una vez, lo que devuelve `L.cabecera()` |
| `check` | Sí, salvo con `sinBoton` | `function ()` que devuelve `null` («todavía no hay respuesta») o el resultado (3.4). Antes de devolverlo **pinta la corrección en su propio nodo**, como hacen los de hoy |
| `hint` | No | `function ()` que descarta algo y devuelve `true` si lo hizo; si devuelve `false`, la pista no se cobra. Si existe, sale el botón 💡 mientras se pueda contestar y queden pistas. El 💡 vive en el pie: **un juego con `sinBoton` no tiene pista** |
| `startEnabled` | No | El botón nace encendido porque el estado inicial ya es una respuesta (hoy solo el deslizador). Es la única forma de encenderlo desde el principio: `L.listo` dentro de `crea()` no hace nada |
| `label` | No | El texto del botón en vez de «Comprobar» |
| `leer` | No, pero casi siempre | `function ()` que devuelve la lista de frases que se leen en voz alta, **sin cantar la solución**. Devuelve **solo lo propio del juego** —sus fichas, sus frases, sus tarjetas—: delante la lección ya lee los avisos, la consigna, la aclaración que se le pasó a `L.cabecera` y «Fulano dice: …». Se usa en la lectura automática al pintar el paso y en el altavoz de la cabecera. Sin ella, la lección lee por campos como hoy, y un juego con campos propios se queda mudo |
| `salir` | Sí, si hay reloj o micrófono | `function ()` que apaga temporizadores y cierra el micrófono. La lección la llama **una vez por paso**: al cambiar de paso, al salir (por la ✕ o por cualquier otro camino) y al terminar |
| `pausa` | Sí, si hay reloj o micrófono | `function (si)`. La lección la llama con `true` cuando algo tapa el juego —la hoja «La idea completa», la pregunta de salir, el aviso de energía— o cuando la app pasa a segundo plano, y con `false` cuando se va **la última** capa y la app está delante. Un reloj cuenta solo el tiempo en que el juego está a la vista; un micrófono se cierra y la pantalla vuelve a su estado de reposo. **Solo se le manda a un paso que todavía se puede contestar**: con el veredicto dado, nunca (un `pausa(false)` tardío volvería a arrancar un reloj que nadie va a parar). Y **un paso puede nacer en pausa** —si se pinta con la app en el fondo o con un aviso encima—: entonces recibe `pausa(true)` nada más construirse, antes de que nadie haya tocado nada. **En pausa no se contesta nada**: ni con botones, ni con teclas, ni arrastrando. Debajo de una hoja de la lección el juego queda inerte (3.6), pero debajo de la pregunta de salir no, y con el tabulador se llega a él. `desliza` y `chat` lo cumplen; `voz`, que ni falla ni cuesta, solo cierra el micrófono |
| `sinBoton` | No | `true` si el juego no usa el botón del pie (deslizar, chat, voz). Mientras se juega **no hay pie** —ni botón, ni 💡—; aparece con el veredicto, cuando el juego llama a `L.resolver()` |

### 3.4 El resultado

Lo devuelve `check()` o se entrega con `L.resolver()`:

```js
{ ok: true,                 // acertó o no
  details: [ … ],           // opcional: [{ ok, t, why, pick }], como hoy; alimenta «Explicar mi error»
  nota: '5 de 6',           // opcional: un dato del juego, que se pinta antes de la explicación
  remate: '…',              // opcional: una frase más, que se pinta después (el `siSobra` de `desliza`)
  explain: '…',             // opcional: la explicación, cuando el juego la calcula
  title: '…',               // opcional: un título propio (los nueve de hoy lo devuelven siempre)
  dice: '…',                // opcional: lo que dice el vecino, cuando el juego lo calcula
  momento: 'seva',          // opcional: con qué momento reacciona el vecino
  propio: true,             // opcional: «esto es de la salida exacta a la que llegó quien juega»
  guarda: 'Entrego más rápido' }   // opcional, solo `elige`: lo que se apunta en el emprendimiento

{ saltado: true }           // en vez de todo lo anterior: se saltó. Ni acierto ni fallo
```

**Los datos mandan y el resultado rellena.** Para el título, la explicación, la frase del vecino y su momento, la lección mira primero `paso.siAcierta` o `paso.siFalla`; si ahí no viene, usa lo del resultado; y si tampoco, lo de siempre (sección 6.3 y los momentos de 5.3). Así un `quiz` o un `tf` de hoy, que siempre devuelven su propio texto, dicen lo que diga la lección convertida y no lo que traían.

Con el título hay una diferencia entre los de casa y los registrados. **El `title` que entrega un juego registrado sí se usa** cuando el paso no trae el suyo en `siAcierta.titulo` o `siFalla.titulo`: es la forma de que un juego en el que «¡Esa la sacaste tú!» no pega —`elige`— diga otra cosa. Los títulos de los nueve ejercicios de hoy («No era esa», «Ajusta tu criterio») **nunca** se usan en una convertida, tampoco con `propio`: ahí rotan los de Chispa (6.3).

`nota` y `remate` no pasan por esa precedencia: se pintan tal como llegan, la primera delante de la explicación y el segundo detrás.

**Salvo cuando el resultado es `propio`.** Hay cuatro tipos en los que una sola explicación no alcanza, porque se puede terminar por caminos distintos: el `chat` (cada forma de perder es otra), el `regateo` y el `slider` (cada banda dice lo suyo) y `elige` (cada opción tiene su respuesta). Ahí el juego marca `propio: true` y la precedencia se invierte: **resultado → paso → lo de siempre**. El texto sigue viviendo en los datos —en la opción, en la banda—; el juego solo sabe cuál tocó.

**`propio` no toca el título** (decisión del director). Lo que se invierte es la explicación, la frase del vecino y su momento. El título que escribió la lección —`siAcierta.titulo` o `siFalla.titulo`— gana **siempre** al `title` del resultado, con `propio` o sin él; el del juego solo sale cuando el paso no trae el suyo, y si ninguno de los dos lo trae, rotan los de Chispa. Así, un `chat` cuyo `fin` traiga `titulo` lo enseña solo si el paso no escribió `siFalla.titulo`, y un `elige` con `siAcierta: { titulo: 'Anotado' }` dice «Anotado» elija lo que elija.

`details` solo tiene sentido cuando el ejercicio es de opciones: el panel «Explicar mi error» está escrito para «elegiste esta, la correcta era esta». De los nuevos no lo usa ninguno.

**`saltado` es solo para un tipo registrado con `sinNota`.** No hay veredicto: se pasa al siguiente paso sin pie. No cuenta como contestado, pero el paso tampoco sale del reparto de los puntos: en un tipo con nota, su parte se perdería sin que nadie la hubiera fallado.

### 3.5 Qué hace la lección con el resultado

El juego dice qué pasó. **Lo que cuesta lo decide la lección**, siempre en el mismo sitio:

| Resultado | Vida | Nota guardada | Puntos | ¿Regresa al final? | El vecino | El pie |
|---|---|---|---|---|---|---|
| Acierto, primer intento | — | Cuenta como acierto | `xp ÷ ejercicios con nota` | No | Momento `acierto` y brinca. Su globo no cambia | Verde, Chispa celebra, la frase del vecino como cita, «Continuar» |
| Fallo, primer intento | **−1** | Cuenta como fallo; se pierde el «¡Perfecto!» | 0 | **Sí, una vez** | Su momento de fallo (5.3). Su globo no cambia | Rojo, Chispa triste y luego explica, la frase del vecino como cita, «Entendido» |
| Acierto en el repaso | — | No cuenta | **0** | No | Igual | Verde |
| Fallo en el repaso | **No** | No cuenta | 0 | No | Igual | Rojo. El título no dice «Va de nuez»: ya no hay otra vuelta |
| `saltado` | No | No cuenta | 0 | No | — | Sin veredicto: pasa al siguiente |
| Tipo registrado con `sinVida` | Nunca | | | | | |
| Tipo registrado con `sinNota` | | Nunca | Nunca, y no entra en el divisor | No: no hay nota que recuperar | | Si falla, el título no dice «Va de nuez» |
| Trae `guarda` | | | | | | Se apunta con `Venture.recordDecision('leccion:' + id, …)`, con `paso.guarda` como etiqueta si el paso la trae, y el pie dice «✓ Guardado en tu emprendimiento» |
| No cargó (3.1) | No | No cuenta | 0, **y sale del divisor** | No | — | La tarjeta «Este ejercicio no cargó» y «Continuar» |

**El vecino reacciona con la cara, no con el globo.** Al dar el veredicto cambia de momento y hace su gesto, y el globo se queda con lo que decía —la pregunta, el dato que hacía falta para contestar—. Lo que dice al reaccionar (`siAcierta.dice`, `siFalla.dice`, o el `dice` del resultado) sale **una vez**, en el pie, en cursiva y con su nombre: es lo que hace la maqueta (`lab/juegos.html:817-818`). La primera versión del motor lo escribía también en el globo, y la misma frase quedaba dos veces en pantalla, una encima de la otra. Un juego que mueve el globo por su cuenta mientras se juega —el `regateo`, al cambiar de banda— lo sigue haciendo: eso es suyo.

En una lección **sin convertir** las dos primeras filas son las de hoy, con sus puntos de hoy, y no hay repaso. Un juego registrado funciona igual ahí —con el pie de hoy, su emoji y el título del juego—, pero no regresa.

El título del pie rota entre los tres de Chispa (6.3). «Va de nuez» promete otra vuelta, así que solo sale cuando el ejercicio de verdad va a regresar: en el primer intento de un tipo con nota.

En una convertida, cuando un fallo no quita vida —repaso, tipo sin vida, energía sin límite o cero vidas—, la lección hace sonar `Sound.wrong()`; cuando sí la quita, ya suena `loseHeart()` (`engine.js:204`). En una sin convertir un fallo así sigue sin sonar, como hoy. No se puede decidir con lo que devuelve `loseHeart()`: da 0 tanto si acaba de quitar la última como si ya no había (`engine.js:199`, `:206`). Se compara `Store.state.hearts` antes y después.

### 3.6 Qué le pasa al lector de pantalla

Lo que pone la lección, una vez, para todos los ejercicios (también los de hoy):

- Una región escondida, `#lesson-anuncio` (`.sr-only`, `css/base.css:232-236`; `aria-live="polite"`). Por ahí sale lo que anuncie un juego con `L.anuncia()` y, al comprobar, **una frase corta compuesta para el oído**: el título, la explicación y «Doña Lupe: ¡Ay, no! Con eso no abro el monedero».
- `#foot-msg` **no** se vuelve región viva. Dentro cuelgan el botón de altavoz, «Explicar mi error» y, en las lecciones sin convertir, el desglose completo de opciones (`lesson.js:195-215`): el lector lo leería todo.
- La región se vacía al cambiar de paso: lo dicho del ejercicio anterior no se queda escrito ahí ni se dice tarde encima del nuevo.
- Al pintar un paso nuevo, el foco va a su consigna (`tabindex="-1"`, `focus({ preventScroll: true })`): la que crea `L.cabecera()`. Los avisos van delante de ella en pantalla y se le cuelgan como descripción (`aria-describedby`), para que se oigan igual. Si un juego no pidió la cabecera, el foco va al nodo entero del ejercicio, que es peor: el lector lo lee todo de corrido. Hoy se queda en un botón que acaba de apagarse.
- **El anillo de ese foco solo se ve con teclado.** El foco puesto por código enciende `:focus-visible` en Safari (el del iPhone y el de la app empaquetada) aunque se venga tocando con el dedo: saldría un anillo azul en cada consigna, también en las 50 lecciones de hoy. Por eso la lección no se fía de `:focus-visible`: apunta `data-teclado` en su raíz con una tecla de moverse (Tab, flechas, Intro, Espacio; dentro de un campo de texto, solo Tab) y lo quita con el primer toque o clic. `css/juegos.css` quita el anillo a todo lo que el motor enfoca por código —la consigna, la frase de la presentación, la tarjeta de «no cargó», el bloque del veredicto y el nodo de un juego sin cabecera— y lo vuelve a pintar, por dentro, solo bajo `[data-teclado]`. El foco se mueve igual: el lector de pantalla sigue oyendo la consigna. **Depende de que `css/juegos.css` esté dado de alta en `index.html`** (tanda C): sin la hoja, el anillo es el de siempre.
- **El veredicto se anuncia o se enfoca, nunca las dos cosas.** Con botón, el foco no se mueve —sigue en el botón del pie, que ahora dice «Continuar»— y la frase sale por la región. Si el veredicto lo dio `L.comprobar()` (Intro dentro del juego), el foco que se había quedado dentro del ejercicio pasa al botón (3.2). Sin botón (el veredicto llega por `L.resolver()`), el foco va al bloque del veredicto (`tabindex="-1"`, con la frase compuesta como nombre), que se lee al recibirlo, y por la región no sale nada: en VoiceOver un cambio de foco suele callar un anuncio `polite`. **La región se vacía** en ese momento: lo último que anunció el juego («Tarjeta 6 de 6…») no se queda escrito ahí. Hay que oírlo en un iPhone de verdad (recorrido 14).
- **La lectura automática del veredicto que llega por `L.resolver()` espera** a que termine la que está sonando —el último mensaje de Mau que el juego mandó con `L.lee`—, con un tope de 4 s, y no se lee si para entonces ya se pasó de paso. Con botón no espera: quien tocó «Comprobar» ya no está escuchando lo de antes.
- **Las hojas que abre la lección** —«La idea completa», desde sus tres puertas, y «Explicar mi error»— se portan como una ventana, no como un dibujo encima. Mientras una está abierta, la barra de arriba, el cuerpo y el pie quedan **inertes** (`inert`): ni se tocan, ni reciben el foco, ni los recorre el lector de pantalla; la región de anuncios no. El foco **entra** en la hoja, en su título, y al cerrarse —con su botón, tocando fuera o con Escape— **vuelve** al botón que la abrió; si ese botón ya no está, al del pie, y si tampoco, a la consigna. El anillo de ese título, como el de la consigna, solo se dibuja con teclado. Que Escape cierre es de `UI.sheet` y vale para todas las hojas de la app; con un aviso encima de una hoja, cierra solo el aviso.
- El dibujo del vecino lleva su nombre (`lab/elenco/dibujo.js:192`); su reacción se entiende porque la frase compuesta dice quién habla.
- La Chispa del pie va con `aria-hidden`: lo que dice ya está escrito al lado.

Lo que pone cada juego:

1. Todo lo que se toca es un `<button type="button">` con texto o con `aria-label`. Nada de `<span>` ni `<div>` con `onclick`: la maqueta tiene dos (`lab/juegos.html:440`, `:615`) y los ejercicios de hoy otros dos, que se arreglan en la tanda A (sección 2).
2. Lo elegido se marca con `aria-pressed`, no solo con color.
3. Lo que cambia sin que la persona lo pida —la tarjeta siguiente, un mensaje nuevo, el reloj que se acaba— pasa por `L.anuncia()` y por `L.lee()`.
4. El veredicto **no** lo anuncia el juego: ya lo hace la lección.
5. Nada depende de arrastrar ni de llegar a tiempo. Arrastrar es un extra encima de dos botones.
6. Bien y mal llevan ✓ y ✕ o una palabra, además del color.
7. `min-height: 44px` en todo lo que se toca. Lo mide el verificador.

### 3.7 Cómo se reinicia cuando regresa al final

**No se reinicia: se construye otra vez.** La lección vuelve a llamar a `crea(paso, L)` con el mismo `paso`, con `L.repaso` en `true` y con otra `L.semilla()`. La cabecera pinta sola el aviso «Va de nuez». Por eso un juego no guarda nada fuera de su clausura: ni en `paso`, ni en una variable del archivo, ni en el DOM de fuera de su `node`.

### 3.8 Un juego completo contra el contrato

`js/juegos/error.js` — una publicación con una frase que estorba, y hay que tocarla. Es además el juego de referencia: se construye entero en la puerta entre las tandas A y B, antes de soltar los demás (sección 8).

```js
/* ENCUENTRA EL ERROR — una frase de la publicación estorba, y hay que tocarla. */
(function (w) {
  'use strict';
  if (!w.Juegos || !w.UI) return;        // esta carga trae un lesson.js sin registro: no hay nada que hacer
  var UI = w.UI, el = UI.el;

  w.Juegos.registrar('error', function (paso, L) {
    var elegida = -1;
    var lista = el('div', { class: 'jg-post__frases sin-iconos' });

    function botones() { return UI.qsa('.jg-frase', lista); }

    paso.frases.forEach(function (f, i) {
      lista.appendChild(el('button', {
        class: 'jg-frase', type: 'button', 'aria-pressed': 'false',
        onclick: function (e) {
          if (!L.activo()) return;
          w.Sound.select();
          elegida = i;
          botones().forEach(function (b) {
            b.classList.remove('is-sel');
            b.setAttribute('aria-pressed', 'false');
          });
          e.currentTarget.classList.add('is-sel');
          e.currentTarget.setAttribute('aria-pressed', 'true');
          L.listo(true, 'Comprobar');
        }
      }, [el('span', { text: f.t })]));
    });

    return {
      node: el('div', { class: 'col' }, [
        L.cabecera(paso, 'Toca la frase que estorba.'),
        el('div', { class: 'jg-post' }, [lista])
      ]),

      // Se leen todas, numeradas y en su orden. Ninguna se señala.
      leer: function () {
        return paso.frases.map(function (f, i) { return 'Frase ' + (i + 1) + '. ' + f.t; });
      },

      // La pista apaga una frase que no era, mientras queden más de dos.
      hint: function () {
        var b = botones();
        var vivas = b.filter(function (x) { return !x.disabled; }).length;
        for (var i = 0; vivas > 2 && i < b.length; i++) {
          if (paso.frases[i].mal || b[i].disabled || i === elegida) continue;
          b[i].disabled = true;
          b[i].classList.add('is-dim');
          return true;
        }
        return false;
      },

      check: function () {
        if (elegida < 0) return null;
        botones().forEach(function (b, i) {
          b.disabled = true;
          b.classList.remove('is-sel');
          if (paso.frases[i].mal) b.classList.add('is-ok');
          else if (i === elegida) b.classList.add('is-ko');
        });
        return { ok: !!paso.frases[elegida].mal };
      }
    };
  });
})(window);
```

No hay ni una frase de contenido dentro: lo que dice Vale y lo que explica Chispa llegan en `paso.siAcierta` y `paso.siFalla`, y la lección los pinta. El archivo de verdad (`js/juegos/error.js`, con su dibujo en `css/juegos.css`, bajo «JUEGO «error»», y su lección de prueba `lab/pruebas/error.js`) es este mismo y tres cosas más, que son el molde de las reglas 6 de 3.6 y 13 de 3.9: la «foto» de la publicación (el campo `emoji`), una marca ✓ o ✕ en la frase corregida con una frase escondida para el lector de pantalla, y un `leer` que quita los emojis para que la voz no los lea por su nombre. Y un juego sin botón, con reloj, solo cambia en esto:

```js
    var reloj = null, gastado = 0, desde = 0, empezo = false;   // solo cuenta el tiempo a la vista
    function corre(si) {
      if (si && !reloj)  { desde = Date.now(); reloj = setInterval(tic, 120); }
      if (!si && reloj)  { clearInterval(reloj); reloj = null; gastado += Date.now() - desde; }
    }
    function termina(aciertos) {
      corre(false);
      L.resolver({ ok: aciertos >= pasa, nota: aciertos + ' de ' + paso.cartas.length });
    }
    return {
      node: nodo,
      sinBoton: true,                                   // no hay «Comprobar»: avisa con L.resolver()
      leer:  function () { … },
      pausa: function (si) { if (empezo) corre(!si); }, // la hoja de la idea, la pregunta de salir, otra app
      salir: function () { corre(false); }              // al cambiar de paso, al salir y al terminar
    };
```

### 3.9 Trece reglas para quien escribe un juego

1. Un archivo, un IIFE, un `Juegos.registrar`. Ni un nombre más en `window`.
2. La primera línea después de `'use strict'` es la guarda: `if (!w.Juegos || !w.UI) return;`.
3. `var` y `function`. Nada de `=>`, `let`, `const`, plantillas ni clases. Para listas de nodos, `UI.qsa` (`ui.js:62`), no `querySelectorAll(...).forEach`.
4. `paso` no se toca. Si hay que barajar, se baraja una copia: `UI.shuffle(paso.fichas.concat(paso.trampas), L.semilla())`.
5. El texto de los datos entra con `text:` o con `UI.rich` (`ui.js:25`, `:95-100`), nunca con `innerHTML`. La maqueta lo hace con `innerHTML` (`lab/juegos.html:797`, `:1001`, `:1050`) y con un `<` en una frase se rompe.
6. El juego no sabe de vidas, puntos, `Store`, `Engine`, `Venture` ni del pie. Solo de `L`.
7. Clases con `jg-`. Los estados, como en la app: `is-sel`, `is-ok`, `is-ko`, `is-dim`. Sobre fondo suave (`--green-soft`, `--red-soft`, `--blue-soft`) se escribe, **en tema claro**, con `--green-dark`, `--red-dark` y `--blue-dark`; la maqueta usa `--green` y `--red` (`lab/juegos.html:170-179`) y en tema claro no se lee. **En tema oscuro es al revés**: el fondo suave es casi negro y el `-dark` se queda en 3 a 1, así que bajo `html[data-theme="dark"]` se escribe con el color vivo (`--green`, `--red`, `--blue`). El molde es la parte de `error` de `css/juegos.css`. Para texto chico sobre el verde suave en tema claro, donde `--green-dark` tampoco alcanza (3.3 a 1), el pie de la lección mezcla el color con la tinta (`css/juegos.css`, «El pie de una convertida»): se puede copiar, **con su `@supports`**. Una mezcla con `var()` dentro se acepta al leer la hoja aunque el navegador no sepa mezclar, y falla al calcularla: escribir delante un `color:` de respaldo en la misma regla no sirve, porque la mezcla lo pisa igual y el texto se queda sin color propio (sección 11).
8. Si hay emojis que son parte del contenido —un chat, una publicación—, el contenedor lleva `sin-iconos`. Si no, la app los cambia por sus dibujos (`iconos.js:146`).
9. Con `L.quieto()`: nada de esperas de adorno («escribiendo…») ni relojes.
10. Si abres micrófono o reloj, devuelves `salir` **y** `pausa`.
11. Nada que mencione el plan de pago. `check-gratis.js` va a vigilar también estos archivos.
12. `L.cabecera()` se pide **una vez** y se cuelga dentro del `node`, aunque sea con `{ sinPersonaje: true }`: ahí está la consigna, que es adonde va el foco. Lo que hace falta para empezar va en lo que devuelve `crea()` (`startEnabled`, `label`), no en llamadas a `L` desde dentro de `crea()`: `L.listo`, `L.comprobar` y `L.resolver` ahí no hacen nada.
13. **La corrección que importe se dice también con palabras**, en `explica` (o en `nota`): en una pantalla corta el pie del veredicto tapa parte del ejercicio corregido, y quien no ve la pantalla no ve qué ficha se pintó de verde. `siFalla.explica` empieza por la respuesta («Era «cuando les guste mucho»: …»).

### 3.10 Si el contrato tiene que cambiar

Durante la puerta y la tanda B, `lesson.js` tiene **un solo dueño de guardia** (el mismo papel que lo escribió en la tanda A). Un agente de juegos que descubra que a `L` le falta algo **no toca `lesson.js`**: devuelve la petición en su salida, el director se la pasa al dueño, y el dueño las atiende de una en una y por orden. **Primero se corrige esta sección 3; después, el código.** Así ningún juego se escribe contra un contrato que solo existe en un archivo.

---

## 4. El esquema de datos

### 4.1 La lección

```js
{
  // — No cambia: lo leen la ruta, el mapa y la misión —
  id: 'n1-06', level: 1, icon: '⚔️', title: 'Competencia y diferenciación', xp: 25, min: 6,
  concept: { tag, title, body: [ … ], keys: [ … ] },   // ya no es una pantalla: es la hoja «La idea completa»
  cas:     { emoji, title, text },                     // igual: va en la misma hoja
  mission: { … },                                      // mismo id, mismo dossier, misma rúbrica

  // — Nuevo —
  intro:  { frase: 'Si no hay competencia, desconfía: donde hay negocio, hay vecinos.', con: 'lupe' },
  cierre: { quien: 'lupe', si: 4,                      // el paso que lo sostiene: el «arma» de Doña Lupe
            titulo: '¡Doña Lupe ya te compró!',
            dice:   'Apúntame seis para mañana… y el pilón, que sean siete.',
            logro:  'Defendiste tu precio sin bajarlo.',
            otra:   'Mañana me lo vuelves a explicar, corazón. Aquí ando.' },
  steps:  [ /* de 8 a 12 ejercicios */ ]
}
```

| Campo | Obligatorio | Qué es |
|---|---|---|
| `intro.frase` | Sí, en una convertida | La frase con la que Chispa presenta la idea. **Su presencia es lo que marca la lección como convertida** |
| `intro.con` | Sí, en una convertida | El vecino que se asoma en la presentación: «Hoy te toca con Doña Lupe». Es también lo que el mapa enseña en la ficha de la lección |
| `cierre` | No | El vecino que acompaña a Chispa al terminar (`lab/juegos.html:633-639`) |
| `cierre.si` | Sí, si hay `titulo` o `logro` | El índice, desde 0, del ejercicio que sostiene el logro. **`titulo`, `dice` y `logro` solo se pintan si ese ejercicio se acertó**, a la primera o en el repaso |
| `cierre.otra` | Sí, si hay `logro` | Lo que dice el vecino cuando ese ejercicio no se acertó. Sale sola, sin subtítulo y sin logro |
| `steps` | Sí | En una convertida, de 8 a 12. Sin `write` |
| `min` | Sí | Se revisa al convertir: el mapa lo enseña (`home.js:570`) y el motor lo suma a las estadísticas (`engine.js:268`) |

El título grande del final no cambia: «¡Perfecto!» o «¡Lección completada!» (`lesson.js:1431`). `cierre.titulo` va debajo, como subtítulo. Sin la condición de `cierre.si`, quien falla todo —también en el repaso— terminaría leyendo «Defendiste tu precio sin bajarlo» con un 0%, y aquí no se promete de más.

### 4.2 Lo que puede llevar cualquier ejercicio, viejo o nuevo

| Campo | Qué es |
|---|---|
| `type` | Uno de los nueve de hoy o de los ocho que se añaden |
| `q` | La consigna |
| `sub` | Una aclaración bajo la consigna |
| `quien` | **Quién habla**: `lupe`, `beto`, `vale`, `mau` o `ramiro`. Chispa no va aquí: ella está siempre, en el pie |
| `dice` | Lo que dice al abrir, en su globo. Pide `quien`. **Aquí va lo que hace falta saber para contestar.** Admite asteriscos, como el resto de la lección (`UI.rich`): lo marcado sale **subrayado con puntos**, como «más caro» en la maqueta (`lab/juegos.html:445`), porque el globo ya escribe todo en negrita. La lectura en voz alta no los dice. Solo en el globo de la cabecera o de `L.personaje('globo')`: un juego que pinte `paso.dice` por su cuenta los enseñaría tal cual |
| `siAcierta` | `{ dice, explica, titulo, momento, chispa }` — lo que dice el vecino, lo que explica Chispa (de «tú»), un título propio, el momento del vecino (por defecto, `acierto`) y `chispa: 'dinero'` cuando lo que se logró fue cobrar, cerrar una venta o sacar cuánto te queda |
| `siFalla` | `{ dice, explica, titulo, momento, chispa }` — lo mismo para el fallo; Chispa explica de «nos». El momento por defecto lo pone cada vecino (5.3). `chispa: 'sorpresa'` marca un giro (Mau se esfuma) y **nunca** va en `siAcierta` (6.2) |
| `clave` | `0`, `1` o `2`: cuál de las tres ideas de `concept.keys` enseña este ejercicio |
| `caso` | `true`: este ejercicio enseña lo que cuenta `cas` |
| `dificil` | `true`: la cabecera pinta el aviso «Ejercicio difícil» (`lab/juegos.html:467`). Es adorno: no da puntos |
| `aplica` | `true`: habla del negocio de quien juega. Solo lo lleva el tipo `elige` (4.5) |
| `explain` | El de hoy. **Solo en lecciones sin convertir.** En una convertida no puede quedar: su texto se muda a `explica` —reescrito en la voz de Chispa— o se da de baja en el inventario (7.4) |

Así se dice **quién habla y cómo reacciona**: `quien` y `dice` abren; `siAcierta.dice` y `siFalla.dice` cierran; y el dibujo cambia de momento solo, salvo que el paso pida otro con `momento` (`pilon` de Doña Lupe, `lab/elenco/lupe.js:8`). Vale para **cualquier** tipo: un `quiz` de hoy con `quien: 'beto'` ya sale con Beto.

`clave` y `caso` sirven para tres cosas: el verificador comprueba que las tres ideas y el caso estén cubiertos; `--muestra` imprime cada idea junto a los ejercicios que dicen enseñarla, para leerlo con los ojos; y cuando alguien toca «Ver la idea» desde el pie de ese ejercicio, la hoja se abre con esa idea resaltada.

### 4.3 Los nueve tipos de hoy

| Tipo | Campos | Dónde, en `lesson.js` |
|---|---|---|
| `quiz` | `opts: [{ t, ok, why }]`, una correcta | `lesson.js:659-720` |
| `tf` | `statement`, `ok` (booleano) | `:728-771` |
| `multi` | `opts: [{ t, ok }]` | `:774-838` |
| `order` | `items: [ … ]`, escritos en el orden correcto | `:841-912` |
| `match` | `pairs: [[izquierda, derecha]]`. **Son los pares de la maqueta** | `:915-987` |
| `fill` | `text` con `___`, `bank`, `answer` | `:990-1062` |
| `slider` | `min, max, step, value, unit, best: [a, b], bands: [{ max, label, tone, msg }]` | `:1065-1114` |
| `sim` | `opts: [{ t, ok, effects, why }]` | `:1147-1225` |
| `write` | `sub, ph, minWords, hints` — solo en lecciones sin convertir | `:1228-1288` |

Sus campos no cambian. Lo que cambia para ellos **dentro de una convertida** (las líneas son de `lesson.js`):

| Tipo | Qué cambia |
|---|---|
| `match` | Perdona un par mal unido; al segundo, cuenta como fallo. Los intentos de más bajan a `nota` |
| `slider` | La explicación es el `msg` de la banda en la que cayó (resultado `propio`), así que no lleva `siAcierta.explica` ni `siFalla.explica`. El rango ideal baja a `nota`. La banda buena se escribe de «tú»; las otras, de «nos» |
| `order`, `fill` | Sus títulos con dato («Este es el orden correcto», `:909`; «Así queda la frase», `:1059`) bajan a `nota` |
| `multi` | «Te faltó 1 correcta» (`:824-830`) se vuelve a componer de «nos» |
| `quiz`, `multi`, `sim` | El `why` de una opción con `ok: false` es voz de Chispa cuando fallas: se reescribe de «nos» o hablando de la opción, no de la persona (4.6) |

### 4.4 Los ocho tipos que se añaden

| Tipo | ¿Nuevo o variante? | Campos propios | Botón | Pista |
|---|---|---|---|---|
| `arma` | **Nuevo.** Su pariente es `order`, pero tiene fichas trampa y no tiene huecos fijos | `fichas: [ … ]` en el orden correcto · `trampas: [ … ]` · `tambien: [[ … ]]` otros órdenes que valen | Comprobar | Quita una trampa |
| `numero` | **Variante de `fill`**: el mismo `text` con `___`, pero `answer` es un número y no hay `bank`. Lleva su propio teclado | `text` con un solo `___` · `answer` (número) · `tolera` (cuánto se puede desviar; por defecto, nada) · `ticket: [[concepto, cantidad]]` | Comprobar | — |
| `desliza` | **Nuevo** | `lados: [{ id, t }, { id, t }]` · `cartas: [{ emoji, t, va, why }]` · `segundos` (0 = sin reloj) · `pasa` (aciertos para aprobar; por defecto, todas menos una) · `siSobra` (lo que añade Chispa si se termina antes de que se acabe el reloj) | Sin botón | — |
| `chat` | **Nuevo** | `abre` · `nodos: { inicio: [{ yo, el, va, fin }], … }` · `va` es otro nodo, `'gana'` o `'pierde'` · `fin: { explica, dice, titulo, sello }` en la opción que termina · `siAcierta.sello`, `siFalla.sello` | Sin botón | — |
| `error` | **Nuevo.** Pariente de `quiz`, pero al revés: se busca la que está mal | `frases: [{ t, mal }]`, una sola con `mal: true` · `emoji` de la publicación | Comprobar | Apaga una frase inocente |
| `voz` | **Nuevo** | `frase` con las partes entre corchetes · `oye: [[ … ]]`, las palabras que encienden cada parte | Sin botón | — |
| `regateo` | **Variante de `slider`**: todos sus campos, más el vecino que reacciona en vivo | En cada banda: `momento`, `dice`, `cita` · `cuenta: { de, etiqueta }` o `{ precio, costo, piezas, pieza }` · `boton` | Encendido desde el inicio | — |
| `elige` | **Nuevo.** No estaba en la maqueta: es el que habla de tu negocio (4.5) | `opts: [{ t, eco, guarda }]` · `guarda` (con qué nombre se apunta) | «Listo» | — |

Un ejemplo real de cada uno, con contenido del nivel 1 y en la voz de quien toca. Los ocho pasan las reglas de 4.6: los corrí contra ellas antes de escribirlos aquí.

**`arma` — n1-06, Doña Lupe.** La idea es que la diferencia se tiene que poder notar y nombrar (`js/data/lessons-1.js:415`). Las tres frases de Lupe son las del guion aprobado (`lab/elenco/biblia.json`, `final.guion`: `arma.abre`, `arma.acierto`, `arma.fallo`).

```js
{ type: 'arma', q: 'Contesta a Doña Lupe', clave: 1,
  quien: 'lupe',
  dice: 'Ay, corazón, ¿por qué tu pan está más caro que el de la esquina? Convénceme.',
  fichas: ['Es', 'de', 'masa madre', 'y', 'dura', '3 días'],
  trampas: ['ni modo', 'barato'],
  siAcierta: { dice: '¿Dura tres días? Ándale pues, así sí. Apúntame seis.',
               explica: 'No bajaste el precio: dijiste qué lo hace distinto.' },
  siFalla:   { dice: '¡Ay, no! Con eso no abro el monedero.',
               explica: 'Era «Es de masa madre y dura 3 días». Decimos qué lo hace distinto, sin bajar el precio.' } }
```

**`numero` — n1-05, Beto.** La cuenta servilleta: cuántos, cada cuánto y cuánto (`lessons-1.js:333-334`). La fórmula no hay que traerla aprendida: va en el globo y en el ticket.

```js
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
               explica: 'Eran $2,000: multiplicamos cuántos compran, cada cuánto y cuánto dejan.' } }
```

**No abre el teclado del teléfono.** El hueco es un marcador, no un campo, y debajo va un teclado de once botones de 44 px —del 1 al 9, el 0 y borrar—, como el de un candado. «Comprobar» sigue en el pie, igual que en cualquier otro ejercicio. Con teclado de verdad valen los números, Retroceso e Intro (`L.comprobar()`). Por qué: el teclado de números del iPhone (`inputmode="numeric"`, `lab/juegos.html:473`) no trae tecla para terminar; el pie con «Comprobar» es `position: sticky; bottom: 0` (`css/screens.css:536-538`) dentro de un teléfono de `100dvh` (`css/base.css:110-111`) que no se encoge cuando sale el teclado, y la app empaquetada no trae el complemento de teclado de Capacitor (`package.json:13-22`). Habría que escribir, cerrar el teclado con «Listo» y entonces buscar el botón: la misma fricción por la que hoy se abandona el ejercicio de escribir. De paso desaparecen el zoom de iOS y el salto de la pantalla, y se cumple «todo con toques».

**`desliza` — n1-01, sin vecino.** Sale del ejercicio de las señales (`lessons-1.js:41-49`) y de su «los cumplidos son gratis» (`:39`).

```js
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
  siFalla:   { explica: 'Preguntémonos si le costó dinero, tiempo o esfuerzo. Si no le costó nada, es cumplido.' } }
```

El reloj cuenta solo el tiempo en que la tarjeta está a la vista (`pausa`, 3.3): abrir «La idea completa» a media partida, o cambiar de app, lo detiene. Si se acaba, la barra se queda vacía y se sigue jugando; si se termina antes, el pie añade `siSobra`. Con «reducir movimiento» no hay reloj ni `siSobra`.

**`chat` — n1-02, Mau.** Los tres pasos del radar: la queja, qué hace hoy y cuánto le cuesta (`lessons-1.js:124-132`). Mau escribe en minúsculas y sin acentos, y cierra con ojitos cuando se hace humo.

```js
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
               dice: 'q onda, sigues por ahi? ya no supe en que quedamos', chispa: 'sorpresa' } }
```

**Cada forma de perder se explica sola.** Aquí se pierde por dos caminos que no se parecen: contar la idea y pedir la compra, o preguntar bien y soltar la plática antes del número. Una sola explicación diría algo falso en uno de los dos —la primera versión de este plan lo hacía—, y Chispa explicando algo que no pasó es justo lo que no puede ocurrir. Por eso la opción que termina puede traer su `fin`, que manda sobre `siFalla` (resultado `propio`, 3.4); `siFalla` queda de respaldo, con un texto que valga para cualquier salida. El verificador exige `fin.explica` en cada opción que pierde cuando hay más de una, recorre todas las rutas de `inicio` a cada final e imprime con `--muestra` la plática entera de cada una, con la explicación en la que termina: que sea verdad solo lo puede ver una persona.

El sello de perder lo pinta `chat.js` con dos palomitas azules delante —en el chat que todo mundo conoce, azul es «visto»—, y el de ganar, con un globito verde, nunca con palomitas (`biblia.json`, los vetos sobre Mau y la nota 5).

**`error` — n1-07, Vale.** Una apuesta sin número no se puede probar (`lessons-1.js:502`).

```js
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
               explica: 'Era «cuando les guste mucho»: sin un número no sabemos si acertamos.' } }
```

**`voz` — n1-04, Beto.** La frase es la del ejercicio de completar de hoy (`lessons-1.js:282-286`). No lleva `siFalla`: aquí no se falla.

```js
{ type: 'voz', q: 'Dile a Beto a quién le vendes', clave: 1,
  quien: 'beto',
  dice: '¿Qué crees? Yo decía «le vendo a todo el mundo». Ahora dime la tuya.',
  frase: 'Le vendo a [dueños de perros grandes] que necesitan [placas que no se borren], y los encuentro en [grupos de adiestramiento].',
  oye: [['perros'], ['placas'], ['adiestramiento', 'grupos']],
  siAcierta: { dice: '¡De rechupete! A esa gente sí sé dónde encontrarla.',
               explica: 'Dijiste a quién, qué necesita y dónde está. Con eso ya puedes salir a buscar.' } }
```

**`regateo` — n1-07, Don Ramiro.** La señal que sirve es la que cuesta algo, y la primera de la lista es un anticipo (`lessons-1.js:527`, `:533`; el caso entero, `:507`). Don Ramiro hace de lo que es: compra por mayoreo, cuenta en docenas, cuida su dinero y solo suelta a cambio de algo (`lab/elenco/datos.js:97`, `:101`). Habla de usted, y el «je» es suyo.

```js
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
  ] }
```

En `regateo`, cada banda trae lo que dice el vecino mientras mueves (`dice`), lo que dice al cerrar (`cita`), con qué momento te mira (`momento`) y lo que explica Chispa (`msg`, el campo de hoy). Hasta que alguien mueve el deslizador se ve la frase de apertura y el vecino en reposo. Al proponer, si la banda es la buena el vecino pasa a `acierto`; si no, se queda en el momento de su banda. `{valor}` y `{cuenta}` los pone el juego y solo valen dentro de `msg`. Nace con «−» y «+» de 44 px y con un pulgar de 44 px en su hoja: se juega sin arrastrar.

**Lo que este regateo no es.** El que aprobaste en la maqueta es de precio: mueves el descuento, ves cuánto te queda y hay un punto justo (`lab/juegos.html:1014-1040`). Ese sale con `cuenta: { precio: 50, costo: 30, piezas: 50, pieza: 'frasco' }` y **no aparece en el nivel 1**, que no habla de descuentos: llegará con el nivel de ventas. En el piloto, el regateo es la misma mecánica con otro contenido. La primera versión de este plan lo ponía en n1-05 con Don Ramiro haciendo de asesor de mercado («¿cuánto dice usted que se lleva?»): cumplía la letra de su voz y no su personaje, así que en n1-05 ese paso se queda como el `slider` de hoy, con Beto.

### 4.5 El ejercicio que habla de tu negocio: `elige`

La primera versión de este plan lo resolvía con cualquier tipo marcado `aplica: true`, y su ejemplo era un quiz con las mismas opciones para todo el mundo y el nombre de tu producto metido en la pregunta. Eso tiene una respuesta «correcta» sobre **tu** negocio sin que la app sepa nada de él, y fallarla cuesta una vida. Es justo lo que el propio código evita prometer (`home.js:577-583`).

`elige` es otra cosa: **una elección sin respuesta mala**. Se registra con `sinVida` y `sinNota`, como `voz`: nunca falla, nunca regresa, no entra en la nota ni en el divisor de los puntos. Y lo que eliges se guarda.

```js
{ type: 'elige', aplica: true,
  q: '¿Con qué te vas a distinguir?',
  sub: 'Piensa en lo tuyo: {productoCorto}. Aquí no hay respuesta mala.',
  opts: [
    { t: 'Entrego más rápido',                eco: 'Rapidez. Ahora ponle número: ¿en cuántas horas o días?' },
    { t: 'Doy una garantía clara',            eco: 'Garantía. Dila con plazo, para que se pueda comprobar.' },
    { t: 'Atiendo a un solo tipo de cliente', eco: 'Especialización. Mientras más preciso el cliente, más se nota.' },
    { t: 'Todavía no lo sé',                  eco: 'Se vale. La misión de hoy es para encontrarlo.', guarda: false }
  ],
  guarda: 'Mi diferencia',
  siAcierta: { titulo: 'Anotado' } }
```

Es el paso de n1-06 que sustituye a «escribe tu diferencia en una frase verificable» (`lessons-1.js:466-470`). Se lee «Piensa en lo tuyo: velas aromáticas hechas a mano.», «…: servicio de limpieza de oficinas.» o, si todavía no hay negocio, «…: lo que vendes.». La ficha va **detrás de dos puntos** y no detrás de «en»: «Piensa en {productoCorto}» —que es el giro del panel «Explicar mi error» (`lesson.js:339`) y el que traía la primera versión— se queda sin artículo con una oferta en singular («Piensa en servicio de limpieza de oficinas.»). Lo vio el revisor jugándola con `&negocio=singular`.

| | |
|---|---|
| **Qué se guarda** | Al elegir una opción, la lección llama a `Venture.recordDecision('leccion:n1-06', 'Entrego más rápido', { label: 'Mi diferencia', from: 'leccion' })`: la misma puerta por la que hoy entra la reflexión del final (`lesson.js:1574-1576`). Una opción con `guarda: false` no apunta nada |
| **Qué se ve** | El pie, con el título del paso («Anotado»), el `eco` de la opción —es Chispa, de «tú»— y, si se guardó, «Guardado en tu emprendimiento» |
| **Quién guarda** | La lección, no el juego: el juego devuelve `guarda` en su resultado (3.4) y no sabe qué es `Venture` |
| **Qué no hace** | No rellena la misión de después. Sería tocar `mission.js`, y queda fuera (sección 11) |

Tres reglas para las fichas del negocio:

1. **Fichas permitidas:** `{negocio}`, `{producto}`, `{productoCorto}`, `{cliente}`, `{clienteCorto}`, `{tuCliente}`, `{unidad}` y `{unidades}` (son parte de `TOKENS`, `personalize.js:36-38`). **`{tuProducto}` no**: escribe siempre «tus » delante (`venture.js:913`), y con una oferta en singular se lee «tus servicio de limpieza».
2. **Una ficha nunca es el sujeto de un verbo ni lleva un adjetivo pegado.** El cliente puede ser «una mamá joven» o «dueños de taller» (`personalize.js:313-314`), y el producto, singular o plural. Va detrás de «en», «de», «para», «con» o de dos puntos. **Para el producto, mejor los dos puntos**: detrás de una preposición, una oferta en singular se queda sin artículo. El verificador no lo atrapa: se lee con `--muestra`, que la escribe también en singular.
3. **Solo en `elige`**, en `q`, `sub`, `t` y `eco`. Una llave suelta en cualquier otro ejercicio es un fallo del verificador. La excepción son `{valor}` y `{cuenta}`, que no son del negocio sino del `regateo`, y solo valen en el `msg` de sus bandas.

### 4.6 Las reglas de voz (las comprueba el verificador)

| Quién | Solo suyas | Cómo habla |
|---|---|---|
| **Chispa** | «¡Chispas!», «Va de nuez», «¿Y cuánto te queda?» | Si aciertas, de «tú»; si fallas, de «nos». Nunca «te equivocaste», «fallaste», «incorrecto» ni «mal hecho» |
| **Doña Lupe** | «Ay, corazón», «¡Ah, caray!», «Ándale pues», «¿Y mi pilón?», «¿Cuánto es lo menos?» | — |
| **Beto** | «¿Qué crees?», «¡Órale!», «¡De rechupete!», «En conchas son…» | — |
| **Vale** | «Literal», «Me muero», «¡No manches!» | — |
| **Mau** | «info?», «ahorita te aviso», «va va» | En minúsculas, sin acentos, sin «¿» ni «¡». El único que puede cerrar con 👀 |
| **Don Ramiro** | «je», «A ver, a ver…», «¡Épale!», «Ni usted ni yo», «¿Y por docena?» | De usted: nunca «tú», «te», «ti», «tu», «tus» ni «contigo», **ni un verbo tuteado**, que es por donde se cuela: «quieres», «tienes», «puedes», «sabes», «vas», «dices», «haces», «mira», «oye», «dime», «fíjate». Y su «je» no va en nada que se diga cuando se pierde fuera de una banda de `regateo`: ni en un `siFalla.dice`, ni en el `fin.dice` de una salida del `chat` que pierde, ni en `cierre.otra` (lo que dice cuando el logro no se ganó). Ahí se lee como burla |

Salen de las muletillas de cada quien (`lab/elenco/datos.js:18`, `:37`, `:56`, `:75`, `:94`, `:119`), de sus frases de sorpresa (`:30`, `:49`, `:106`, `:132`) y de la biblia: una interjección por personaje y el «je» solo de Don Ramiro.

**«Si fallas, habla de nos» se vigila en todo lo que se lee al fallar**, no solo en cuatro expresiones. En una lección convertida, estos cuatro sitios son voz de Chispa cuando fallas: `siFalla.explica`, el `msg` de una banda que no es la buena, el `fin.explica` de una salida que pierde, y el `why` de una opción con `ok: false` (se lee en «Explicar mi error», junto a Chispa con cara de explicar: `lesson.js:296-323`). En ninguno puede haber segunda persona:

- «tú», «te», «ti», «tu», «tus», «contigo»;
- pretéritos en -aste y en -iste («gastaste», «tiraste», «elegiste»);
- los presentes más comunes: «tienes», «quieres», «puedes», «sabes», «haces», «vas», «necesitas», «vendes», «cobras», «hablas»;
- un imperativo abriendo frase: «Revisa», «Mira», «Piensa», «Recuerda», «Fíjate», «Pregúntale», «Intenta», «Busca».

Y el verificador avisa —sin fallar— cuando un `siFalla.explica` no trae ni un «nos» ni un verbo en -mos.

El nivel 1 trae hoy varios `why` que esta red atrapa, y que además regañan: «Gastaste tu capital antes de saber si alguien lo quiere. Es el error más caro y más común» (`lessons-1.js:55`), «Tiraste tu ventaja a la basura» (`:210`), «Olvidaste la frecuencia» (`:349`), «Revisa la multiplicación» (`:351`). **Quien convierte una lección los reescribe** hablando de la opción, no de la persona: «Así se gasta el capital antes de saber si alguien lo quiere». Una red de palabras no es un corrector: lo que no atrape lo lee quien junta el nivel, con `--muestra`, que imprime seguidas todas las frases de fallo de la lección.

**Nadie asume el género de quien juega.** Tres redes, de la más fina a la más gruesa:

- **Prohibidas siempre:** mijo, mija, mijito, mijita, tranquilo, tranquila, bienvenido, bienvenida, campeón, campeona y «dueño de negocio». «Mijo», «Tranquilo» y «dueño de negocio» son las tres que la biblia mandó quitar de la maqueta.
- **Prohibidas cuando llaman a quien juega** —entre comas, o pegadas a un signo—: amigo, amiga, jefe, jefa, güero, güera, señor, señora, señorita. «A tus amigos les parece buena idea» habla de otros y pasa; «¿qué va a llevar, jefa?» no.
- **Por patrón:** «eres», «estás», «te sientes», «te ves», «te vuelves», «te quedas», «andas», «serás», «estarás», **«ser» o «soy»**, seguidos —con hasta dos palabras en medio: un artículo, un «muy», un adverbio en -mente— de un adjetivo en -o o -a: participios (-ado, -ada, -ido, -ida), -oso, -osa, -or, -ora, y una lista corta (listo, solo, seguro, nuevo, bueno, experto, productivo, favorito, distinto, conocido, único…).

Las excepciones se escriben a mano en el verificador, una por una, para que se vean en el diff. Y ojo con el «nos» de Chispa: «lo que nos hace distintos» también asume. Se escribe hablando de la cosa, no de nosotros: «lo que lo hace distinto».

El verificador lista hoy **doce** en las lecciones sin convertir (`node tools/check-lecciones.js`; ahí solo las lista, no falla). **Seis son del nivel 1.** Tres en los ejercicios: «Te sientes productivo» (`lessons-1.js:61`), «Eres muy trabajador» (`:200`) y «Te vuelves conocido» (`:295`). Dos en el concepto, que se quedan a la vista en «La idea completa»: «ser el favorito de 500 personas» (`:249`) y «ser claramente distinto» (`:411`). Y «Soy el único…», el ejemplo del ejercicio de escribir de n1-06, que se va con ese ejercicio al convertirla. Se corrigen en la tanda D; para las dos del concepto propongo «ser la opción favorita de 500 personas» y «marcar una diferencia clara en algo que a tu cliente le importa». **Las otras seis son de los niveles 3 a 6** —dos «tranquilo» (n3-05, n5-07), «soy emprendedor» (n4-02), «te vuelves conocido» (n4-03), «ser creador de contenido» y «una bienvenida» (n6-02)— y se miran al convertir cada nivel. Alguna no llama a quien juega («Nadie se queda por una bienvenida» habla de un saludo): esa va a la lista de excepciones del verificador, a mano, en vez de reescribirse.

**Límites de palabras:**

| Campo | Límite | De dónde sale |
|---|---|---|
| `intro.frase` | 6 a 18 | «Una pantalla y una frase» |
| `q` | 14 | La más larga de la maqueta tiene 7 |
| `sub` | 14 | Sin tope, la consigna de 26 palabras de hoy (`lessons-1.js:347`) se mudaría entera aquí |
| `dice` (globo), `abre` | 20 | La más larga del guion tiene 16 (`numero.abre`). El escenario largo de un ejercicio va aquí |
| `siAcierta.dice`, `siFalla.dice`, `fin.dice`, `cita`, `dice` de banda, `cierre.dice`, `cierre.otra` | 14 | En el guion ninguna pasa de 11 |
| `explica`, `msg`, `fin.explica` | 26 | La más larga de la maqueta tiene 22 (`lab/juegos.html:1039`) |
| `eco`, `siSobra`, `cierre.logro` | 14 | |
| `titulo`, `sello` | 6 y 8 | |
| `why` | 22 en opciones; 10 en una carta | |
| Opción de `quiz`, `multi`, `sim` o `elige` | 12 | Hoy hay opciones de 17 y 18 (`lessons-1.js:118`, `:514`) |
| `statement` de `tf` | 16 | |
| Elemento de `order` | 9 | |
| Cada lado de un par de `match` | 8; de 3 a 5 pares | |
| Ficha del `bank` de `fill` | 6 | |
| Ficha de `arma` | 3, y 10 fichas contando trampas | Tienen que caber en dos renglones |
| Carta de `desliza` | 8; de 4 a 8 cartas | |
| `chat`: `yo` / `el` | 22 / 14; 2 o 3 opciones por nodo; 4 turnos como mucho | La respuesta más larga de la maqueta tiene 20 |
| Frase de `error` | 10; de 3 a 6 frases | |
| `voz.frase` | 22; de 2 a 4 partes | |

Los límites de los tipos de hoy son nuevos en esta versión: sin ellos, una lección convertida podía ser el cuestionario de siempre con dos vecinos pegados, y la pared de texto volvía por las opciones.

### 4.7 Cómo conviven convertidas y sin convertir

| | Sin convertir (niveles 2 a 8, y el 1 hasta la tanda D) | Convertida (tiene `intro`) |
|---|---|---|
| Arranque | Concepto, caso y «aplicado a tu idea» (`lesson.js:42-51`) | Una pantalla: Chispa y la frase |
| Ejercicios | Los de hoy. Si alguno trae `quien`, sale el vecino igual | De 8 a 12, viejos y nuevos mezclados |
| Lo fallado | No regresa | Regresa una vez |
| Puntos por acierto | La fórmula de hoy (`lesson.js:467`) | `xp ÷ ejercicios con nota`, solo a la primera |
| Pie | El de hoy, con su emoji y sus títulos | Chispa, la explicación y la frase del vecino |
| Los pares | Cualquier intento de más es fallo | Se perdona uno |
| Aviso de sin energía | En cada fallo | Una vez |
| Salir sin preguntar | En las dos primeras pantallas (`lesson.js:1384`) | Mientras no se haya contestado nada **ni tocado nada de un juego sin botón** (deslizar, chat, voz): esos no tienen un «Comprobar» que diga que ya se empezó, y con uno de ellos como primer paso la ✕ salía con media partida hecha |
| Final | El de hoy | El de hoy, con el vecino si hay `cierre` |
| **Lo que cambia para las dos** | La lista de la sección 2, «Lo que cambia en las 50 lecciones publicadas», de la a a la j: los huecos de «ordenar» y «completar» son botones; el deslizador tiene «−» y «+» y con el veredicto dado se queda quieto (la barra apagada, que se ve igual que antes, y los dos botones con `aria-disabled`); el altavoz de la consigna mide 44 px y el nombre de la banda se lee mejor; el foco va a la consigna en cada paso, con anillo solo si se usa el teclado (3.6); el aviso de energía no se pierde detrás de otro; el veredicto se anuncia al lector de pantalla; la lectura en voz alta ya no canta la respuesta de «ordenar», de los pares ni de «completar», y dice las opciones en el orden en que se ven y con su letra; «$10.» se lee «10 pesos»; Escape cierra una hoja; y con ratón cambian dos cursores | Lo mismo |

Las dos corren con el mismo `lesson.js` y el mismo contrato. Convertir una lección es escribir su `intro` y sus `steps`; desconvertirla es borrar `intro`.

---

## 5. El elenco dentro de la app

### 5.1 Dónde vive cada cosa

`lab/` no sirve de casa: el service worker no guarda ni sirve nada cuya ruta lleve `/lab/` (`sw.js:239-242`) y `armar-www.js` solo copia lo que nombra `PRECACHE` (`tools/armar-www.js:42-57`). El elenco **se muda**, y el laboratorio pasa a leerlo de su casa nueva. Una sola copia.

| Hoy | Pasa a | Qué cambia por dentro |
|---|---|---|
| `lab/elenco/datos.js` | `js/elenco/datos.js` | Envuelto en un IIFE; publica `window.Elenco`. Gana `gestos` —cómo reacciona cada quien al acertar y al fallar— y las frases de Chispa para el pie |
| `lab/elenco/dibujo.js` | `js/elenco/dibujo.js` | Envuelto; cuelga de `Elenco` sus funciones. `persona()` deja de reventar con un id que no existe |
| `lab/elenco/<id>.js` × 5 | `js/elenco/<id>.js` | Dos líneas de envoltura y `Object.assign(` → `E.viste(`. **El dibujo no se toca** |
| — | `js/elenco/escena.js` (nuevo) | El vecino con su globo, como nodo, y cómo reacciona |
| `lab/elenco/base.css` | `css/elenco/base.css` | Las cuatro animaciones comunes ganan prefijo; entran la escena y el globo |
| `lab/elenco/<id>.css` × 5 | `css/elenco/<id>.css` | Nada, salvo una línea de `vale.css` |
| `lab/elenco/revisa.js` | `tools/check-elenco.js` | Lee de las carpetas nuevas y comprueba tres cosas más (sección 9) |
| `lab/elenco/LEEME.md` | `js/elenco/LEEME.md` | Rutas y la orden de revisión |
| `lab/elenco/biblia.json` | Se queda | Es el acta del panel de diseño; no es código de la app |
| `lab/elenco/index.html` | Se queda | Apunta a las carpetas nuevas (5.5) |

### 5.2 Cómo se envuelve

Hoy son trozos sin envoltura pensados para pegarse uno tras otro (`revisa.js:16`). Cargados tal cual en `index.html` dejarían 23 nombres en `window`: `ELENCO` y `CHISPA` (`datos.js:13`, `:115`) y los 21 de `dibujo.js` (`:7-172`).

```js
/* js/elenco/datos.js */
(function (w) {
  'use strict';
  var ELENCO = { … };     // lo de hoy, sin tocar
  var CHISPA = { … };
  w.Elenco = { ELENCO: ELENCO, CHISPA: CHISPA };
})(window);

/* js/elenco/dibujo.js */
(function (w) {
  'use strict';
  var E = w.Elenco, ELENCO = E.ELENCO;
  …                       // lo de hoy, sin tocar
  E.viste = function (id, datos) { for (var k in datos) ELENCO[id][k] = datos[k]; };
  E.persona = persona; E.DETALLES = DETALLES; E.ANIMOS = ANIMOS;
  E.tono = tono; E.brazo = brazo; E.mano = mano; E.palma = palma; E.flor = flor;
  E.palomita = palomita; E.tache = tache; E.corazon = corazon; E.globo = globo;
  E.OSCURO = OSCURO; E.LINEA = LINEA;
})(window);

/* js/elenco/lupe.js — la primera línea y la última son nuevas; lo de en medio, intacto */
(function (E) { 'use strict';
  var ELENCO = E.ELENCO, DETALLES = E.DETALLES, tono = E.tono, brazo = E.brazo, mano = E.mano,
      palma = E.palma, flor = E.flor, palomita = E.palomita, tache = E.tache, corazon = E.corazon,
      globo = E.globo, OSCURO = E.OSCURO, LINEA = E.LINEA;

  E.viste('lupe', { piel: '#C98A5E', … });        // antes: Object.assign(ELENCO.lupe, { … })
  DETALLES.lupe = function (p, momento) { … };
})(window.Elenco);
```

Esos trece nombres son todos los que usan los cinco personajes entre todos (los conté archivo por archivo: Lupe usa ocho, Beto ocho, Vale nueve, Mau nueve y Don Ramiro siete). La cabecera es la misma para los cinco, así que no hay que pensar cuál necesita cuál. `E.viste` existe para no meter `Object.assign` en la app (`lab/elenco/lupe.js:5`).

`persona()` hoy lanza un `TypeError` si el id no existe (`dibujo.js:173-176`). Pasa a devolver una cadena vacía y avisar en la consola: es la primera defensa; la segunda es que la lección ya no se queda en blanco si un constructor lanza (3.1). Un momento que el personaje no conoce se sigue pintando como reposo (`dibujo.js:176`): eso no rompe nada, pero un «acierto» mal escrito se vería como si el vecino no reaccionara, y por eso lo vigila el verificador.

### 5.3 Lo que ofrece `Elenco`

| | |
|---|---|
| `Elenco.ids()` | `['lupe', 'beto', 'vale', 'mau', 'ramiro']` |
| `Elenco.existe(id)`, `Elenco.nombre(id)` | |
| `Elenco.momentos(id)` | `['reposo', 'acierto', 'fallo', 'sorpresa']` más los suyos (`pilon`, `seva`) |
| `Elenco.persona(id, momento)` | La cadena SVG de hoy (`dibujo.js:172-214`) |
| `Elenco.reaccion(id, acerto)` | `{ momento, gesto }`: cómo reacciona ese vecino **por defecto** al acertar o al fallar |
| `Elenco.gesto(id, momento)` | El gesto que acompaña a un momento pedido a mano (`'brinca'`, `'niega'` o ninguno) |
| `Elenco.nodo(id, momento, ancho)` | El dibujo, ya como nodo |
| `Elenco.escena({ quien, dice, forma })` | `{ node, momento(m, gesto), di(texto), leer() }`. `forma`: `'globo'`, `'solo'` o `'avatar'`. `momento()` repinta al vecino y le pone su gesto; `leer()` devuelve «Doña Lupe dice: …» |
| `Elenco.CHISPA` | Sus datos: los títulos del pie (`hoja.acierto`, `hoja.fallo`) y qué cara le toca en cada momento |

Las seis primeras filas viven en `datos.js` y `dibujo.js` y no necesitan navegador: son las que usa el verificador. `nodo` y `escena` viven en `escena.js`.

**Cómo reacciona cada quien, por defecto** (sale de `gestos`, en los datos):

| | Al acertar | Al fallar |
|---|---|---|
| Doña Lupe | `acierto`, brinca | `fallo`, niega (`lab/juegos.html:742`, `:818`) |
| Beto, Vale, Mau | `acierto`, brinca | `fallo`, sin gesto |
| **Don Ramiro** | `acierto`, brinca | **`seva`, sin gesto** |

Don Ramiro es la excepción a propósito. Su `fallo` es la cara `feliz` (`lab/elenco/ramiro.js:8`) con la frase «Je, je… hasta me dio pena» (`lab/elenco/datos.js:105`) y un brinco de risa (`lab/juegos.html:1039`): está pensado para el regateo en el que le regalaste el precio. En un `quiz` o en un `tf` se leería como burla, que es justo lo que prohíbe la regla 8 del elenco («nunca como furia ni como burla», `lab/elenco/LEEME.md:100`). Fuera del regateo, un fallo con Don Ramiro se ve como «no me convence»: pone la calculadora boca abajo y se hace a un lado. Su `fallo` queda reservado a las bandas de `regateo` que lo pidan, y el verificador no deja escribirle `momento: 'fallo'` en ningún otro sitio.

Con «reducir movimiento» el gesto no se ve (`lab/elenco/base.css:15`) y basta el cambio de pose: el objeto de cada vecino —el monedero, el gorro, el aro, los audífonos, el bigote— está dibujado para leerse quieto (`LEEME.md:97`, `:110`).

`lesson.js` pregunta por `window.Elenco` al pintar, nunca al cargarse. Si no está, el ejercicio sale sin vecino y la lección sigue.

### 5.4 CSS: qué choca y cómo se evita

| Hoy | Problema | Queda |
|---|---|---|
| `@keyframes respira` (`lab/elenco/base.css:5`) | **Choque real**: ya existe en `css/iconos.css:130` y lo usa `.es-destella` (`:124`). El que cargue después deforma al otro | `pj-respira` |
| `@keyframes brinca`, `niega`, `parpadeo` (`base.css:7`, `:9`, `:14`) | Hoy no chocan, pero son nombres de cualquiera | `pj-brinca`, `pj-niega`, `pj-parpadeo` |
| `.parpadea` sin ámbito (`base.css:13`) | Cualquier nodo con esa clase parpadearía | `.pj .parpadea` |
| `animation: parpadeo` en `vale.css:49` | Se queda sin pestañas al renombrar | `pj-parpadeo` |
| El globo | `.speech` no sirve: `.mascot + .speech` le pone el margen pensado para Chispa (`components.css:1031-1039`) | Uno nuevo, `.pj-globo`, con la cola abajo como en la maqueta (`lab/juegos.html:187-195`), y `.pj-escena` |

Las clases de estado sobre el dibujo (`brinca`, `niega`) se quedan como están: van siempre bajo `.pj` (`base.css:6`, `:8`).

### 5.5 El laboratorio sigue usando los mismos archivos

| Archivo | Cambio |
|---|---|
| `lab/juegos.html` | Los seis `<link>` (`:27-32`) y los siete `<script>` (`:663-669`) apuntan a `../css/elenco/` y `../js/elenco/`. Una línea al abrir su IIFE (`:671`): `var persona = Elenco.persona, ELENCO = Elenco.ELENCO, CHISPA = Elenco.CHISPA;`. Lo demás no se toca |
| `lab/elenco/index.html` | Las rutas de las hojas y de los archivos (`:17-19`, `:54`, `:58`), y `window.ELENCO` / `window.persona` pasan a `window.Elenco.ELENCO` / `window.Elenco.persona` (`:69`). El `?t=` que usa para no leer copias viejas (`:52`) se deja solo en `localhost`: fuera de `/lab/` el service worker guardaría una copia por cada visita (`sw.js:294-306`) |

`MOMENTO_VIEJO` (`dibujo.js:29`) se queda en el módulo solo porque la maqueta todavía pide `'normal'` (`lab/juegos.html:760`). Los datos de las lecciones no aceptan los nombres viejos.

Las dos direcciones públicas de la maqueta no cambian.

### 5.6 Qué se da de alta

| Dónde | Qué |
|---|---|
| `index.html`, hojas | Detrás de `css/screens.css` (`index.html:76`): `css/elenco/base.css`, las cinco de personaje y `css/juegos.css`. Siete líneas |
| `index.html`, datos | Detrás de `js/data/kb.js` (`index.html:189`): `datos.js`, `dibujo.js`, los cinco personajes y `escena.js`, en ese orden. Ocho líneas. `escena.js` necesita `UI`, que ya cargó (`index.html:149`) |
| `index.html`, pantallas | Detrás de `js/screens/lesson.js` (`index.html:252`): los ocho juegos. Ocho líneas |
| `sw.js` | Las 23 rutas en `PRECACHE` (`:81-185`) y `VERSION` a `v1.32.0` (`:30`). **Ningún comentario dentro del arreglo puede llevar comilla simple**: los dos lectores sacan las rutas con `'([^']+)'` (`tools/check-precache.js:58`, `tools/armar-www.js:42`) |
| **Las 23, contadas** | Seis hojas del elenco (`css/elenco/base.css` y las cinco de personaje), **una** hoja para el motor y los ocho juegos (`css/juegos.css`), ocho archivos del elenco (`js/elenco/`) y ocho juegos (`js/juegos/`). No hay una hoja por juego: la carpeta `css/juegos/`, que existió durante la tanda B, se juntó en `css/juegos.css` y se borró. Cada archivo más es una línea más que se puede olvidar en una de las dos listas escritas a mano |
| `tools/armar-www.js` | **Nada.** Copia `PRECACHE` y crea `js/elenco/`, `js/juegos/` y `css/elenco/` solo (`:54`) |
| `.github/workflows/ios.yml` | Nada: ya vigila `js/**` y `css/**` (`:28-39`) |

El paquete crece unos 85 KB por el elenco (63 KB de dibujos y 21 KB de hojas) más lo que pesen los juegos. Medido con todo dado de alta: los 23 archivos son 251 KB (84 KB comprimidos), y `lesson.js` pasó de 64 a unos 150 KB. Se acepta para esta entrega (sección 11).

---

## 6. Chispa dentro de la lección

### 6.1 Cuál Chispa

En una lección convertida Chispa ya sale hoy en **seis sitios que no hay que tocar** (6.2): cuatro de `lesson.js`, la ventana de confirmar la salida y el modal de «subiste de rango». Los seis la pintan con `Mascot.svg`. La maqueta la pinta con fotos 3D. Dentro de una lección solo puede haber una.

| | **A · El dibujo de hoy** — recomendado | **B · Las fotos 3D de la maqueta** |
|---|---|---|
| ¿Un solo Chispa en la lección? | Sí, sin tocar nada: esos seis sitios ya son ese | Solo si se cambian los seis: cuatro en `lesson.js`, la ventana de confirmar (`ui.js:269`, que es de toda la app) y el modal de rango (`engine.js:474`, que es del motor) |
| Lo que lleva puesto de tu negocio | Lo conserva: el mandil y la herramienta se pintan dentro del dibujo (`mascot.js:82-105`) | Lo pierde: cada foto es una sola pieza |
| Al entrar y salir de la lección | La misma Chispa que en el mapa, el mentor y el perfil | Cambia de cuerpo al entrar y al salir, y los niveles 2 a 8 siguen con la de antes hasta que se conviertan |
| Archivos | Cero | De cinco a siete `.webp` de 9 a 11 KB, mudadas de `lab/3d/` a `assets/chispa/` y dadas de alta una por una. `check-precache.js` no mira imágenes (`:42`): una que falte no llega al iPhone y nada avisa |
| ¿Se ve como la maqueta? | En todo menos en Chispa | Sí |

**Recomiendo A para esta entrega**, por tres razones: es la única en la que «un solo Chispa» se cumple sin abrir archivos que usa toda la app; no te quita el mandil que tú le pusiste; y las fotos son provisionales —el propio laboratorio las llama así, y a la de Rive «la definitiva» (`lab/js/chispa-vivo.js:15-21`)—, así que cambiarla dos veces dentro de la lección es trabajo que se tira.

**Lo que implica, dicho entero.** Las reglas de la decisión 6 se escribieron mirando las fotos. El dibujo no las cumple solo en cuatro puntos, y esto es lo que se hace con cada uno:

| La regla de la maqueta | Qué pasa con el dibujo | Qué se hace |
|---|---|---|
| «La sorpresa nunca premia», porque la foto se lee como susto | La cara `wow` comparte los ojos con la de celebrar (`mascot.js:39-45`), abre la boca parecido (`:22`, `:25`) y entra con un brinco (`components.css:575`). Al lado de `party` casi no se distingue | **`wow` no se usa dentro de la lección en esta entrega.** Un paso con `chispa: 'sorpresa'` se pinta como cualquier fallo —triste y enseguida explica— y el giro lo cuentan el vecino (Mau se esfuma) y el sello del chat. El campo se queda en los datos, y el verificador sigue prohibiéndolo al acertar, para el día en que `wow` se vea distinta o lleguen las fotos |
| «Nunca dos triste seguidas: al segundo fallo entra directo pensando» (`biblia.json`, `final.personajes`, Chispa, `reaccion_fallo`) | Nada lo impide hoy | Se añade: **con dos fallos seguidos, el segundo entra directo en la cara de explicar.** Con el repaso al final va a haber más fallos seguidos que hoy, y el panel ya avisó de que la tristeza repetida «se acumula y pesa» |
| Hay una foto «explicando» | No hay cara de explicar: `explicando` cae en la neutral (`mascot.js:241`) | Se usa `think` —la mirada arriba y una ceja levantada (`mascot.js:46-52`)—, la misma que ya lleva el panel de error (`lesson.js:298`). En la biblia esa cara es «pensando»: se parece, no es igual |
| «Dinero» es Chispa abrazando su moneda | `money` son los ojos con signo de pesos (`mascot.js:54-59`). Es la imagen que el panel sacó del chiste («ve billetes y se le van los ojos») porque la foto no la enseñaba | Se usa solo donde el paso pide `chispa: 'dinero'`, y solo cuando lo que se logró fue cobrar, cerrar una venta o sacar cuánto te queda. Lo ves antes de decidir |

**Para que lo decidas viéndolo**, la tanda A deja `lab/pie.html`: dos teléfonos lado a lado con el mismo pie —uno con el dibujo, otro con las fotos— y botones para acertar, fallar, fallar dos veces seguidas, cobrar y el giro, con `wow` puesta junto a `party`. No es código de la app: es una maqueta, como `lab/juegos.html`.

**Lo que cuesta cambiar de opinión:** las dos Chispas nuevas de la lección (la presentación y el pie) salen de una sola función de `lesson.js`. Pasar a las fotos después es cambiar esa función y los seis sitios de 6.2, y dar de alta las imágenes. Es una tarde, no un rediseño, y no toca ni el contrato ni un solo juego.

### 6.2 Dónde sale en una lección convertida

| Momento | Cara | Dónde |
|---|---|---|
| La presentación | `happy` | **Nuevo** — `UI.chispaDice` |
| El pie, al acertar | `party`, o `money` si el paso pide `chispa: 'dinero'` | **Nuevo** — donde hoy hay un emoji (`lesson.js:196`) |
| El pie, al fallar | `sad` y, a los 700 ms, `think`. Si es el segundo fallo seguido, `think` desde el principio. `chispa: 'sorpresa'` no cambia la cara (6.1) | **Nuevo** |
| «Explicar mi error» | `think` | `lesson.js:298` — no cambia |
| Se acabó la energía | `think` | `lesson.js:1328` — no cambia |
| ¿Salir de la lección? | `sad` | `lesson.js:1388` → `ui.js:269` — no cambia |
| Lección terminada | `party` | `lesson.js:1429` — no cambia |
| La pregunta de Chispa al terminar | `think` | `lesson.js:1506` — no cambia |
| Subiste de rango | `party` | `engine.js:474` — no cambia |

### 6.3 Las reglas de la hoja de respuesta

| | Si aciertas | Si fallas |
|---|---|---|
| **Cara** | Celebra. La de dinero, cuando lo que lograste fue cobrar o sacar cuánto te queda | Triste 700 ms —lo que dura su gesto (`components.css:573`)— y enseguida la cara de explicar. Al segundo fallo seguido, directo a explicar. Con «reducir movimiento» cambia de cara sin moverse |
| **Título** | De «tú», rotando: «¡Esa la sacaste tú!», «¡Ya prendió!», «¡Así se hace!» | De «nos», rotando: «Va de nuez», «Nos agarró en curva», «Casi la sacamos». **En el repaso solo rotan las dos últimas**: «Va de nuez» promete otra vuelta, y ahí ya no la hay |
| **Texto** | `siAcierta.explica`: le pone nombre a lo que hiciste. «Preguntaste primero» | `siFalla.explica`: la respuesta en una frase, de «nos». Nunca otra pregunta, nunca un regaño |
| **El vecino** | Su frase, en cursiva y con su nombre | Su frase. Aquí nadie es villano: «a mí me pasó igual», no «qué mal» |
| **Sorpresa** | **Nunca** | Solo si el paso lo pide, para un giro. Hoy lo cuenta el vecino, no la cara de Chispa (6.1) |
| **Sonido** | El de acierto y las chispas de hoy (`lesson.js:469-471`) | El de la vida perdida (`engine.js:204`). Si no se pierde vida —repaso, voz, energía sin límite, cero vidas—, `Sound.wrong()`: hoy un fallo así no suena a nada |
| **Botón** | «Continuar», verde | «Entendido», rojo. Encima de él, «Ver la idea» y, si el ejercicio es de opciones, «Explicar mi error» (decisión del director: así están en el código) |

Los seis títulos son los del guion aprobado (`biblia.json`, `final.guion`, `chispa.acierto1` a `chispa.fallo3`). Un paso puede traer el suyo en `siAcierta.titulo` o `siFalla.titulo`.

Los ejercicios de hoy escriben títulos con otro tono —«No era esa» (`lesson.js:710`), «No es así» (`:765`), «Ajusta tu criterio» (`:1109`), «Esa decisión cuesta» (`:1218`)—. **En una lección convertida no se usan**: manda la tabla de arriba. Los que sí dan un dato —«Este es el orden correcto» (`:909`), «Así queda la frase» (`:1059`), los intentos de más de los pares (`:983`), el rango ideal del deslizador (`:1107-1108`)— bajan a ser la primera línea del texto: los cuatro ejercicios pasan a devolver `nota` (tanda A).

El desglose «por qué esa es la correcta» que hoy se abre solo al acertar (`lesson.js:213`, `:359-380`) se queda, pero **plegado**: en una convertida el pie ya lleva a Chispa y la frase del vecino, y abierto se comería media pantalla en cada acierto.

En las lecciones **sin convertir** el pie se queda como está, con su emoji y sus títulos. No se mezcla media regla.

---

## 7. La anatomía de una lección convertida

### 7.1 El recorrido

```
HOY                                        CONVERTIDA
───────────────────────────                ──────────────────────────────────────────────────────
1   concepto   tarjeta, dos párrafos       1      Chispa, una frase y con quién te toca ──► «Leer la idea completa»
2   caso       tarjeta                                                              (concepto + caso + aplicado a tu idea)
3   aplicado   si hay negocio              2–3    entrar      se contestan con la frase de Chispa y el globo del vecino
4–8 cinco ejercicios, el último escribir   4–9    practicar   cada uno enseña una cosa y trae lo que hace falta
9   celebración → misión                   10     tu negocio  `elige`: sin respuesta mala, y se guarda
                                           ··     repaso      lo fallado, una vez, sin costar vida ni dar puntos
                                           fin    celebración (con el vecino, si se lo ganó) → pregunta de Chispa → misión
```

| Qué | Qué le pasa |
|---|---|
| **`concept` y `cas`** | Dejan de ser dos pantallas. Se leen en la hoja **«La idea completa»**, con las mismas tarjetas de hoy (`lesson.js:518-528`, `:574-583`) y su botón de escuchar. Se abre desde la presentación, desde un botón de libro en la barra de arriba, y desde el pie cuando fallas |
| **`apply`** | Deja de ser pantalla. Su párrafo —el que no usa IA (`personalize.js:162-172`)— va al final de esa misma hoja. **No se llama a `exampleAI`.** En el mapa, bajo «Incluye un paso aplicado a tu idea» (`home.js:589`), una convertida enseña la pregunta y el `sub` de su `elige` y no ese párrafo (`home.js:590`), que ya no es un paso |
| **`write`** | No entra (7.4) |
| **La misión** | Mismo botón, mismo id, mismo `dossier`, misma rúbrica (`lesson.js:1486-1491`). Solo la de n1-06 gana un renglón (7.4) |
| **La pregunta de Chispa o la reflexión** | Intacta: una u otra, nunca las dos (`lesson.js:1463-1469`) |
| **El anuncio** | Intacto y en su sitio (`lesson.js:1477-1483`) |
| **Las pistas** | Como hoy: el 💡 sale cuando el ejercicio en pantalla sabe descartar algo (`lesson.js:116-123`). De los nuevos, `arma` y `error` |
| **Las vidas** | Un ejercicio cuesta, como mucho, una vida: la primera vez que se falla. El repaso no cobra. Hablar y elegir no cobran. Con energía sin límite, nada cobra (`engine.js:196`). El ritmo, en 7.3 |
| **Sin energía** | El mismo modal y los mismos puntos a la mitad (`lesson.js:1322-1354`, `engine.js:151-158`). Sale una vez por lección |
| **Lo fallado** | Se apunta al fallar. Al llegar al final, los apuntados entran delante de la celebración. Se construyen de nuevo y con otra semilla |
| **La barra** | Avanza un paso por pantalla y nunca retrocede: cuenta también los que están apuntados para el repaso |
| **Los puntos** | `xp ÷ ejercicios con nota` por cada uno que se acierta **a la primera**; al final, `xp` más 15 si no hubo fallos (`lesson.js:1410-1411`). Sin fallos paga lo mismo que hoy: 55, 65 o 75 en el nivel 1. Con fallos, lo mismo que hoy a igual proporción de aciertos |
| **La nota** | Aciertos a la primera entre ejercicios contestados (`lesson.js:1404-1405`). `voz` y `elige` no entran |
| **Racha y monedas** | Como hoy (`lesson.js:1408`, `:1413`) |
| **Salir a media lección** | Como hoy: se pierde la sesión y las vidas gastadas se quedan (`lesson.js:1383-1390`, `engine.js:200-203`). Pregunta antes de salir en cuanto hay una respuesta dada, o en cuanto se ha tocado algo de un juego sin botón (4.7) |
| **«N ejercicios» en el mapa** | Sale solo: son los de `steps` (`home.js:572`), sin contar repasos |

### 7.2 Enseñar antes de preguntar

Hoy la lección enseña en dos tarjetas y después pregunta. Si las tarjetas pasan a una hoja que nadie está obligado a abrir, **la lección examina antes de enseñar**, a menos que el plan diga cómo enseña. El tipo de ejercicio no lo arregla: el quiz que hoy abre n1-05 (`lessons-1.js:347`) es «de reconocer» y pide la fórmula que solo está en el concepto (`:334`). Quien no abra la hoja lo falla por algo que nadie le dijo, y pierde una vida.

Cinco reglas. Las tres primeras las comprueba el verificador; las otras dos, una persona:

1. **Los dos primeros ejercicios se contestan con lo que hay en pantalla**: la frase de Chispa y el globo del vecino. Sin cuentas ni fórmulas: son de reconocer (`tf`, `quiz`, `match`, `desliza` o `error`) y no llevan «$» ni «×».
2. **Las tres ideas clave y el caso están cubiertos.** Cada una de las tres `keys` (por ejemplo `lessons-1.js:177-179`, `:252-254`, `:337-339`) tiene al menos un ejercicio que la enseña (`clave`), y al menos uno enseña lo que cuenta el caso (`caso`).
3. **El veredicto enseña.** `explica` le pone nombre a la idea, acierte o falle. Ahí se muda lo que hoy dice `explain`, y por eso en una convertida no pueden convivir los dos.
4. **Lo que hace falta para contestar va en el ejercicio**: en el globo (`dice`, 20 palabras) o en el `ticket`. Un ejercicio que pide una cuenta trae los números y la operación a la vista (el `numero` de 4.4).
5. **Si fallas, la idea está a un toque**: «Ver la idea» abre la hoja con esa idea resaltada.

Que de verdad se pueda contestar sin abrir la hoja solo lo ve una persona jugando. Para eso hay un recorrido (el 8 de la sección 10: una lección de usuario nuevo, sin abrir la hoja), `--muestra` imprime cada idea junto a los ejercicios que dicen enseñarla, y la primera lección la juegas tú antes de que se escriban las otras seis.

### 7.3 Las vidas: la regla de hoy, otro ritmo

Hoy una lección tiene como mucho cuatro ejercicios que pueden fallar —el de escribir no falla nunca (`lesson.js:1285`)— contra cinco vidas (`js/data/config.js:253-254`): **nadie se queda sin energía en su primera lección**. Una convertida puede tener hasta once (doce menos el `elige`, y uno menos si lleva `voz`); las del nivel 1, con 8 a 10 ejercicios, entre siete y nueve. Quien empieza y falla la mitad puede ver «Se acabó la energía» a media primera lección.

Lo que lo suaviza, sin tocar las vidas: los dos primeros ejercicios se pueden contestar sin haber leído nada (7.2); `elige` y `voz` no cuestan; los pares perdonan un dedo mal puesto; el repaso no cobra; el aviso sale una sola vez; y nunca bloquea: se sigue, con los puntos a la mitad (`engine.js:151-158`).

No lo arreglo cambiando las vidas: la decisión 8 dice que se quedan como están. Pero es una consecuencia de juntar la 3 con la 8, y te la digo entera en la sección 12.

### 7.4 Lo que se hereda y lo que se pierde

«No se tira ni una línea» vale para el concepto y el caso. Para lo demás, alguien tiene que decidir línea por línea, y que quede escrito:

| Qué hay hoy en el nivel 1 | Cuánto | Qué le pasa |
|---|---|---|
| `concept` (título, dos párrafos, tres ideas) y `cas` | 7 y 7 | Enteros, en la hoja «La idea completa» |
| «Aplicado a tu idea» | — | Al final de esa hoja |
| `explain` | 27 | En una convertida dejan de mostrarse, porque cada ejercicio trae sus dos `explica`. Cada uno se muda a un `explica` —reescrito en la voz de Chispa— o se da de baja con su porqué |
| `why` de las opciones | 40, de ellos 29 de opciones malas (más los 6 `msg` de las bandas de los dos deslizadores) | Siguen en los ejercicios que se conservan; los de opciones malas y los de las bandas que no son la buena se reescriben (4.6). Los de un ejercicio que se cambia por un juego pasan a `explica` o a las cartas |
| `write`: la consigna, el ejemplo y las pistas | 7 | Se quitan |

**El inventario.** Cada borrador de lección abre con un comentario que dice qué fue de cada texto heredado:

```js
/* HEREDADO — n1-06
   explain «Competencia = demanda comprobada…»      → paso 2, siFalla.explica
   why     «La guerra de precios la gana…»          → paso 2, reescrito hablando de la opción
   explain «Rapidez, garantía y especialización…»   → paso 5, las cartas de desliza
   write   «Escribe tu diferencia en una frase…»    → paso 10 (elige) y el renglón nuevo de m1-06
   explain «Cuando alguien baja el precio…»         → se quita: ya lo dice el paso 8
*/
```

`check-lecciones.js --archivo` compara el borrador con la lección de hoy del mismo id y falla si un `explain`, un `why` o un `write` no tiene su renglón (lo busca por sus cuatro primeras palabras). Así nada se pierde sin que alguien lo haya decidido, y quien junta el nivel tiene delante las siete listas.

**El ejercicio de escribir.** No entra: la decisión 3 pide ejercicios cortos y nada de paredes de texto, y es el ejercicio que más se abandona a media frase (lo dice el propio código, `lesson.js:1248-1249`). Lo que se pierde, entero:

- **En seis de las siete lecciones, nada que la misión no pida justo después**: n1-01 (`lessons-1.js:65` y `:72-78`), n1-02 (`:144` y `:151-157`), n1-03 (`:220` y `:227-233`), n1-04 (`:302` y `:309-316`), n1-05 (`:381` y `:388-395`) y n1-07 (`:545` y `:552-558`).
- **En n1-06, sí.** El ejercicio pedía «tu diferencia en una frase verificable» (`lessons-1.js:466-470`) y la misión pide investigar a tres competidores y un hueco (`lessons-1.js:473-480`): nadie volvía a pedir la diferencia propia. Se arregla por dos lados: el `elige` de n1-06 pregunta con qué te vas a distinguir y lo guarda (4.5), y **la misión m1-06 gana un renglón**: «Tu diferencia en una frase que se pueda comprobar». Es un cambio de datos: mismo id, mismo `dossier`, misma rúbrica.
- **Lo que de verdad cambia:** hoy no se puede terminar una lección sin escribir al menos tres palabras (`lesson.js:1237`, `:1267`); en una convertida, sí, porque la misión es opcional («Ahora no», `lesson.js:1491`) y la reflexión del final también (`lesson.js:1558-1585`). A cambio, lo que se escribía en ese ejercicio no se guardaba en ningún sitio (`lesson.js:1265-1286`), y lo que eliges en `elige`, sí.

### 7.5 Cómo se arma una lección (lo comprueba el verificador)

- De 8 a 12 ejercicios. Sin `write` y sin `explain`.
- `intro.frase` e `intro.con`.
- Los dos primeros, de reconocer, y sin «$» ni «×».
- Ningún tipo dos veces seguidas ni más de tres veces.
- **Vecino en al menos la mitad de los ejercicios.**
- **Al menos tres ejercicios de tipo nuevo**, sin contar `elige`.
- Exactamente un `elige`, entre los tres últimos.
- Las tres ideas clave y el caso, cubiertos (`clave`, `caso`).
- Cada ejercicio trae sus dos explicaciones, la de «tú» y la de «nos». Las excepciones: en `slider` y `regateo` van en las bandas; en `chat`, además, en cada salida que pierde cuando hay más de una; `voz` y `elige` solo llevan la de acierto.
- Si hay `cierre.logro`: `cierre.si` y `cierre.otra`.

Los dos renglones en negrita son nuevos. Sin ellos una lección «convertida» podía tener un solo juego nuevo y seis ejercicios sin nadie hablando: lo contrario de lo que promete la maqueta («quien te habla es un personaje del barrio, no un párrafo», `lab/juegos.html:396`).

### 7.6 El nivel 1: quién acompaña y qué se estrena

Es el punto de partida de quien escribe cada lección. No te lo pregunto: lo vas a ver jugando (sección 8, tanda D).

| Lección | Te acompaña | Por qué esa persona | Juegos nuevos | De hoy se queda |
|---|---|---|---|---|
| n1-01 Emprender no es tener una idea | **Beto**, y Vale un momento | Beto ya es el del caso: abrió porque los domingos nadie vendía un pastel de última hora (`lessons-1.js:24`). Es el mismo Beto del elenco: atinó al problema y aun así quemó doscientas conchas por vender al tanteo (`lab/elenco/datos.js:36`). Aquí habla de lo primero; sus cuentas llegan en n1-05. Vale, en «si a muchos les gusta, funciona» (`lessons-1.js:36-39`): ella cuenta likes | `desliza`, `error`, `arma` | quiz, tf, sim |
| n1-02 Cómo detectar problemas reales | **Mau**, y Doña Lupe | El chat con Mau es el radar: la queja, qué hace hoy, cuánto le cuesta (`lessons-1.js:124-132`). Doña Lupe sabe a cómo amaneció el jitomate: es quien nota dónde se va el dinero | `chat`, `desliza`, `numero` | match, quiz, order |
| n1-03 Tu ventaja injusta | **Vale** | Borda como le enseñó su abuela: eso es una ventaja y no la nombra (`lab/elenco/datos.js:55`). «Si no la nombras, la desperdicias» (`lessons-1.js:179`) | `arma`, `error`, `desliza` | quiz, sim |
| n1-04 Encontrar a tu cliente ideal | **Mau**, y Beto | Mau pregunta en cinco chats y no compra (`lab/elenco/datos.js:74`): no todo el que pregunta es tu cliente. Beto, el de «le vendía a todo el mundo» | `voz`, `desliza`, `arma` | quiz, sim, fill |
| n1-05 ¿Hay suficientes clientes? | **Beto**, y Don Ramiro | La cuenta servilleta es la libreta de Beto, y aquí quien juega le corrige las cuentas. Don Ramiro compra cada mes y por docena: es la frecuencia en persona (`lessons-1.js:338`) | `numero` (dos), `error` | quiz, slider, order, tf |
| n1-06 Competencia y diferenciación | **Doña Lupe**, y Vale | «¿Por qué más caro que el de la esquina?» es la lección entera. Vale, con un anuncio que dice «excelente calidad», como todos (`lessons-1.js:416`). **Don Ramiro no sale:** su compadre «que se lo deja más barato» es el mismo chiste que la esquina de Lupe, y el panel pidió no juntarlos | `arma`, `error`, `desliza` | quiz, match, sim |
| n1-07 De problema a hipótesis | **Vale**, y Don Ramiro | Los likes no son señal (`lessons-1.js:530`). El anticipo de Don Ramiro, sí (`lessons-1.js:527`) | `error`, `desliza`, `regateo` | quiz, fill, slider |

Todas terminan con su `elige`. La tabla dice qué tipos, no cuántos: cada lección llega a entre 8 y 10 ejercicios repitiendo alguno (nunca dos veces seguidas ni más de tres). Los ocho tipos nuevos salen al menos una vez en el nivel.

**El encargo de cada lección.** Quien la escribe recibe esta fila, las tres ideas clave (están en los datos), la sección 4 y la lección piloto como molde:

| Lección | Qué tiene que saber hacer quien la termina | El tropiezo de siempre | La manía que hace de lección |
|---|---|---|---|
| n1-01 | Distinguir un problema por el que alguien paga de una idea que gusta | Tomar los cumplidos por señal; producir antes de preguntar | Vale canta likes como si fueran ventas |
| n1-02 | Encontrar problemas donde se pierde tiempo, dinero o comodidad, y ponerles número | Contar la idea antes de preguntar | Mau dice «va va» a todo y no compra |
| n1-03 | Nombrar lo que ya tiene y a otros les cuesta | Confundir las ganas con una ventaja | Vale presume lo que cualquiera dice y calla lo que solo ella sabe |
| n1-04 | Elegir a quién venderle primero: qué necesita, dónde está y si puede pagar | «Le vendo a todo el mundo» | El «info?» de Mau: pregunta todo y no aparta nada |
| n1-05 | Estimar su mercado con tres números | Olvidar la frecuencia; contar a quien no puede alcanzar; planear con el 40% | Beto redondea y hornea «por si acaso»; Don Ramiro cuenta en docenas |
| n1-06 | Decir una diferencia que se note y se pueda comprobar, sin bajar el precio | «Mejor calidad»; bajar el precio | Doña Lupe regatea por deporte y amaga con irse a la esquina |
| n1-07 | Escribir su apuesta con cliente, precio, señal y plazo | Señales que no cuestan: likes, «qué bonito» | Don Ramiro no suelta nada sin algo a cambio |

---

## 8. Reparto del trabajo

> **Ojo con los números de línea.** Los que se citan de `js/screens/lesson.js` en las secciones 2, 4.3 y en las tablas de esta sección (por ejemplo `exSlider, :1065-1114` o `qHead, :593-602`) son **de antes de la obra**: de `lesson.js` tal como estaba en `main` (`c9a0c43`). La tanda A lo reescribió y hoy esas funciones están en otro sitio. Para encontrarlas, se buscan por su nombre; para ver el archivo como estaba, `git show c9a0c43:js/screens/lesson.js`.

Cuatro tandas y una puerta. Dentro de cada una, cada agente tiene sus archivos y **nadie más los toca**. Tres archivos tienen un solo dueño en todo el proyecto: `js/screens/lesson.js` (A1, que se queda de guardia hasta que empiece la tanda C), e `index.html` y `sw.js` (C1; después, D2 solo sube `VERSION`).

```
A1 motor de la lección ─┐
                        ├─► PUERTA: banco de pruebas + juego de referencia ─► B × 7 juegos ─► C1 altas ─┐
A2 el elenco ───────────┘                                                                    C2 el mapa ┤
                                                                                                        ├─► D2 nivel 1 en la app
A3 verificador de datos ─► D0 una lección (n1-06) ─► TÚ LA JUEGAS ─► D1 × 6 lecciones ─► TÚ LAS JUEGAS ─┘
A4 la maqueta del pie ───► tu pregunta 1
```

### Tanda A — lo que tiene que existir antes que nada (cuatro agentes a la vez)

**A1 · El motor de la lección**

| Archivo | Qué |
|---|---|
| `js/screens/lesson.js` | Toca. Las dos tablas de abajo |
| `css/juegos.css` | Crea. Solo lo común: el pie convertido, la presentación, los avisos de la cabecera, la hoja de la idea y las tres reglas de tamaño de la sección 2. Lo de cada juego llega en la tanda B |

A1 es el cuello del que cuelgan todos, así que trabaja en dos pasadas. **La primera es lo que necesita la puerta**; la segunda no cambia el contrato y corre mientras la puerta y la tanda B hacen lo suyo.

Primera pasada, por orden de línea (todas las líneas de estas dos tablas son de `js/screens/lesson.js`):

| # | Hoy | Cambio |
|---|---|---|
| 1 | `S`, `:19-30` | Gana `conv`, `turno` (la ficha de identidad de 3.2), `cola`, `repaso`, `escena`, `resueltos`, `fallosSeguidos`, `tapado` y `avisoEnergia` |
| 2 | `buildSequence`, `:42-51` | Con `lesson.intro`: presentación, ejercicios (con las fichas puestas en el `elige`) y final. Sin él, **idéntico a hoy** |
| 3 | `topBar`, `:76-90` | En convertidas, el botón de libro «La idea» |
| 4 | `footer`, `:92-112`, y `setFoot`, `:171-224` | La región `#lesson-anuncio`. En convertidas, Chispa donde está el emoji (`:196`), la frase del vecino, «Ver la idea» y la frase compuesta para el lector de pantalla. Un estado nuevo, sin pie, para los juegos sin botón, y el foco al veredicto cuando llega por `L.resolver` (3.6) |
| 5 | `updateBar`, `:382-396` | Cuenta los apuntados para el repaso; nunca retrocede |
| 6 | `paint`, `:402-443` | Llama a `salir` del paso anterior antes de vaciar; crea la ficha del turno; `case 'intro'`; el `default:` (`:426`) busca en el registro; **el `switch` entero va dentro de un `try`** y, si algo lanza, pinta la tarjeta de «no cargó» (3.1); lleva el foco a la consigna |
| 7 | `next`, `:445-448` | Al llegar al final con apuntados, los mete delante |
| 8 | `enablePrimary`, `:450-456` | No revienta si ya no hay botón (`finish` lo quita, `:1419`) |
| 9 | `onPrimary`, `:458-495` | El juicio sale a una función, `juzgar(res)`, que usan el botón y `L.resolver`: la precedencia de 3.4 (con `propio`), la vida, el sonido, la nota, los puntos, la cola del repaso y `guarda` |
| 10 | `viewConcept`, `viewCase`, `:504-587` | Sus dos tarjetas salen a funciones para usarlas también en la hoja. Las vistas de hoy pintan lo mismo. Nuevas: `viewIntro` y `hojaIdea`, que resalta una idea si el paso trae `clave` |
| 11 | `qHead`, `:593-602` | Pasa a ser la cabecera: avisos → consigna con foco → vecino (el orden de 3.2). `L.personaje` |
| 12 | `readableStep`, `autoRead`, `:616-656` | Si el paso trae `leer`, se usa. Se lee la presentación. `L.lee` y `L.anuncia` |
| 13 | Las seis semillas, `:661`, `:776`, `:871`, `:917`, `:1022`, `:1149` | `hash(…)` pasa a `semilla(step)`, que solo cambia en el repaso |
| 14 | — | **La pausa.** Al abrir la hoja de la idea, la pregunta de salir (`:1385`) o el aviso de energía (`:1327`), y cuando la app pasa a segundo plano, llama a `pausa(true)` del paso en curso; al cerrarse la última capa y volver, `pausa(false)`. `UI.sheet`, `UI.modal` y `UI.confirm` ya avisan al cerrarse (`ui.js:246`, `:188`, `:266-286`) |
| 15 | `exit`, `:1392-1396`, y `finish`, `:1402` | Llaman a `salir` del paso en curso y borran la ficha del turno |
| 16 | Antes de `:1594` | Publica `window.Juegos` |

Segunda pasada:

| # | Hoy | Cambio |
|---|---|---|
| 17 | `exOrder`, `:850-858`, y `exFill`, `:1002-1012` | Los huecos pasan a `<button type="button">` con `aria-label` «Quitar: …» y 44 px (sección 2) |
| 18 | `exSlider`, `:1065-1114` | Gana «−» y «+» de 44 px. En convertidas devuelve el `msg` de su banda como explicación `propio` y el rango ideal como `nota` |
| 19 | `exOrder`, `exMatch`, `exFill` | Devuelven `leer` —hoy la lectura canta la solución de dos y no lee el banco del tercero (sección 11)— y `nota`. En la corrección final de la tanda C también lo devuelven `exQuiz`, `exMulti` y `exSim`: las opciones se leen en el orden en que quedaron pintadas y con su letra, no en el de los datos y numeradas |
| 20 | `exMatch`, `:979` | En convertidas perdona un par mal unido |
| 21 | `exMulti`, `:824-830` | Devuelve cuántas faltaron y sobraron, para componer la frase de «nos» |
| 22 | El pie convertido | Los títulos de 6.3 (en el repaso, sin «Va de nuez»); al segundo fallo seguido, directo a la cara de explicar; el desglose plegado; `Sound.wrong()` cuando el fallo no quita vida, comparando las vidas antes y después (3.5) |
| 23 | El aviso de sin energía, `:490` | Comprueba que la lección siga siendo la misma; en convertidas, una vez |
| 24 | `confirmExit`, `:1383-1390` | En convertidas, sale sin preguntar solo si no se ha contestado nada |
| 25 | `finish`, `:1402-1497` | Redondea los puntos; pinta el `cierre` con su condición (4.1) |

**Lo que A1 no puede mover ni renombrar**, porque hay un verificador mirándolo:

- `function capturaCard`, `function reflectionCard`, `var deChispa`, `var actions` y `hayMomento()` — `tools/check-captura.js:596-611`.
- Toda línea de `lesson.js` que diga «Impulso» tiene que llevar `ImpulsoScreen`, `guinoImpulso` o `energiaIlimitada` — `tools/check-gratis.js:64-69`, `:271-287`.
- `UI.Router.register('lesson'` dentro de `js/screens/` — `tools/check-plan.js:56-65`.
- Los ids `#lesson-body`, `#lesson-foot`, `#foot-primary`, `#hint-btn` y `#lesson-hearts-n` — `lesson.js:35`, `:78-109`; el guion de capturas pulsa `#foot-primary` (`tools/ios-capturas.js:97`).
- **`lesson.js` no nombra ningún tipo nuevo.** Todo sale del registro, y lo que un tipo tiene de especial (no cuesta vida, no da nota) lo dice su registro. No es solo limpieza: `check-captura.js:671-680` exige que cualquier cadena de `lesson.js` que empiece por `cap`, `voz`, `escala`, `desliza`, `completa`, `entiendo`, `sabe` o `mic` exista como clase en `css/captura.css`, y un `'voz'` o un `'desliza'` suelto lo haría fallar. Lee el archivo como texto, así que vale también para lo que vaya entre comillas dentro de un comentario. Las clases nuevas empiezan por `jg-` o `lesson-`.

**A2 · El elenco como módulo**

| Archivo | Qué |
|---|---|
| `js/elenco/datos.js`, `dibujo.js`, `lupe.js`, `beto.js`, `vale.js`, `mau.js`, `ramiro.js` | Crea, mudados y envueltos (5.2). `datos.js` gana `gestos` (5.3) |
| `js/elenco/escena.js` | Crea (5.3) |
| `css/elenco/base.css` y las cinco de personaje | Crea, mudadas (5.4) |
| `tools/check-elenco.js` | Crea, a partir de `revisa.js` |
| `js/elenco/LEEME.md` | Crea, mudado, con las rutas nuevas |
| `lab/juegos.html`, `lab/elenco/index.html` | Toca (5.5) |
| Los quince archivos mudados de `lab/elenco/` (siete `.js`, seis `.css`, `revisa.js` y `LEEME.md`) | Se borran. Se quedan `biblia.json` e `index.html` |

Termina cuando `node tools/check-elenco.js` dice «Todo en orden» y las dos páginas del laboratorio se ven igual que antes, en claro y en oscuro.

**A3 · El verificador de datos**

| Archivo | Qué |
|---|---|
| `tools/check-lecciones.js` | Crea (9.1), con sus modos `--archivo`, `--muestra` y `--prueba` |

Solo necesita las secciones 4 y 9.1 de este plan. Los cinco vecinos y sus momentos los lleva en una tabla escrita a mano —hoy ya están en `lab/elenco/datos.js` y en los cinco archivos de personaje—; cuando exista `js/elenco/`, compara esa tabla contra el elenco de verdad y falla si no coinciden. Termina cuando pasa sobre las 50 lecciones de hoy y cuando `--prueba` acierta: el verificador trae dentro una lección buena, hecha con los ocho ejemplos de la sección 4, y una rota por cada comprobación.

Va en la tanda A y no en la C porque **nadie escribe una lección sin tenerlo**: la primera versión de este plan dejaba a siete autores escribiendo de 56 a 84 ejercicios sin nada que comprobara esquema, voces, género ni límites.

**A4 · La maqueta del pie**

| Archivo | Qué |
|---|---|
| `lab/pie.html` | Crea. Los dos teléfonos de 6.1: el mismo pie con el dibujo y con las fotos |

Usa las hojas de la app, `js/core/mascot.js` y las fotos de `lab/3d/`, y no cambia ninguno. No depende de nadie, y nadie depende de ella salvo tu pregunta 1.

### La puerta — un agente, cuando A1 (primera pasada) y A2 han terminado

A1 y A2 se entienden por las secciones 3 y 5.3, pero hasta aquí nadie los ha visto correr juntos. Antes de que siete agentes construyan encima, uno solo lo comprueba y deja hecho el juego de referencia.

| Archivo | Qué |
|---|---|
| `lab/leccion.html` | Crea. El banco de pruebas |
| `lab/pruebas/ejemplo.js` | Crea. Una lección de prueba con `intro`, ejercicios de hoy, un vecino, un fallo que regresa y un `cierre` |
| `js/juegos/error.js`, `css/juegos/error.css`, `lab/pruebas/error.js` | Crea. El juego de 3.8, de punta a punta. (La hoja pasó a `css/juegos.css` en la tanda C) |

Termina cuando la lección de ejemplo se juega entera con el motor y el elenco de verdad —acertando, fallando, regresando, saliendo a medias— y `error` cumple la lista con la que termina cualquier juego (abajo). Lo que haya echado en falta en `L` o en `Elenco` lo devuelve como peticiones (3.10); cuando están atendidas y la sección 3 al día, **se sueltan los demás juegos**.

**El banco de pruebas.** `lab/leccion.html` abre la app de verdad con cuatro cambios, y ninguno toca un archivo de la app:

1. **Guarda en una copia.** `store.js` lee la clave del guardado una sola vez, al cargarse, de `BRAND.claves.estado` (`store.js:9`; `brand.js:66`, `:158`). El banco carga `brand.js`, cambia esa clave por una suya y copia ahí el estado de verdad; después carga lo demás. Todo lo que la lección gaste o gane en esa página —las vidas (`lesson.js:481`), los puntos, la racha, la lección marcada como hecha (`lesson.js:1407`)— va a la copia, que se rehace en cada visita. **El progreso de quien prueba no se toca.**
2. **Cuelga lo que falte**: el elenco, `css/juegos.css` y el archivo de cada juego, mientras no estén en `index.html`. Un juego no trae hoja propia: su dibujo va dentro de `css/juegos.css`.
3. **Mete la lección.** `?juego=arma` carga `lab/pruebas/arma.js`, una lección de prueba con `level: 0`: `Engine.lessonById` la encuentra (`engine.js:108-111`) y la ruta no (`engine.js:17-20`). `?leccion=n1-06` carga `lab/borradores/n1-06.js` **sustituyendo** a la lección de ese id: `addLessons` solo sabe añadir (`js/data/config.js:508`) y `lessonById` devuelve la primera que encuentra, así que añadida sin más se abriría la de siempre. El banco cambia `addLessons` por una que reemplaza por id mientras carga el borrador, y lo carga detrás de `lessons-8.js` (`index.html:174`), antes de que el motor arme la ruta.
4. **Entra directo** en esa lección.

Dos interruptores más: `&nuevo=1` empieza la copia de cero (cinco vidas y sin negocio: el usuario del primer día) y `&negocio=plural` o `&negocio=singular` le pone un negocio de prueba, para leer el `elige`.

El banco no copia a mano la lista de archivos de `index.html`: la lee cada vez, para no quedarse viejo. Cómo lo monta —un marco propio o reescribiendo su propia página— lo decide quien lo construye; lo que no puede cambiar son los cuatro puntos. Las lecciones de prueba y los borradores **nunca se cargan en la app**: el perfil y el registro enseñan `LESSONS.length` (`js/screens/profile.js:57`, `js/screens/onboarding.js:66`).

**Dónde se abre.** En la PC, con el servidor de siempre: `node serve.js` y `localhost:4321/lab/leccion.html?leccion=n1-06`; ahí el service worker no interviene (`sw.js:225-228`). En el teléfono, en la misma dirección pública de la maqueta cambiando `juegos.html` por `leccion.html?leccion=n1-06`: funciona en cuanto la rama esté mezclada en `main` y publicada —antes no: la página pública sale de `main`—, y el service worker deja pasar todo lo de `/lab/` (`sw.js:239-242`).

**La primera visita después de publicar.** El service worker deja pasar lo de `/lab/`, pero no lo que el banco pide de la app: `../index.html` y, detrás, `js/screens/lesson.js` y los demás salen primero de su caché. Quien tenía la versión anterior instalada abriría el banco con el `lesson.js` viejo —sin registro de juegos— y la lección convertida saldría como si no lo estuviera, justo la vez que el dueño la juega. Por eso el banco, antes de leer el `index.html`, le pide al service worker que se ponga al día y espera **a que el nuevo termine de activarse**, con un tope de ocho segundos; mientras, dice «Poniendo la app al día…». Esperar solo al relevo (`controllerchange`) no basta: probado con Edge y un service worker de verdad, en ese instante el nuevo todavía no ha borrado la caché vieja y sigue entregando el archivo de antes. Sin service worker, en local, sin versión nueva o si la espera vence, el banco sigue como siempre. No se pudo probar en Safari.

### Tanda B — los juegos, uno por archivo (siete agentes a la vez)

Cada agente tiene tres archivos suyos y ninguno compartido. `error` ya está hecho: es el molde. (Las hojas de la columna «Hoja» fueron de esta tanda nada más: en la tanda C se juntaron en `css/juegos.css`, cada una bajo su rótulo, y la carpeta `css/juegos/` se borró.)

| Juego | Código | Hoja | Lección de prueba | Lo delicado |
|---|---|---|---|---|
| `arma` | `js/juegos/arma.js` | `css/juegos/arma.css` | `lab/pruebas/arma.js` | Las fichas son botones, en el banco y en el renglón. La lectura dice las fichas revueltas, nunca la solución |
| `numero` | `js/juegos/numero.js` | `…/numero.css` | `…/numero.js` | **No hay `<input>`.** Un marcador y once botones de 44 px; cada toque se anuncia. Con teclado de verdad: números, Retroceso e Intro. El tope de cifras son las de la respuesta más dos |
| `desliza` | `js/juegos/desliza.js` | `…/desliza.css` | `…/desliza.js` | Dos botones siempre; arrastrar es un extra. `touch-action: pan-y`, no `none` (`lab/juegos.html:274`), o no se puede desplazar la pantalla. El reloj arranca con la primera respuesta, **cuenta solo el tiempo a la vista** (`pausa`) y se apaga en `salir`. **En pausa no se contesta**: ni botones, ni flechas, ni arrastre. Si se acaba no falla nada (decisión del director: sección 12, pregunta 2). Si se termina antes, entrega `siSobra` como `remate`. Cada tarjeta se anuncia y se lee |
| `chat` | `js/juegos/chat.js` | `…/chat.css` | `…/chat.js` | El hilo es `role="log"`. Con `L.quieto()` no hay «escribiendo…». Todos los temporizadores miran `L.activo()`. El contenedor lleva `sin-iconos`. Si la opción que termina trae `fin`, lo entrega con `propio: true`. El sello de perder, con dos palomitas azules; el de ganar, con un globito verde. Cada mensaje de Mau se manda a `L.lee` junto con las opciones que abre |
| `voz` | `js/juegos/voz.js` | `…/voz.css` | `…/voz.js` | Ver abajo |
| `regateo` | `js/juegos/regateo.js` | `…/regateo.css` | `…/regateo.js` | Reutiliza `.range` y `L.util`, con «−» y «+» de 44 px y un pulgar de 44 px en su propia hoja. El vecino cambia de momento solo al cambiar de banda, y ese cambio se anuncia. Entrega la banda con `propio: true` |
| `elige` | `js/juegos/elige.js` | `…/elige.css` | `…/elige.js` | Se registra con `{ sinVida: true, sinNota: true }`. Nunca devuelve `ok: false`. Entrega el `eco` con `propio: true` y lo elegido en `guarda`. No sabe qué es `Venture` |

**`voz`, con cuidado.** Se registra con `{ sinVida: true, sinNota: true }` y solo devuelve acierto o `saltado`.

- Si `Dictado.disponible()` (`dictado.js:73`): un botón de micrófono. Al tocarlo, primero `Speech.stop()` —si no, el micrófono oye a la propia app, que puede estar leyendo el paso (`lesson.js:441-442`)— y luego `Dictado.escuchar` con `onParcial`. Cada parte de la frase se enciende cuando se oye una de sus palabras de `oye`, comparando sin acentos ni mayúsculas. `Dictado` no compara nada por sí solo, y además entrega el texto con mayúscula y punto (`dictado.js:223-231`).
- Si se cierra sin haberlas dicho todas: «Te escuché esto», y tres botones: «Otra vez», «Ya la dije» y «No puedo hablar ahora».
- Si no hay micrófono, no hay permiso, no hay red o el teléfono no sabe escuchar (`dictado.js:147-155`): la frase, «Ya la dije en voz alta» y «No puedo hablar ahora». Sin mensaje de error: nadie tiene la culpa de su teléfono (`js/core/captura.js:570-582`).
- «No puedo hablar ahora» es un botón de 44 px, no el `<span>` de la maqueta (`lab/juegos.html:615`).
- **No se puede quedar «escuchando» para siempre.** Cuando la página se oculta, `Dictado` cancela por su cuenta (`dictado.js:235`) y al cancelar borra los avisos antes de cortar (`:191-201`): el juego no recibe nada. Por eso `voz` devuelve `pausa`: al llamarla la lección, vuelve al estado de reposo con sus tres botones.
- **Cuándo se puede reabrir.** Para cortar una escucha, `voz` usa `Dictado.parar()` y no vuelve a abrir el micrófono hasta recibir `onTexto`: esa es la señal de que la sesión anterior terminó del todo (`dictado.js:203-213`). `cancelar()` solo se usa en `salir` y en `pausa`, y después de un `cancelar()` no se reabre antes de 300 ms. Mirar `Dictado.activo()` no sirve de garantía: tras `cancelar()` ya dice que no (`:75`, `:196`) aunque el `onend` de la sesión vieja todavía no haya llegado (sección 11).
- Antes de `L.resolver()`, `Dictado.cancelar()`: el pie se lee en voz alta (`lesson.js:216`) y, con el micrófono abierto, el teléfono se oiría a sí mismo.

Cada agente termina cuando su lección de prueba se puede jugar acertando, fallando y regresando; en claro y en oscuro; con «reducir movimiento»; solo con el teclado; **sin arrastrar nada**; y cuando su archivo pasa `node tools/check-lecciones.js --archivo lab/pruebas/<tipo>.js`.

### Tanda C — altas, verificador de juegos y el mapa (dos agentes a la vez)

Al empezar la C, `lesson.js` y `css/juegos.css` quedan cerrados: la guardia de A1 terminó.

**Hecha.** Lo que sigue es lo que se encargó; donde el resultado se apartó del encargo, lo dice. Y al final de la tanda, un corrector atendió lo que encontraron los dos revisores (abajo, «La corrección final»).

**C1 · Altas y verificador de juegos**

| Archivo | Qué |
|---|---|
| `css/juegos.css` | Junta detrás de lo común las ocho hojas de `css/juegos/`, cada una bajo su rótulo, y borra la carpeta. Queda **una** hoja: lo común del motor y, detrás, `error`, `arma`, `numero`, `desliza`, `chat`, `voz`, `regateo` y `elige` |
| `index.html` | Las 23 líneas de 5.6: seis hojas del elenco, `css/juegos.css`, ocho archivos del elenco y ocho juegos |
| `sw.js` | Esas 23 rutas en `PRECACHE` y `VERSION` a `v1.32.0`, que es la que se publica: no se vuelve a subir en esta entrega |
| `tools/check-juegos.js` | Crea (9.2) |
| `tools/check-gratis.js` | Añade los ocho juegos a `PANTALLAS_DE_CONTENIDO` (`:64-69`), sin excepciones |
| `README.md` | Los tres verificadores nuevos en la lista (`:573-582`) y en las órdenes (`:640-670`) |
| `tools/armar-www.js` | No se toca. Se corre, para ver que `www/` trae las tres carpetas nuevas |

**C2 · El mapa**

| Archivo | Qué |
|---|---|
| `js/screens/home.js` | Toca. Tres cosas, y las tres duermen mientras ninguna lección tenga `intro` |

1. **La ficha de una lección convertida** (`home.js:551-631`) lleva una marca: «Se juega · con Doña Lupe», a partir de `lesson.intro.con` y `Elenco.nombre()`. Si el elenco no está cargado o el id no existe, dice solo «Se juega».
2. **«Incluye un paso aplicado a tu idea»** (`home.js:584-591`): en una convertida enseña **la pregunta y el `sub`** de su `elige` («¿Con qué te vas a distinguir? Piensa en lo tuyo: velas aromáticas hechas a mano. Aquí no hay respuesta mala.»), pasados por `Personalize.text()`, y no el párrafo viejo. El `sub` va porque es donde está la ficha del negocio: sin él, el bloque «aplicado a tu idea» no lo nombraría. Sale aunque todavía no haya negocio, porque ese paso existe siempre.
3. **Una tarjeta de Chispa, una sola vez**, arriba del mapa, para quien ya tenía hecha alguna lección que ahora se juega: «El nivel 1 ahora se juega. Las mismas lecciones, con los vecinos del barrio. ¿Va de nuez?», con «Jugar la primera» y una ✕. **«Jugar la primera» abre la ficha de la primera lección convertida en el orden de la ruta** —no entra directo a la lección, para que se vean la marca nueva y el aviso de energía, y no va fija a n1-01: con el nivel 1 entero convertido es n1-01, y con convertidas sueltas no manda a una lección que todavía se lee—. Al tocar cualquiera de los dos no vuelve a salir. Es una tarjeta, no una ventana que haya que cerrar. **No le sale a quien empieza:** la primera vez que el mapa se pinta habiendo ya lecciones convertidas, si esa persona no tiene hecha ninguna de ellas se apunta la marca sin enseñar nada; si tiene alguna, ve la tarjeta. Mientras ninguna lección tenga `intro`, no se apunta nada. La marca de «ya la vi» va en `settings`, sin tocar `store.js`: el guardado conserva las claves que no conoce (`store.js:311-326`).

Sin componentes ni hojas nuevas: `UI.chip`, `UI.chispaDice` y `UI.btn` ya existen. Ningún verificador lee `home.js` (lo busqué en `tools/`).

La tanda C termina cuando pasan todos los verificadores de la sección 9 y **las 50 lecciones se juegan igual que antes, salvo la lista de la sección 2** («Lo que cambia en las 50 lecciones publicadas», de la a a la j): ninguna tiene `intro` todavía.

**La corrección final.** Dos revisores intentaron romper la rama —uno las 50 lecciones publicadas, otro n1-06 y los ocho juegos—, y un corrector, único dueño de todos los archivos en esa ronda, atendió lo que encontraron:

| Qué se encontró | Qué se hizo |
|---|---|
| La primera visita al banco después de publicar traía el `lesson.js` viejo de la caché | El banco espera a que el service worker nuevo termine de activarse («La puerta», arriba) |
| La frase del vecino salía dos veces, en el globo y en el pie | El globo se queda con lo que decía (3.5) |
| Con una hoja abierta el foco se quedaba detrás, se podía contestar por debajo y Escape no la cerraba; `desliza` contestaba en pausa | Las hojas de la lección (3.6), Escape en `UI.sheet`, y `desliza` y `chat` no contestan en pausa |
| La lectura decía las opciones en otro orden que la pantalla | Se leen como se ven, con su letra (letra g de la sección 2) |
| «$10.» se leía «10. pesos» | `js/core/speech.js`, una expresión regular (letra h) |
| Con un juego sin botón de primer paso, la ✕ salía sin preguntar a media partida | Pregunta en cuanto se toca algo suyo (4.7) |
| En 568 px de alto no cabían la presentación, el segundo turno del chat ni el deslizador del regateo | Tres bloques `@media (max-height: 640px)` en `css/juegos.css`. Caben a 375 × 568 y a 320 × 568 |
| En 568 px de alto, con el vecino en la cabecera, lo que se toca quedaba debajo del pie (las fichas del `arma` de n1-01, las opciones del `ordenar` de n1-02), y con el veredicto del `chat` el pie tapaba el sello | En una convertida y en una pantalla de 640 px de alto o menos, `lesson.js` (`controlesALaVista`) baja lo justo al pintar el paso para que el juego se vea entero encima del pie sin que su comienzo pase detrás de la barra de arriba; si no cabe, gana el comienzo. El `chat` pide lo mismo para su sello al dar el veredicto (`L.aLaVista`, en cualquier alto). Las 43 de siempre no lo llaman |
| El altavoz del pie y los de las dos hojas no medían 44 px | 44 px **en las convertidas**; en las 50 de hoy no se tocó, porque no está en la lista de la sección 2 |
| La barra apagada del deslizador podía salir atenuada en Safari | `opacity: 1` en el `.range` apagado, dentro de la lección |
| Cuatro textos de n1-06: la consigna del `elige` sin artículo en singular, una regla que no cubría una carta, Vale burlándose al fallar, y dos repeticiones | Los que propuso el revisor, en `lab/borradores/n1-06.js` |
| «más caro» no iba subrayado como en la maqueta | El globo ya admitía el marcado: va con asteriscos en los datos (4.2) |
| El respaldo sin `color-mix` de lo común no era tal | Dentro de `@supports`. Lo de cada juego queda pendiente (sección 11) |
| Un guion esperaba el foco donde ya no va; el banco colgaba una hoja que ya no existe; dos comentarios viejos | Corregidos |

Y cinco cosas que se encontraron y **se aceptan como están**: la lectura que cambia en ordenar, emparejar y completar (letra g), el veredicto anunciado al lector de pantalla (f), los dos cursores (j), que arrancar pida 23 archivos más en esta entrega (sección 11), y que la lista `GANCHOS` de `check-juegos.js` se quede (9.2).

### Tanda D — el nivel 1, empezando por una lección

**D0 · La lección piloto (un autor).** `lab/borradores/n1-06.js`: la que calca la maqueta —Doña Lupe, el «arma», el cierre—. Se puede escribir mientras corre la tanda B (solo necesita la sección 4 y el verificador de A3), pero no está terminada hasta que se juega entera en el banco, y para eso hace falta B. Se entrega pasando `--archivo`, con su inventario (7.4).

**Tú la juegas.** En el banco, con `?leccion=n1-06`, en tu teléfono (sección 12, pregunta 3: contestada), en cuanto esté publicado lo de las tandas A, B y C. Es el momento de decir si el largo, el tono y la mezcla son los que quieres. Lo que cambie se cambia aquí, en una lección.

**D1 · Las otras seis (seis autores a la vez).** `lab/borradores/n1-01.js` a `n1-05.js` y `n1-07.js`, uno por autor. Cada uno recibe su encargo (7.6), la sección 4 y la n1-06 ya aprobada como molde. Cada borrador es el objeto entero de la lección: lo que no cambia, copiado tal cual, más `intro`, `cierre` y los `steps` nuevos, con su inventario delante. Se entrega pasando `--archivo` y jugado en el banco.

**Tú juegas las siete** antes de que entren en la app.

**D2 · Un editor.**

| Archivo | Qué |
|---|---|
| `js/data/lessons-1.js` | Toca, y nadie más lo toca. Junta los siete borradores; lee las voces seguidas con `--muestra` y las unifica; corrige las frases del nivel 1 que asumen género (las seis de 4.6, menos la del ejercicio de escribir, que se va con él); añade el renglón de la misión m1-06 (7.4); ajusta `min` |
| `sw.js` | Solo `VERSION` |
| `lab/borradores/` | Se queda: lleva los guiones del banco (`tools/check-borradores.js` vigila que no se aparte de la app) |

Termina cuando pasan `check-lecciones.js` y los demás verificadores, y ha jugado las siete en la app.

`lessons-1.js` tiene que seguir cargándose sin navegador y sin ningún otro nombre global: `check-gratis.js` lo ejecuta con un `window` de mentira (`:91-95`). **Los datos no llaman a `Elenco` ni a nada: son solo datos.**

### De qué depende cada cosa

| Paso | Necesita | Deja listo para |
|---|---|---|
| A1 (primera pasada) | Nada | La puerta |
| A1 (segunda pasada) | Su primera pasada | C |
| A2 | Nada | La puerta |
| A3 | Nada (las secciones 4 y 9.1) | B, D0 y D1 |
| A4 | Nada | Tu pregunta 1 |
| La puerta | A1 (primera pasada) y A2 | B |
| B (×7) | La puerta y A3 | C y jugar D0 |
| C1 | A (entera) y B | Publicar el motor sin estrenar; D2 |
| C2 | Nada del código; se prueba con C1 | D2 |
| D0 | A3 para escribirse; B para jugarse | Tu visto bueno |
| D1 (×6) | D0 aprobada | Que juegues las siete |
| D2 | C y D1, y tu sí | Publicar el nivel 1 |

### Quién toca qué, tanda por tanda

Ningún archivo aparece dos veces dentro de una misma tanda. Lo comprobé sobre esta tabla.

| Tanda | Agente | Archivos |
|---|---|---|
| A | A1 | `js/screens/lesson.js` · `css/juegos.css` |
| A | A2 | `js/elenco/*` (8) · `css/elenco/*` (6) · `tools/check-elenco.js` · `js/elenco/LEEME.md` · `lab/juegos.html` · `lab/elenco/index.html` · borra 15 de `lab/elenco/` |
| A | A3 | `tools/check-lecciones.js` |
| A | A4 | `lab/pie.html` |
| Puerta | uno | `lab/leccion.html` · `lab/pruebas/ejemplo.js` · `js/juegos/error.js` · `css/juegos/error.css` · `lab/pruebas/error.js` |
| Puerta y B | A1, de guardia | `js/screens/lesson.js` · `css/juegos.css` · la sección 3 de este plan |
| B | siete, uno por juego | `js/juegos/<tipo>.js` · `css/juegos/<tipo>.css` · `lab/pruebas/<tipo>.js` |
| C | C1 | `css/juegos.css` · borra `css/juegos/` · `index.html` · `sw.js` · `tools/check-juegos.js` · `tools/check-gratis.js` · `README.md` |
| C | C2 | `js/screens/home.js` |
| D | D0 | `lab/borradores/n1-06.js` |
| D | D1, seis | `lab/borradores/n1-0X.js`, uno cada uno |
| D | D2 | `js/data/lessons-1.js` · `sw.js` · `tools/check-borradores.js` (los borradores se quedan) |

### Qué se publica y cuándo

| Cuándo | Qué sale | Qué nota la gente |
|---|---|---|
**Una sola publicación, la `v1.32.0`**, con el motor y el nivel 1 juntos. La publicación técnica
intermedia que pedía este plan (el motor solo, después de la tanda C) no salió: `v1.32.0` se quedó
sin publicar mientras se escribía la tanda D, y ya no tiene caso sacar el motor sin lecciones.

| Cuándo | Qué sale | Qué nota la gente |
|---|---|---|
| Después de D2, cuando el dueño haya jugado las siete y el director confirme en git | El motor, el elenco, los ocho juegos y el nivel 1 convertido (siete lecciones), con `v1.32.0` | Todo: quien empieza, juega el nivel 1 con los vecinos; quien ya lo pasó, ve la tarjeta de Chispa y la marca «Se juega · con …» en cada ficha. Las 43 lecciones de los niveles 2 a 8 se juegan igual, salvo la lista de la sección 2, de la a a la j: lo más visible son los «−» y «+» del deslizador; lo demás es de teclado, de lector de pantalla y de lectura en voz alta |

---

## 9. Verificadores

Son tres, y cada uno lo crea un agente distinto: así ninguno se comparte entre tandas. La primera versión de este plan tenía uno solo, lo creaba la tanda C y llegaba después de que el contenido ya estuviera escrito.

### 9.1 `tools/check-lecciones.js` (nuevo, tanda A) — los datos

Ejecuta `config.js` y los ocho archivos de datos en un `window` de mentira, igual que `check-gratis.js` (`:79-123`). No abre navegador y no carga ningún juego.

| # | Qué comprueba | Qué atrapa |
|---|---|---|
| 1 | **Nada de lo que no puede cambiar cambió.** Los 50 ids, su nivel, su orden, su `xp` y el id y el `dossier` de cada misión, contra una tabla escrita a mano en el propio verificador | Que alguien renombre una lección y le borre el progreso a quien ya la hizo. Cambiar la tabla tiene que ser una edición que se vea |
| 2 | **Cada ejercicio es de un tipo que existe y trae sus campos.** Los diecisiete, con sus formas: una sola correcta en `quiz`; tantos `___` como respuestas en `fill`; un solo `___` y un número en `numero`; bandas en orden, y `best` dentro de una banda `ok`, en `slider` y `regateo`; una sola frase mala en `error`; tantos corchetes como entradas en `oye`; un `va` que exista en cada carta de `desliza` | Un campo mal escrito que hoy cae en silencio |
| 3 | **El chat se acaba y se explica.** Todo `va` existe; desde `inicio` se llega a `gana` y a `pierde`; no hay vueltas; cuatro turnos como mucho; y **si hay más de una opción que pierde, cada una trae su `fin.explica`** | Una plática sin salida, o una explicación que no corresponde a lo que pasó |
| 4 | **Los vecinos existen.** `quien` es uno de los cinco; `momento` es uno de los suyos; `dice` no va sin `quien`; a Don Ramiro no se le escribe `momento: 'fallo'` fuera de una banda de `regateo` | El id mal escrito (`dibujo.js:173-176`), el momento mal escrito que se pinta como reposo (`dibujo.js:176`) y Don Ramiro riéndose de un fallo |
| 5 | **Una convertida está bien armada y enseña** (7.5 y 7.2): de 8 a 12; sin `write` ni `explain`; `intro.frase` e `intro.con`; los dos primeros de reconocer y sin «$» ni «×»; ningún tipo dos veces seguidas ni más de tres; vecino en la mitad; tres de tipo nuevo; un `elige` entre los tres últimos; las tres ideas y el caso, cubiertos; las dos explicaciones en cada ejercicio; `concept` y `cas` siguen ahí; `cierre.si` y `cierre.otra` si hay logro | Una lección convertida a medias, o el cuestionario de siempre con dos vecinos pegados |
| 6 | **Las voces** (4.6): el dueño de cada interjección; el usted de Don Ramiro, verbos incluidos; las minúsculas de Mau; **nada de segunda persona en lo que se lee al fallar**; `chispa: 'sorpresa'` nunca al acertar y `chispa: 'dinero'` nunca al fallar | Chispa regañando de «tú» por la puerta de un `why` |
| 7 | **Nadie asume género** (4.6). En las convertidas, en **todo** el texto, también el heredado: `concept`, `cas` y la misión. En las demás, lo cuenta y lo lista sin fallar | Hoy lista doce: seis en el nivel 1 y seis en los niveles 3 a 6 (4.6) |
| 8 | **Límites de palabras** (4.6), también en los campos de los tipos de hoy | La pared de texto que vuelve por la puerta de atrás |
| 9 | **Las fichas.** Las del negocio, solo en `elige` y solo las permitidas (nunca `{tuProducto}`). `{valor}` y `{cuenta}`, solo en el `msg` de una banda de `regateo` | Un `{producto}` suelto en pantalla, o «tus servicio de limpieza» |
| 10 | **El inventario de lo heredado** (solo con `--archivo`, sobre un borrador): cada `explain`, cada `why` y cada `write` de la lección de hoy tiene su renglón | Un texto que desaparece sin que nadie lo haya decidido |

Tres modos:

- `--archivo <ruta>` revisa un archivo suelto: un borrador (`lab/borradores/n1-04.js`) o una lección de prueba (`lab/pruebas/arma.js`).
- `--muestra <id o ruta>` escribe la lección como la leería quien juega, cuatro veces —sin negocio, con un producto en plural, con uno en singular y con cliente—, y agrupa lo que conviene leer junto: cada idea clave con los ejercicios que dicen enseñarla; todas las frases de fallo seguidas; cada ruta del chat, entera, con la explicación en la que termina; y con qué momento reacciona cada vecino.
- `--prueba` se revisa a sí mismo: trae dentro una lección buena, hecha con los ocho ejemplos de la sección 4, y una rota por cada comprobación. Tiene que aprobar la primera y fallar cada una de las otras por su motivo.

### 9.2 `tools/check-juegos.js` (nuevo, tanda C) — el código de los juegos y sus altas

| # | Qué comprueba | Qué atrapa |
|---|---|---|
| 1 | **Cada tipo nuevo tiene su juego.** Existe `js/juegos/<tipo>.js`, llama a `Juegos.registrar('<tipo>'`, e `index.html` lo carga después de `lesson.js`. Y todo tipo que usen los datos tiene quien lo corra | El ejercicio que no carga (3.1) |
| 2 | **Los juegos están limpios.** ES5: sobre el código sin comentarios ni cadenas, busca `=>`, `let` y `const` como declaración, la comilla invertida y `class` seguida de un nombre (`\bclass\s+[A-Za-z_$]`) —no la palabra `class` suelta, que todo juego escribe en `{ class: 'jg-…' }`—. La primera línea es la guarda de 3.1. Cargados en un `window` de mentira no dejan ni un nombre nuevo. No nombran `Engine`, `Store`, `Venture` ni «Impulso» | Un juego que quita vidas, da puntos o guarda por su cuenta |
| 3 | **Solo `voz` y `elige` registran con opciones**, y los dos llevan `sinVida` y `sinNota`. Es una tabla escrita a mano | Un juego que se regala a sí mismo no costar vida |
| 4 | **Todo `jg-` que se escribe está dibujado** en `css/juegos.css`, **o está en la lista `GANCHOS`**; la hoja respeta `prefers-reduced-motion`; y **lo que se toca mide 44 px**: los botones de los juegos y también las piezas de hoy que se arreglaron —el hueco de «ordenar», el de «completar», los «−» y «+» del deslizador, el altavoz de la consigna— y el pulgar del `regateo`. Es el molde de `check-captura.js:663-693` | Una clase sin dibujar, o un botón más chico que un dedo. La primera versión solo medía las clases `jg-`: habría dado verde con el deslizador de 30 px |
| 5 | **Toda imagen que nombren los juegos, el elenco o `lesson.js` existe y está en `PRECACHE`** | El hueco de `check-precache.js:42`, que solo mira `.js` y `.css`. Hoy `lesson.js` no nombra ninguna; es para el día que entren las fotos de Chispa |

**La lista `GANCHOS`.** Nueve clases `jg-` que los juegos escriben y que `css/juegos.css` no viste: nombran una pieza para encontrarla o para leer el código, no para pintarla (el texto de un botón, la cifra dentro de su hueco, los «−» y «+» del `regateo`, que los viste `.lesson-paso`). Son `jg-num__valor`, `jg-lado__t`, `jg-desliza__emo`, `jg-voz`, `jg-voz__parte-t`, `jg-voz__mic-t`, `jg-voz__ya-t`, `jg-regateo__banda-t` y `jg-regateo__paso`, cada una con su porqué escrito al lado. Es una lista cerrada y escrita a mano, como la tabla de la comprobación 3: una clase que se escriba sin estar dibujada ni en la lista falla; una de la lista que ya nadie escriba, falla; y una de la lista que ya esté dibujada, también (sobra). **El director decidió que se queda como está.**

**Cómo mide los 44 px, y `--detalle`.** Para cada cosa que se toca toma sus clases tal como las escribe el código —y cada forma de una que se arma con una condición: `jg-lado--der` y `jg-lado--izq`— y busca en `components.css`, `captura.css`, `screens.css` y `juegos.css` las reglas que le aplican: gana la de más fuerza y, a igual fuerza, la que va después. Mide cuatro veces —sin y con las reglas de dentro de un `@media`, y con solo los antepasados que siempre están o con todos— y vale la peor. `node tools/check-juegos.js --detalle` escribe además cuánto mide cada cosa y qué regla lo decide: es lo que hay que mirar cuando una medida no cuadra.

### 9.3 `tools/check-elenco.js` (el `revisa.js` de hoy, mudado, tanda A)

Conserva todo lo que ya comprueba (`lab/elenco/revisa.js:22-58`) y añade:

- Cargados todos los archivos, en `window` solo hay un nombre nuevo: `Elenco`.
- En `css/elenco/base.css`, toda animación empieza por `pj-` y todo selector por `.pj`.
- Ningún archivo de personaje usa `Object.assign`.

### 9.4 Los que hay que volver a correr

| Verificador | Después de | Por qué |
|---|---|---|
| `check-precache.js` | C y D2 | 23 archivos nuevos en dos listas escritas a mano |
| `check-captura.js` | A1, y cada vez que la guardia toque `lesson.js` | Recorta `lesson.js` por texto (`check-captura.js:596-611`) y revisa sus cadenas (`check-captura.js:671-680`) |
| `check-gratis.js` | A1, C y D2 | Ejecuta `lessons-1.js` (`check-gratis.js:91-95`), recorre la ruta y lee `lesson.js` |
| `check-plan.js` | A1 | Busca la pantalla `lesson` registrada (`:56-65`) |
| `check-elenco.js` | A2, y cada vez que se toque un personaje | |
| `check-lecciones.js` | A3, cada juego con su lección de prueba, cada borrador, y D2 | |
| `check-juegos.js` | C | |
| `node tools/armar-www.js` | C | Que el paquete del iPhone traiga las carpetas nuevas |
| `tools/ios-capturas.js` | **No hace falta ahora** | Fotografía n2-01 (`:96-99`), que no se convierte. Habrá que rehacerlo el día que se convierta el nivel 2 |

Este repositorio no tiene quien los corra solo: van a mano, y los tres nuevos entran en la lista del `README.md`.

---

## 10. Cómo se prueba

En el navegador, con `node serve.js`. Cada recorrido dice qué se tiene que ver.

| # | Recorrido | Qué tiene que pasar |
|---|---|---|
| 1 | **Una convertida, acertando todo** (n1-06) | Una sola pantalla antes de jugar. La barra nunca retrocede. En cada acierto Doña Lupe brinca y su frase sale **una vez**, en el pie; su globo se queda con lo que decía. Chispa celebra y habla de «tú». Al final: «¡Perfecto!», debajo «¡Doña Lupe ya te compró!», el bono de 15 y **65 puntos** (25 + 25 + 15), los mismos que hoy. La pregunta de Chispa y el botón de la misión, en su sitio |
| 2 | **La misma, fallando todo**, también en el repaso | Cada fallo quita una vida, una sola vez. Chispa se pone triste y enseguida explica, de «nos»; **desde el segundo fallo seguido entra directo a explicar**. Los fallados vuelven al final con «Va de nuez» en la cabecera y en otro orden; fallarlos otra vez **no** quita vida, no vuelven más y su título ya no dice «Va de nuez». La lección se termina. Nota: 0%. Sin bono. Doña Lupe dice su frase de `otra`, sin logro. **13 puntos**: los 25 de la lección a la mitad, porque se acabaron las vidas (`engine.js:156`); con energía sin límite, 25 |
| 3 | **La misma, fallando cuatro y acertándolos en el repaso** | Con nueve ejercicios con nota: cinco a la primera valen 14 (25 × 5 ÷ 9) y la lección 25: **39 puntos**. El repaso no suma. Si el «arma» de Lupe fue uno de los recuperados, el cierre sí la celebra |
| 4 | **Quedarse sin vidas** | Con una vida, fallar dos veces. El aviso sale una vez. «Seguir aprendiendo» sigue. El segundo fallo suena, aunque ya no quite nada. Los puntos del final valen la mitad |
| 5 | **Salir a media lección y volver** | Antes de contestar nada, la ✕ sale sin preguntar. Después, pregunta. Con un juego sin botón de primer paso (`?juego=desliza`, `?juego=chat`): sin tocar nada, sale; con una tarjeta mandada —con el botón, con la flecha o arrastrando— o un mensaje enviado, pregunta, y si se dice que no, la partida sigue donde iba. Al volver, la lección empieza de cero y las vidas gastadas siguen gastadas. Si había un reloj o el micrófono abierto, se apagaron: nada suena ni se mueve en el mapa |
| 6 | **Salir y entrar rápido en otra** | Fallar con cero vidas y, antes de un segundo, salir y abrir otra lección: el aviso de energía de la anterior no aparece encima, y ningún temporizador de la anterior toca la nueva |
| 7 | **Una sin convertir** (n2-01, y una que tenga deslizador) | Como hoy: concepto, caso, «aplicado a tu idea» si hay negocio, sus cinco ejercicios con las opciones en el mismo orden de siempre, el emoji en el pie, los mismos puntos. Lo único distinto es la lista de la sección 2, «Lo que cambia en las 50 lecciones publicadas»: (a) los huecos de «ordenar» y de «completar» se pueden quitar con el teclado; (b) el deslizador tiene «−» y «+», y tras el veredicto se cierran ellos y la barra, que apagada se ve igual que antes; (c) el altavoz de la cabecera mide 44 px y el nombre de la banda se lee mejor; (d) el foco va a la consigna en cada paso, con anillo solo si se venía usando el teclado; (e) el aviso de «Se acabó la energía» no se pierde detrás de otra ventana; (f) el lector de pantalla oye el veredicto después de «Comprobar»; (g) la lectura en voz alta no canta la respuesta de ordenar, emparejar ni completar, y dice las opciones de quiz, multi y sim en el orden en que se ven, con su letra; (h) «$10.» se lee «10 pesos»; (i) Escape cierra una hoja; (j) con ratón cambian dos cursores: las filas de «ordenar» y los huecos ya corregidos |
| 8 | **Un usuario nuevo que no abre la hoja** (el banco, con `?leccion=n1-01&nuevo=1`) | Sin negocio, con cinco vidas y sin tocar «La idea completa». Los dos primeros ejercicios se contestan con lo que hay en pantalla. Ningún ejercicio pide algo que no se haya dicho en un globo, en un ticket o en un veredicto anterior. Quien falla hasta cuatro termina con energía. El `elige` se lee bien con «lo que vendes» |
| 9 | **Cada juego, sus bordes** | `arma`: devolver una ficha al banco; usar una pista. `numero`: **no sale el teclado del teléfono**; borrar; vacío no deja comprobar; con teclado de verdad, Intro comprueba. `desliza`: solo con botones; dejar que se acabe el reloj (no pasa nada); terminar antes (Chispa lo dice). `chat`: **todas las rutas**, y cada forma de perder termina en una explicación que es verdad. `regateo`: las tres bandas, solo con «−» y «+». `voz`: con micrófono, negando el permiso, «No puedo hablar ahora», y cambiar de app mientras escucha (al volver no sigue «escuchando»). `elige`: se guarda en el emprendimiento; «Todavía no lo sé» no guarda; nunca quita vida. Pares: un error se perdona, dos no |
| 10 | **La pausa** | En `desliza`, a media partida: abrir «La idea completa», tocar la ✕ y decir que no, y mandar la app al fondo veinte segundos. Al volver, el reloj está donde estaba. Y mientras dura la pausa **no se contesta nada**: con la hoja o con la pregunta de salir delante, ni el tabulador con Intro ni las flechas mandan una tarjeta |
| 11 | **Un juego que truena** | Una lección de prueba con un paso de un tipo que no existe y otro con un dato roto: sale «Este ejercicio no cargó», se sigue, no cuenta en la nota y la lección termina |
| 12 | **Tema oscuro** | Los cinco vecinos se leen (`LEEME.md:94`). El pie verde y el rojo se leen. Ningún texto queda en verde sobre verde |
| 13 | **Movimiento reducido** | Los vecinos no brincan, pero cambian de pose y se entiende. Chispa cambia de cara. No hay reloj ni «escribiendo…». Nada se queda invisible por depender de una animación |
| 14 | **Lector de pantalla** (VoiceOver en un iPhone de verdad, y NVDA) | Al cambiar de ejercicio se oye la consigna. Todo lo que se toca tiene nombre. Al comprobar se oye el veredicto, la explicación y la frase del vecino **una vez: ni dos, ni ninguna**, con botón y sin botón. En `desliza` y `chat` se oye cada tarjeta y cada mensaje. Toda la lección se puede hacer sin arrastrar |
| 15 | **Solo teclado** | Tab recorre el ejercicio y llega al pie. El foco se ve siempre (`css/base.css:42-46`). Una ficha mal puesta en «ordenar» se quita sin ratón. Al abrir «La idea completa» o «Explicar mi error» el foco entra en la hoja y Tab no sale a lo de debajo; Escape la cierra y el foco vuelve al botón que la abrió. Con el aviso de energía encima de una hoja, Escape cierra primero el aviso |
| 16 | **Lectura en voz alta** | Con el altavoz: se lee quién habla y qué dice, la consigna y las opciones, **en el orden en que están en pantalla y con su letra** («Opción A…»). En `arma`, `order` y `match`, lo que se lee no regala la respuesta. Un precio al final de una frase se oye «10 pesos», sin pausa en medio. Con la lectura automática encendida, en el chat se oye cada mensaje nuevo y en `desliza` cada tarjeta |
| 17 | **Sin conexión** (publicado, no en local: en `localhost` el service worker no interviene, `sw.js:225-228`) | Instalar, cortar la red, abrir una convertida: salen los vecinos, se juegan todos los juegos, y `voz` ofrece «Ya la dije» |
| 18 | **En el iPhone**, en Safari y en la app | Lo mismo que el 17 dentro de la app. `numero` no abre teclado y «Comprobar» está a la vista. El `regateo` se mueve con «−» y «+». Y `voz`: si pide permiso, si escucha o si cae a «Ya la dije». Solo se puede saber probándolo |
| 19 | **Pantalla corta** (alto de 568 px; a 375 y a 320 de ancho) | La presentación cabe entera encima de «Empezar»: la frase, quién acompaña, «Escuchar» y «Leer la idea completa». En `chat` las opciones no quedan tapadas, y el segundo turno cabe a 375 de ancho; a 320 el juego lo lleva solo a la vista, con aire debajo. En `regateo`, «−», «+» y el deslizador quedan encima del botón del pie. En `desliza` los dos botones se ven sin desplazar; en `numero` caben el teclado y «Comprobar». Lo que no cabe ni cabrá: con el veredicto del `chat` el pie tapa la plática (por eso la corrección se dice con palabras, 3.9, regla 13) |
| 20 | **El mapa, y quien ya iba adelantado** | La ficha de una convertida dice cuántos ejercicios tiene de verdad, «Se juega · con Doña Lupe» y, bajo «Incluye un paso aplicado a tu idea», la consigna de su `elige`. **Alguien que va por el nivel 3 abre la app después de actualizar**: ve arriba del mapa la tarjeta de Chispa, una vez; «Jugar la primera» abre la ficha de la primera lección convertida de la ruta (n1-01, con el nivel 1 entero convertido); cerrada, no vuelve. Un usuario nuevo no la ve, ni antes ni después de hacer su primera lección |
| 21 | **La primera carga después de publicar** | Con la versión anterior instalada, abrir una vez: ni un error en la consola, y la lección de siempre funciona. A la segunda carga ya están los juegos. **Y el banco, a la primera:** con la versión anterior instalada, abrir `lab/leccion.html?leccion=n1-06` por primera vez: dice «Poniendo la app al día…» un momento y la lección sale convertida, con su presentación. Probado con Edge y un service worker de verdad; falta verlo en el Safari de un iPhone |
| 22 | **El banco no toca el progreso** | Apuntar vidas, puntos y racha en la app. Jugar una lección en el banco, fallando. Volver a la app: todo igual |
| 23 | **El laboratorio** | `lab/juegos.html` y `lab/elenco/index.html` se ven como antes. `lab/pie.html` enseña los dos pies |

---

## 11. Lo que queda fuera, y avisos sueltos

### Fuera de esta entrega

| Qué | Por qué |
|---|---|
| **Los niveles 2 a 8** | Decisión 1. Cada uno es una tanda D. Al convertir n2-01 hay que rehacer el guion de capturas de la App Store (`tools/ios-capturas.js:96-99`) |
| **El regateo de precio de la maqueta** (`lab/juegos.html:1014-1040`) | El motor ya lo sabe correr, pero el nivel 1 no habla de descuentos. Llega con el nivel de ventas. En el piloto sale la misma mecánica con el anticipo de Don Ramiro (4.4) |
| **El combo de los pares y sus emojis** (`lab/juegos.html:845-870`) | Son adorno. Los pares de la app son los de hoy, con un error perdonado. De tres a cinco pares ya se puede: son datos |
| **Que `elige` rellene el primer campo de la misión** | Sería tocar `mission.js`. Lo elegido queda guardado en el emprendimiento; que la misión lo recoja es el siguiente paso natural |
| **Una marca en los nodos del mapa** | Pide dibujo nuevo. La marca en la ficha y la tarjeta de Chispa bastan para que el cambio se note |
| **La cara de sorpresa de Chispa dentro de la lección** | Con el dibujo se confunde con la de celebrar (6.1) |
| **El camino del día, la meta de hoy y el reto «Véndele a Doña Lupe»** (`lab/juegos.html:414-434`) | Son del mapa, no de la lección |
| **Los doce juegos de «Más juegos para después»** (`lab/juegos.html:1092-1105`) | Con el contrato puesto, cada uno es un archivo |
| **Chispa en 3D o en Rive** | `lab/js/chispa-vivo.js` es un componente con `class`: no cabe en la regla de ES5 |
| **Guardar el avance a media lección** | Hoy no existe (`lesson.js:19-30`). Con lecciones del doble de largo va a doler más; es el primer candidato de la siguiente entrega |
| **Una voz distinta por vecino al leer en alto** | Se lee todo con la misma, diciendo quién habla |
| **El pie con las reglas de Chispa en las lecciones sin convertir** | Se convierten, no se maquillan |
| **Quitar la IA de «aplicado a tu idea» en las sin convertir** (`lesson.js:562`) | Solo actúa si alguien la encendió, y desaparece al convertir cada nivel |
| **Qué vende Impulso sin la IA** | No es de este plan |

### Avisos que aparecieron leyendo

- **La lectura en voz alta regala dos respuestas hoy.** Lee los elementos de «ordenar» en su orden correcto (`lesson.js:628-631`, que es justo con lo que compara `:896`) y cada pareja ya unida (`:633`). Y en «completar» nunca lee las palabras: busca `step.words` (`:635`) y el campo se llama `bank` (`:1022`). Se arregla de paso en A1, porque las convertidas usan los tres.
- **El micrófono se puede cerrar solo si se reabre demasiado pronto.** `cancelar()` suelta la sesión (`dictado.js:191-201`), pero el `onend` de la sesión vieja llega después y trabaja sobre las variables del módulo (`:161-166`, `:203-213`): si para entonces ya hay otra abierta, la cierra. Lo leí, no lo probé. No se toca `dictado.js`; `voz` cierra con `parar()`, espera a `onTexto` para reabrir y, tras un `cancelar()`, deja pasar 300 ms.
- **Los permisos del iPhone hablan de otra cosa.** «Para que me cuentes tu negocio hablando» y «para convertir en texto lo que me cuentas» (`ios/App/App/Info.plist:71-74`). No son mentira para «dilo en voz alta», pero conviene reescribirlos en la siguiente versión que subas.
- **Nadie sabe si el iPhone empaquetado puede escuchar.** `dictado.js:32` lo averigua al arrancar y ningún archivo lo confirma. Por eso `voz` está diseñado para no necesitarlo.
- **Nadie ha probado el deslizador en un iPhone sin arrastrar.** El control nativo suele responder solo al pulgar. Por eso los «−» y «+» no son un adorno.
- **Cada `push` a esta rama compila la app de iPhone.** El flujo se dispara en cualquier rama que toque `js/`, `css/` o `index.html` (`.github/workflows/ios.yml:26-39`), en una máquina macOS de hasta 40 minutos (`:57-58`). Con cuatro tandas van a ser muchas. Conviene subir por tanda, no por archivo.
- **Arrancar pide 23 archivos más.** `index.html` carga todo en fila y sin `defer`. Medido por el revisor: 251 KB más (84 KB comprimidos) en cada arranque, aunque hoy ninguna lección los use, y `lesson.js` pasó de 64 a unos 150 KB; en las pruebas sin ventana el arranque no salió más lento. **El director lo acepta para esta entrega.** El día que pese, la salida es la de partir la carga que ya está escrita en `docs/plan-impulso.md` (5.2), o cargar los juegos solo al abrir una lección convertida.
- **Donde no hay `color-mix`, los juegos se ven mal, y dos se rompen.** Safari anterior a 16.2 —el de un iPhone que se quedó en iOS 15— no sabe mezclar colores. Lo común (el pie, la opción corregida) ya va dentro de `@supports` y ahí se queda con el color de siempre. Pero cada juego escribe `color: var(--x-dark); color: color-mix(…var()…);` en la misma regla creyendo que lo primero es el respaldo, y no lo es: una mezcla con `var()` dentro se acepta al leer la hoja y falla al calcularla, así que el texto hereda el color de su padre. En casi todos se sigue leyendo, en tinta. En dos no: el botón del lado derecho de `desliza` (`--jg-der`) y tu mensaje en el `chat` (`.jg-msj--yo`) se quedan **sin fondo, con letra blanca**. Son unas veinticinco declaraciones en siete rótulos de `css/juegos.css`; el molde bueno es el del `regateo`, que sí pregunta con `@supports`. Solo afecta a las convertidas: **hay que hacerlo antes de publicar el nivel 1**, en la tanda D.
- **Un service worker nuevo manda antes de haber limpiado.** Cuando la versión nueva releva a la anterior (`controllerchange`), todavía está activándose: no ha borrado la caché vieja, y lo que se le pida en ese instante sale de ella, porque `caches.match` mira en todas y la vieja va primero (`sw.js`, «Activación» y «Resto»). Dura un segundo. A la app no le afecta —ya explica que la primera carga tras publicar mezcla versiones, y por eso la guarda de 3.1—, pero quien necesite lo recién publicado a la primera, como el banco, tiene que esperar a `activated`.
- **El altavoz del veredicto mide 44 px solo en las convertidas.** En las 50 de hoy sigue en 42 × 32, y el de «Explicar mi error» en 40 de alto: agrandarlos ahí es un cambio a la vista que no está en la lista de la sección 2. Es quitar `.lesson-conv` (y `--conv`) de dos selectores de `css/juegos.css` el día que se quiera.
- **Con el veredicto del `chat`, en una pantalla corta el pie tapa casi toda la plática**: mide más de 220 px. Desde el remate, el juego baja hasta que el sello se ve encima del pie (`L.aLaVista`); lo de antes del sello se ve desplazando.
- **`voz` no mira la pausa al tocar.** Con la pregunta de salir delante, el micrófono de debajo se puede abrir con el teclado. No cuesta nada —`voz` ni falla ni quita vida— y debajo de una hoja ya es inerte.
- **Dos rarezas de la lectura de precios que ya estaban en `main` y siguen:** una coma detrás de un precio se pierde («$25, dos veces» se lee «25 pesos dos veces»), y «$4.5 mil» se lee «4.5 pesos mil». No se tocaron: el encargo era solo el punto final.
- **`check-precache.js` no mira imágenes** (`:42`) ni `armar-www.js` las que pide el código (`:67-73`). Hoy no importa; la comprobación 5 de `check-juegos.js` cierra ese hueco para cuando lleguen las fotos.
- **`{tuProducto}` escribe «tus» aunque la oferta esté en singular** (`venture.js:913`; el comentario de la línea de arriba promete «tu servicio de limpieza»). Aquí solo se evita; arreglarlo es de `venture.js`.
- **Hay un ajuste de «reducir movimiento» que nadie lee.** `settings.reduceMotion` está en el estado (`js/core/store.js:134`) y no aparece en ningún otro archivo de `js/`. El movimiento reducido de hoy sale solo del sistema.
- **Un comentario del estado dice una cosa y el motor escribe otra.** `store.js:80` dice que una lección guarda `stars`; el motor escribe `perfect` (`engine.js:260-266`); el guion de capturas escribe `stars` (`tools/ios-capturas.js:80`). Quien diseñe sobre el comentario se equivoca de campo.
- **La maqueta pide un momento con su nombre viejo** (`lab/juegos.html:760`, `'normal'`). Por eso `MOMENTO_VIEJO` se muda con el elenco.

---

## 12. Lo que solo tú puedes decidir

Eran tres cosas, y las tres tienen ya respuesta. Las dos primeras se aplicaron como se recomendaba para no frenar el trabajo: **el dueño puede cambiarlas cuando juegue**, y aquí queda escrito lo que cuesta cada cambio.

| # | Pregunta | Cómo quedó | Si al jugarla dices lo contrario |
|---|---|---|---|
| 1 | **Dentro de la lección, ¿Chispa dibujada como en el mapa, con el mandil de tu negocio, o la Chispa 3D de la maqueta?** Míralas lado a lado en `lab/pie.html`, con el pie verde y el rojo | **Aplicada la recomendación: la dibujada** (`js/core/mascot.js`), en esta entrega. El dueño puede cambiarla cuando juegue | Se ve como la maqueta, pero Chispa pierde el mandil y cambia de cuerpo al entrar y al salir de la lección. Es una tarde más de trabajo (6.1) |
| 2 | **Si se acaba el tiempo al deslizar tarjetas, ¿pierdes una vida o solo te quedas sin el aplauso de Chispa?** | **Aplicada la recomendación: no se pierde vida.** Si terminas antes, Chispa te lo dice; si no, sigues. El dueño puede cambiarlo cuando juegue | El reloj puede costar una vida. Entonces hace falta un interruptor a la vista, «sin reloj», para quien necesita más tiempo: la app no puede saber si alguien usa lector de pantalla |
| 3 | **¿Dónde quieres jugar la primera lección antes de que se escriban las otras seis: en tu teléfono o en tu PC?** | **Contestada: en su teléfono.** Por eso se publica antes el motor, sin estrenar (sección 8, «Qué se publica y cuándo»): una publicación en la que casi nadie nota nada | — |

**Lo que decidí sin preguntarte, y lo que cuesta.** Nada de esto frena el trabajo; es para que no te lo encuentres después:

| Decidí | Lo que cuesta |
|---|---|
| El ejercicio de escribir sale de las lecciones convertidas | Hoy nadie termina una lección sin escribir tres palabras sobre su negocio; ahora se podrá. En seis de siete, la misión de después pide lo mismo. En la 6 no, y por eso su misión gana un renglón: «Tu diferencia en una frase que se pueda comprobar» (7.4) |
| El ejercicio de tu negocio es de tocar, no tiene respuesta mala y se guarda en tu emprendimiento | No es un juego de la maqueta: es uno nuevo, `elige` (4.5) |
| Las vidas se quedan como están | Con cinco vidas y entre siete y nueve ejercicios que pueden fallar en cada lección del nivel 1, quien empieza puede ver «Se acabó la energía» en su primera lección. No lo bloquea: sigue, con los puntos a la mitad (7.3) |
| Lo fallado regresa, pero no da puntos | Con los mismos aciertos, los mismos puntos que hoy. Si prefieres premiar el repaso, es una línea |
| Los pares perdonan un error | En la maqueta no se fallaban nunca; hoy en la app, cualquier error cuesta una vida. Queda en medio |
| El regateo del nivel 1 no es de precio | El de descuentos que aprobaste llega con el nivel de ventas. Aquí sale su mecánica con otra cosa: cuánto anticipo le pides a Don Ramiro, en la lección 7 |
| Quién te acompaña en cada lección (7.6) | Nada: lo vas a ver jugando, y se cambia en los borradores |
| Con la Chispa dibujada, la cara de sorpresa no se usa dentro de la lección y la de dinero son ojos con signo de pesos | En eso no se ve como la maqueta (6.1) |

Y una que no es pregunta: **«dilo en voz alta» hay que probarlo en tu iPhone**. Nadie más puede.
