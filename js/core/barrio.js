/* ==========================================================================
   EL BARRIO — la escena de la lección videojuego

   Arma un rincón del barrio, dibujado por capas (cielo, fondo de lejos,
   lugar, suelo, guirnalda de papel picado y, al frente, la figura con el
   vecino, su utilería y Chispa), y devuelve su control. Sale de la maqueta
   aprobada, lab/videojuego-d.html (líneas 1136-1383); la ropa está en
   css/vj-escena.css. Las reglas: docs/plan-lecciones-juego.md, 13.5.

     var b = Barrio.escena('mau');        // el rincón; nunca falla
     algo.appendChild(b.node);            // y luego, ya colgado:
     b.guirnalda();                       // la guirnalda se mide en px

   El control (la misma API de D):
     { id, rincon, node, vecino, quien,
       pon(quien, momento, gesto)  pone o cambia al vecino (null: nadie, y
                                   entonces Chispa sale grande: .is-sola)
       chispa(cara)                la cara de Chispa en escena
       reacciona(tipo)             'calma' | 'festeja' | 'nubla' | 'fiesta'
       onda()                      onda de luz detrás del vecino
       grupos(n)                   cuántos grupos de focos (uno por paso)
       focos(n)                    prende los primeros n grupos
       noConvence(si)              el «no me convence» del vecino, en su voz
       guirnalda() }               re-arma la guirnalda si cambió el ancho

   Los rincones: la esquina de Mau (afuera, con su moto), la fonda de Doña
   Lupe, la panadería de Beto, el cuarto de Vale y la bodega de Don Ramiro
   (los cuatro por dentro: .vj-esc--dentro), y la plaza para las lecciones
   sin vecino. Un rincón que no existe cae a la plaza: `data-rincon` dice el
   que DE VERDAD se pintó, y si el pedido era un vecino, sale igual en la
   figura (con Chispa chica a su lado). Añadir un rincón es una entrada en
   RINCONES: su lugar (el SVG del fondo cercano) y su utilería (lo que va
   detrás del vecino, con la repisa de Chispa arriba a la derecha); sus
   colores de día y de noche van en css/vj-escena.css.

   No anuncia nada ni se puede tocar: la escena es decorado (aria-hidden) y
   todo lo que pasa en ella lo dice también la lección. Sin sonido propio:
   los sonidos son de Sound (js/core/audio.js) y los pone la lección.

   Con «reducir movimiento» no pone gestos ni onda; lo demás ya lo deja
   quieto tokens.css. Nada depende de que una animación corra para verse.

   No toca el documento al cargarse: solo cuando alguien pide una escena.
   Necesita a Elenco (js/elenco/*) y a Mascot (js/core/mascot.js); sin ellos
   pinta el rincón vacío, sin romperse.
   ========================================================================== */
(function (w) {
  'use strict';

  /* ---------- herramientas ---------- */

  function el(tag, clase) {
    var n = w.document.createElement(tag);
    if (clase) n.className = clase;
    return n;
  }

  /* Se pregunta cada vez (y no una sola al cargar): la persona puede cambiar
     la preferencia con la app abierta. */
  function quieto(opc) {
    if (opc && opc.quieto) return true;
    return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* Vuelve a correr una animación de clase: se quita, se fuerza el cuadro y
     se pone. Con movimiento reducido no se hace nada. */
  function reanima(n, clase, opc) {
    if (!n || quieto(opc)) return;
    n.classList.remove(clase);
    void n.offsetWidth;
    n.classList.add(clase);
  }

  /* Azar con semilla: cada escena se dibuja igual (las mismas estrellas, las
     mismas casas), así las capturas se pueden comparar. */
  var semilla = 7;
  function azar() { semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; }

  /* ---------- las capas que comparte todo el barrio ---------- */

  function svgEstrellas() {
    var s = ['<svg viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">'];
    for (var i = 0; i < 46; i++) {
      s.push('<circle' + (i % 4 === 0 ? ' class="vj-titila"' : '') + ' cx="' + Math.round(azar() * 1000) + '" cy="' + Math.round(azar() * 380) +
        '" r="' + (0.9 + azar() * 1.7).toFixed(1) + '"/>');
    }
    return s.join('') + '</svg>';
  }

  /* Cerros, la parroquia y la ciudad de lejos: el mismo fondo para todo el barrio. */
  function svgFondo() {
    var s = ['<svg viewBox="0 0 2400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">',
      '<path class="vj-l" d="M0 300V200Q300 110 600 180T1200 160T1800 175T2400 150V300Z"/>',
      '<rect class="vj-l" x="1500" y="70" width="56" height="230"/><path class="vj-l" d="M1490 72h76l-38-46z"/>',
      '<rect class="vj-l" x="1566" y="150" width="150" height="150"/><path class="vj-l" d="M1570 152a71 71 0 0 1 142 0z"/>'];
    for (var i = 0; i < 13; i++) {
      var x = 60 + i * 180 + Math.round(azar() * 60), h = 30 + Math.round(azar() * 50), an = 60 + Math.round(azar() * 70);
      if (x > 1460 && x < 1760) continue;
      s.push('<rect class="vj-l" x="' + x + '" y="' + (225 - h) + '" width="' + an + '" height="' + (h + 80) + '"/>');
      if (i % 2) s.push('<rect class="vj-l-luz" x="' + (x + 14) + '" y="' + (240 - h) + '" width="8" height="8"/>');
    }
    return s.join('') + '</svg>';
  }

  /* Una casa del barrio: pretil, ventanas con herrería, puerta y, a veces, tinaco. */
  function casa(x, an, al, k, n, H) {
    var top = H - al, s = [];
    s.push('<rect class="vj-k' + k + '" x="' + x + '" y="' + top + '" width="' + an + '" height="' + al + '"/>');
    s.push('<rect class="vj-pretil" x="' + (x - 6) + '" y="' + (top - 16) + '" width="' + (an + 12) + '" height="20" rx="3"/>');
    if (n % 2 === 0) {
      s.push('<rect class="vj-tinaco" x="' + (x + 22) + '" y="' + (top - 66) + '" width="46" height="50" rx="9"/>');
      s.push('<rect class="vj-tinaco" x="' + (x + 18) + '" y="' + (top - 72) + '" width="54" height="11" rx="5"/>');
    }
    var pisos = al > 300 ? 2 : 1, cols = Math.max(1, Math.floor((an - 40) / 110)), hueco = (an - cols * 64) / (cols + 1), f, c;
    for (f = 0; f < pisos; f++) for (c = 0; c < cols; c++) {
      if (f === pisos - 1 && c === cols - 1 && cols > 1) continue;
      var wx = Math.round(x + hueco + c * (64 + hueco)), wy = top + 46 + f * 128;
      var luz = (n * 5 + c * 3 + f * 7) % 4 !== 0;
      s.push('<rect class="vj-vent' + (luz ? ' vj-vent--luz' : '') + '" x="' + wx + '" y="' + wy + '" width="64" height="78" rx="4"/>');
      s.push('<path class="vj-herr" d="M' + (wx + 21) + ' ' + wy + 'v78M' + (wx + 43) + ' ' + wy + 'v78M' + wx + ' ' + (wy + 39) + 'h64"/>');
    }
    s.push('<rect class="vj-puerta" x="' + (x + an - 82) + '" y="' + (H - 120) + '" width="58" height="120" rx="4"/>');
    return s.join('');
  }

  /* La fila de casas a los dos lados del lugar: `izq` y `der` es lo que el
     lugar ocupa a cada lado del centro C. */
  function calle(s, C, W, H, izq, der) {
    var anchos = [240, 300, 210, 270, 330, 230, 290], altos = [300, 370, 260, 340, 280, 390, 310], x, n = 0, an, al;
    x = C - izq;
    while (x > -40) { an = anchos[n % 7]; al = altos[(n * 3) % 7]; x -= an + 8; s.push(casa(x, an, al, 1 + (n % 6), n, H)); n++; }
    x = C + der;
    while (x < W + 40) { an = anchos[(n + 2) % 7]; al = altos[(n * 5) % 7]; s.push(casa(x, an, al, 1 + ((n + 3) % 6), n, H)); n++; x += an + 8; }
  }

  /* Postes de luz con su farol y el cable que los une. */
  function postes(s, xs, H, W) {
    var cable = 'M0 120';
    xs.forEach(function (px) {
      s.push('<rect class="vj-poste" x="' + px + '" y="' + (H - 420) + '" width="12" height="420"/>');
      s.push('<rect class="vj-poste" x="' + (px + 52) + '" y="' + (H - 422) + '" width="34" height="12" rx="5"/>');
      s.push('<path class="vj-cable" d="M' + (px + 6) + ' ' + (H - 410) + 'q30 -14 60 -4"/>');
      s.push('<circle class="vj-farol-luz" cx="' + (px + 69) + '" cy="' + (H - 400) + '" r="34"/>');
      cable += ' Q' + (px - 200) + ' 200 ' + (px + 6) + ' ' + (H - 408);
    });
    s.push('<path class="vj-cable" d="' + cable + ' Q' + (W - 200) + ' 200 ' + W + ' 120"/>');
  }

  /* ---------- los lugares ---------- */

  /* La esquina de Mau: «Abarrotes La Esquina» (donde se compra las papas) al
     centro, detrás de él, y la fonda de Doña Lupe al lado, donde come diario
     (lab/elenco/biblia.json). */
  function lugarEsquina() {
    var W = 2400, H = 520, C = 1200, s = [], r, a, b, p, q;
    s.push('<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">');
    calle(s, C, W, H, 590, 290);
    // la fonda
    s.push('<rect class="vj-fonda" x="' + (C - 584) + '" y="' + (H - 300) + '" width="300" height="300"/>');
    s.push('<rect class="vj-pretil" x="' + (C - 590) + '" y="' + (H - 316) + '" width="312" height="20" rx="3"/>');
    s.push('<rect class="vj-letrero-l" x="' + (C - 566) + '" y="' + (H - 286) + '" width="264" height="62" rx="8"/>');
    s.push('<text class="vj-letrero-t" x="' + (C - 434) + '" y="' + (H - 258) + '" font-size="30" text-anchor="middle">FONDA</text>');
    s.push('<text class="vj-letrero-t" x="' + (C - 434) + '" y="' + (H - 233) + '" font-size="20" text-anchor="middle">DOÑA LUPE</text>');
    s.push('<rect class="vj-vent vj-vent--luz" x="' + (C - 560) + '" y="' + (H - 200) + '" width="120" height="96" rx="6"/>');
    s.push('<rect class="vj-puerta" x="' + (C - 410) + '" y="' + (H - 150) + '" width="72" height="150" rx="5"/>');
    s.push('<rect x="' + (C - 556) + '" y="' + (H - 92) + '" width="96" height="88" rx="4" fill="#24312a"/>');
    s.push('<text class="vj-letrero-t" x="' + (C - 508) + '" y="' + (H - 60) + '" font-size="20" text-anchor="middle" style="fill:#f2eedf">HOY</text>');
    s.push('<text class="vj-letrero-t" x="' + (C - 508) + '" y="' + (H - 34) + '" font-size="17" text-anchor="middle" style="fill:#f2eedf">mole</text>');
    // la tiendita
    s.push('<rect class="vj-tienda" x="' + (C - 280) + '" y="' + (H - 340) + '" width="560" height="340"/>');
    s.push('<rect class="vj-pretil" x="' + (C - 288) + '" y="' + (H - 356) + '" width="576" height="20" rx="3"/>');
    s.push('<rect class="vj-letrero-l" x="' + (C - 258) + '" y="' + (H - 326) + '" width="516" height="84" rx="10"/>');
    s.push('<text class="vj-letrero-t" x="' + C + '" y="' + (H - 280) + '" font-size="44" text-anchor="middle" letter-spacing="3">ABARROTES</text>');
    s.push('<text class="vj-letrero-t" x="' + C + '" y="' + (H - 253) + '" font-size="22" text-anchor="middle" letter-spacing="6">LA ESQUINA</text>');
    s.push('<rect class="vj-hueco" x="' + (C - 236) + '" y="' + (H - 226) + '" width="320" height="226"/>');
    s.push('<rect class="vj-cortina" x="' + (C - 236) + '" y="' + (H - 226) + '" width="320" height="54"/>');
    for (r = 0; r < 4; r++) s.push('<rect x="' + (C - 236) + '" y="' + (H - 214 + r * 12) + '" width="320" height="2" fill="rgba(0,0,0,.18)"/>');
    var colores = ['#e8473a', '#ffc93c', '#3fb37f', '#2f8fe0', '#f28a5b', '#b56ce8'];
    for (a = 0; a < 3; a++) {
      s.push('<rect x="' + (C - 226) + '" y="' + (H - 116 + a * 38) + '" width="300" height="5" fill="rgba(0,0,0,.28)"/>');
      for (b = 0; b < 9; b++) s.push('<rect x="' + (C - 220 + b * 33) + '" y="' + (H - 140 + a * 38) + '" width="24" height="24" rx="3" fill="' + colores[(a + b) % 6] + '"/>');
    }
    s.push('<path class="vj-herr" d="M' + (C - 226) + ' ' + (H - 160) + 'h300"/>');
    for (p = 0; p < 7; p++) s.push('<path d="M' + (C - 214 + p * 42) + ' ' + (H - 160) + 'h28l-3 30h-22z" fill="' + (p % 2 ? '#ffc93c' : '#e8473a') + '"/>');
    s.push('<rect x="' + (C + 104) + '" y="' + (H - 212) + '" width="150" height="212" rx="12" fill="#f4f7fb"/>');
    s.push('<rect x="' + (C + 116) + '" y="' + (H - 198) + '" width="126" height="150" rx="6" fill="#9fd3ec"/>');
    for (q = 0; q < 6; q++) s.push('<rect x="' + (C + 126 + q * 19) + '" y="' + (H - 150) + '" width="11" height="34" rx="4" fill="' + colores[q] + '"/>');
    postes(s, [C - 1100, C - 640, C + 330, C + 1000], H, W);
    return s.join('') + '</svg>';
  }

  /* La plaza: el rincón neutro del barrio para las lecciones sin vecino
     (niveles 2 a 8) y la reserva de los rincones que faltan. Kiosco, árboles
     y bancas. */
  function lugarPlaza() {
    var W = 2400, H = 520, C = 1200, s = [], i;
    s.push('<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">');
    calle(s, C, W, H, 640, 640);
    function arbol(x, al) {
      s.push('<rect class="vj-tronco" x="' + (x - 12) + '" y="' + (H - al * 0.45) + '" width="24" height="' + (al * 0.45) + '"/>');
      s.push('<circle class="vj-arbol" cx="' + x + '" cy="' + (H - al * 0.62) + '" r="' + (al * 0.3) + '"/>');
      s.push('<circle class="vj-arbol-2" cx="' + (x - al * 0.16) + '" cy="' + (H - al * 0.74) + '" r="' + (al * 0.2) + '"/>');
      s.push('<circle class="vj-arbol" cx="' + (x + al * 0.18) + '" cy="' + (H - al * 0.8) + '" r="' + (al * 0.22) + '"/>');
    }
    arbol(C - 560, 380); arbol(C + 560, 400); arbol(C - 380, 300); arbol(C + 390, 290);
    // el kiosco
    s.push('<rect class="vj-kiosco" x="' + (C - 250) + '" y="' + (H - 54) + '" width="500" height="54" rx="6"/>');
    s.push('<rect class="vj-pretil" x="' + (C - 250) + '" y="' + (H - 54) + '" width="500" height="10"/>');
    for (i = 0; i < 6; i++) s.push('<rect class="vj-kiosco" x="' + (C - 216 + i * 82) + '" y="' + (H - 250) + '" width="18" height="198"/>');
    s.push('<path class="vj-herr" d="M' + (C - 216) + ' ' + (H - 100) + 'h428"/>');
    s.push('<rect class="vj-techo" x="' + (C - 270) + '" y="' + (H - 272) + '" width="540" height="26" rx="8"/>');
    s.push('<path class="vj-techo" d="M' + (C - 250) + ' ' + (H - 270) + 'Q' + C + ' ' + (H - 430) + ' ' + (C + 250) + ' ' + (H - 270) + 'Z"/>');
    /* sin banderita en la punta: caía justo detrás de la estrella de Chispa y parecía suya */
    // bancas
    [C - 470, C + 330].forEach(function (x) {
      s.push('<rect class="vj-puerta" x="' + x + '" y="' + (H - 64) + '" width="140" height="14" rx="4"/>');
      s.push('<rect class="vj-puerta" x="' + x + '" y="' + (H - 92) + '" width="140" height="12" rx="4"/>');
      s.push('<rect class="vj-poste" x="' + (x + 10) + '" y="' + (H - 50) + '" width="10" height="50"/><rect class="vj-poste" x="' + (x + 120) + '" y="' + (H - 50) + '" width="10" height="50"/>');
    });
    postes(s, [C - 900, C + 820], H, W);
    return s.join('') + '</svg>';
  }

  /* ---------- la utilería ---------- */

  /* La moto de reparto de Mau, con la caja amarilla donde se monta Chispa
     (mira a la izquierda). */
  function utileriaMoto() {
    return '<svg viewBox="0 0 280 140" aria-hidden="true" focusable="false">' +
      '<ellipse cx="146" cy="134" rx="132" ry="6" fill="rgba(0,0,0,.28)"/>' +
      '<circle cx="214" cy="110" r="25" fill="#262a33"/><circle cx="214" cy="110" r="10" fill="#a9b1bf"/>' +
      '<circle cx="58" cy="110" r="25" fill="#262a33"/><circle cx="58" cy="110" r="10" fill="#a9b1bf"/>' +
      '<path d="M58 110L80 52" stroke="#3b3f4a" stroke-width="7" stroke-linecap="round"/>' +
      '<rect x="190" y="60" width="86" height="8" rx="3" fill="#262a33"/>' +
      '<path fill="#e5483b" d="M76 50L102 48C112 58 114 66 110 72L186 70C204 54 250 56 264 72C272 84 268 100 256 104L240 104C238 92 228 84 214 84C200 84 190 92 188 104L114 112L92 112C94 96 90 86 84 80C86 70 84 60 76 50Z"/>' +
      '<path fill="#b7322a" d="M114 112L188 104C190 98 192 94 196 90L112 96Z"/>' +
      '<path d="M32 104Q58 70 86 98" fill="none" stroke="#b7322a" stroke-width="9" stroke-linecap="round"/>' +
      '<rect x="156" y="56" width="70" height="14" rx="7" fill="#262a33"/>' +
      '<path d="M58 49L94 45" stroke="#262a33" stroke-width="7" stroke-linecap="round"/>' +
      '<ellipse cx="76" cy="60" rx="6" ry="7" fill="#ffe59a"/>' +
      '<rect x="196" y="2" width="78" height="56" rx="8" fill="#ffc93c" stroke="#c98f00" stroke-width="3"/>' +
      '<path d="M197 15H273" stroke="#c98f00" stroke-width="3"/>' +
      '<text x="235" y="42" text-anchor="middle" font-size="12.5" font-weight="900" fill="#7a4a00" font-family="Nunito, sans-serif" letter-spacing="1">REPARTO</text>' +
      '</svg>';
  }

  function sinUtileria() { return ''; }

  /* ---------- los rincones por dentro (Lupe, Beto, Vale, Ramiro) ----------
     Son cuartos: el dibujo llena la escena de arriba abajo (.vj-esc--dentro
     en css/vj-escena.css) y el cielo se ve por una ventana o por la cortina.
     Día y noche los pone la hoja: el cielo de la ventana, la penumbra y la
     luz de las lámparas usan las mismas variables del barrio de afuera.
     Mismo lienzo para los cuatro: 2400 × 900, centro en 1200, piso abajo.

     Dónde poner lo que cuenta quién es cada quien: la figura (vecino y
     Chispa) tapa el centro y la izquierda. Lo que siempre se ve es la
     columna de la derecha, de C+240 a C+410 en el teléfono (hasta C+530 en
     ancho), entre la guirnalda (y≈270) y la cabeza de Chispa (y≈630). Ahí
     va lo de cada quien; lo demás es barrio para las pantallas anchas. */
  var HD = 900;

  function abre(W, H) {
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">';
  }

  /* Una ventana a la calle: el cielo (de día o de noche), las azoteas de
     enfrente, el astro, unas estrellas y la herrería. */
  function ventana(s, x, y, an, al) {
    var i;
    s.push('<rect class="vj-marco" x="' + (x - 14) + '" y="' + (y - 14) + '" width="' + (an + 28) + '" height="' + (al + 28) + '" rx="8"/>');
    s.push('<rect class="vj-afuera" x="' + x + '" y="' + y + '" width="' + an + '" height="' + al + '"/>');
    s.push('<rect class="vj-afuera-1" x="' + x + '" y="' + y + '" width="' + an + '" height="' + Math.round(al * 0.45) + '"/>');
    s.push('<g class="vj-afuera-estrellas">');
    for (i = 0; i < 7; i++) s.push('<circle cx="' + Math.round(x + 14 + azar() * (an - 28)) + '" cy="' + Math.round(y + 12 + azar() * al * 0.5) + '" r="' + (1.6 + azar() * 1.8).toFixed(1) + '"/>');
    s.push('</g>');
    s.push('<circle class="vj-afuera-astro" cx="' + Math.round(x + an * 0.72) + '" cy="' + Math.round(y + al * 0.28) + '" r="' + Math.round(Math.min(an, al) * 0.13) + '"/>');
    /* las azoteas de enfrente, con un tinaco */
    s.push('<path class="vj-l" d="M' + x + ' ' + (y + al) + 'V' + Math.round(y + al * 0.7) + 'h' + Math.round(an * 0.34) + 'v' + Math.round(al * 0.1) + 'h' + Math.round(an * 0.3) +
      'v-' + Math.round(al * 0.2) + 'h' + Math.round(an * 0.36) + 'V' + (y + al) + 'Z"/>');
    s.push('<rect class="vj-l" x="' + Math.round(x + an * 0.72) + '" y="' + Math.round(y + al * 0.42) + '" width="' + Math.round(an * 0.12) + '" height="' + Math.round(al * 0.1) + '" rx="4"/>');
    s.push('<rect class="vj-l-luz" x="' + Math.round(x + an * 0.12) + '" y="' + Math.round(y + al * 0.8) + '" width="12" height="12"/>');
    s.push('<path class="vj-herr" d="M' + Math.round(x + an / 2) + ' ' + y + 'v' + al + 'M' + x + ' ' + Math.round(y + al / 2) + 'h' + an + '"/>');
    s.push('<rect class="vj-marco" x="' + (x - 22) + '" y="' + (y + al + 6) + '" width="' + (an + 44) + '" height="16" rx="4"/>');
  }

  /* Una lámpara que cuelga del techo; de noche echa su cono de luz. */
  function lampara(s, x, largo, ancho) {
    var y = largo + 44;
    s.push('<path class="vj-luz-cono" d="M' + (x - ancho * 0.4) + ' ' + y + 'L' + (x - ancho * 1.7) + ' ' + (y + 560) + 'H' + (x + ancho * 1.7) + 'L' + (x + ancho * 0.4) + ' ' + y + 'Z"/>');
    s.push('<path class="vj-cable" d="M' + x + ' 0v' + largo + '"/>');
    s.push('<path class="vj-pantalla" d="M' + (x - ancho / 2) + ' ' + (largo + 44) + 'L' + (x - 16) + ' ' + largo + 'h32L' + (x + ancho / 2) + ' ' + (largo + 44) + 'Z"/>');
    s.push('<ellipse class="vj-foquito" cx="' + x + '" cy="' + (largo + 46) + '" rx="' + Math.round(ancho * 0.22) + '" ry="9"/>');
  }

  /* La penumbra de la noche: oscurece tantito el cuarto (de día no se ve).
     Va antes de las lámparas, para que su luz quede encima. */
  function penumbra(s, W, H) {
    s.push('<rect class="vj-penumbra" x="0" y="0" width="' + W + '" height="' + H + '"/>');
  }

  /* La fonda de Doña Lupe por dentro: azulejos, el brasero con sus ollas de
     barro, los jarritos colgados, el reloj que va para las cuatro (a esa hora
     se acaba el guisado) y, en la columna que siempre se ve, el letrero de la
     casa: «Aquí no se regatea» (lab/elenco/biblia.json). El mostrador es su
     utilería. */
  function lugarFonda() {
    var W = 2400, H = HD, C = 1200, s = [abre(W, H)], x, i, f;
    s.push('<rect class="vj-pared" x="0" y="0" width="' + W + '" height="' + H + '"/>');
    /* la franja de azulejos, de lado a lado */
    s.push('<rect class="vj-pared-2" x="0" y="620" width="' + W + '" height="' + (H - 620) + '"/>');
    for (x = 0; x < W; x += 64) for (f = 0; f < 2; f++) {
      s.push('<rect class="vj-azulejo" x="' + (x + 3) + '" y="' + (628 + f * 64) + '" width="58" height="58" rx="3"/>');
      s.push('<path class="vj-azulejo-flor" d="M' + (x + 32) + ' ' + (638 + f * 64) + 'l14 19l-14 19l-14-19Z"/>');
    }
    s.push('<rect class="vj-zoclo" x="0" y="756" width="' + W + '" height="10"/>');
    /* la ventana, a la izquierda */
    ventana(s, C - 610, 230, 240, 230);
    /* el brasero de azulejo con sus dos ollas humeando */
    s.push('<rect class="vj-madera-2" x="' + (C - 700) + '" y="640" width="400" height="' + (H - 640) + '" rx="6"/>');
    for (i = 0; i < 6; i++) s.push('<rect class="vj-azulejo" x="' + (C - 690 + i * 64) + '" y="652" width="58" height="58" rx="3"/>');
    [[C - 610, 120], [C - 420, 96]].forEach(function (o) {
      var cx = o[0], r = o[1] / 2;
      s.push('<g class="vj-vapor"><path d="M' + (cx - 14) + ' ' + (560 - r) + 'q-22 -40 0 -80t0 -80M' + (cx + 16) + ' ' + (566 - r) + 'q22 -36 0 -70t0 -70"/></g>');
      s.push('<ellipse cx="' + cx + '" cy="' + (640 - r * 0.9) + '" rx="' + (r * 1.15) + '" ry="' + (r * 0.95) + '" fill="#b5552b"/>');
      s.push('<rect x="' + (cx - r * 0.8) + '" y="' + (640 - r * 1.95) + '" width="' + (r * 1.6) + '" height="' + (r * 0.36) + '" rx="6" fill="#8f3f1f"/>');
      s.push('<path d="M' + (cx - r * 0.9) + ' ' + (640 - r * 1.1) + 'h' + (r * 1.8) + '" stroke="#f2d6a8" stroke-width="5" stroke-dasharray="4 10" stroke-linecap="round"/>');
    });
    /* el pizarrón del día, arriba al centro (en ancho se asoma sobre la cabeza) */
    s.push('<rect class="vj-madera" x="' + (C - 236) + '" y="96" width="330" height="208" rx="10"/>');
    s.push('<rect class="vj-pizarra" x="' + (C - 222) + '" y="110" width="302" height="180" rx="6"/>');
    s.push('<text class="vj-tiza" x="' + (C - 71) + '" y="160" font-size="40" text-anchor="middle">HOY</text>');
    s.push('<text class="vj-tiza" x="' + (C - 71) + '" y="208" font-size="32" text-anchor="middle">mole</text>');
    s.push('<text class="vj-tiza" x="' + (C - 71) + '" y="250" font-size="24" text-anchor="middle">arroz · frijoles</text>');
    s.push('<text class="vj-tiza" x="' + (C - 71) + '" y="280" font-size="20" text-anchor="middle">agua de jamaica</text>');
    /* la repisa con platos parados y los jarritos colgados (arriba, tras la guirnalda) */
    s.push('<rect class="vj-madera" x="' + (C + 214) + '" y="196" width="400" height="16" rx="4"/>');
    var platos = ['#f4ead2', '#2f6db5', '#f4ead2', '#d9472f', '#f4ead2'];
    for (i = 0; i < 5; i++) {
      s.push('<circle cx="' + (C + 250 + i * 76) + '" cy="158" r="36" fill="' + platos[i] + '"/>');
      s.push('<circle cx="' + (C + 250 + i * 76) + '" cy="158" r="22" fill="none" stroke="' + (i % 2 ? '#f4ead2' : '#2f6db5') + '" stroke-width="5"/>');
    }
    for (i = 0; i < 5; i++) {
      x = C + 250 + i * 76;
      s.push('<path class="vj-cable" d="M' + x + ' 212v12"/>');
      s.push('<path d="M' + (x - 20) + ' 224h40l-6 44q-14 9-28 0z" fill="#b5552b"/>');
      s.push('<path d="M' + (x + 18) + ' 234q15 4 11 16q-3 9-13 9" fill="none" stroke="#b5552b" stroke-width="6"/>');
      s.push('<path d="M' + (x - 16) + ' 236h32" stroke="#f2d6a8" stroke-width="4" stroke-dasharray="3 7" stroke-linecap="round"/>');
    }
    /* el letrero de la casa, colgado de la repisa entre los jarritos; queda
       justo sobre la cabeza de Chispa, en la columna que siempre se ve */
    s.push('<path class="vj-cable" d="M' + (C + 288) + ' 212V300M' + (C + 364) + ' 212V300"/>');
    s.push('<rect class="vj-madera" x="' + (C + 248) + '" y="296" width="164" height="150" rx="10"/>');
    s.push('<rect x="' + (C + 258) + '" y="306" width="144" height="130" rx="6" fill="#fff3d9"/>');
    s.push('<text class="vj-letrero-t" x="' + (C + 330) + '" y="345" font-size="33" text-anchor="middle">AQUÍ</text>');
    s.push('<text class="vj-letrero-t" x="' + (C + 330) + '" y="383" font-size="33" text-anchor="middle">NO SE</text>');
    s.push('<text class="vj-letrero-t" x="' + (C + 330) + '" y="422" font-size="29" text-anchor="middle">REGATEA</text>');
    /* el reloj: diez para las cuatro */
    s.push('<circle cx="' + (C + 506) + '" cy="350" r="50" fill="#f4ead2" stroke="#7a4a2a" stroke-width="8"/>');
    s.push('<path d="M' + (C + 506) + ' 350l22 12M' + (C + 506) + ' 350l-26 -16" stroke="#3a2a22" stroke-width="6" stroke-linecap="round"/>');
    /* mesa con mantel de hule, al fondo a la derecha (pantallas anchas) */
    s.push('<rect x="' + (C + 560) + '" y="690" width="320" height="40" rx="6" fill="#d9472f"/>');
    for (i = 0; i < 8; i++) s.push('<rect x="' + (C + 566 + i * 40) + '" y="690" width="20" height="40" fill="#f4ead2" opacity=".75"/>');
    s.push('<rect class="vj-madera-2" x="' + (C + 590) + '" y="730" width="16" height="' + (H - 730) + '"/><rect class="vj-madera-2" x="' + (C + 834) + '" y="730" width="16" height="' + (H - 730) + '"/>');
    penumbra(s, W, H);
    lampara(s, C + 330, 40, 120);
    lampara(s, C - 470, 60, 120);
    return s.join('') + '</svg>';
  }

  /* La panadería de Beto por dentro: el anaquel de pan, la caja y, junto a
     ella, el frasco con la concha número 200 (la que quemó su primer año);
     los costales de harina que le surte Don Ramiro y las charolas colgadas.
     La vitrina es su utilería. */
  function lugarPanaderia() {
    var W = 2400, H = HD, C = 1200, s = [abre(W, H)], i, j, x, y;
    s.push('<rect class="vj-pared" x="0" y="0" width="' + W + '" height="' + H + '"/>');
    /* el lambrín de ladrillo, abajo */
    s.push('<rect class="vj-pared-2" x="0" y="660" width="' + W + '" height="' + (H - 660) + '"/>');
    for (j = 0; j < 4; j++) for (x = (j % 2 ? -40 : 0); x < W; x += 80) s.push('<rect class="vj-ladrillo" x="' + (x + 3) + '" y="' + (668 + j * 40) + '" width="74" height="34" rx="3"/>');
    s.push('<rect class="vj-zoclo" x="0" y="652" width="' + W + '" height="12"/>');
    ventana(s, C - 600, 220, 230, 240);
    /* los costales de harina de Don Ramiro, abajo a la izquierda */
    [[C - 700, 780], [C - 580, 780], [C - 640, 690]].forEach(function (c) {
      s.push('<rect x="' + c[0] + '" y="' + c[1] + '" width="120" height="' + (c[1] === 690 ? 96 : 120) + '" rx="26" fill="#efe6d2" stroke="#b9a782" stroke-width="5"/>');
      s.push('<text x="' + (c[0] + 60) + '" y="' + (c[1] + 58) + '" font-size="20" font-weight="900" text-anchor="middle" fill="#8a6a3a" font-family="Nunito, sans-serif">HARINA</text>');
    });
    /* el letrero pintado de la panadería, arriba al centro: en ancho se lee
       entre la guirnalda y el gorro de Beto (en el teléfono lo tapa él) */
    s.push('<rect class="vj-madera" x="' + (C - 300) + '" y="196" width="460" height="100" rx="16"/>');
    s.push('<rect x="' + (C - 290) + '" y="206" width="440" height="80" rx="10" fill="#fff3d9"/>');
    s.push('<text class="vj-letrero-t" x="' + (C - 60) + '" y="260" font-size="38" text-anchor="middle" letter-spacing="1">PANADERÍA DE BETO</text>');
    [C - 268, C + 128].forEach(function (cx) {
      s.push('<path d="M' + (cx - 12) + ' 258a12 11 0 0 1 24 0z" fill="#f6a9c0"/><path d="M' + (cx - 6) + ' 253l5 -5M' + (cx + 2) + ' 255l4 -6" stroke="#c98a4b" stroke-width="2.5" stroke-linecap="round"/>');
    });
    /* el anaquel de pan, en la columna que siempre se ve */
    s.push('<rect class="vj-madera-2" x="' + (C + 214) + '" y="150" width="420" height="510" rx="8"/>');
    s.push('<rect class="vj-hueco-pan" x="' + (C + 230) + '" y="166" width="388" height="478"/>');
    for (j = 0; j < 3; j++) {
      y = [270, 420, 560][j];
      s.push('<rect class="vj-madera" x="' + (C + 222) + '" y="' + y + '" width="404" height="14"/>');
      for (i = 0; i < 5; i++) {
        x = C + 270 + i * 76;
        if (j === 0) {
          /* conchas: blancas, rosas y de chocolate */
          var cubierta = ['#f7efe0', '#f6a9c0', '#8a5236', '#f7efe0', '#f6a9c0'][i];
          s.push('<path d="M' + (x - 32) + ' ' + y + 'a32 30 0 0 1 64 0z" fill="#e3a35c"/>');
          s.push('<path d="M' + (x - 28) + ' ' + (y - 6) + 'a28 26 0 0 1 56 0z" fill="' + cubierta + '"/>');
          s.push('<path d="M' + (x - 18) + ' ' + (y - 14) + 'l12 -10M' + (x - 4) + ' ' + (y - 8) + 'l14 -16M' + (x + 10) + ' ' + (y - 10) + 'l8 -10" stroke="#c98a4b" stroke-width="3" stroke-linecap="round"/>');
        } else if (j === 2) {
          /* bolillos y cuernos */
          if (i % 2) s.push('<path d="M' + (x - 32) + ' ' + (y - 4) + 'q32 -44 64 0q-32 -14 -64 0z" fill="#d98a3e"/>');
          else s.push('<ellipse cx="' + x + '" cy="' + (y - 16) + '" rx="32" ry="16" fill="#e6a85a"/><path d="M' + (x - 14) + ' ' + (y - 18) + 'h28" stroke="#b5722e" stroke-width="4" stroke-linecap="round"/>');
        }
      }
    }
    /* la caja y, junto a ella, el frasco de la concha 200, en el estante de en
       medio: justo sobre la cabeza de Chispa */
    y = 420;
    s.push('<rect x="' + (C + 440) + '" y="' + (y - 86) + '" width="150" height="86" rx="10" fill="#4c5366"/>');
    s.push('<rect x="' + (C + 456) + '" y="' + (y - 76) + '" width="70" height="26" rx="4" fill="#9be7a6"/>');
    for (i = 0; i < 6; i++) s.push('<rect x="' + (C + 456 + (i % 3) * 24) + '" y="' + (y - 42 + Math.floor(i / 3) * 18) + '" width="18" height="12" rx="3" fill="#c9ced8"/>');
    s.push('<rect x="' + (C + 262) + '" y="' + (y - 128) + '" width="124" height="128" rx="22" fill="rgba(200,232,250,.45)" stroke="#eaf6fc" stroke-width="6"/>');
    s.push('<rect x="' + (C + 276) + '" y="' + (y - 144) + '" width="96" height="22" rx="6" fill="#b5722e"/>');
    s.push('<path d="M' + (C + 290) + ' ' + (y - 14) + 'a34 30 0 0 1 68 0z" fill="#5a3422"/>');
    s.push('<path d="M' + (C + 300) + ' ' + (y - 28) + 'l12 -10M' + (C + 318) + ' ' + (y - 24) + 'l14 -14" stroke="#2e1a10" stroke-width="3" stroke-linecap="round"/>');
    s.push('<rect x="' + (C + 284) + '" y="' + (y - 104) + '" width="80" height="40" rx="6" fill="#fff3d9" stroke="#b5722e" stroke-width="3"/>');
    s.push('<text x="' + (C + 324) + '" y="' + (y - 73) + '" font-size="30" font-weight="900" text-anchor="middle" fill="#a02a1c" font-family="Nunito, sans-serif">200</text>');
    penumbra(s, W, H);
    lampara(s, C + 420, 30, 110);
    lampara(s, C - 480, 50, 110);
    return s.join('') + '</svg>';
  }

  /* El cuarto-estudio de Vale: aquí borda y aquí le saca foto a todo. Las
     blusas bordadas en su perchero, el corcho con sus fotos y la nota de los
     mil likes, la ventana con cortinas y una mata. El aro de luz no se pinta
     aquí: ya lo trae ella en su tripié (js/elenco/vale.js), y dos círculos
     junto a su cabeza se confunden. La cajonera es su utilería. */
  function lugarEstudio() {
    var W = 2400, H = HD, C = 1200, s = [abre(W, H)], i, x;
    s.push('<rect class="vj-pared" x="0" y="0" width="' + W + '" height="' + H + '"/>');
    /* papel tapiz de rombitos */
    for (x = 30; x < W; x += 120) for (i = 0; i < 7; i++) s.push('<path class="vj-tapiz" d="M' + (x + (i % 2) * 60) + ' ' + (60 + i * 110) + 'l10 14l-10 14l-10-14Z"/>');
    s.push('<rect class="vj-zoclo" x="0" y="' + (H - 20) + '" width="' + W + '" height="20"/>');
    /* la ventana con cortinas y la mata en el pretil */
    ventana(s, C - 620, 210, 250, 250);
    s.push('<path d="M' + (C - 660) + ' 180h86q-20 150 10 310h-96z" fill="#f2c94c"/><path d="M' + (C - 330) + ' 180h-86q20 150 -10 310h96z" fill="#f2c94c"/>');
    s.push('<rect class="vj-madera" x="' + (C - 680) + '" y="170" width="370" height="14" rx="6"/>');
    s.push('<path d="M' + (C - 440) + ' 470q-40 -70 -6 -120q10 50 6 120M' + (C - 440) + ' 470q30 -80 70 -96q-24 60 -70 96M' + (C - 440) + ' 470q-70 -30 -90 -80q60 20 90 80" fill="#3e9a5c"/>');
    s.push('<path d="M' + (C - 474) + ' 470h68l-8 46h-52z" fill="#d9734a"/>');
    /* la repisa de hilos, arriba al centro */
    s.push('<rect class="vj-madera" x="' + (C - 230) + '" y="236" width="360" height="14" rx="5"/>');
    var hilos = ['#e8473a', '#ffc93c', '#3fb37f', '#2f8fe0', '#b56ce8', '#ff7aa8', '#f28a5b'];
    for (i = 0; i < 7; i++) {
      s.push('<rect x="' + (C - 214 + i * 48) + '" y="190" width="34" height="46" rx="5" fill="' + hilos[i] + '"/>');
      s.push('<rect x="' + (C - 218 + i * 48) + '" y="186" width="42" height="8" rx="3" fill="#c9a06a"/><rect x="' + (C - 218 + i * 48) + '" y="232" width="42" height="8" rx="3" fill="#c9a06a"/>');
    }
    /* el corcho con fotos y la nota de los mil likes */
    s.push('<rect class="vj-madera" x="' + (C + 226) + '" y="130" width="300" height="210" rx="8"/>');
    s.push('<rect x="' + (C + 238) + '" y="142" width="276" height="186" rx="4" fill="#c99a62"/>');
    [[C + 252, 156, -6], [C + 330, 166, 5], [C + 420, 152, -3]].forEach(function (p) {
      s.push('<g transform="rotate(' + p[2] + ' ' + (p[0] + 36) + ' ' + (p[1] + 40) + ')"><rect x="' + p[0] + '" y="' + p[1] + '" width="72" height="82" fill="#fdfbf5"/>' +
        '<rect x="' + (p[0] + 7) + '" y="' + (p[1] + 7) + '" width="58" height="52" fill="#8fcbe8"/>' +
        '<path d="M' + (p[0] + 16) + ' ' + (p[1] + 52) + 'q20 -26 40 0z" fill="#f6a9c0"/></g>');
    });
    s.push('<g transform="rotate(4 ' + (C + 300) + ' 290)"><rect x="' + (C + 252) + '" y="252" width="104" height="70" fill="#ffe27a"/>' +
      '<text x="' + (C + 304) + '" y="296" font-size="26" font-weight="900" text-anchor="middle" fill="#a0306a" font-family="Nunito, sans-serif">1000 ♥</text></g>');
    s.push('<circle cx="' + (C + 304) + '" cy="258" r="6" fill="#e8473a"/>');
    /* el perchero con las blusas bordadas */
    s.push('<path class="vj-cable" d="M' + (C + 222) + ' 382h420"/>');
    s.push('<rect class="vj-madera-2" x="' + (C + 214) + '" y="374" width="436" height="12" rx="6"/>');
    var bordados = ['#e8473a', '#2f8fe0', '#b56ce8', '#ffc93c', '#ff7aa8'];
    var k;
    for (i = 0; i < 3; i++) {
      x = C + 280 + i * 130;
      s.push('<path class="vj-cable" d="M' + x + ' 386v12M' + (x - 30) + ' 412l30 -14l30 14"/>');
      /* blusa de manta: escote cuadrado y manga corta abombada */
      s.push('<path d="M' + (x - 26) + ' 410h52l30 10q14 14 12 34l-26 6l-4 -10v116h-76v-116l-4 10l-26 -6q-2 -20 12 -34z" fill="#fdfbf5" stroke="#d9d2c2" stroke-width="3"/>');
      s.push('<path d="M' + (x - 18) + ' 410v14h36v-14" fill="none" stroke="#d9d2c2" stroke-width="3"/>');
      /* el bordado: una franja de florecitas en el pecho, la orilla de las
         mangas y la del bajo */
      for (k = -2; k <= 2; k++) {
        s.push('<circle cx="' + (x + k * 14) + '" cy="' + (440 + (k % 2 ? 4 : 0)) + '" r="5.5" fill="' + bordados[(i + k + 5) % 5] + '"/>');
      }
      s.push('<path d="M' + (x - 34) + ' 452q34 12 68 0" stroke="#3fb37f" stroke-width="3.5" fill="none" stroke-linecap="round"/>');
      s.push('<path d="M' + (x - 68) + ' 450l26 -4M' + (x + 68) + ' 450l-26 -4" stroke="' + bordados[i] + '" stroke-width="6" stroke-linecap="round"/>');
      s.push('<path d="M' + (x - 36) + ' 566h72" stroke="' + bordados[(i + 1) % 5] + '" stroke-width="7" stroke-dasharray="6 6"/>');
    }
    /* una caja de envíos con su moño (al fondo a la derecha) */
    s.push('<rect x="' + (C + 560) + '" y="760" width="170" height="140" rx="8" fill="#d9a066"/><path d="M' + (C + 645) + ' 760v140" stroke="#ff7aa8" stroke-width="12"/>');
    penumbra(s, W, H);
    lampara(s, C + 400, 20, 100);
    return s.join('') + '</svg>';
  }

  /* La bodega de Don Ramiro: costales de semilla en sus tarimas, la báscula,
     el pizarrón de mayoreo (él lo cuenta todo por docena) y la cortina de
     metal subida, por donde se ve la calle. La calculadora de 1994 no se
     pinta en la pared: la trae él en la mano. Los costales de enfrente son
     su utilería. */
  function lugarBodega() {
    var W = 2400, H = HD, C = 1200, s = [abre(W, H)], i, x;
    s.push('<rect class="vj-pared" x="0" y="0" width="' + W + '" height="' + H + '"/>');
    s.push('<rect class="vj-pared-2" x="0" y="560" width="' + W + '" height="' + (H - 560) + '"/>');
    s.push('<rect class="vj-zoclo" x="0" y="552" width="' + W + '" height="10"/>');
    /* el techo de lámina: las vigas */
    for (x = -60; x < W; x += 300) s.push('<path class="vj-viga" d="M' + x + ' 0l150 90l150 -90" />');
    s.push('<rect class="vj-viga-r" x="0" y="0" width="' + W + '" height="18"/>');
    /* la cortina de metal subida, con la calle afuera */
    var cx = C - 660, cw = 360, top = 250;
    s.push('<rect class="vj-marco" x="' + (cx - 18) + '" y="' + (top - 18) + '" width="' + (cw + 36) + '" height="' + (H - top + 18) + '"/>');
    s.push('<rect class="vj-afuera" x="' + cx + '" y="' + top + '" width="' + cw + '" height="' + (H - top) + '"/>');
    s.push('<rect class="vj-afuera-1" x="' + cx + '" y="' + top + '" width="' + cw + '" height="180"/>');
    s.push('<g class="vj-afuera-estrellas"><circle cx="' + (cx + 60) + '" cy="' + (top + 90) + '" r="2.6"/><circle cx="' + (cx + 150) + '" cy="' + (top + 60) + '" r="2"/><circle cx="' + (cx + 290) + '" cy="' + (top + 120) + '" r="2.4"/></g>');
    s.push('<circle class="vj-afuera-astro" cx="' + (cx + 250) + '" cy="' + (top + 80) + '" r="34"/>');
    s.push('<path class="vj-l" d="M' + cx + ' ' + H + 'V' + (top + 300) + 'h120v40h110v-80h130V' + H + 'Z"/>');
    s.push('<rect class="vj-l-luz" x="' + (cx + 40) + '" y="' + (top + 330) + '" width="16" height="16"/><rect class="vj-l-luz" x="' + (cx + 270) + '" y="' + (top + 300) + '" width="16" height="16"/>');
    s.push('<rect x="' + cx + '" y="' + (H - 70) + '" width="' + cw + '" height="70" class="vj-banqueta"/>');
    /* los rieles de la cortina y su rollo arriba */
    s.push('<rect class="vj-lamina" x="' + (cx - 16) + '" y="' + top + '" width="14" height="' + (H - top) + '"/><rect class="vj-lamina" x="' + (cx + cw + 2) + '" y="' + top + '" width="14" height="' + (H - top) + '"/>');
    s.push('<rect class="vj-lamina" x="' + (cx - 10) + '" y="' + (top - 70) + '" width="' + (cw + 20) + '" height="76" rx="10"/>');
    for (i = 0; i < 4; i++) s.push('<path class="vj-herr" d="M' + (cx - 4) + ' ' + (top - 56 + i * 16) + 'h' + (cw + 8) + '"/>');
    /* el pizarrón de mayoreo, en la columna que siempre se ve */
    s.push('<rect class="vj-madera" x="' + (C + 232) + '" y="250" width="196" height="196" rx="10"/>');
    s.push('<rect class="vj-pizarra" x="' + (C + 244) + '" y="262" width="172" height="172" rx="6"/>');
    s.push('<text class="vj-tiza" x="' + (C + 330) + '" y="312" font-size="30" text-anchor="middle">MAYOREO</text>');
    s.push('<text class="vj-tiza" x="' + (C + 330) + '" y="350" font-size="22" text-anchor="middle">por docena</text>');
    s.push('<path d="M' + (C + 268) + ' 384v30M' + (C + 282) + ' 384v30M' + (C + 296) + ' 384v30M' + (C + 310) + ' 384v30M' + (C + 262) + ' 408l56 -20" stroke="#f4f1e6" stroke-width="4" stroke-linecap="round"/>');
    s.push('<path d="M' + (C + 340) + ' 398h60" stroke="#f4f1e6" stroke-width="4" stroke-linecap="round"/>');
    /* costales en tarimas: a la derecha, apilados (asoman sobre Chispa) */
    /* los de la pared son de yute, más oscuros que los de enfrente (la
       utilería), para que no se confundan con ellos */
    function costal(x0, y0, an, al, color, texto) {
      s.push('<path d="M' + (x0 + 10) + ' ' + y0 + 'l12 10q' + (an / 2 - 22) + ' -6 ' + (an - 44) + ' 0l12 -10q8 ' + (al / 2) + ' -2 ' + al + 'h-' + (an - 16) + 'q-10 -' + (al / 2) + ' -2 -' + al + 'z" fill="' + color + '" stroke="rgba(0,0,0,.25)" stroke-width="4"/>');
      if (texto) s.push('<text x="' + (x0 + an / 2) + '" y="' + (y0 + al * 0.62) + '" font-size="' + Math.round(an * 0.17) + '" font-weight="900" text-anchor="middle" fill="#4a3620" font-family="Nunito, sans-serif">' + texto + '</text>');
    }
    s.push('<rect class="vj-madera" x="' + (C + 380) + '" y="' + (H - 30) + '" width="420" height="30"/>');
    costal(C + 386, 750, 150, 120, '#b8996a', 'AZÚCAR');
    costal(C + 538, 750, 150, 120, '#a88a5c', 'HARINA');
    costal(C + 460, 630, 150, 120, '#b8996a', 'SAL');
    /* la báscula de plataforma (pantallas anchas) */
    s.push('<rect x="' + (C + 700) + '" y="' + (H - 40) + '" width="180" height="40" rx="6" fill="#59606f"/><rect x="' + (C + 850) + '" y="' + (H - 300) + '" width="18" height="260" fill="#59606f"/>');
    s.push('<circle cx="' + (C + 859) + '" cy="' + (H - 320) + '" r="44" fill="#f4f1e6" stroke="#59606f" stroke-width="10"/><path d="M' + (C + 859) + ' ' + (H - 320) + 'l20 -24" stroke="#e8473a" stroke-width="5" stroke-linecap="round"/>');
    /* costales al fondo a la izquierda, junto a la cortina */
    costal(C - 280, 780, 150, 120, '#a88a5c', 'FRIJOL');
    penumbra(s, W, H);
    lampara(s, C + 330, 40, 90);
    lampara(s, C - 300, 40, 90);
    return s.join('') + '</svg>';
  }

  /* ---------- la utilería de los rincones por dentro ----------
     Mismo lienzo que la moto (280 × 140) y la misma repisa arriba a la
     derecha (x 190-278, y≈4), donde se sienta Chispa. Lo de la izquierda
     queda detrás del vecino. */

  /* El mostrador de la fonda, de azulejo, con el vitrolero de agua de
     jamaica y la canasta de tortillas tapada con su servilleta. */
  function utileriaMostrador() {
    var s = '<svg viewBox="0 0 280 140" aria-hidden="true" focusable="false">' +
      '<ellipse cx="190" cy="134" rx="96" ry="6" fill="rgba(0,0,0,.28)"/>' +
      '<rect x="104" y="10" width="176" height="124" rx="4" fill="#7a4a2a"/>';
    var i, j;
    for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) {
      s += '<rect x="' + (112 + i * 42) + '" y="' + (20 + j * 38) + '" width="36" height="34" rx="3" fill="#f4ead2"/>' +
        '<path d="M' + (130 + i * 42) + ' ' + (25 + j * 38) + 'l10 12l-10 12l-10-12z" fill="' + ((i + j) % 2 ? '#2f6db5' : '#d9472f') + '"/>';
    }
    s += '<rect x="98" y="2" width="182" height="12" rx="4" fill="#5a3422"/>' +
      /* el vitrolero */
      '<rect x="104" y="-46" width="50" height="48" rx="12" fill="rgba(200,232,250,.5)" stroke="#eaf6fc" stroke-width="3"/>' +
      '<rect x="108" y="-28" width="42" height="28" rx="9" fill="#b0234f"/>' +
      '<rect x="111" y="-54" width="36" height="10" rx="4" fill="#c9ced8"/>' +
      /* la canasta de tortillas, tapada con su servilleta de rayas */
      '<path d="M156 2l5 -22h48l5 22z" fill="#c98f4a"/><path d="M160 -12h50M158 -4h54" stroke="#8f5f2a" stroke-width="2.5"/>' +
      '<path d="M156 -18q29 -22 58 0z" fill="#fdfbf5"/>' +
      '<path d="M162 -21q23 -14 46 0" fill="none" stroke="#d9472f" stroke-width="3"/><path d="M168 -26q17 -8 34 0" fill="none" stroke="#3fb37f" stroke-width="3"/>' +
      '<path d="M178 -18h14l-2 16l-5 -4l-5 4z" fill="#fdfbf5"/><path d="M179 -12h12" stroke="#d9472f" stroke-width="2.5"/>' +
      '</svg>';
    return s;
  }

  /* La vitrina de pan, de madera y vidrio: conchas arriba y cuernos abajo. */
  function utileriaVitrina() {
    var s = '<svg viewBox="0 0 280 140" aria-hidden="true" focusable="false">' +
      '<ellipse cx="196" cy="134" rx="90" ry="6" fill="rgba(0,0,0,.28)"/>' +
      '<rect x="112" y="88" width="168" height="46" rx="6" fill="#8a5a34"/><rect x="112" y="88" width="168" height="8" fill="#6b4224"/>' +
      '<rect x="120" y="102" width="70" height="24" rx="4" fill="#6b4224"/><rect x="200" y="102" width="70" height="24" rx="4" fill="#6b4224"/>' +
      '<rect x="116" y="6" width="164" height="84" rx="8" fill="rgba(210,236,252,.42)" stroke="#eaf6fc" stroke-width="4"/>' +
      '<path d="M118 48h160" stroke="#eaf6fc" stroke-width="3"/>';
    var i, color = ['#f7efe0', '#f6a9c0', '#8a5236', '#f7efe0', '#f6a9c0'];
    for (i = 0; i < 5; i++) {
      s += '<path d="M' + (128 + i * 30) + ' 44a13 12 0 0 1 26 0z" fill="#e3a35c"/><path d="M' + (130 + i * 30) + ' 41a11 10 0 0 1 22 0z" fill="' + color[i] + '"/>';
    }
    for (i = 0; i < 5; i++) s += '<path d="M' + (128 + i * 30) + ' 82q13 -20 26 0q-13 -6 -26 0z" fill="#d98a3e"/>';
    s += '<path d="M126 14l20 26M240 12l14 18" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".5"/>' +
      '<rect x="110" y="0" width="172" height="9" rx="3" fill="#6b4224"/></svg>';
    return s;
  }

  /* La cajonera de Vale con sus blusas dobladas encima (Chispa se sienta
     arriba) y un bote con tijeras y agujas. */
  function utileriaCajonera() {
    return '<svg viewBox="0 0 280 140" aria-hidden="true" focusable="false">' +
      '<ellipse cx="200" cy="134" rx="86" ry="6" fill="rgba(0,0,0,.28)"/>' +
      '<rect x="130" y="40" width="150" height="94" rx="8" fill="#e8d3b4" stroke="#b99a72" stroke-width="3"/>' +
      '<rect x="140" y="50" width="130" height="24" rx="4" fill="#f2e3cb"/><rect x="140" y="80" width="130" height="24" rx="4" fill="#f2e3cb"/><rect x="140" y="110" width="130" height="18" rx="4" fill="#f2e3cb"/>' +
      '<circle cx="205" cy="62" r="4" fill="#b99a72"/><circle cx="205" cy="92" r="4" fill="#b99a72"/><circle cx="205" cy="119" r="4" fill="#b99a72"/>' +
      '<rect x="186" y="28" width="92" height="14" rx="5" fill="#2f8fe0"/><rect x="190" y="16" width="86" height="14" rx="5" fill="#fdfbf5"/>' +
      '<circle cx="212" cy="23" r="4" fill="#e8473a"/><circle cx="226" cy="23" r="4" fill="#ffc93c"/><circle cx="240" cy="23" r="4" fill="#3fb37f"/>' +
      '<rect x="188" y="4" width="90" height="14" rx="5" fill="#ff7aa8"/>' +
      '<rect x="146" y="10" width="30" height="32" rx="5" fill="#b56ce8"/>' +
      '<path d="M154 10l-6 -26M164 10l4 -30M170 10l10 -22" stroke="#59606f" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="147" cy="-18" r="5" fill="none" stroke="#59606f" stroke-width="3"/><circle cx="158" cy="-17" r="5" fill="none" stroke="#59606f" stroke-width="3"/>' +
      '</svg>';
  }

  /* Los costales de Don Ramiro en su tarima: dos abajo y uno arriba, donde
     se trepa Chispa. */
  function utileriaCostales() {
    function costal(x, y, an, al, color, texto) {
      return '<path d="M' + (x + 6) + ' ' + y + 'l8 6q' + (an / 2 - 14) + ' -4 ' + (an - 28) + ' 0l8 -6q6 ' + (al / 2) + ' -2 ' + al + 'h-' + (an - 10) + 'q-8 -' + (al / 2) + ' -2 -' + al + 'z" fill="' + color + '" stroke="#8a7650" stroke-width="2.5"/>' +
        '<text x="' + (x + an / 2) + '" y="' + (y + al * 0.64) + '" font-size="12" font-weight="900" text-anchor="middle" fill="#5a4630" font-family="Nunito, sans-serif">' + texto + '</text>';
    }
    return '<svg viewBox="0 0 280 140" aria-hidden="true" focusable="false">' +
      '<ellipse cx="196" cy="136" rx="92" ry="5" fill="rgba(0,0,0,.28)"/>' +
      '<rect x="112" y="122" width="168" height="12" rx="2" fill="#8a5a34"/><path d="M124 134v-4M196 134v-4M268 134v-4" stroke="#5a3422" stroke-width="6"/>' +
      costal(114, 66, 84, 58, '#e9dcbc', 'MAÍZ') + costal(196, 66, 84, 58, '#d8c9a3', 'ARROZ') +
      costal(188, 6, 90, 62, '#e9dcbc', 'FRIJOL') +
      '</svg>';
  }

  /* ---------- los rincones ---------- */

  /* Un rincón por vecino, más la plaza. `dentro`: es un cuarto (el dibujo
     llena la escena y el cielo se ve por la ventana). La repisa de Chispa es
     la parte alta derecha de la utilería; si un rincón la quiere en otro
     lado, se mueve en css/vj-escena.css con [data-rincon="<id>"]. */
  var RINCONES = {
    mau: { nombre: 'La esquina de Mau', vecino: 'mau', lugar: lugarEsquina, utileria: utileriaMoto },
    lupe: { nombre: 'La fonda de Doña Lupe', vecino: 'lupe', lugar: lugarFonda, utileria: utileriaMostrador, dentro: true },
    beto: { nombre: 'La panadería de Beto', vecino: 'beto', lugar: lugarPanaderia, utileria: utileriaVitrina, dentro: true },
    vale: { nombre: 'El cuarto de Vale', vecino: 'vale', lugar: lugarEstudio, utileria: utileriaCajonera, dentro: true },
    ramiro: { nombre: 'La bodega de Don Ramiro', vecino: 'ramiro', lugar: lugarBodega, utileria: utileriaCostales, dentro: true },
    plaza: { nombre: 'La plaza', vecino: null, lugar: lugarPlaza, utileria: sinUtileria }
  };

  /* El «no me convence» de cada quien, con su voz: Mau en minúsculas y sin
     acentos; Beto con su caja que tiene que cuadrar; Vale con su «literal»;
     Don Ramiro con su «a ver» y el bigote que le late o no. Nadie regaña ni
     se burla. Cortos (hasta 23 letras): la señal no se parte en renglones. */
  var NO_CONVENCE = {
    mau: 'mmm no me convence',
    lupe: 'Mmm… así no me convence',
    beto: 'Mmm, así no me cuadra',
    vale: 'Literal, no me convence',
    ramiro: 'A ver… así no me late'
  };

  /* La guirnalda: el corte del papel picado y sus colores. */
  var BANDERA = 'M0 0H60V66L55 73L50 66L45 73L40 66L35 73L30 66L25 73L20 66L15 73L10 66L5 73L0 66Z' +
    'M23 22a7 7 0 1 0 14 0a7 7 0 1 0-14 0ZM9 9h7v7H9ZM44 9h7v7h-7ZM30 36l6 8l-6 8l-6-8ZM10 46l5 5l-5 5l-5-5ZM50 46l5 5l-5 5l-5-5Z';
  var PAPELES = ['#ff4f8b', '#ff9a3c', '#ffd23f', '#43c95e', '#1cb0f6', '#a855f7'];

  function tiene(obj, k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(obj, k); }

  function existeVecino(id) {
    var E = w.Elenco;
    return !!(E && typeof E.existe === 'function' && E.existe(id));
  }

  /**
   * Arma un rincón.
   * @param id   el rincón pedido: 'mau', 'plaza', o el id de un vecino cuyo
   *             rincón todavía no existe (cae a la plaza con ese vecino).
   * @param opc  { quien, cara, quieto }
   *             quien: quién sale en la figura al empezar; sin decirlo, el
   *             anfitrión (el vecino del rincón pedido); null, nadie.
   *             cara: la de Chispa al empezar (por omisión 'happy').
   *             quieto: true para no poner gestos ni onda aunque se pueda.
   */
  function escena(id, opc) {
    opc = opc || {};
    var E = w.Elenco, M = w.Mascot;
    var rincon = tiene(RINCONES, id) ? id : 'plaza';
    var R = RINCONES[rincon];
    /* el anfitrión: el del rincón, o el vecino pedido aunque su rincón falte */
    var anfitrion = R.vecino || (existeVecino(id) ? id : null);

    semilla = 7;
    var raiz = el('div', 'vj-esc');
    raiz.setAttribute('data-rincon', rincon);
    raiz.setAttribute('aria-hidden', 'true');
    if (R.dentro) raiz.classList.add('vj-esc--dentro');
    raiz.innerHTML =
      '<div class="vj-esc__cielo">' + svgEstrellas() + '<i class="vj-esc__astro"></i></div>' +
      '<div class="vj-esc__fondo">' + svgFondo() + '</div>' +
      '<div class="vj-esc__lugar">' + R.lugar() + '</div>' +
      '<div class="vj-esc__suelo"></div>' +
      '<div class="vj-esc__guirnalda"></div>' +
      '<div class="vj-esc__velo"></div>' +
      '<svg class="vj-esc__nubarron" viewBox="0 0 400 120" aria-hidden="true" focusable="false"><path d="M30 110a30 30 0 0 1 10-56a44 44 0 0 1 80-24a40 40 0 0 1 70 4a40 40 0 0 1 72 10a36 36 0 0 1 66 30a30 30 0 0 1 14 36Z"/></svg>' +
      '<div class="vj-fig"><div class="vj-fig__rayos"></div><div class="vj-fig__foco"></div><div class="vj-fig__vecino"></div>' +
      '<div class="vj-fig__utileria">' + R.utileria() + '</div><div class="vj-fig__chispa"></div><span class="vj-fig__senal" hidden></span></div>';

    var fig = raiz.querySelector('.vj-fig');
    var cajaVecino = raiz.querySelector('.vj-fig__vecino');
    var cajaChispa = raiz.querySelector('.vj-fig__chispa');
    var senal = raiz.querySelector('.vj-fig__senal');
    var cajaGuirnalda = raiz.querySelector('.vj-esc__guirnalda');

    /* Chispa: la dibujada, vestida sola con lo de Persona (mascot.js) */
    var nodoChispa = null;
    if (M && typeof M.node === 'function') {
      nodoChispa = M.node(opc.cara || 'happy');
      cajaChispa.appendChild(nodoChispa);
    }

    var control = {
      id: id, rincon: rincon, node: raiz, vecino: anfitrion, quien: null,
      nGrupos: 3, prendidos: 0, anchoG: 0
    };

    /** Pone o cambia al vecino de la figura. Sin `gesto`, el suyo para ese
        momento (como el Elenco); con '' o false, ninguno. null: nadie. */
    control.pon = function (quien, momento, gesto) {
      momento = momento || 'reposo';
      control.quien = existeVecino(quien) ? quien : null;
      cajaVecino.innerHTML = '';
      raiz.classList.toggle('is-sola', !control.quien);
      var fallo = momento === 'fallo' ||
        !!(control.quien && E && typeof E.reaccion === 'function' && momento === E.reaccion(control.quien, false).momento);
      fig.classList.toggle('is-fallo', !!control.quien && fallo);
      if (!control.quien) { control.noConvence(false); return; }
      var n = E.nodo(control.quien, momento);
      cajaVecino.appendChild(n);
      if (gesto === undefined && typeof E.gesto === 'function') gesto = E.gesto(control.quien, momento);
      if (gesto && !quieto(opc) && n.firstChild && n.firstChild.classList) n.firstChild.classList.add(gesto);
    };

    /** La cara de Chispa: un ánimo o un estado de Mascot ('happy', 'sad', 'think', 'party'…). */
    control.chispa = function (cara) {
      if (nodoChispa && M && typeof M.setMood === 'function') M.setMood(nodoChispa, cara || 'happy');
    };

    /** Cómo se pone el lugar: 'calma' (como siempre), 'festeja' (sacude la
        guirnalda), 'nubla' (velo y nubarrón) o 'fiesta' (todos los focos y
        los rayos, para el final). */
    control.reacciona = function (tipo) {
      raiz.classList.remove('is-nublado', 'is-fiesta');
      if (tipo === 'nubla') raiz.classList.add('is-nublado');
      if (tipo === 'fiesta') { raiz.classList.add('is-fiesta'); control.focos(control.nGrupos); }
      if (tipo === 'festeja') reanima(raiz, 'is-festeja', opc);
      if (tipo !== 'nubla') control.noConvence(false);
    };

    /** La onda de luz detrás del vecino al acertar. Se quita sola; con
        movimiento reducido no sale. */
    control.onda = function () {
      if (quieto(opc)) return;
      var o = el('div', 'vj-fig__onda');
      fig.appendChild(o);
      w.setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 900);
    };

    /** Cuántos grupos de focos tiene la guirnalda (uno por paso). */
    control.grupos = function (n) {
      control.nGrupos = Math.max(1, n | 0);
      control.anchoG = 0;
      control.guirnalda();
    };

    /** Prende los primeros n grupos de focos. */
    control.focos = function (n) {
      control.prendidos = Math.max(0, n | 0);
      [].forEach.call(cajaGuirnalda.querySelectorAll('.vj-foco'), function (f) {
        f.classList.toggle('is-prendido', +f.getAttribute('data-g') < control.prendidos);
      });
    };

    /** El «no me convence» del vecino que está en la figura, con su voz. */
    control.noConvence = function (si) {
      senal.hidden = !si || !control.quien;
      if (si && control.quien) senal.textContent = NO_CONVENCE[control.quien] || 'No me convence';
    };

    /* La guirnalda se mide en px de pantalla: banderitas y, cada tercera, un
       foco. Los focos se reparten en grupos (uno por paso) y cada acierto
       prende el siguiente grupo. Si la escena todavía no está colgada se
       mide contra la ventana; al colgarla, guirnalda() la vuelve a medir. */
    control.guirnalda = function () {
      var W = cajaGuirnalda.clientWidth || w.innerWidth;
      if (!W || W === control.anchoG) return;
      control.anchoG = W;
      var rem = parseFloat(w.getComputedStyle(w.document.documentElement).fontSize) || 16;
      var paso = rem * 1.9, comba = rem * 1.05;
      var n = Math.ceil(W / paso), s = [], focos = [], i;
      s.push('<svg class="vj-guirnalda__hilo" width="' + W + '" height="' + (comba * 2) + '" aria-hidden="true" focusable="false"><path d="M0 0Q' + (W / 2) + ' ' + (comba * 2) + ' ' + W + ' 0"/></svg>');
      for (i = 0; i < n; i++) if (i % 3 === 2) focos.push(i);
      for (i = 0; i < n; i++) {
        var x = (i + 0.5) * paso, t = x / W, y = 4 * comba * t * (1 - t);
        if (i % 3 === 2) {
          var g = Math.floor(focos.indexOf(i) * control.nGrupos / focos.length);
          s.push('<span class="vj-foco" data-g="' + g + '" style="left:' + x.toFixed(1) + 'px;top:' + (y - 2).toFixed(1) + 'px;--i:' + i + '"><i></i><b></b></span>');
        } else {
          s.push('<span class="vj-bandera" style="left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px"><svg viewBox="0 0 60 74" aria-hidden="true" focusable="false"><path fill-rule="evenodd" fill="' +
            PAPELES[i % PAPELES.length] + '" d="' + BANDERA + '"/></svg></span>');
        }
      }
      cajaGuirnalda.innerHTML = s.join('');
      control.focos(control.prendidos);
    };

    control.pon(opc.quien === undefined ? anfitrion : opc.quien, 'reposo');
    control.guirnalda();
    return control;
  }

  w.Barrio = {
    escena: escena,
    rincones: RINCONES,
    /** ¿Ya hay rincón dibujado para este id? */
    existe: function (id) { return tiene(RINCONES, id); },
    NO_CONVENCE: NO_CONVENCE
  };
})(window);
