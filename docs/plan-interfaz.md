# Plan de la tanda «La calle» — toda la app con cara de videojuego

Versión de destino: **v1.34.0**. Este documento es el plan; en esta tanda no se
tocó código de la app. Está escrito para que cada paquete se pueda hacer sin
leer nada más que este archivo, la maqueta `lab/interfaz-a.html` y los archivos
que el paquete posee.

Segunda pasada: corregido con lo que hallaron dos críticos (diseño y técnica).
Cada hallazgo grave se arregló en su sitio; el resumen está en la sección 8,
«Críticas atendidas».

Fotos de la maqueta que sirven de referencia (fuera del repositorio, en la
carpeta de trabajo de la tanda `scratchpad/I-PLAN/`): `a-camino-tel.png`,
`a-camino-tel-claro.png`, `a-hoja-tel.png`, `a-reto-tel.png`, `a-mision-tel.png`,
`a-mision-paso-tel.png`, `a-mision-revision-tel.png`, `a-mision-premio-tel.png`,
`a-perfil-tel.png`, `a-tienda-tel.png`, `a-camino-compu.png`,
`a-camino-compu-claro.png`, `a-mision-paso-compu.png`, `a-perfil-compu.png`,
`a-camino-tableta.png`, y de la maqueta B `b-camino-tel.png`,
`b-mision-paso-tel.png`, `b-perfil-tel.png`. Si ya no están, se repiten con
`lab/interfaz-a.html?pantalla=<camino|hoja|reto|mision|mision-paso|mision-revision|mision-premio|perfil|tienda>&quieto=1[&tema=claro]`.

---

## 1. Pedido y decisiones

### Lo que pidió el dueño (sus palabras)
> «Combina los tres. Me encantaron! Sigue en esa linea para todas las misiones
> no solo ahi quiero que cambies igual la interfas dejando las ideas principales
> del camino pero quiero que asi toda la app se vea asi mu videojuego»

Antes: «Mas video juego se mas creativo que se vea mas grande igual». Eligió la
maqueta **A, «La calle»** (`lab/interfaz-a.html`) sobre la B, «El tablero»
(`lab/interfaz-b.html`).

### Decisiones del coordinador (no se discuten)
1. **Base = La calle tal como está en la maqueta.** La calle **sube**: se empieza
   abajo y la meta está arriba (hoy el camino baja).
2. **Tres ideas de El tablero se injertan:**
   a. la tarjeta **«Hoy»** con **¡A JUGAR!** siempre a la mano;
   b. en la **misión real**, el vecino pregunta con su propia voz;
   c. **«Vecinos que ya conoces»** en el perfil.
3. **«Toda la app»** = las 17 pantallas de `js/screens/` más el cascarón (barra de
   arriba, barra de pestañas), hojas, ventanas y avisos. **La lección no se
   rediseña**: solo se cuida que lo demás combine con ella y que nada se rompa.
4. Las **10 ideas del camino** (lista abajo) no se pierde ninguna; todo lo que hoy
   se puede hacer se sigue pudiendo hacer.
5. **Sin migración**: `Store`, ids de lecciones, nombres de rutas y progreso
   guardado no cambian.
6. **Tableta y compu**: la interfaz llena la ventana. Se acabó la columna de
   teléfono centrada.
7. Caché a **v1.34.0** (`sw.js`), con los archivos nuevos en `PRECACHE`. Los 16
   revisores (`node tools/check-*.js`) siguen en verde.

### Las 10 ideas del camino que no se pierden (de `scratchpad/UI/mapa-app.md`, c)
| # | idea | dónde queda en La calle |
|---|---|---|
| 1 | Un camino único y ordenado, con UNA parada «de hoy» que salta a la vista | `.ua-calle` con `.ua-parada.is-hoy`, letrero `.ua-letrero-hoy` «¡HOY! con Beto», y al abrir la calle se coloca sola en hoy |
| 2 | Estados legibles: hecho / hoy / abierto / cerrado / opcional; recorrido pintado | `.ua-parada.is-hecho/.is-hoy/.is-abierto/.is-cerrado` + **nuevo** `.is-opcional`; `.ua-huella.is-hecho/.is-va/.is-cerrado` pinta el recorrido |
| 3 | Niveles con nombre, color, avance «4/8» y su resultado | `.ua-placa` «CALLE DESCUBRE · 3/8» con ⓘ que abre la hoja del nivel (`levelSheet`) |
| 4 | Reto real al final de cada nivel, distinto | `.ua-crucero` con semáforo `.ua-semaforo` y disco `.ua-reto` → hoja morada del reto (`bossSheet`) |
| 5 | Misión del día aplicada a SU negocio + meta diaria de XP | tarjeta Hoy `.ua-hoy` (injerto a) con subtítulo de `dailyCard` y barra «20/30 XP»; en ancho, título del panel «MISIÓN DEL DÍA · {negocio}» |
| 6 | Racha, vidas, monedas y XP siempre visibles; tocarlos explica o abre | HUD `.ua-hud` con `.ua-ficha--racha/--vidas/--monedas/--xp/--liga`, mismos destinos que hoy |
| 7 | Es la ruta de SU negocio | la calle **empieza** en «Tu puesto · {negocio}» (`.ua-inicio`, toldo del color del negocio, lleva a `venture`, como la maqueta); `ventureStrip` entero en la hoja del tablero; `.ua-aplica` en el encargo |
| 8 | Retos semanales con premio; Meta final | letrero `.ua-tablero` en la calle («Retos · N de 5», «¡Premio!») que abre la hoja «Tablero del barrio» con `ventureStrip`, `planSemana` y `weeklyStrip` enteros («Reclamar»); regalo de la tarjeta Hoy abre la misma hoja; `.ua-meta-final` «Meta final · Tu local» arriba de todo |
| 9 | La hoja previa: duración, premio, vecino, paso aplicado | hoja del encargo (`.ua-encargo`) con mini escena `.ua-mini`, chips y pie según estado (¡A JUGAR! / REPASAR / Recargar) |
| 10 | Nada encima sin pedirlo; avisos de uno en uno | se conservan tal cual `pedirConsentimientoUnaVez`, el aviso de respaldo de `app.js` y `Anuncios.bloque('ruta')` **al final del DOM de la calle, como hoy**; sin avisos nuevos |

---

## 2. El kit de toda la app

### 2.1 Dónde vive cada cosa (hojas de estilo nuevas)
Todas las hojas nuevas se cargan en `index.html` **después de `css/vj-escena.css`
y antes de `css/juegos.css`**, en este orden:

| hoja nueva | dueño | qué lleva |
|---|---|---|
| `css/vj-app.css` | P1 | cascarón (`#phone` a pantalla completa, HUD, barra de pestañas), vestido de las piezas viejas fuera de la lección, hojas/ventanas/avisos, piezas generales nuevas (incluidas `.ua-renglon`, `.ua-dato`, `.ua-libreta`, `.ua-panel`) |
| `css/calle.css` | P2 | la calle, la tarjeta Hoy, el letrero del tablero, la hoja del encargo y la colocación del panel de compu |
| `css/mision-calle.css` | P3 | la misión real por pasos |
| `css/perfil-calle.css` | P4 | perfil, ajustes, Mi Negocio y Mi emprendimiento |
| `css/pantallas-calle.css` | P5 | simulador, mentor, liga, tienda |
| `css/rincones-calle.css` | P6 | bienvenida, material, compartir, personalizar, y cabecera, revisar y **ancho** de plaza/puesto/impulso |

Y un script nuevo de piezas compartidas: `js/core/ico-calle.js` (P1), el dibujo
de la calle `js/screens/calle-dibujo.js` (P2), más un dato nuevo
`js/data/mision-voces.js` (P3). P1 crea **todos** estos archivos (los de
otros paquetes, vacíos con su cabecera de comentario) para que `index.html` y
`sw.js` los tengan desde el principio y nadie más necesite tocar esos dos.

Por qué antes de `juegos.css`: `tools/check-juegos.js` exige que `juegos.css` vaya
después de `components.css`, `screens.css` y las seis hojas de `css/elenco/`; y
así la lección sigue ganando con lo suyo. `plaza.css`, `puesto.css`,
`impulso.css`, `animations.css`, `iconos.css`, `temas.css` y `splash.css` siguen
después, como hoy: su orden es deliberado (comentarios en `index.html`).

### 2.2 Regla de oro del vestido: `:where()` y fuera de la lección
Las capas `#sheet-layer`, `#modal-layer` y `#toast-layer` son hermanas de
`.stage`, **no** hijas de `#phone` (`index.html:141-161`). Por eso el vestido no
se cuelga de `#phone` sino de `<body>`: `onRoute(name)` (`app.js:163`) escribe
además `document.body.setAttribute('data-pantalla', name)`, y el aspecto nuevo
de las piezas viejas (`.btn`, `.card`, `.chip`…) se escribe así:

```css
:where(body:not([data-pantalla="lesson"])) .btn { … }
```

- Así se visten a la vez `#phone` y las tres capas (los `.btn`, `.chip`, `.opt`,
  `.field`, `.speech`, `.h1`–`.h4` que van dentro de `UI.confirm`, las hojas de
  racha y vidas, la tienda, las hojas de ajustes, Plaza, Negocio y Mentor).
- `:where()` deja la especificidad en la de `.btn` sola (0,1,0). Así `vj-app.css`
  gana a la regla base de `components.css` (llega después) pero **pierde** contra
  `plaza.css`, `puesto.css`, `impulso.css` y `temas.css`, que llegan después y
  tienen sus propias reglas. Nada de `#phone .btn` ni `body .btn` a pelo: subiría
  la especificidad y rompería la Plaza y los tintes del negocio.
- `:where()` y `:not([…])` existen desde iOS 14; la app pide iOS 15. No hace
  falta `@supports`.
- **La lección queda entera fuera**, también sus hojas, ventanas y avisos (todo el
  vestido, incluido el de `.sheet`, `.modal` y `.toast`, lleva el mismo
  `:where(body:not([data-pantalla="lesson"]))`). Su piel `vj-` y lo que abre se
  ven exactamente como en la v1.33.0.
- **Variantes y estados** (problema de cascada): una clase base vestida en
  `vj-app.css` tiene la misma fuerza que sus variantes de `components.css` y llega
  después, así que las **pisaría** (todos los avisos del mismo color, los botones
  sin tamaño). Dos reglas:
  1. Los colores se cambian a través de las variables que ya usa
     `components.css` (`--btn-bg`, `--btn-sh`, `--btn-fg`) siempre que se pueda.
  2. Toda variante o estado que `components.css` ya pinta y que el vestido base
     tocaría se **vuelve a escribir** en `vj-app.css`, debajo de su base y con el
     mismo `:where()`: `.btn--lg`, `.btn--sm`, `.btn--ghost`, `.btn--flat`,
     `.btn:active:not(:disabled)`, `.btn:disabled`, `.card--accent`,
     `.card--flat`, `.chip--brand/--green/--blue/--purple/--gold/--red/--outline`,
     `.toast--green/--red/--gold/--blue`, `.speech--green/--red`,
     `.opt.is-selected/.is-correct/.is-wrong`, `.opt--card`. (Los estados con
     más fuerza, como `.opt.is-selected` 0,2,0, se escriben con la misma forma
     para que el «sello ✓» y el «se hunde» se vean.)
- **No se edita `css/components.css` ni `css/screens.css`** en esta tanda:
  `check-juegos.js` mide alturas de toque en `components.css`, `captura.css`,
  `screens.css`, `vj-kit.css` y `juegos.css`. Las reglas viejas que queden
  muertas se limpian en otra tanda (ver 7).

### 2.3 Tamaño y letra
- Ya existe en `css/vj-kit.css`: `:root { font-size: clamp(16px, min(calc(.9vw + 1.2vh), 2.3vw), 28px); }`.
  Medido: 16 px a 390×844 y 21,5 px a 1366×768. **Todo lo nuevo se mide en `rem`**
  (así crece en compu, que es el «más grande» que pidió el dueño). Las piezas
  viejas que se vistan también pasan a `rem` dentro de `vj-app.css`.
- Letra Nunito local (`css/fonts.css`), 900 en títulos y botones, 800 en texto.
  Nada de fuentes ni imágenes de internet.
- Escala de texto nueva (en `vj-app.css`, variables `--ua-t-*`):
  `--ua-t-chico: .8125rem` (13 px en tel, solo para notas al pie),
  `--ua-t-base: 1rem`, `--ua-t-medio: 1.125rem`, `--ua-t-grande: 1.375rem`,
  `--ua-t-titulo: 1.75rem`, `--ua-t-enorme: 2.25rem`.
  Las clases viejas `.small` y `.tiny` se visten a `--ua-t-base` y `--ua-t-chico`;
  `.tiny` deja de ir en MAYÚSCULAS espaciadas salvo dentro de `.ua-placa` y
  letreros.

### 2.4 Colores por tema
- Se usan las variables que ya existen: `--vj-fondo`, `--vj-caja`,
  `--vj-caja-tinta`, `--vj-borde`, `--vj-panel`, `--vj-ficha*`, `--vj-carta*`,
  `--vj-papel*`, `--vj-ok`, `--vj-ko`, `--vj-xp-tinta`, `--vj-sombra`, `--vj-b`,
  `--vj-bs`, `--vj-toque` (2.75rem = 44 px), `--vj-radio` (`css/vj-kit.css`) y la
  paleta de la escena `--vj-e-*` (`css/vj-escena.css`), ambas ya con claro y oscuro.
- Las de la maqueta se copian a `vj-app.css` con su nombre y sus dos temas
  (`:root` = claro; `html[data-theme="dark"]` = oscuro): `--ua-barra`,
  `--ua-muro`, `--ua-escalon`, `--ua-cortina`, `--ua-apagado`, `--ua-apagado-s`,
  `--ua-cebra`, `--ua-luz-hoy`.
- **Color del negocio**: la maqueta usa `--ua-neg`, `--ua-neg-2`, `--ua-neg-s`,
  `--ua-neg-soft` inventados. En la app se definen en `vj-app.css` **con este
  selector** (no solo `:root`):
  ```css
  :root, [data-negocio] { --ua-neg: var(--neg-acento); --ua-neg-2: var(--neg-acento-2);
    --ua-neg-s: var(--neg-acento-dark); --ua-neg-soft: var(--neg-acento-soft); }
  ```
  Por qué: una variable con `var()` se resuelve en el elemento donde se declara y
  baja ya calculada. Declarada solo en `:root`, un `data-negocio` anidado (la
  vista previa `.neg-preview` y cada `.neg-swatch` de Personalizar,
  `personaliza.js:110-114` y `189-210`) no la volvería a calcular y los 7
  colores saldrían iguales. Dentro de `.neg-swatch` y `.neg-preview` se usa
  `var(--neg-acento*)` directo, nunca `--ua-neg`.
- **Intensidad y personalización apagada**: en `temas.css` «sutil» y
  `data-personaliza="off"` no cambian variables: van regla por regla
  (`temas.css:220-249`), y con la personalización apagada `persona.js` pone
  `data-negocio="generico"`. Así que P1 escribe en `vj-app.css` las reglas
  equivalentes para las superficies nuevas, con `html[…]` delante (0,2,1: ganan
  sin importar el orden):
  `html[data-intensidad="sutil"] .ua-negocio, html[data-personaliza="off"] .ua-negocio { background: linear-gradient(140deg, var(--teal), #3DD6C4); box-shadow: 0 .3rem 0 var(--teal-dark); }`;
  `html[data-intensidad="sutil"] .ua-aplica, html[data-personaliza="off"] .ua-aplica { background: var(--brand-soft); border-color: var(--brand); }`;
  `html[data-intensidad="sutil"] .ua-puesto, html[data-personaliza="off"] .ua-puesto { background: var(--vj-panel); border-color: var(--vj-borde); }`
  (con su título en `--brand`). `.ua-chip--neg` sigue igual que `.chip--neg`
  hoy (sin regla de apagado).
- Lista CERRADA de lo que se tiñe del negocio (regla de `temas.css`), ampliada a:
  `.ua-aplica`, `.ua-chip--neg`, `.ua-puesto` (perfil), `.ua-negocio` (cabecera de
  Mi Negocio y Mi emprendimiento) y el toldo de `.ua-inicio` (la calle). P1 añade
  estas al comentario de la lista en `css/temas.css` (solo comentario). Barras,
  botones y paradas siguen con el naranja de marca. Comprobación: `grep -n
  "var(--ua-neg" css/*.css` solo sale en esas reglas.
- **Intensidad «visible»**: hoy tiñe `.stage__glow--b`, que deja de verse porque
  `#phone` llena la ventana. Para que la opción siga haciendo lo que promete
  (`personaliza.js:155`), P1 pone en `vj-app.css`
  `html[data-intensidad="visible"] #phone.con-barras { background-image: radial-gradient(60rem 40rem at 100% 110%, rgba(var(--neg-acento-rgb), .14), transparent 60%); }`
  y `html[data-personaliza="off"]` lo apaga; P2 hace lo mismo sobre el cielo de la
  calle. La clase `.stage` y el HTML de `.stage__glow` **no se quitan** (los usan
  `splash.js:320` y `ui.js:404`); solo quedan tapados.
- `color-mix()` (lo usa `.ua-chip--morado` en la maqueta) va **siempre** dentro de
  `@supports (color: color-mix(in srgb, red, blue))` con un color plano antes
  (`tools/check-css-respaldos.js`). Igual cualquier `dvh/svh/lvh` dentro de una
  variable.
- Los tres fallos de oscuro conocidos se arreglan por encima, sin tocar la hoja
  vieja: `.sim-head` (P5 en `pantallas-calle.css`), `.avatar__lvl` (desaparece
  con la credencial nueva de P4) y `.toast` sin tipo (P1 en `vj-app.css`).

### 2.5 Las piezas del kit

**Se reutilizan tal cual** (`css/vj-kit.css`, no se cambian): `vj-btn`
(`--ok/--ko/--morado/--sec/--fantasma/--grande/--chico/--icono`), `vj-ficha`
(`--boton`), `vj-panel`, `vj-carta(s)`, `vj-sello`, `vj-estrella(s)`,
`vj-letrero(--oro)`, `vj-rotulo`, `vj-titulo-enorme`, `vj-nota` (+`__tag/__nueva/__t/__lista/__premio`),
`vj-dialogo` (+`__placa/__t/__fantasma/__ve/__sigue/__toca`), `vj-chip(--oro)`,
`vj-chips`, `vj-casilla(s)`, `vj-estampa(--vacia)`, `vj-fila`, `vj-late`,
`vj-golpe`, `vj-rompe`, `vj-entra`, `vj-oculto`. Y `Barrio.escena(id, opc)` de
`js/core/barrio.js` para cualquier escena con vecino.

**Se visten** (en `vj-app.css`, con la regla 2.2; los nombres de clase y las
funciones de `js/core/ui.js` no cambian, así que las ~170 llamadas a `UI.btn()`
etc. cambian de cara sin tocarlas):

| pieza vieja | aspecto nuevo |
|---|---|
| `.btn` (`UI.btn`) y variantes `--brand/--ghost/--flat/--green/--purple/--gold`, `--lg/--sm`, `--block` | como `vj-btn`: canto duro `0 .3rem 0`, borde `--vj-b`, radio `--vj-radio`, alto mínimo `--vj-toque`, 900, mayúsculas solo en `--brand/--green/--purple/--gold`; `--ghost` como `vj-btn--sec` (secundario) y `--flat` como `vj-btn--fantasma` (terciario) — así quedó en P1; borde = `--btn-sh`; se hunde al tocar |
| `.card`, `.card--tight`, `.card--accent`, `.tile` | papel con borde y sombra dura de `--vj-carta-borde` (como `.ua-tile`; el borde oscuro de `vj-panel` queda para `.ua-panel`) — así quedó en P1; sin tocar su fondo; `--accent` con `--ua-neg-soft` solo si ya era del negocio (no: `--accent` sigue naranja de marca) |
| `.chip` y colores | como `vj-chip` (forma, borde, letra); los colores de `.chip--*` se reescriben (2.2) y `.chip--neg` conserva el color de `temas.css` (no se le pone `--ua-neg`) |
| `.speech` y `UI.chispaDice` (`.chispa-dice`) | como `vj-dialogo` con placa «CHISPA» (`vj-dialogo__placa`) |
| `.h1`–`.h4`, `.sep` | `.h1`=`--ua-t-enorme`, `.h2`=`--ua-t-titulo`, `.h3`=`--ua-t-grande`, `.h4`=`--ua-t-medio`; `.sep` = rótulo de sección tipo `vj-rotulo` |
| `.field`, `.field__label`, `.input`, `.textarea`, `.campo-con-voz` | caja de papel `--vj-papel` con borde grueso, letra `--ua-t-medio`, foco con anillo de 3 px visible |
| `.opt`, `.opt__emoji`, `.opt__body`, `.opt__hint`, `.is-selected` | como `vj-ficha--boton`; seleccionado con sello `✓` |
| `.metric`, `.kv`, `.empty`, `.empty__ico`, `.pbar`, `.icon-btn`, `.badge`, `.badge__disc` | `.metric` con el mismo aspecto que `.ua-dato` (pieza de P1, abajo); vacío como `.ua-vacio`; barra gorda con canto |
| `.sheet`, `.sheet__grip`, `.scrim` | hoja de papel como `vj-hoja` (borde grueso, sombra dura, animación `vj-hoja` ya existente), agarradera más gorda y botón **✕** `.ua-hoja-cierra` arriba a la derecha (44 px) |
| `.modal` | **ventana**: marco grueso, letrero arriba si trae título; sigue centrada |
| `.toast` y `--green/--red/--gold/--blue` | **aviso-letrero**: tira con canto duro (misma clase `.toast`, sin renombrar); sin tipo usa `--vj-caja` y `--vj-caja-tinta` (arregla el blanco sobre blanco en oscuro); los cuatro tipos conservan su color (2.2) |

**Piezas nuevas generales** (en `vj-app.css`, prefijo `ua-` copiado de la maqueta
cuando existe allí):
- Cascarón: `.ua-hud`, `.ua-hud__hueco`, `.ua-hud__marca`, `.ua-ficha`,
  `.ua-ficha--racha`, `--vidas`, `--monedas`, `--xp`, `--liga`, `.ua-ficha.is-apagada`
  (sustituye a `.stat--off`), `.ua-ficha--x2` (nuevo: ⚡ XP doble); `.ua-barra`,
  `.ua-tab`, `.ua-tab.is-aqui`, `.ua-tab__punto` (sustituye a `.tab__dot`),
  `.ua-barra__chispa`.
- Cabecera de pantalla (nuevo; en P1 quedó con `.ua-cabecera__txt`, `.ua-cabecera__atras` y `.ua-cabecera__chispa`; ver `scratchpad/I-P1/contrato.md`): `.ua-cabecera` = `vj-letrero` grande con el
  nombre de la pantalla + Chispa pequeña a un lado + botón atrás `UI.backBtn`
  cuando corresponda. `.ua-cabecera__t`, `.ua-cabecera__sub`.
- `.ua-panel` (+`__pie`, `__k`; pieza general: papel, borde, pie pegado), `.ua-h`
  (título de bloque), `.ua-tiles`, `.ua-tile` (+`__ico`, `__t`), `.ua-chip--neg`,
  `.ua-chip--morado` (`color-mix` con `@supports`), `.ua-aplica`.
- **Libreta y marcador** (los usan P4 y P5; los define solo P1, los demás solo
  añaden variantes en su hoja): `.ua-renglon` (+`__t`, `__p`, `__chispa`, `__est`,
  `__lapiz`: fila de libreta con borde de renglón, 44 px de alto mínimo, lápiz
  como `vj-btn--icono`), `.ua-dato` (+`__n`, `__t`: cifra grande con su rótulo,
  canto duro), `.ua-libreta` (+`__tabs`, `__tab`, `__tab.is-aqui`: papel con
  pestañas arriba).
- Hojas: `.ua-hoja-cierra`, `.vj-hoja__pie` (pie pegajoso para el botón
  principal; la maqueta usa `#vj-hoja-pie`, en la app es clase porque puede
  haber dos hojas en transición).
- Estados (nuevo, todos con texto en voz de Chispa que pone cada pantalla):
  `.ua-vacio` (+`__ico`, `__t`, `__p`), `.ua-cargando` (Chispa pensando +
  puntos, sin bucle si hay movimiento reducido), `.ua-sinred` (tira «Sin
  conexión: lo tuyo sigue guardado en este aparato»), `.ua-error`.
- Rejillas (nuevo): `.ua-rejilla` = `grid-template-columns:
  repeat(auto-fill, minmax(20rem, 1fr))` **en todos los tamaños** (por eso en
  tableta en vertical, 768 px, ya salen dos columnas solas y no queda una columna
  de renglones larguísimos); `.ua-dos` = una columna en teléfono y dos columnas
  solo dentro de la consulta de ancho (2.7).
- Fotogramas compartidos: `@keyframes vj-sube` y `vj-cae-papel` (están en la
  maqueta y no en la app). Los `ua-halo`, `ua-llega`, `ua-sello` van en la hoja
  de la pantalla que los usa (P2 y P3).

**Iconos**: `js/core/ico-calle.js` (P1) expone `window.IcoCalle` = el objeto
`I` de la maqueta (`lab/interfaz-a.html:1261-1291`: `fuego, corazon, moneda, xp,
brujula, trofeo, calle, fabrica, mentor, negocio, perfil, candado, check, corona,
regalo, info, mic, bocina, x, engrane, libreta, reloj, juego, diana, pasos, rayo,
estrella, estrellita`) y `IcoCalle.svg(nombre)`. Todos con `aria-hidden="true"`.
Donde hoy se pinta un emoji que `js/core/iconos.js` ya cambia por SVG, se deja
como está.

### 2.6 Ayudas nuevas en `js/core/ui.js` (P1; las firmas viejas no cambian)
- `UI.sheet(content, opts)` acepta además `opts.pie` (nodo o lista) que se pinta
  en `.vj-hoja__pie` pegado abajo, y `opts.titulo` (texto) que pinta un
  `vj-letrero` arriba. Añade el botón `.ua-hoja-cierra` con
  `aria-label="Cerrar"` salvo `opts.dismissible === false` u `opts.cerrar ===
  false`; las hojas que ya traen su «Cerrar» o «Entendido» (`app.js:45,74,92`) se
  dejan como están. En ancho (2.7) la hoja se ve como ventana centrada de
  `min(36rem, 92vw)`.
- `UI.sheet` y `UI.modal` ponen `role="dialog"` y `aria-modal="true"` en la caja;
  al abrir mandan el foco al ✕ (o al título con `tabindex="-1"`) y al cerrar lo
  devuelven a quien la abrió.
- `UI.cabecera(titulo, opts)` → `.ua-cabecera` (opts: `sub`, `atras` = ruta o
  función, `chispa` = cara de `Mascot.svg`, decorativa con `aria-hidden`).
- `UI.vacio(ico, titulo, texto, boton)`, `UI.cargando(texto)`,
  `UI.sinRed()` → las piezas de estado.
- `UI.esAncho()` = `matchMedia(CONSULTA_ANCHO).matches` y
  `UI.alCambiarAncho(fn)` (llama a `fn(esAncho)` y devuelve una función para dejar de escuchar; el texto de la consulta queda en `UI.CONSULTA_ANCHO`) (escucha el cambio de esa consulta; con `addListener`
  de respaldo para iOS 15 si no hay `addEventListener` en `MediaQueryList`).
  `CONSULTA_ANCHO` es exactamente el texto de 2.7. Al cambiar de modo,
  `app.js` cierra la hoja abierta y hace `UI.Router.refresh()` si la pantalla es
  `REPINTABLE`.
- `UI.retenerAvisos()` / `UI.soltarAvisos()`: mientras están retenidos,
  `queueModal` (`ui.js:163`) encola aunque la capa esté libre; al soltar pinta el
  primero de la cola. Lo usa la misión (3.3) para que insignias y ascensos salgan
  **después** del premio. `onRoute` llama a `UI.soltarAvisos()` al entrar a
  cualquier pantalla que no sea `mission` (nada queda retenido por error).
- `UI.toast` no cambia de firma ni de clase (`.toast` vestido).

### 2.7 El cascarón (P1: `js/app.js`, `css/base.css`, `css/vj-app.css`)
- **La base es el teléfono** (sin `@media`): HUD arriba, vista en medio, barra
  de pestañas abajo con área segura (`padding-bottom: max(.5rem,
  env(safe-area-inset-bottom))`); HUD con `padding-top: env(safe-area-inset-top)`.
  La tableta en vertical y el teléfono acostado entran aquí.
- **Ancho**: una sola consulta, con este texto exacto en todo el CSS nuevo y en
  `UI.esAncho()` (así no hay hueco entre dos consultas con anchos decimales):
  `CONSULTA_ANCHO = (min-width: 700px) and (min-aspect-ratio: 1/1) and (min-height: 540px)`.
  El `min-height` deja fuera al teléfono acostado (844×390, 667×375): medido en la
  maqueta, a 390 px de alto la barra lateral mide 505 px y «Negocio» y «Perfil»
  quedan fuera de la pantalla.
- **La rejilla de ancho solo vale con barras.** `showChrome(on)` (`app.js:158`)
  hace además `#phone.classList.toggle('con-barras', on)`, y en `vj-app.css`:
  ```css
  @media (min-width: 700px) and (min-aspect-ratio: 1/1) and (min-height: 540px) {
    #phone.con-barras { grid-template-columns: 6.2rem 1fr; grid-template-rows: auto 1fr; }
    #phone.con-barras > #tabbar { grid-column: 1; grid-row: 1 / -1; }
    #phone.con-barras > #topbar, #phone.con-barras > #view { grid-column: 2; }
  }
  ```
  Sin `.con-barras` (lección, misión, bienvenida) `#phone` sigue con una sola
  columna y `#view` ocupa todo el ancho (hoy `.viewport` lleva `grid-row: 2` sin
  columna y caería en la tira de 6.2rem).
- En ancho, la barra de pestañas es la columna izquierda que ocupa las dos filas,
  con Chispa arriba (`.ua-barra__chispa`, **decorativa**: `aria-hidden`, no es
  botón) como en `a-camino-compu.png`; el HUD arriba a la derecha con la marca
  `.ua-hud__marca` (nombre de la app de `js/data/brand.js`). En el DOM `<nav
  id="tabbar">` sigue después de `<main>` (no se mueve: en teléfono la rejilla lo
  coloca abajo por orden); con Tab se llega a ella al final. Se acepta: es un
  `<nav aria-label="Secciones">` y al cambiar de pantalla el foco va al `h1` de la
  vista.
- `#phone` **llena siempre la ventana**: en `base.css` se quita el marco de
  teléfono (`width: min(var(--phone-w), 100vw)`, `height: min(940px, 100vh)`,
  radio 34 px, sombra) y se esconde `.stage__glow` (`display: none`; el HTML
  queda); queda `width: 100%; height: 100vh; height: var(--vj-alto, 100vh);
  height: 100dvh;` (las tres líneas, en ese orden; la del medio es la medida a
  mano para iOS 15.0–15.3, ver 4.1). La regla existente
  `#phone[data-screen="lesson"]` se conserva tal cual.
- `renderTopbar()` (`app.js:28`) hace `bar.className = 'ua-hud'` (fuera
  `.topbar`, que tiene alto fijo y recortaría el área segura) y pinta las mismas
  fichas y acciones de hoy, **en el orden de hoy**: racha (hoja de racha: mejor
  racha, congeladores), monedas (`Shop.open()`), vidas (hoja de vidas: ∞ con
  Impulso, recarga con monedas, «sin energía no se bloquea»), ⚡x2 si hay
  `boostUntil` (aviso), hueco, XP con rango (va a `profile`), liga (va a
  `league`). Cada ficha es `<button>` con `aria-label` completo («Racha de 4
  días», etc.). Se sigue repintando como hoy (cada 30 s, al volver a la app,
  `Impulso.alCambiar`, `storage`) **sin animación de entrada** (solo `vj-golpe`
  cuando cambia un número).
- **HUD en 320 px** (iPhone viejo): con `max-width: 374px` la ficha de liga solo
  lleva icono, la palabra «XP» se oculta (sigue en el `aria-label`) y ⚡x2 deja de
  ser ficha y pasa a insignia pequeña sobre la ficha de XP. Con más de 9 999 XP
  el número se escribe abreviado («12,4 mil»). Foto a 320×568 con `boostUntil`
  activo y 12 480 XP.
- `renderTabbar(active)` (`app.js:128`) hace `bar.className = 'ua-barra'` (fuera
  `.tabbar`, rejilla de alto fijo) y pinta las 5 pestañas de la maqueta: `home`
  «Calle» (icono `calle`), `simulator` «Simulador» (`fabrica`), `mentor`
  «Mentor» (`mentor`), `business` «Negocio» (`negocio`), `profile` «Perfil»
  (`perfil`), cada una con `aria-label`. El punto de retos por reclamar pasa a
  `.ua-tab__punto`. Ajustes sigue encendiendo Perfil. Las rutas no cambian. Los
  ids `#topbar`, `#tabbar`, `#view` y el atributo `hidden` se conservan
  (`iconos.js:225` y `tools/ios-capturas.js` los usan).
- **«Ruta» o «calle» en los textos**: la pestaña pasa a decir «Calle» y la
  misión termina en «VOLVER A LA CALLE». Para que no convivan las dos palabras,
  cada paquete cambia «ruta»/«Ruta» por «calle»/«Calle» **en los textos visibles
  de sus propios archivos** (nunca en ids, rutas ni claves): P5
  `simulator.js:578`; P6 `impulso.js:97-99` y `onboarding.js:235, 255, 276, 372`
  (sin tocar `var STEPS` ni `var CAMPO`); P4 `profile.js:59, 67`, `business.js:200`
  y `venture.js:521`; P2 `home.js` (incluidas 292 y 637). `js/core/mentor.js:553`
  no tiene dueño en esta tanda: se queda.
- `onRoute(name)` sigue escribiendo `#phone[data-screen=<name>]` y ahora también
  `body[data-pantalla=<name>]` (2.2); `NO_CHROME` (`onboarding`, `lesson`,
  `mission`) y `REPINTABLE` (`home`, `profile`, `league`, `business`) no cambian.
- Avisos: `.toast-layer { top: calc(.75rem + env(safe-area-inset-top, 0px)) }` y
  `.modal-layer` con `padding` de `env()` en los cuatro lados (la app de iPhone
  usa `contentInset: 'never'`).
- Hoja de respaldo, aviso de instalar, registro del service worker, `?go=`,
  `?impulso=`, saludos, restaurar desde archivo: misma lógica, solo cambian de
  cara por el vestido del kit.

### 2.8 Convivencia durante la obra
- Tras P1 **toda** la app ya se ve con el kit nuevo (botones, tarjetas, hojas,
  avisos, HUD, pestañas) aunque cada pantalla conserve su estructura vieja. Así
  nunca hay una mitad de la app con cara vieja y otra nueva: cada paquete
  siguiente sustituye la estructura de sus pantallas.
- Las reglas de `screens.css` de las pantallas rehechas quedan muertas pero
  inofensivas (las clases dejan de escribirse). Las hojas nuevas de cada
  pantalla se cargan después de `screens.css`, así que si alguna clase vieja se
  conserva, la regla nueva gana.
- `css/screens.css:383-407` pinta el fondo de `.phone[data-screen="home"]`; P2 lo
  cubre en `calle.css` con `#phone[data-screen="home"] { background: linear-gradient(180deg, var(--vj-e-cielo-1), var(--vj-e-cielo-3)) }`
  (la especificidad de `#phone` le gana a `.phone`; `--vj-e-cielo` a secas no
  existe, solo `-1`, `-2` y `-3`).
- La raíz nueva de la calle es `.ua-vista` **sin** las clases `screen` ni `home`:
  `.home::before` (`screens.css:420-452`) pinta el telón viejo de líneas. Si por
  algo se conserva `home`, en `calle.css` va `#phone[data-screen="home"]
  .home::before { display: none }`.

---

## 3. Pantalla por pantalla

Formato de cada ficha: **se ve** · **cambia** · **se queda** · **acciones** (dónde
va cada cosa que hoy se puede hacer) · **estados** · **ancho**. Toda frase
nueva para el jugador va en voz de Chispa (tú, cálida, sin tecnicismos, sin
prometer de más, sin suponer el género).

### 3.0 Cascarón, hojas, ventanas y avisos
Ver 2.6 y 2.7. Estados: **sin conexión** → `.ua-sinred` en el HUD solo cuando
`navigator.onLine === false` (escucha `online`/`offline` en `app.js`); el resto
de la app funciona igual sin red. **Primera vez**: no hay HUD ni pestañas
(onboarding es `NO_CHROME`). Ventana de premio/insignia (`UI.modal`,
`queueModal`): se sigue encolando igual; aspecto de ventana con rayos (`rays` ya
existe en `animations.css`).

### 3.1 home — La calle (P2; referencia `a-camino-tel.png`, `a-camino-compu.png`, `a-hoja-tel.png`, `a-reto-tel.png`)
**Se ve (teléfono), de arriba abajo:**
1. Tarjeta **Hoy** `.ua-hoy` (injerto a, de `tarjetaHoy()` de la B) fija arriba,
   fuera del desplazamiento: toldo `.ua-toldo`, cara del vecino de la parada de
   hoy (`Elenco.nodo(v, 'reposo', 'avatar')`; Chispa si la lección no tiene
   vecino), `.ua-hoy__k` «MISIÓN DEL DÍA», `.ua-hoy__t` título de la parada de
   hoy, `.ua-hoy__p` subtítulo aplicado al negocio (el mismo texto que hoy pinta
   `dailyCard`), barra `.ua-meta` + `.ua-meta__barra` «Meta de hoy: 20/30 XP»
   (`xpToday`/`dailyGoal`), regalo `.ua-regalo` con número si hay retos por
   reclamar, y botón **`¡A JUGAR!`** `.ua-hoy__ir` (`vj-btn vj-btn--ok`) que abre
   la hoja del encargo de la parada de hoy. Si la parada de hoy es un Reto real,
   el botón dice «VER EL RETO» y abre `bossSheet`. El regalo `.ua-regalo` es un
   `<button>` (`aria-label` «Tablero del barrio: N premios por reclamar») que abre
   la hoja del tablero (punto 5). **Teléfono bajo** (`max-height: 700px`):
   `.ua-hoy__p` se oculta, `¡A JUGAR!` va a la derecha en la misma fila que el
   título (`vj-btn--chico` con alto mínimo `--vj-toque`), la barra de meta queda
   en una línea y la tarjeta no pasa de `5.5rem`. Meta: a 320×568 y a 390×664
   la calle conserva al menos 300 px visibles.
2. **La calle** `.ua-calle` (único desplazamiento de la pantalla), que se arma
   de arriba abajo así (orden de la maqueta `htmlCalle`): `.ua-meta-final` con
   el letrero de oro «Meta final · Tu local» y `.ua-meta-final__cartel` con el
   texto de hoy (`home.js:641`, «Al terminar tendrás…»), toca → `business`; luego
   niveles del 8 al 1, cada uno = `section` con `.ua-placa` (+`__t`, `__k`,
   `__h`, `__av`, `__i`) «CALLE {TÍTULO} · {hechas}/{total}» y botón ⓘ
   (`levelSheet`), sus filas `.ua-fila` (dos paradas por fila en zigzag, con
   `.ua-lotes`/`.ua-lote`, `.ua-banqueta`, `.ua-muro`, `.ua-escalera--izq/--der`
   y `.ua-huella`) y debajo de cada nivel su `.ua-crucero` (Reto real); al fondo
   `.ua-inicio` **como en la maqueta**: el puesto del negocio (toldo con
   `--neg-acento`) y el rótulo-botón `.ua-inicio__rotulo` «Tu puesto · {nombre
   del negocio o «tu idea»}» que lleva a `venture` (idea 7), con «AQUÍ EMPIEZAS»
   de subtítulo. Cada `.ua-placa` es `position: sticky; top: 0` dentro de su
   `section` (queda arriba al desplazar, como hoy `unitHeader`,
   `screens.css:68`).
3. Cada parada `.ua-parada` (+`__poste`, `__disco`, `__estrellas`, `__etiqueta`,
   `__mision`) es un `<button>` con estado de `Engine.pathState()`:
   `.is-hecho` (dorada, ✓, 1-3 estrellas de `Store.state.lessons[id].stars`),
   `.is-hoy` (la activa: late, halo `ua-halo`, letrero `.ua-letrero-hoy` «¡HOY!
   con {Vecino}», Chispa `.ua-chispa.is-llega` parada al lado), `.is-abierto`
   (color del nivel `--lv1..8`), `.is-cerrado` (gris con candado, cortina
   `.ua-cort` bajada; al tocar sacude con `vj-sacude` y avisa como hoy) y
   **nuevo** `.is-opcional` (antes de `startIndex`: etiqueta «opcional», disco
   claro). `__mision` = sello pequeño si la lección tiene misión real.
4. Fachadas: la de cada parada es el local de su vecino (`fachada()` de la
   maqueta: tablas `MURO`, `TOLDO`, `NEGOCIO_DE`), cerrada con cortina si la
   parada está cerrada. Lecciones sin vecino: `casitas()`.
5. **Tablero del barrio** — en la calle es solo **el letrero de la maqueta**
   (`lab/interfaz-a.html:1849-1854`), no los módulos enteros (en un lote de unos
   170 px no caben):
   - `.ua-tablero` (+`__k`, `__papel`) es un `<button>` con `aria-label`, en el
     **lote libre** (`hueco >= 0`) de la fila de la cuadra actual más cercana a
     la parada de hoy. Si esa cuadra no tiene lote libre, va colgado del muro de
     la fila de hoy, del lado contrario al letrero ¡HOY!. Si hoy es un crucero,
     va encima del crucero. Si no hay hoy (todo hecho), no hay letrero en la
     calle (queda el regalo de la tarjeta Hoy).
   - Lleva el rótulo «TABLERO» y hasta dos papelitos de una línea: «Retos · N de
     5» (con «¡Premio!» si hay algo por reclamar) y, con Impulso, «Tu semana · N
     de 3».
   - Tocarlo, o tocar el regalo de la tarjeta Hoy, abre `UI.sheet(…, { titulo:
     'Tablero del barrio' })` con los **módulos enteros** en el orden de
     `Persona.ordenPanel` (se reordena, nunca se quita): `ventureStrip` (etapa +
     frase de `Personalize.focus()`, toca → `venture`), `planSemana` (solo con
     Impulso, sin cambios de lógica) y `weeklyStrip` (carrusel con «Reclamar»; el
     plegado se sigue guardando en `settings.retosAbiertos`). Además
     `ventureStrip` sigue a un toque fuera del tablero: el rótulo «Tu puesto ·
     {negocio}» de `.ua-inicio` lleva a `venture`.
   - El módulo `dailyCard` deja de pintarse en la calle porque ya es la tarjeta
     Hoy.
6. Aviso «El nivel 1 ahora se juega» (`avisoJuegos`, una sola vez con
   `settings.juegosAvisado`, misma lógica de hoy) como `vj-nota` entre la
   tarjeta Hoy y la calle, fuera del desplazamiento, con su ✕ de 44 px (en ancho,
   arriba del panel). Anuncio `Anuncios.bloque('ruta')`: **como último hijo de
   `.ua-calle`, debajo de `.ua-inicio`**, es decir, al final del DOM y fuera de
   la vista al llegar, como hoy (`home.js:54-60`). Nunca en la tarjeta Hoy, en el
   tablero, junto a la parada de hoy ni en el panel de ancho (en ancho va al pie
   de la calle, igual). `check-gratis.js` en verde.

**Hoja del encargo** (tocar una parada o `¡A JUGAR!`): `lessonSheet` se rehace
con `.ua-encargo` (+`__h`, `__nota`) y `UI.sheet(…, { pie: botón })`: mini
escena `.ua-mini` (+`__lote`, `__piso`, `__vecino`, `__chispa`, `__cortina`) con
el local del vecino; `vj-letrero` «Encargo de {Vecino}»; título; `vj-nota` cuyo
texto es `lesson.intro.frase` (dato real de cada lección) y cuya lista
`vj-nota__lista` sale de `(lesson.concept.keys || []).slice(0, 3)`, como en la
maqueta (si la lección no tiene `keys`, no se pinta la lista; no se escribe «y 3
estampas»: las estampas no se guardan, `lesson.js:74`); chips: «🎮 Se juega ·
con {Vecino}» (`marcaJuego`), minutos, +XP, ejercicios, «Misión real»,
«Completada %»; el concepto; bloque `.ua-aplica` «Incluye un paso aplicado a tu
idea» (`pasoAplicado`, color del negocio); tarjeta «sin energía» (sigue sin
bloquear). **Pie pegado según el estado** (misma lógica que `home.js:761-777`):
- hoy o abierta: «¡A JUGAR!» (`vj-btn--ok`) = «Empezar lección» de hoy, misma
  acción `UI.closeSheet(); UI.Router.go('lesson', {id})`;
- hecha: «REPASAR» (`vj-btn--sec`), misma acción; y si la lección tiene misión y
  no está en `Store.state.missions[id].done`, además «Ir a la misión real»
  (`vj-btn--morado`) → ruta `mission {id}` (como la maqueta);
- sin energía: debajo del botón principal, «Recargar por N 🪙» (`vj-btn--sec`),
  desactivado si no alcanzan las monedas, con la misma lógica de
  `home.js:770-775`.
Parada cerrada: no abre hoja (como hoy).
**Hoja del reto** (`bossSheet`): morada, `vj-letrero--oro` «RETO REAL»,
«Aceptar el reto» y «Fuera de la app», misma lógica (ruta `mission` con
`boss:true`). **Hoja del nivel** (`levelSheet`): letrero del nivel con su color,
resultado (`outcome`) y barra.

**Se queda:** `Engine.pathState()` es la única fuente de estados (no se copia
`armaCamino` de la maqueta); `startIndex`; `HomeScreen.openNode(id)` exportado
con el mismo nombre (por compatibilidad con las pruebas; hoy solo lo llama
`home.js`); `pedirConsentimientoUnaVez`; `h1.sr-only`; el orden de módulos de
`Persona.ordenPanel`; todos los textos de datos. Las frases `Elenco`
`frases.reposo` son la voz del vecino haciendo de cliente: van solo en el globo
del vecino en la puerta (mini escena), nunca como texto del encargo. `ANFITRION`
de los niveles 2–8 es solo decoración.

**Acciones de hoy → dónde quedan:** empezar lección → parada/`¡A JUGAR!` → hoja
→ pie; repasar → hoja → REPASAR; recargar energía → hoja → «Recargar»; ver nivel
→ ⓘ de `.ua-placa`; reto real → crucero → hoja del reto; ir a emprendimiento →
rótulo «Tu puesto» de `.ua-inicio` o hoja del tablero; reclamar reto semanal y
plan de la semana → letrero del tablero o regalo de Hoy → hoja del tablero; meta
final → cartel de arriba; racha, vidas, monedas, rango, liga → HUD.

**Entrar o repintar:** `UI.Router.refresh()` y `go()` llaman igual a `render()`
(`ui.js:431-471`). `render` mira, antes de pintar, si existe
`d.querySelector('#view .ua-calle')` (render corre antes de que el router limpie
`#view`): si existe, es un repintado y se guarda su `scrollTop` en una variable
del módulo; si no, es una entrada.

**Llegar a hoy:** al entrar (no al repintar), en `requestAnimationFrame` después
de que el router inserte el nodo, la calle se coloca sin animación con la parada
de hoy al 58 % del alto visible (`irAHoy` de la maqueta). En el repintado se
repone el `scrollTop` guardado. `UI.resetScroll`
actúa sobre `#view`; en esta pantalla `#view` no desplaza
(`#phone[data-screen="home"] #view { overflow: hidden }` en `calle.css`) y lo
hace `.ua-calle` (`overflow-y: auto; -webkit-overflow-scrolling: touch;`;
`overscroll-behavior: contain` solo como mejora, iOS 15 lo ignora sin romper).

**Lectura y teclado:** el DOM va en el mismo orden visual (meta arriba). Para no
obligar a recorrer 8 niveles: el primer elemento enfocable de la pantalla es
`¡A JUGAR!` de la tarjeta Hoy (en ancho, el panel va en el DOM **antes** que la
calle y la rejilla lo coloca a la derecha con `grid-column: 2`, así su `¡A
JUGAR!` sigue siendo lo primero), cada nivel es `section` con `h2` («Nivel 3 ·
Construye · 2 de 6») para saltar por títulos, y cada parada lleva `aria-label`
completo («Lección 5, Precio justo, hoy, con Beto»). No se usa
`flex-direction: column-reverse` (el arranque del desplazamiento en Safari con
`column-reverse` no es fiable).

**Estados:** *primera vez* (0 hechas) → la parada de hoy es la primera, Chispa
en `.ua-inicio` y la tarjeta Hoy dice el título de la lección 1; *todo hecho*
(ninguna `ps[i].state === 'active'`; **no** usar `Engine.dailyMission()`, que
nunca devuelve null: da la última parada, `engine.js:90-94`) → no hay `is-hoy`;
la tarjeta Hoy pasa a «¡Terminaste la calle!» con botón «VER LO QUE LOGRASTE» →
`business`; *bloqueado* → candado y aviso al tocar; *sin
energía* → tarjeta en la hoja, nunca bloquea; *sin conexión* → igual (todo es
local); *cargando* → no aplica (pintado síncrono); *error* → si `Engine` falla,
`UI.vacio` con «No pude dibujar la calle. Toca para intentarlo otra vez»
(`UI.Router.refresh()`).

**Ancho** (`UI.esAncho()`): `.ua-vista` en rejilla `1fr clamp(20rem, 34vw,
30rem)`: la calle a la izquierda y a la derecha el **panel** (P2 solo escribe la
colocación `.ua-vista > .ua-panel` y su pie pegado en `calle.css`; la pieza
`.ua-panel` es de P1). En ancho `.ua-hoy { display: none }` (como la maqueta,
`lab/interfaz-a.html:1073`) y no hay letrero de tablero en la calle. El panel
lleva, de arriba abajo:
- título `.ua-panel__k` «MISIÓN DEL DÍA · {negocio}» si la parada elegida es la
  de hoy, o «Parada N · nivel M» si no;
- el encargo de la parada elegida (por defecto la de hoy; tocar otra parada lo
  cambia en el panel **en vez de** abrir hoja; `HomeScreen.openNode` hace lo
  mismo en ancho) con su pie pegado (los mismos botones que la hoja) y, si la
  elegida no es la de hoy, «Volver a la de hoy» (`vj-btn--fantasma`), que
  repinta el panel y llama a `irAHoy()`;
- la meta diaria como `.ua-tile`;
- los tres módulos del tablero como `.ua-tiles` (como `pintaPanel()` de la
  maqueta, `lab/interfaz-a.html:2160-2172`), en el orden de
  `Persona.ordenPanel`.
La parada elegida se guarda en una variable del módulo y se repone al repintar.
Al cambiar entre teléfono y ancho (`UI.alCambiarAncho`) se repinta (2.6).
Tableta en vertical = teléfono.

### 3.2 lesson — no se rediseña (nadie la posee)
Solo se comprueba que con el cascarón nuevo: `#phone[data-screen="lesson"]`
sigue a pantalla completa, sin HUD de la app; `.lesson-top` sigue siendo suyo
(ojo: `mission.js:44` usa la misma clase; la piel de la lección va con
`#phone[data-screen="lesson"] .vj-hud` y no la alcanza); las hojas, ventanas y
avisos que abre (explicación del error, final, vidas en `lesson.js:4236`) se ven
**igual que en la v1.33.0**, porque todo el vestido lleva
`:where(body:not([data-pantalla="lesson"]))` (2.2); en ancho `#view` ocupa todo
el ancho porque la lección no lleva `.con-barras` (2.7); `#foot-primary`,
`.modal`, `.toast`, `#fx-canvas`, `#view` siguen existiendo
(`tools/ios-capturas.js`). El botón «Ir a la misión real» del final sigue yendo a
la ruta `mission`. P1 lo comprueba con fotos antes y después de `n1-05` en sus
fases (intro, juego, error con hoja, final) a 390×844, 1366×768 y con `VIEJO=1`,
midiendo en compu que el ancho de `#view` sea el de la ventana.

### 3.3 mission — Misión real por pasos (P3; referencia `a-mision-*.png`, `b-mision-paso-tel.png`)
Ruta, parámetros (`{id}` de lección o `{id, boss:true}`) y `getMission(params)`
no cambian. `.lesson-top` se sustituye por `.ua-mhud` (la clase vieja deja de
escribirse aquí).
**Se ve:** `.ua-mision[data-paso]` con cuatro pasos:
1. **entrada** — escena `Barrio.escena(rincón, …)` con el vecino de la misión
   (el `intro.con` de su lección; rincón = el de `Barrio.rincones` cuyo `vecino`
   coincide; misiones sin vecino y retos reales → rincón `plaza` con Chispa).
   `vj-dialogo` con placa del vecino dice la entrada (de `MISION_VOCES`, ver
   abajo; si no hay, Chispa dice el `brief` de `Personalize.mission(m)`), luego
   `vj-nota` con el `porque`, y «Así lo revisa Chispa» = vista previa de la
   rúbrica (lo de hoy, `PASS_MARK` de `Mentor`). En los retos reales, el diálogo
   dice además la frase de hoy (`mission.js:85`: «Hazlo primero en la vida
   real… Después regresa y repórtalo aquí…»). Botones: «EMPEZAR» y, junto a él,
   la bocina `vj-btn--icono` = `Speech.button(leerDesafio)` «Escuchar el
   desafío», con la misma condición de hoy (`mission.js:89-92`).
2. **campo** — un campo por paso. `.ua-mhud` (✕ salir, casillas `vj-casillas`
   con el avance de pasos, XP en juego), `.ua-tarea` (+`__k`) «MISIÓN REAL · PASO
   2 DE 4», escena `.ua-msobre` arriba con el vecino, `vj-dialogo` con su placa:
   **el vecino pregunta con su voz** (injerto b): la línea sale de
   `MISION_VOCES[mision.id].campos[campo.key]`; si no hay, Chispa dice
   «Cuéntame: {label}». Debajo `.ua-campo` con el `input`/`textarea` real (mismos
   `key`, `ph`, `type`, `num` que hoy) y el micrófono `Captura.micro(input)`
   **salvo en los campos `type: 'num'`**, que hoy no lo llevan (`mission.js:112`;
   m1-05 tiene cuatro). Si el campo tiene `ph`, `.ua-idea` «Un ejemplo: {ph}»
   (sin ideas inventadas). Pie: `‹` (paso anterior) y `LISTO` (`vj-btn--ok`).
   **`LISTO` nunca se desactiva**: si el campo está vacío dice «SALTAR» y deja
   seguir (hoy ningún campo es obligatorio). Solo al llegar a revisión se exige,
   como hoy (`mission.js:231-233`), que **al menos un campo** tenga algo; si
   todos están vacíos sale el aviso de hoy y se vuelve al paso 1. Enter en un
   `input` (no en `textarea`) equivale a `LISTO`. **Teléfono:** el pie no es
   pegajoso, va justo debajo del campo dentro del desplazamiento de `.ua-mcaja`
   (el teclado de iOS no cambia `dvh` y taparía un pie fijo); si hay
   `visualViewport`, al enfocar se desplaza para que campo y botón queden a la
   vista.
3. **revisión** — `Mentor.evaluate(m, respuestas)` igual que hoy: nota y veredicto
   (`mood`, `title`, `text`) en `.ua-rubrica` con un `.ua-rub` por criterio
   (+`__s` puntos, `__t` nota; `.is-pulir` si no pasó), «Cómo se calcula esta
   nota» (`scoreCard`), plantilla sugerida **con su botón «Copiar»** (`UI.copy`,
   como `mission.js:291`). Debajo de la rúbrica, cada campo sale como
   `.ua-renglon` con su respuesta y un lápiz que lleva a su paso (no se inventa
   una relación criterio→campo: `Mentor.evaluate` revisa todas las respuestas
   juntas, `mentor.js:305-309`). Botones según el caso:

   | caso | botones |
   |---|---|
   | nota ≥ `PASS_MARK` y no entregada | «ENTREGAR (+N XP)» (`vj-btn--ok`) y «PULIR» (`vj-btn--sec`) |
   | nota < `PASS_MARK` y no entregada | la nota de hoy en voz de Chispa (`mission.js:309-310`, «Necesitas N puntos…»), «PULIR» como principal (`vj-btn--morado`, el «Revisar de nuevo» de hoy) y «Entregar de todas formas» (`vj-btn--fantasma`), con la misma llamada a `deliver()` |
   | ya entregada (`saved.done`), al entrar | «EDITAR» (vuelve al paso 1 con lo guardado) y «VOLVER A LA CALLE» |
   | ya entregada, tras editar | «GUARDAR CAMBIOS» (`deliver` con `already = true` → aviso «Cambios guardados», como hoy) y «VOLVER A LA CALLE» |

   «PULIR» vuelve al paso de campo 1 con todo lo escrito.
4. **premio** — `.ua-premio` (+`__fila`, `__guarda`) con `ua-sello`, XP y
   monedas que vuelan (`FX`), «Guardado en tu expediente» → botón «VOLVER A LA
   CALLE». La ventana de celebración propia de la misión que hoy abre
   `deliver()` se sustituye por este paso (su texto de los retos reales,
   `mission.js:362-363`, pasa al premio; el de «Puedes editarlo cuando quieras»
   sigue siendo cierto por la tabla de arriba). **Orden de los avisos**: antes de
   `Engine.completeMission`, P3 llama a `UI.retenerAvisos()`; la entrega se
   guarda en ese momento (nunca se espera al botón, para no perder nada si se
   cierra la app), y al tocar «VOLVER A LA CALLE» se llama a `UI.soltarAvisos()`
   y salen las insignias y ascensos que encoló `Engine`, de uno en uno. Se
   comprueba con la misión que da la insignia de la primera misión.

**`js/data/mision-voces.js` (nuevo, P3):**
`window.MISION_VOCES = { 'm1-01': { quien: 'beto', entrada: '…', campos: { q1: '…', q2: '…', q3: '…' } }, … }`
para las 7 misiones convertidas: `m1-01` beto (`q1, q2, q3`), `m1-02` mau
(`lista, top`), `m1-03` vale (`habilidades, activos, acceso`), `m1-04` mau
(`grupo, necesidad, donde, pago`), `m1-05` beto (`alcance, conv, freq, ticket`),
`m1-06` lupe (`c1, c2, c3, hueco, diferencia`), `m1-07` vale (`idea, riesgo`).
Reglas de voz (las de `tools/check-lecciones.js`): Mau escribe en minúsculas,
Don Ramiro trata de usted, nadie usa «tú» para regañar, sin suponer el género;
cada línea usa la muletilla del vecino (`Elenco` `habla[]`) como mucho una vez.
Si `Personalize.mission(m).fields` trae un campo con otro `key`, sale la línea de
Chispa de respaldo. P3 añade `tools/check-voces-mision.js` que comprueba: cada
`quien` existe en `Elenco`, cada `key` existe en los `fields` de esa misión, Mau
sin mayúsculas, Ramiro sin «tú/tu/te».

**Borrador:** hoy salir con ✕ pierde lo escrito. Se guarda en memoria del módulo
(`borradores[mision.id]`) mientras la app esté abierta; al volver a la misión se
retoma en el paso donde iba. Al tocar ✕ con algo escrito: `UI.confirm` «¿Sales
de la misión? Lo que escribiste te espera aquí mientras no cierres la app.» —
nada de prometer que se guarda para siempre. No se toca `Store`.

**Se queda:** `saved.done` → entra directo al paso revisión con lo entregado y
se puede editar y volver a guardar (tabla de arriba); `Personalize.upgrade` (si llega el brief mejorado, se
cambia el texto del diálogo de entrada); `Engine.completeMission`,
`Venture.absorb`, `addXP/addCoins`; voz de Chispa que exige `check-captura.js`.

**Estados:** *cargando* (mejora de IA en camino) → el diálogo muestra la versión
local y se cambia sola; *error* (misión no encontrada) → `UI.vacio` «No encontré
esta misión. Volvamos a la calle» → `home`; *sin conexión* → todo local, igual;
*bloqueada* → no se llega (la calle no deja); *primera vez* → igual que siempre.

**Ancho:** como `a-mision-paso-compu.png`: escena a la izquierda a toda altura,
panel `.ua-mcaja` a la derecha `clamp(22rem, 38vw, 32rem)` con tarea, diálogo,
campo y pie. Teléfono: escena arriba con alto `min(38%, 18rem)` y caja debajo;
teléfono bajo (`max-height: 700px`) → escena a `9rem`. **La caja de cada escena
tiene alto explícito** (`.ua-msobre { height: min(38%, 18rem) }` dentro de una
columna con `height: 100%`; en ancho `.ua-mlado { height: 100% }`), porque
`.vj-esc` es `container-type: size` y sin alto mide 0; y lleva su respaldo
fuera de `@supports` para iOS 15 (`.ua-msobre .vj-esc { --vj-s-auto: 8.5rem;
--vj-piso: 1.8rem }`). Foto de `mission n1-04` con `VIEJO=1` a 320×568.

### 3.4 profile — Perfil (P4; referencia `a-perfil-tel.png`, `a-perfil-compu.png`, `b-perfil-tel.png`)
**Se ve:** `.ua-perfil` (+`__in`, `__col`): **credencial** `.ua-cred` (+`__cab`,
`__cuerpo`, `__nombre`, `__rango`, `__barra`, `__falta`) con Chispa
(`Mascot.svg('happy')`), nombre (`profile.name` o «Emprendedor» como hoy),
rango y su barra (`CONFIG.rankFor`, no el `rango()` de la maqueta), «X XP para
{siguiente}», y botón **«⚙ Ajustes»** con texto visible (no solo el engrane:
el código dice por qué los ajustes subieron arriba) → `ajustes`. **Tu puesto**
`.ua-puesto` (+`__cab`, `__t`) con el color del negocio: `ventureCard` (resumen,
chips de perfil %, decisiones, etapa, aviso de datos que faltan) →
`venture`, y `personalizarCard` → `personaliza`. **Marcador** `.ua-marcador`
con un `.ua-dato` por cada `UI.metric` de hoy (8 cifras) y la nota «La calle
tiene N paradas…». **Vecinos que ya conoces** (injerto c) `.ua-conocidos`: el
total cuenta **solo a los vecinos que dan alguna lección** (los que aparecen en
`intro.con` de `window.LESSONS`; hoy beto, mau, vale y lupe → «3 de 4»). Cada
uno es un `.ua-conocido` (cara `Elenco.nodo(v,'reposo','avatar')`, nombre,
«paradas 1 y 5» = lecciones hechas con `intro.con === v`), gris `.is-no` si aún
no se ha jugado con él. Los vecinos de `Elenco.ids()` sin lecciones (hoy Don
Ramiro) salen aparte como `.is-pronto`, sin candado ni conteo, con la nota de
Chispa «Lo conocerás más adelante en la calle» (sin fecha). **Libreta**
`.ua-libreta` (pieza de P1) con dos pestañas: «Insignias (n/27)»
(`.ua-insignias`, `.ua-insignia`, `.is-no`; tocar abre la misma hoja de hoy) y
«Niveles» (`.ua-renglon` +`__t`, `__p` con `lv.outcome` como hoy
`profile.js:113`, `__chispa`, `__est` por nivel con `Engine.levelProgress`). La
pestaña elegida se guarda en una variable del módulo (si no, cada repintado de
`REPINTABLE` la perdería). **Últimos 28 días** `.ua-dias` (el `streakGrid` en
rem, con `aria-label` por día).
**Se queda:** todo lo de hoy, mismos destinos. **Estados:** *vacío* (sin
insignias) → todas `.is-no` y una línea de Chispa «La primera llega al terminar
tu primera lección»; *sin negocio* → `ventureCard` como hoy; resto no aplica.
**Ancho:** dos columnas `.ua-perfil__col`: izquierda credencial + puesto +
vecinos; derecha marcador + libreta + 28 días.

### 3.5 ajustes (P4)
`renderAjustes`/`pintarAjustes`/`grupo`/`fila`/`toggle`: cada grupo es un
`vj-panel` con `.ua-h`; cada fila es un `<button>`/interruptor de 44 px con
texto `--ua-t-medio`; los interruptores (`toggle`) pasan a un `vj-ficha--boton`
con estado «Sí/No» visible además del color. **Mismos grupos, mismas tarjetas y
mismo orden que `pintarAjustes` (`profile.js:1294-1364`)**:
1. «Tu cuenta»: `cuentaCard`.
2. «Suscripción»: `impulsoCard`.
3. «Tus datos»: `backupCard`, interruptor «Recordatorios de respaldo» y
   `borrarProgresoCard`.
4. «Apariencia»: interruptor «Modo oscuro» (el único sitio donde se cambia el
   tema) y `personalizarCard`.
5. «Sonido y voz»: interruptores «Sonido» y «Vibración», y `speechCard`.
6. «Tu meta de hoy»: `metaCard`.
7. «Cómo te responde Chispa»: `iaImpulsoCard`, `iaGratuitaCard`, `iaLocalCard`
   y `aiCard` (en ese orden: el de `ai.js`).
8. «Anuncios»: `anunciosCard`.
9. `grupoInstalar()`.
Al pie, los dos renglones finales («Modo Emprendedor · Aprende. Construye.
Vende.» y «Tu progreso se guarda solo en este dispositivo.»). `grupo()` sigue
sin pintar los grupos vacíos; `ocultarGrupoVacio` y `repintarAjustes` no
cambian; el botón atrás sigue usando `UI.Router.back('profile')`, no `go`. Las
hojas (`voiceSheet`, `workerSheet`, `localSheet`, `aiSheet`, `goalSheet`) usan
`UI.sheet` y heredan el vestido. Cabecera `UI.cabecera('Ajustes', { atras: … })`
con esa misma vuelta. **Ancho:** `.ua-rejilla`. P4 lo comprueba contando que
salen los 9 grupos con Impulso y los que tocan sin él.

### 3.6 league — Liga (P5)
`UI.cabecera('Liga de la semana')`, trofeo grande con `vj-letrero--oro` de la
liga actual, cinturón `league-pin` como fila de `vj-chip` (la actual con
`vj-late`; tocar cada una sigue mostrando su aviso, `league.js:20-27`), tabla
como `.ua-renglon` con posición en disco (1-3 en oro, plata, bronce), la tuya
resaltada «(tú)», Chispa en `vj-dialogo`, y «Retos de la semana» con
«Reclamar». Se queda al pie la nota de honestidad de `league.js:97` («Los demás
participantes son simulados…»). **Vacío**: sin XP esta semana → Chispa «Esta
semana todavía no sumas puntos: una lección y entras a la tabla». **Ancho:**
tabla y retos en `.ua-dos`.

### 3.7 shop — Tienda (hoja, P5; referencia `a-tienda-tel.png`)
`UI.sheet` con `titulo: 'La tienda'`, saldo de monedas arriba en `.ua-ficha--monedas`,
cada artículo como `vj-ficha--boton` (`shop-item` se conserva como clase extra
para no perder lógica de `disabled`) con icono, nombre y precio en
`vj-chip--oro`. El texto bajo el artículo sigue siendo `extra || item.desc`
(las razones de hoy: «Ya tienes todas las vidas», «Máximo alcanzado», «Activo
ahora», «Ya tienes energía sin límite»); solo si no hay `extra` y no alcanzan
las monedas dice «Te faltan N 🪙». La lógica de `open()` (`extra` y `blocked`,
`shop.js:15-24`) y `buy()` no cambia.

### 3.8 simulator — Simulador (P5)
`UI.cabecera('Simulador', { sub: 'Semana 3 de 12' })`; `ensayoStrip` como
`.ua-aplica` («Ensayo para {negocio}»); `.sim-head` vestido como marcador con
`.ua-dato` (caja, utilidad acumulada en verde/rojo de `--vj-ok/--vj-ko`, no los
`#6BE08A`/`#FF8A8A` fijos) y **arreglo de oscuro** (fondo `--vj-panel`, no
`--ink`); gráfica (`drawChart`, canvas) dentro de `vj-panel`; `planView`: cada
`dial` con botones −/+ `vj-btn--icono` de 44 px y la cifra grande; `eventView`:
el evento como `vj-dialogo` con placa «NOTICIA» y opciones `vj-ficha--boton`;
`resultView`: `vj-carta` con cifras y Chispa; `endScreen`: `vj-titulo-enorme`
+ lecciones. **Se queda:** toda la lógica y `s.sim` en `Store`; «Reiniciar
simulador» (`simulator.js:279`, con su `UI.confirm`) al pie de la vista de plan
como `vj-btn--fantasma`, y «Jugar de nuevo» (`simulator.js:570`) como botón
principal de `endScreen`. **Estados:** *primera vez* = semana 1 con explicación
de hoy; *terminado* = `endScreen`. **Ancho:** `.ua-dos`: marcador + gráfica a la
izquierda, decisión a la derecha.

### 3.9 mentor — Chispa (P5)
Burbujas (`bubble`) como `vj-dialogo`: las de Chispa con placa «CHISPA» a la
izquierda, las tuyas con placa «TÚ» a la derecha en `--vj-papel`; escribiendo =
`vj-dialogo` con puntos. Atajos `chat-quick` como `vj-chip` grandes. Dock abajo
con `chat-input` y `chat-send` (**estas dos clases no se renombran**, las usa
`tools/ios-capturas.js`) y el micrófono grande. Calculadoras, práctica y
revisión (`openCalc`, `startPractice`, `openReview`, `openFullAudit`) heredan el
vestido de hojas. **Estados:** *primera vez* = saludo de `greeting()`; *sin
conexión / sin IA* = `localFallback` como hoy; *cargando* = burbuja de puntos.
**Ancho:** chat al centro con ancho de lectura `min(48rem, 100%)` y columna
derecha `.ua-panel` con los atajos y botones de calculadoras siempre visibles.

### 3.10 business — Mi Negocio / Tu expediente (P4)
Cabecera `.ua-negocio` (tinte del negocio, sustituye a `.dossier-hero` en esta
pantalla) con el nombre y avance «7 de 12»; Chispa en `vj-dialogo`; accesos
(Mi emprendimiento, Material listo, Compartir un avance, La Plaza) como
`.ua-tiles`/`.ua-tile`, **cada uno con su condición de hoy**:
`MaterialesScreen.hay()`, `CompartirAvance.hayAlgo()` y `PlazaScreen.hayAlgo()`
(`business.js:62, 82, 106`; nada de preguntar por Impulso aquí,
`check-gratis`); las 12 secciones como libreta: `.ua-renglon` con
`vj-estampa` llena si `doss-item.is-filled` (se conserva la clase
`doss-item is-filled` además, para el tinte de `temas.css`) o
`vj-estampa--vacia`; tocar abre `openSection` (hoja) igual; «Exportar» igual.
**Vacío:** sección sin llenar → en la hoja `.ua-vacio` «Todavía vacía. Se llena
cuando completas su misión en la calle, o puedes escribirla tú ahora.» y se
queda el botón «ESCRIBIRLO AHORA» (`business.js:198-205`). **Ancho:** tiles
arriba en fila y secciones en `.ua-rejilla`.

### 3.11 venture — Mi emprendimiento (P4)
Cabecera `.ua-negocio` («Mi emprendimiento», etapa); resumen de Chispa en
`vj-dialogo`; `propuestaCard`, `personalizarCard`, `chispaQuiereCard` como
`vj-nota`; «Lo que sé de tu negocio» como `.ua-renglon` con lápiz (`editField`);
privacidad como nota; plan (`analysisCard`) como `.ua-tiles`; decisiones,
objetivos y tareas (`bloqueLista`) como listas `vj-nota__lista`; avance
(`progresoCard`) como marcador; «Si tu proyecto cambia» igual. Misma lógica y
hojas. **Ancho:** `.ua-dos` (izquierda lo que sé + plan; derecha decisiones,
tareas, avance).

### 3.12 onboarding — Bienvenida (P6)
`NO_CHROME`, pantalla completa. `splash()` con escena `Barrio.escena('plaza')`
(su caja con alto explícito y respaldo de iOS 15, como en 3.3) y Chispa grande; cada pregunta (`pregunta(i, id)`) como `vj-dialogo` de Chispa
+ opciones `vj-ficha--boton` + micrófono grande; `head(i)` como `vj-casillas`
de avance; `generating()` como `UI.cargando` con Chispa; textos iguales (los
vigila `check-captura.js`) salvo «ruta» → «calle» (2.7). El micrófono grande se
pinta **desde el padre** (`.ua-bienvenida .mic { … }` en `rincones-calle.css`):
no se crean clases nuevas que empiecen por `cap`, `voz`, `escala`, `desliza`,
`completa`, `entiendo`, `sabe`, `mic` ni `campo-con-voz` (`check-captura.js`
obligaría a dibujarlas en `css/captura.css`, que no tiene dueño). No se tocan
`var STEPS = [` ni `var CAMPO = {`. **Ancho:** escena izquierda, preguntas
derecha.

Todo el **ancho** de 3.13 a 3.16 se escribe en `rincones-calle.css` dentro de la
consulta de ancho (2.7); `plaza.css`, `puesto.css` e `impulso.css` no se tocan.

### 3.13 plaza, plaza-vitrina, plaza-chat (P6)
Hoja propia `css/plaza.css` con `--pz-*` y el cortafuegos de `--neg-*`: **no se
rehace** ni se edita. Cabecera con `UI.cabecera('La Plaza')` en `pantallaPlaza`,
`pantallaRevisar` y `pantallaCharla`; las filas editables y botones heredan el
vestido (si alguna regla de `plaza.css` lo contradice, gana `plaza.css`, que es
lo correcto). Toldos por sector intactos (`check-vitrina.js`; no meter emojis
nuevos en `plaza.js`). **Revisar** (la pantalla más de formulario): en
`rincones-calle.css`, Chispa en `vj-dialogo` y cada fila editable como
`.ua-renglon` con el lápiz como `vj-btn--icono` de 44 px, todo con `:where()`
para que `plaza.css` siga mandando si choca. **Ancho:** hoy `plaza.css` no tiene
ninguna consulta de ancho (está hecha para una columna de 460 px), así que se
diseña: `pantallaPlaza` y `pantallaRevisar` en `.ua-dos`, con el puesto y su
toldo fijos a la izquierda (`position: sticky; top: 0`) y la lista a la derecha
con ancho máximo `40rem`; la charla, en una columna de lectura de `48rem`
centrada con la escena `Barrio.escena('plaza')` de fondo a los lados.

### 3.14 puesto (P6)
Hoja propia `css/puesto.css` (no se edita): cabecera `UI.cabecera('Decora tu
puesto', { atras: 'plaza' })`. Cada pieza sigue con su regla
(`check-puesto.js`). **Ancho** (en `rincones-calle.css`): vista previa sticky a
la izquierda, rejilla `dec-rejilla` a la derecha.

### 3.15 impulso (P6)
Hoja propia `css/impulso.css` (no se edita) y reglas de honestidad del cobro
(«gratis» arriba, sin prisa, sin cuenta atrás): cabecera y vestido heredado.
`check-gratis.js` y `check-impulso.js` intactos (ninguna pantalla de contenido
consulta Impulso). **Ancho** (en `rincones-calle.css`): Chispa con halo y
«gratis» a la izquierda; beneficios, precio y botones a la derecha, en el mismo
orden de lectura que en teléfono.

### 3.16 materiales (P6)
`UI.cabecera('Material listo para usar')`; carrusel como `vj-cartas`; cada
texto en `vj-carta` con «Copiar»/«Compartir»/«Otra redacción»; `bloqueFalta`
como `vj-nota` de Chispa. Sin Impulso: «Esto es de Impulso» como hoy. **Ancho:**
las cartas en `.ua-rejilla` en lugar de carrusel.

### 3.17 comparte (hoja, P6)
`UI.sheet` con `titulo`; estilos `comparte__estilo` como `vj-chip`; vista previa
en `vj-panel`; «Preparando…» como `UI.cargando`.

### 3.18 personaliza (P6)
`UI.cabecera('Personalizar')`; vista previa `neg-preview` intacta (lleva su
propio `data-negocio`); intensidad `opt` (vestidas); `neg-swatch` como fichas
grandes; accesorios como `vj-chip`. **Dentro de `.neg-swatch` y `.neg-preview`
se usa `var(--neg-acento*)` directo, nunca `--ua-neg`** (2.4). **Ancho:** vista
previa fija a la izquierda. Comprobación: foto del muestrario con los 7 puntos
de 7 colores distintos, en claro y en oscuro, y la vista previa con un negocio
distinto del activo.

---

## 4. Requisitos de siempre

### 4.1 Altura y unidades
- Nada de `vh` suelto. Altura de pantalla: `height: 100vh; height: var(--vj-alto, 100vh); height: 100dvh;`.
- `--vj-alto`: P1 lo mide en `app.js` (`Math.round(window.innerHeight) + 'px'`
  al arrancar y en `resize` y `orientationchange`) **solo si**
  `!(window.CSS && CSS.supports('height', '100dvh'))` y lo escribe en
  **`document.documentElement`**, no en `#phone`. `#phone` lo hereda. Cuando
  `lesson.js` escribe el suyo en `#phone`, ese gana mientras dura la lección, y
  al salir `app.js:178` lo quita y vuelve a valer el de `<html>`: la línea 178
  se queda como está. Comprobar con `VIEJO=1`: `home → lesson → ✕ → home` y
  medir que `getComputedStyle(#phone).height` sea `innerHeight`.
- `--vj-vh` (escenas `Barrio.escena` fuera de la lección): `vj-escena.css:72-73`
  calcula la figura con `var(--vj-vh, 1vh)` cuando no hay consultas de
  contenedor (iOS 15 entero), y fuera de la lección nadie lo mide: en Safari en
  pestaña sería el `vh` grande. P1 escribe también en `document.documentElement`
  `--vj-vh = innerHeight / 100 + 'px'` cuando
  `!CSS.supports('container-type', 'size')`, con los mismos eventos. Dentro de la
  lección manda el que `lesson.js` pone en su raíz. Y cada caja que contenga una
  escena le da alto explícito (3.3, 3.12).
- Variables con `dvh` dentro, solo en `@supports (height: 100dvh)`.
- `.modal` y `.sheet` conservan `max-height` en `vh` seguido de `dvh`.

### 4.2 iOS 15.0
Sin `color-mix()`, consultas de contenedor ni `:has()` fuera de `@supports` con
respaldo plano. `gap` en flex existe desde iOS 14.1: se puede usar.
`aspect-ratio` desde iOS 15: se puede usar. `inset` desde iOS 14.5: se puede usar.
`overscroll-behavior` llega en iOS 16: solo como mejora. `:focus-visible` desde
iOS 15.4: escribir también `:focus` con contorno para 15.0–15.3, **en una regla
aparte**: si `:focus` y `:focus-visible` van en la misma lista de selectores,
iOS 15.0–15.3 descarta la regla entera.

### 4.3 Temas, negocio y movimiento
Cada pieza nueva se mira en claro y oscuro (`html[data-theme]`), con los 7
negocios y con `data-personaliza="off"`. Movimiento reducido: bloque
`@media (prefers-reduced-motion: reduce)` en cada hoja nueva que pone
`animation: none` en las piezas que laten, ondean o corren (`.ua-parada.is-hoy`,
`.ua-chispa`, `.ua-foco`, `.ua-guirnalda`, `.vj-late`, burbujas) y
`scroll-behavior: auto`; `tokens.css` acorta duraciones pero **no** quita
retrasos ni bucles, por eso hace falta el bloque.

### 4.4 Accesibilidad
Orden de lectura = orden del DOM = orden visual (3.1 explica la calle; las dos
excepciones aceptadas, la barra de pestañas y el panel de la calle en ancho,
están explicadas en 2.7 y 3.1). Foco visible en todo lo tocable: **se queda el
de `base.css`**, `outline: 3px solid var(--blue); outline-offset: 2px` (`--blue`
no lo toca ningún negocio, `temas.css:32-33`; `--vj-borde` en oscuro daría unos
2,3:1, menos de 3:1).
Contraste 4,5:1 en texto normal, 3:1 en textos de 1,375rem o más y en iconos;
se mide en claro y oscuro. Toque mínimo 44×44 px (`--vj-toque`). Ningún estado
solo por color: hecho lleva ✓, cerrado lleva candado, hoy lleva letrero,
opcional lleva etiqueta. Fichas del HUD y paradas con `aria-label` completo.

### 4.5 Rendimiento de la calle
Medido en la maqueta: 3586 nodos (3005 en la calle), 143 SVG, 50 paradas, 28
filas, 8 cruceros, 7412 px de alto en teléfono y 9964 en compu, entre 25 y 54
animaciones vivas. Para la app:
- Se pintan completas (fachadas SVG, focos, guirnaldas) solo las filas del
  **nivel actual y el de al lado** (±1). Las demás filas llevan su `.ua-lote` con
  color plano y la parada; un `new IntersectionObserver(fn, { root: calle,
  rootMargin: '600px 0px' })` (iOS 12.2+), donde `calle` es `.ua-calle` (con la
  raíz implícita el margen no salta el recorte de `.ua-calle`), les pone la
  fachada cuando se acercan, una vez. Sin `IntersectionObserver` se pinta todo
  de una (respaldo).
- **Nada salta al cargar**: cada `.ua-fila` tiene alto fijo en `rem` (el mismo
  con fachada y sin ella) y la fachada va en una capa `position: absolute`
  dentro de `.ua-lote`. Como la calle sube, las fachadas se insertan encima de
  donde está quien juega y Safari no tiene `overflow-anchor`. Al repintar se
  hace `observer.disconnect()` del anterior.
- **Nada de `filter` ni `backdrop-filter` en la calle**: lo cerrado se pinta con
  colores planos `--ua-apagado` y `--ua-apagado-s` (la maqueta usa
  `saturate()` en `.ua-fila.is-cerrada` y `.ua-cuadra.is-cerrada`: no se copia).
  Sombras solo duras (`0 .3rem 0`), sin desenfoque.
- Meta al abrir: **menos de 1500 nodos** en la calle y **15 animaciones vivas o
  menos** (`document.getAnimations().length`). Solo animan: la parada de hoy, su
  letrero, Chispa y los focos del crucero del nivel actual. Nada de
  `box-shadow` animado; solo `transform` y `opacity`.
- Las fachadas se construyen como cadena HTML y se insertan con un solo
  `innerHTML` por fila (como la maqueta), no nodo a nodo.
- El repintado de `REPINTABLE` (cada minuto el HUD; la calle cuando cambia el
  estado) no repite animaciones de entrada. P2 mide cuánto tarda un
  `UI.Router.refresh()` de `home` (con el vigilante de `iconos.js` sobre `#view`
  incluido) y lo anota.

### 4.6 Áreas seguras del iPhone
HUD: `padding-top: env(safe-area-inset-top)`. Barra de pestañas y pies pegados
(`.vj-hoja__pie`, pie de la misión, dock del mentor): `padding-bottom:
max(.5rem, env(safe-area-inset-bottom))`. En apaisado: `padding-left/right` con
`env(safe-area-inset-left/right)` en `.ua-barra` y en `#phone`. Avisos y
ventanas: ver el último punto de 2.7. `index.html` ya tiene
`viewport-fit=cover`: P1 lo comprueba. El teléfono acostado usa la disposición
de teléfono (2.7), con las áreas seguras laterales en `#phone`.

---

## 5. La obra en paquetes

Reglas: **seis paquetes**; cada archivo tiene **un solo dueño**. P1 va primero y
sola. P2–P6 dependen solo de P1 y **pueden ir a la vez** porque no comparten
ningún archivo. `index.html` y `sw.js` son solo de P1, y P1 crea vacíos (con su
cabecera de comentario) todos los archivos nuevos de los demás, para que nadie
más necesite tocarlos. Nadie toca `css/components.css`, `css/screens.css`,
`css/tokens.css`, `css/juegos.css`, `css/vj-kit.css`, `css/vj-escena.css`,
`css/captura.css`, `css/plaza.css`, `css/puesto.css`, `css/impulso.css`,
`js/core/barrio.js`, `js/core/mentor.js`, `js/screens/lesson.js`,
`js/core/engine.js`, `js/core/store.js`, ni datos de lecciones. Cada paquete:
- lleva su `avance.md` en su carpeta de trabajo (fuera del repo) con lo hecho y
  lo que falta, para que un relevo pueda seguir si se corta;
- trabaja su lista **en el orden escrito** (lo primero es lo que más se ve; si
  el tiempo no alcanza, lo último queda anotado para el relevo, nunca a medias
  sin anotar);
- termina corriendo los revisores (`for f in tools/check-*.js; do node $f ||
  echo FALLA $f; done`) y sus fotos de 6.3; no hay paquete aparte de
  «verificar».

Carga estimada: unos 45 minutos cada uno; P1 y P2 son los más cargados (ver
«Dudas para el coordinador»).

### P1 — Kit y cascarón (~45 min) · primero y solo
**Archivos:** `css/vj-app.css` (nuevo), `js/core/ico-calle.js` (nuevo),
`css/base.css`, `js/app.js`, `js/core/ui.js`, `index.html`, `sw.js`,
`css/temas.css` (solo el comentario de la lista cerrada), y crea vacíos con
cabecera: `css/calle.css`, `js/screens/calle-dibujo.js`
(`window.CalleDibujo = {};`), `css/mision-calle.css`, `css/perfil-calle.css`,
`css/pantallas-calle.css`, `css/rincones-calle.css`, `js/data/mision-voces.js`
(`window.MISION_VOCES = {};`).
**Trabajo exacto, en este orden:**
1. `index.html` y `sw.js` primero (así el resto de paquetes ya tiene dónde
   escribir): los seis `<link>` nuevos entre `vj-escena.css` y `juegos.css` en
   el orden de 2.1; `<script src="js/core/ico-calle.js">` antes de los de
   `js/screens/`; `<script src="js/screens/calle-dibujo.js">` justo antes de
   `home.js`; `<script src="js/data/mision-voces.js">` con los demás de
   `js/data/`. Comprobar `viewport-fit=cover`. `sw.js`: `VERSION` → `v1.34.0`;
   añadir a `PRECACHE` `./css/vj-app.css`, `./css/calle.css`,
   `./css/mision-calle.css`, `./css/perfil-calle.css`,
   `./css/pantallas-calle.css`, `./css/rincones-calle.css`,
   `./js/core/ico-calle.js`, `./js/screens/calle-dibujo.js`,
   `./js/data/mision-voces.js`.
2. `base.css` (2.7): `#phone` llena la ventana, fuera marco, radio y sombra;
   `.stage__glow { display: none }` (el HTML se queda); conservar
   `#phone[data-screen="lesson"]` y `#view{overflow:hidden}` de la lección.
3. `app.js`: `onRoute` escribe `body[data-pantalla]` y llama a
   `UI.soltarAvisos()` fuera de `mission`; `showChrome` pone `.con-barras`;
   `renderTopbar` → `className = 'ua-hud'` con las fichas de 2.7 (incluido el
   HUD en 320 px); `renderTabbar` → `className = 'ua-barra'`, pestaña «Calle»;
   medidas `--vj-alto` y `--vj-vh` en `<html>` (4.1; **no** tocar `app.js:178`);
   tira sin conexión (3.0); al cambiar de modo con `UI.alCambiarAncho`, cerrar
   la hoja y refrescar si es `REPINTABLE`. Mismas acciones y destinos.
4. `vj-app.css`: variables 2.3–2.4 (con `:root, [data-negocio]`, sutil/off y
   «visible»); cascarón 2.7 (base teléfono + la única consulta de ancho con
   `.con-barras`); vestido 2.5 con `:where(body:not([data-pantalla="lesson"]))`
   **y sus variantes y estados reescritos (2.2)**; piezas nuevas generales 2.5,
   incluidas `.ua-panel`, `.ua-renglon`, `.ua-dato`, `.ua-libreta`;
   `.toast-layer` y `.modal-layer` con áreas seguras; `@keyframes vj-sube` y
   `vj-cae-papel`; movimiento reducido; `@supports` donde toque; foco de 4.4.
5. `ui.js` (ES5): `sheet` con `opts.pie`, `opts.titulo`, `.ua-hoja-cierra`,
   `role="dialog"` y foco; `UI.cabecera`, `UI.vacio`, `UI.cargando`,
   `UI.sinRed`, `UI.esAncho`, `UI.alCambiarAncho`, `UI.retenerAvisos`,
   `UI.soltarAvisos` (2.6).
6. `ico-calle.js`: el objeto de iconos de la maqueta (2.5).
7. `temas.css`: solo el comentario de la lista cerrada (2.4).
**Cómo se comprueba:** revisores en verde (en especial `check-precache`,
`check-css-respaldos`, `check-juegos`); fotos de `home`, `profile`, `mentor`,
una hoja (`Shop.open()`), una ventana (`UI.confirm`, con sus botones ya
vestidos) y una tira con `UI.toast` en sus cinco tipos (sin tipo, green, red,
gold, blue) a 390×844 y 1366×768, en claro y oscuro; la lección `n1-05` antes y
después en sus fases (3.2), idéntica, y en 1366×768 el ancho de `#view` igual al
de la ventana (lo mismo con `mission n1-04` y la bienvenida); 844×390: barra
abajo y las cinco pestañas tocables; HUD a 320×568 con ⚡x2 y 12 480 XP; consola
sin errores; `getComputedStyle(#phone).height` = alto de la ventana en Chromium
y WebKit, y con `VIEJO=1` tras `home → lesson → ✕ → home`; con
`data-personaliza="off"` y con «sutil», `.ua-aplica` en naranja de marca;
`grep -n "var(--ua-neg" css/*.css` solo en la lista cerrada.

### P2 — La calle (~45 min) · depende de P1
**Archivos:** `js/screens/home.js`, `js/screens/calle-dibujo.js`,
`css/calle.css`.
**Reparto entre los dos JS:** `calle-dibujo.js` expone `window.CalleDibujo`
con funciones puras que devuelven cadenas HTML, portadas de la maqueta
(`lab/interfaz-a.html:1346-2240`): `fila(item, opc)`, `crucero(boss, opc)`,
`fachada(vecino, estado)`, `casitas(estado, semilla)`, `cortina()`,
`inicio(negocio)`, `metaFinal(texto)`, `tablero(datos)`, y `perezosa(raiz)`
(el `IntersectionObserver` de 4.5, devuelve el observador para poder hacer
`disconnect()`). `home.js` arma la pantalla con datos reales
(`Engine.pathState()`, `CONFIG.LEVELS`, `CONFIG.BOSSES`) y conserva sus
módulos, hojas y `openNode`.
**Trabajo exacto, en este orden** (todo es 3.1):
1. `calle-dibujo.js` y su CSS: filas, paradas con sus cinco estados
   (`is-opcional` incluido), huella, placas sticky, cruceros, inicio «Tu
   puesto», meta final; filas de alto fijo, sin `filter`.
2. `home.js` `render`: `.ua-vista` sin clases `screen`/`home`, tarjeta Hoy
   (con su versión baja), `.ua-calle`, aviso de juegos, anuncio al final del
   DOM; entrar o repintar; `irAHoy`; guardar y reponer `scrollTop`.
3. Hojas: encargo (`lessonSheet` con pie según estado), reto (`bossSheet`),
   nivel (`levelSheet`), y la hoja «Tablero del barrio» con los módulos
   enteros; letrero del tablero y regalo de Hoy.
4. Ancho: panel con encargo, «Volver a la de hoy», meta y módulos; parada
   elegida en el módulo.
5. Rendimiento (4.5): carga perezosa, conteos, tinte «visible» sobre el cielo.
En `calle.css` van las clases `ua-` de la calle de la maqueta (`.ua-hoy`,
`.ua-toldo`, `.ua-meta`, `.ua-regalo`, `.ua-marco`, `.ua-cielo`, `.ua-calle`,
`.ua-ruta`, `.ua-cuadra`, `.ua-placa`, `.ua-fila`, `.ua-lotes`, `.ua-lote`,
`.ua-banqueta`, `.ua-muro`, `.ua-huella`, `.ua-escalera`, `.ua-parada`,
`.ua-letrero-hoy`, `.ua-vecino`, `.ua-chispa`, `.ua-tablero`, `.ua-crucero`,
`.ua-guirnalda`, `.ua-foco`, `.ua-semaforo`, `.ua-reto`, `.ua-inicio`,
`.ua-meta-final`, `.ua-cort`, `.ua-encargo`, `.ua-mini`, `.ua-vista` y la
colocación `.ua-vista > .ua-panel`), `@keyframes ua-halo` y `ua-llega`, el fondo
`#phone[data-screen="home"]` y `#view{overflow:hidden}`.
**Cómo se comprueba:** perfiles de 6.1 «primer día», «a medias», «nivel 1 +
reto», «todo hecho», «sin vidas», «con Impulso»: la parada de hoy queda a la
vista al abrir; tocar cada estado hace lo de hoy; el letrero y el regalo abren
el tablero y «Reclamar» funciona; `HomeScreen.openNode('n1-05')` abre hoja en
teléfono y panel en compu; a 320×568 y 390×664 la calle tiene 300 px visibles o
más; el anuncio sigue al final; conteo de nodos y animaciones (4.5); tiempo de
un `Router.refresh()`; `check-plan`, `check-gratis`, `check-motor` en verde.

### P3 — Misión real (~45 min) · depende de P1
**Archivos:** `js/screens/mission.js`, `css/mision-calle.css`,
`js/data/mision-voces.js`, `tools/check-voces-mision.js` (nuevo).
**Trabajo exacto, en este orden:** 3.3 completo:
1. Los cuatro pasos con todo lo que hoy se puede hacer: bocina «Escuchar el
   desafío», frase del reto real, campos sin bloqueo nuevo (sin micrófono en
   `num`), tabla de botones de revisión (incluidos «Entregar de todas formas»,
   «EDITAR» y «GUARDAR CAMBIOS»), «Copiar» de la plantilla, renglones con
   lápiz, premio con `UI.retenerAvisos`/`UI.soltarAvisos`.
2. Escenas con alto explícito y respaldo de iOS 15; pie no pegajoso en
   teléfono; ancho.
3. Borrador en memoria.
4. `MISION_VOCES` de las 7 misiones con las reglas de voz y el revisor nuevo.
Clases `.ua-mision`, `.ua-mhud`, `.ua-marriba(--der)`, `.ua-msobre`,
`.ua-mlado`, `.ua-mcaja`, `.ua-tarea`, `.ua-campo`, `.ua-ideas`, `.ua-idea`,
`.ua-rubrica`, `.ua-rub`, `.ua-premio`, `.ua-mletrero` y `@keyframes ua-sello`.
Ni la palabra «Impulso» en `mission.js` (`check-gratis`, punto 5).
**Cómo se comprueba:** `mission {id:'n1-04'}` (Mau, 4 campos) de punta a punta
con respuestas buenas y malas (pulir y «Entregar de todas formas»); `m1-05`
(campos numéricos, sin micrófono, uno vacío deja seguir);
`mission {id: CONFIG.BOSSES[0].id, boss:true}` (Chispa y la frase del reto); una
misión ya entregada (entra a revisión, EDITAR, GUARDAR CAMBIOS → «Cambios
guardados»); el orden de los avisos (no existe insignia de «primera misión» en
`CONFIG.BADGES`: se comprueba con `boss-1` en un perfil nuevo, insignia
`first-boss`, y con el aviso de materiales tras `n1-04`; los dos salen después
de «Volver a la calle», nunca encima del premio); salir con ✕ y volver
(borrador); `n1-04` con `VIEJO=1` a
320×568; `check-captura`, `check-gratis`, `check-voces-mision` en verde.

### P4 — Perfil, ajustes, Mi Negocio y Mi emprendimiento (~45 min) · depende de P1
**Archivos:** `js/screens/profile.js`, `js/screens/business.js`,
`js/screens/venture.js`, `css/perfil-calle.css`.
**Trabajo exacto, en este orden:** 3.4 (perfil), 3.5 (ajustes con la lista
real), 3.10 (Mi Negocio), 3.11 (Mi emprendimiento); «ruta» → «calle» en
`profile.js:59, 67`, `business.js:200`, `venture.js:521`. Clases `.ua-perfil`,
`.ua-cred`, `.ua-foto` (+`__puesto`, `__chispa`), `.ua-puesto`, `.ua-marcador`,
`.ua-insignias`, `.ua-insignia`, `.ua-conocidos`, `.ua-conocido`, `.ua-dias`,
`.ua-negocio` en `perfil-calle.css`. `.ua-renglon`, `.ua-dato` y `.ua-libreta`
son de P1: aquí solo se usan o se les añaden variantes. No renombrar
`doss-item` ni `is-filled`. Ni la palabra «Impulso» en `business.js`.
**Cómo se comprueba:** perfil con 0 y con 10 insignias, con y sin negocio, con
0 y 3 vecinos conocidos («3 de 4», Don Ramiro aparte); cada botón lleva a donde
iba; ajustes: salen los 9 grupos con Impulso, cada interruptor (Modo oscuro,
Sonido, Vibración, Recordatorios) cambia y se guarda, atrás vuelve a Perfil;
negocio con 0 y 7 secciones, accesos con y sin sus condiciones; emprendimiento
con y sin datos; todo en claro, oscuro, con `calido` y `digital`, con
«sutil» y con la personalización apagada; `check-captura`, `check-plan`,
`check-gratis` en verde.

### P5 — Simulador, mentor, liga y tienda (~45 min) · depende de P1
**Archivos:** `js/screens/simulator.js`, `js/screens/mentor.js`,
`js/screens/league.js`, `js/screens/shop.js`, `css/pantallas-calle.css`.
**Trabajo exacto, en este orden:** 3.9 (mentor), 3.8 (simulador, con el
arreglo de oscuro de `.sim-head`, «Reiniciar» y «Jugar de nuevo»), 3.6 (liga,
con la nota de honestidad y el aviso de cada liga), 3.7 (tienda, con las
razones de bloqueo de hoy); «ruta» → «calle» en `simulator.js:578`. No
renombrar `.chat-input` ni `.chat-send`. Ni la palabra «Impulso» en
`simulator.js`. Sin clases nuevas que empiecen por `mic`, `voz`, `cap`… (3.12).
**Cómo se comprueba:** simulador semana 1, evento, resultado, reinicio y final;
mentor vacío y con historial, calculadora y práctica, en teléfono y en ancho;
liga con y sin XP; tienda con y sin monedas y con vidas llenas («Ya tienes todas
las vidas»); claro y oscuro; `check-captura`, `check-gratis` en verde.

### P6 — Bienvenida y rincones (~45 min) · depende de P1
**Archivos:** `js/screens/onboarding.js`, `js/screens/personaliza.js`,
`js/screens/materiales.js`, `js/screens/comparte.js`, `js/screens/plaza.js`,
`js/screens/puesto.js`, `js/screens/impulso.js`, `css/rincones-calle.css`.
`plaza.css`, `puesto.css` e `impulso.css` **no** se tocan: todo choque se
resuelve en `rincones-calle.css`.
**Trabajo exacto, en este orden:** 3.12 (bienvenida, sin tocar `var STEPS` ni
`var CAMPO`, micrófono desde el padre), 3.18 (personalizar, muestrario con
`--neg-acento*` directo), 3.13 (plaza con revisar y ancho), 3.15 (impulso con
ancho), 3.16 (materiales con ancho), 3.14 (puesto con ancho), 3.17 (comparte);
«ruta» → «calle» en `impulso.js:97-99` y `onboarding.js:235, 255, 276, 372`. Sin
emojis nuevos en `plaza.js`.
**Cómo se comprueba:** bienvenida completa hablando y tocando
(`s.onboarded = false`), también con `VIEJO=1`; personaliza con los 7
negocios: los 7 puntos del muestrario de 7 colores distintos en claro y oscuro,
y la vista previa con un negocio distinto del activo; plaza sin puesto y con
puesto, revisar, charla, en teléfono y 1366×768; puesto; impulso con
`CONFIG.IMPULSO.cobroWeb='x'`; materiales con y sin Impulso; comparte;
`check-vitrina`, `check-puesto`, `check-gratis`, `check-impulso`,
`check-captura`, `check-elenco` en verde.

### Revisores: quién responde
Ninguno de los 16 deja de tener sentido; con el nuevo de P3 pasan a 17. Los que
más se arriesgan y su dueño en esta tanda:
- `check-precache` y `check-css-respaldos`: P1 (y cada dueño de hoja nueva para
  sus `@supports`).
- `check-juegos`: P1 (orden de hojas; no se tocan alturas de las hojas que
  mide).
- `check-captura`: P3, P4, P5, P6. Toda clase escrita en `onboarding.js`,
  `venture.js` o `lesson.js` que empiece por `cap`, `voz`, `escala`, `desliza`,
  `completa`, `entiendo`, `sabe`, `mic` o `campo-con-voz` tiene que estar en
  `css/captura.css`, que no tiene dueño: **las clases nuevas llevan prefijo
  `ua-`**. En `onboarding.js` siguen `var STEPS = [` y `var CAMPO = {`.
- `check-gratis`: P2, P3, P4, P5, P6. Da error con cualquier línea de
  `mission.js`, `simulator.js` o `business.js` que contenga la palabra
  «Impulso», aunque sea texto; el acceso a material va por
  `MaterialesScreen.hay()`. La lista blanca de anuncios no cambia.
- `check-vitrina` (todo emoji de `plaza.js` en `js/data/iconos.js`) y
  `check-puesto`: P6.
- `check-voces-mision` (nuevo): P3.

---

## 6. Cómo se comprobará en la tanda siguiente

### 6.1 Perfiles sembrados
**Cómo se siembra** (lo más seguro): en la página, `Store.set(function (s) { … })`,
luego `Store.save(true)` y recargar, para que `Store.load` complete lo que
falte. Base: la receta de `scratchpad/UI/mapa-app.md` (g) (siembra de
`ios-capturas`, `settings.juegosAvisado = true`, `backup.promptedDay = hoy`,
`backup.remind = false`). Campos que se borran solos si no se ponen bien:
- `weekly.week` y `league.week` = `Store.weekKey()` (si no, `rollDay` borra
  retos y liga, `store.js:512-525`);
- `streak` con `lastDay = Store.today()`; `xpToday` con `xpTodayDay` = hoy;
- `hearts = 0` con `heartsTs = Date.now()` (si no, se recargan,
  `store.js:500-507`);
- las paradas de Reto real se marcan en `s.missions[id].done`, no en `lessons`
  (`engine.js:51-54`); `startIndex` decide qué parada es «hoy».
Perfiles:
- **nuevo**: `s.onboarded = false`.
- **primer día**: 0 lecciones, xp 0, racha 0, monedas 0.
- **a medias**: `n1-01..n1-04` hechas con 1-3 estrellas, xp 420, racha 12,
  monedas 340, vidas 4, negocio «velas» sector `hechoamano`.
- **nivel 1 + reto**: nivel 1 completo, reto real pendiente.
- **avanzado**: hasta el nivel 5, 10 insignias, 3 vecinos conocidos, retos
  semanales por reclamar, liga con XP (`league.xp` con su semana), ⚡x2
  (`boostUntil = Date.now() + 600000`), etapa `operating` (otro orden de
  `Persona.ordenPanel`).
- **todo hecho**: las 58 paradas.
- **con historia**: simulador (`s.sim` en semana 1, con evento pendiente, y otro
  terminado), mentor con historial (`s.chat`), Mi Negocio con 0 y con 7
  secciones (`s.dossier`).
- **sin vidas**: `hearts = 0` (con `heartsTs`).
- **con Impulso**: poner una llave en `Impulso.LLAVES` **no basta** (hace falta
  un pase firmado). Para probar, en la página se reemplaza `Impulso.activo` por
  una función que devuelve `true` y se llama a `App.renderChrome()` y
  `UI.Router.refresh()`, o se firma un pase de prueba como hace
  `tools/check-impulso.js`.
- **sin red**: `context.setOffline(true)` tras cargar.

### 6.2 Recorridos (Playwright desde `scratchpad/YO/`, ejemplos `wk.js` y `S-PULV/sonda.js`)
Por cada perfil: abrir, foto de la calle al llegar; tocar la parada de hoy →
hoja → `¡A JUGAR!` → lección (solo que abre); **misión**: los guiones
`?auto=acierta` solo corren en el banco de `lab/`, no en `index.html`, así que se
siembra la lección como hecha y se entra a `mission {id}` → 4 pasos → premio →
de vuelta en la calle; cada pestaña; cada ficha del HUD; cada hoja
(`Shop.open()`, `CompartirAvance.abrir('idea')`, `HomeScreen.openNode('n1-05')`,
hoja del nivel, del reto, del tablero); ajustes; plaza; y los estados de cada
ficha de la sección 3. En cada paso: consola sin errores, nodos y animaciones de
la calle (4.5), foco visible con Tab, y que nada quede tapado por las áreas
seguras.

### 6.3 Tamaños, motores y temas
- Teléfono a pantalla completa 390×844; teléfono **dentro del navegador**
  390×664 (barras de Safari/Chrome); iPhone viejo 320×568 con `VIEJO=1` y
  `VHPX` (`scratchpad/YO/wk.js`); teléfono bajo 360×640; **teléfono acostado
  844×390 y 667×375**; tableta 768×1024 y 1024×768; compu 1366×768 y 1920×1080.
- Motores: Edge (Chromium) y WebKit 26.4 local (Playwright 1.59.1).
- Temas: claro y oscuro; negocios `generico`, `calido`, `digital`; intensidad
  «sutil», «media» y «visible»; `data-personaliza="off"`;
  `prefers-reduced-motion: reduce`.

### 6.4 Fotos para el dueño
Una tira por pantalla (teléfono claro, teléfono oscuro, compu) de: calle al
llegar, hoja del encargo, reto real, misión (paso de campo y premio), perfil,
mentor, negocio, simulador, bienvenida, plaza; más la calle en el iPhone viejo.
Fuera del repositorio.

### 6.5 Lo que solo se ve en un teléfono de verdad
Playwright WebKit no es iOS. Quedan para que el dueño lo mire en su iPhone
después de desplegar: el teclado de iOS sobre el pie de la misión y sobre el
dock del mentor; las barras de Safari que se esconden y aparecen (`dvh` frente a
la medida a mano de 15.0–15.3); las áreas seguras de la app de Capacitor
(`contentInset: 'never'`) con muesca o isla; la fluidez de la calle en un
iPhone viejo; y las voces de lectura en voz alta.

---

## 7. Riesgos, lo que queda fuera y dudas

### Riesgos
- **Capturas de App Store**: `tools/ios-capturas.js` fotografía `home`,
  `business`, `plaza`, `simulator`, `mentor` e `impulso`; las 7 de
  `ios/capturas/` quedarán viejas. Hay que rehacerlas después y que el dueño las
  suba (no en esta tanda; `ios/` no se toca). Sus selectores (`#foot-primary`,
  `.chat-input`, `.chat-send`, `.modal`, `.toast`, `#fx-canvas`, `#view`,
  `#topbar`, `#tabbar`) no cambian de nombre.
- **iPhone**: tras desplegar hay que volver a armar `www/` (`tools/armar-www.js`
  copia solo `PRECACHE`; por eso todo archivo nuevo entra en `PRECACHE` en P1).
- **Calle larga en teléfonos viejos**: si con el plan de 4.5 sigue lenta, el
  respaldo es pintar solo nivel actual ±1 y los demás como placas plegadas.
- **Especificidad y cascada**: si alguien escribe el vestido sin `:where()`, la
  Plaza, el Puesto, Impulso y los tintes del negocio se rompen en silencio; si
  alguien viste una base sin reescribir sus variantes (2.2), los avisos y
  botones pierden color o tamaño.
- **Repintado cada minuto**: animaciones de entrada en `home`, `profile`,
  `league`, `business` se repetirían; prohibidas en el repintado. Lo que el
  jugador eligió (pestaña de la libreta, parada del panel) se guarda en una
  variable del módulo.
- **P1 y P2 son los más cargados**: si no alcanzan, su `avance.md` dice dónde
  quedaron y un relevo sigue con la misma lista.
- **La lección**: queda fuera de todo el vestido (2.2). Si aun así algo cambia
  (texto raíz, fondo de `#phone`), P1 lo ve en las fotos de antes y después.
- **Reglas muertas** en `screens.css` y `components.css`: pesan pero no
  rompen; limpieza en otra tanda.

### Fuera de esta tanda
- Rediseño de la lección.
- Limpieza de reglas muertas de `screens.css` y `components.css`.
- Guardar el borrador de la misión en `Store` (sería un cambio de datos).
- Voces de vecino para las misiones de los niveles 2 a 8 (todavía no tienen
  vecino: hablan con Chispa).
- Rehacer y subir las capturas de App Store; armar `www/` y subir la app de
  iPhone.
- Seguir el tema del sistema (`prefers-color-scheme`): hoy no lo sigue y no se
  cambia.
- «ruta» en `js/core/mentor.js:553` (sin dueño en esta tanda).

### Dudas para el coordinador
1. Ajustes: ¿botón «⚙ Ajustes» con texto en la credencial (lo que propone este
   plan) o solo el engrane de la maqueta?
2. Borrador de la misión: ¿basta en memoria mientras la app esté abierta, o se
   quiere guardar en `Store` (añadir un campo nuevo, sin migrar lo viejo)?
3. ¿Se acepta el revisor nuevo `tools/check-voces-mision.js` (pasarían a ser 17)?
4. Tableta en vertical usa el diseño de teléfono a pantalla completa (como la
   maqueta, con `.ua-rejilla` en dos columnas donde cabe). ¿Vale así o se quiere
   el panel lateral también en vertical?
5. Carga: el crítico técnico estimó que P1 y P2 pasan de 45 minutos. El plan se
   queda en seis paquetes (regla de la casa) y lo resuelve con listas en orden y
   relevo por `avance.md`. Si el dueño acepta un séptimo agente, P2 se parte sin
   tocar a nadie más: P2a `calle-dibujo.js` + `calle.css`, P2b `home.js` (el
   contrato entre los dos ya está escrito en P2). Hay que avisarle del gasto
   antes.
6. Palabra única: el plan elige «calle» en todo lo visible (2.7). ¿De acuerdo, o
   se prefiere que «la ruta» siga siendo el nombre del recorrido y solo la
   pestaña diga «Calle»?

### Respuestas del coordinador (2026-12-09) — mandan sobre las dudas
1. **Ajustes:** botón «⚙ Ajustes» con texto, como propone este plan (se
   encuentra más fácil y da una zona de toque completa).
2. **Borrador de la misión:** en memoria mientras la app esté abierta. `Store`
   no cambia.
3. **Revisor nuevo:** sí; `tools/check-voces-mision.js` es de P3 y pasan a ser 17.
4. **Tableta en vertical:** diseño de teléfono a pantalla completa, con
   `.ua-rejilla` a dos columnas donde quepa. Sin panel lateral en vertical.
5. **Carga:** se quedan los seis paquetes. Quien no alcance deja su `avance.md`
   al día y el coordinador manda un relevo con la misma lista; nadie entrega algo
   a medias sin anotarlo.
6. **Palabra única:** «calle» en todo lo visible, como dice 2.7. Se le enseña al
   dueño en las láminas antes de publicar.

---

## 8. Críticas atendidas

Una línea por hallazgo grave de las dos críticas (D = diseño, T = técnica).

- **D-G1** Ajustes con la lista falsa: **aplicado** (3.5 con los 9 grupos reales
  de `pintarAjustes`, en su orden; P4 los cuenta).
- **D-G2** La misión perdía cuatro cosas y endurecía la regla: **aplicado**
  (3.3: bocina, frase del reto real, tabla de botones con «Entregar de todas
  formas», «EDITAR» y «GUARDAR CAMBIOS», «Copiar», sin campos obligatorios).
- **D-G3** El tablero no cabía en el lote: **aplicado** (3.1 punto 5: letrero de
  la maqueta en la calle y hoja «Tablero del barrio» con los módulos enteros;
  dónde va sin lote libre, con crucero y sin hoy; el regalo abre la hoja).
- **D-G4** La rejilla de ancho alcanzaba a lección, misión y bienvenida:
  **aplicado** (2.7: `#phone.con-barras`; fotos de P1 midiendo el ancho de
  `#view`).
- **D-G5** Teléfono acostado roto: **aplicado** (2.7: la consulta de ancho pide
  `min-height: 540px`; 844×390 y 667×375 en 6.3).
- **D-G6** `--ua-neg` en `:root` congelaba el color: **aplicado** (2.4: `:root,
  [data-negocio]`; muestrario con `--neg-acento*` directo, 3.18; foto de los 7
  colores en P6).
- **D-G7** Plaza, Impulso, Materiales y Puesto sin ancho: **aplicado** (3.13–3.16
  con su diseño de ancho en `rincones-calle.css`; quitada la frase falsa de que
  la plaza ya era ancha).
- **T-G1** El vestido no llegaba a hojas, ventanas ni avisos: **aplicado** (2.2:
  `:where(body:not([data-pantalla="lesson"]))`, `onRoute` escribe
  `body[data-pantalla]`; foto de `UI.confirm` vestido).
- **T-G2** Rejilla de ancho en pantallas sin barras: **aplicado** (mismo arreglo
  que D-G4; la clase se llama `.con-barras`).
- **T-G3** `app.js:178` borraba la medida nueva: **aplicado** con la propuesta
  técnica (4.1: la medida va en `<html>` y la línea 178 se queda), no con la de
  borrar la línea (D-M1), porque así la lección sigue igual.
- **T-G4** Escenas fuera de la lección con `vh` suelto: **aplicado** (4.1:
  `--vj-vh` en `<html>` cuando no hay consultas de contenedor; cajas de escena
  con alto explícito y respaldo, 3.3 y 3.12).
- **T-G5** La base vestida pisaba variantes y estados: **aplicado** (2.2: colores
  por variables y lista de variantes y estados que se reescriben; tira de
  avisos en P1).
- **T-G6** Superficies nuevas sin «sutil» ni «apagado»: **aplicado** (2.4: reglas
  `html[…]` para `.ua-negocio`, `.ua-aplica` y `.ua-puesto`).
- **T-G7** La misión perdía cosas y añadía un bloqueo; PULIR imposible:
  **aplicado** (3.3, igual que D-G2; PULIR vuelve al paso 1 y cada respuesta
  tiene su lápiz, sin ligar criterio con campo).
- **T-G8** Sin `.stage__glow`, «visible» dejaba de funcionar: **aplicado** (2.4:
  tinte en `#phone.con-barras` y en el cielo de la calle; `.stage` se queda).
- **T-G9** Paquetes demasiado grandes, propuesta de 11 agentes: **aplicado en
  parte**. Se rechaza pasar a 11 porque la regla de la casa es como mucho seis
  paquetes; se rebalancea dentro de seis (Mi Negocio y Mi emprendimiento pasan
  a P4, liga y tienda a P5; `.ua-renglon`, `.ua-dato` y `.ua-libreta` a P1;
  `calle-dibujo.js` separa el dibujo de la calle) y cada paquete trabaja una
  lista en orden con relevo. La partición de P2 queda como duda 5.

Menores: aplicados todos los de diseño (M1 por la vía de T-G3; M2–M18) y los
técnicos M1–M16 y M18. El técnico M17 (orden de Tab de la barra lateral) se
acepta por escrito en 2.7 sin mover `<nav>` en `index.html`, porque moverlo
cambiaría la colocación automática de la rejilla en teléfono.
