/* ==========================================================================
   js/screens/calle-dibujo.js — el dibujo de «La calle»: filas, fachadas,
   paradas, cruceros. Lo usa js/screens/home.js, que se carga justo después.
   Dueño: P2 (docs/plan-interfaz.md, 3.1). ES5: var, function, sin flechas.

   Todo aquí son funciones PURAS que devuelven cadenas HTML (portadas de la
   maqueta lab/interfaz-a.html, bloques 5 y 6). No leen Store ni Engine: el
   estado de cada parada se lo da home.js ya calculado con Engine.pathState().
   Así se dibuja con un solo innerHTML por fila, que es lo barato.

   La parada que recibe fila() es un objeto así (lo arma home.js):
     { id, tipo: 'leccion'|'reto', nivel, num, titulo,
       estado: 'hecho'|'hoy'|'abierto'|'cerrado', opcional, estrellas,
       vecino: 'beto'|…|null, anfitrion, misionPendiente, tramo, aria,
       lv: { color, dark } }
   ========================================================================== */
(function (w) {
  'use strict';

  /* ---------- utilidades ---------- */
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function ico(n) { return (w.IcoCalle && w.IcoCalle[n]) || ''; }

  /* ---------- fachadas (viewBox 300×150; el local va al centro, x 52–248) ---------- */
  var MURO = { beto: 'vj-k2', mau: 'vj-tienda', vale: 'vj-k5', lupe: 'vj-fonda', ramiro: 'vj-k4' };
  var TOLDO = { beto: '#e5483b', mau: '#2f8fe0', vale: '#ec4899', lupe: '#2e9b44', ramiro: '#8a6d3e' };
  var NEGOCIO_DE = {
    beto: ['PANADERÍA', 'DE BETO'], mau: ['ABARROTES', 'LA ESQUINA'], vale: ['BORDADOS', 'VALE'],
    lupe: ['FONDA', 'DOÑA LUPE'], ramiro: ['MAYOREO', 'DON RAMIRO']
  };

  function svgAbre(clase) {
    return '<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"' +
      (clase ? ' class="' + clase + '"' : '') + '>';
  }
  /* las casas de los lados, que se recortan en pantallas angostas */
  function lados(n, luz) {
    var k1 = 1 + (n % 6), k2 = 1 + ((n + 3) % 6), v = luz ? 'vj-vent vj-vent--luz' : 'vj-vent';
    return '<rect class="vj-k' + k1 + '" x="-6" y="46" width="62" height="110"/><rect class="vj-pretil" x="-8" y="38" width="66" height="10" rx="2"/>' +
      '<rect class="' + v + '" x="12" y="62" width="28" height="34" rx="2"/><path class="vj-herr" style="stroke-width:2" d="M26 62v34M12 79h28"/>' +
      '<rect class="vj-k' + k2 + '" x="244" y="32" width="62" height="124"/><rect class="vj-pretil" x="242" y="24" width="66" height="10" rx="2"/>' +
      '<rect class="vj-tinaco" x="262" y="2" width="24" height="22" rx="5"/><rect class="vj-tinaco" x="259" y="0" width="30" height="6" rx="3"/>' +
      '<rect class="vj-vent" x="258" y="50" width="28" height="34" rx="2"/><path class="vj-herr" style="stroke-width:2" d="M272 50v34M258 67h28"/>';
  }
  /* en la calle, las casas de los lados van sin ventanas ni tinaco: cuatro nodos y no diez (4.5) */
  function ladosLigeros(n) {
    var k1 = 1 + (n % 6), k2 = 1 + ((n + 3) % 6);
    return '<rect class="vj-k' + k1 + '" x="-6" y="46" width="62" height="110"/><rect class="vj-pretil" x="-8" y="38" width="66" height="10"/>' +
      '<rect class="vj-k' + k2 + '" x="244" y="32" width="62" height="124"/><rect class="vj-pretil" x="242" y="24" width="66" height="10"/>';
  }
  /* la cortina metálica con su candado, en cualquier hueco */
  function cortinaEn(x, y, an, al) {
    var s = '<rect class="ua-cort" x="' + x + '" y="' + y + '" width="' + an + '" height="' + al + '"/>';
    for (var r = y + 6; r < y + al; r += 7) s += '<rect class="ua-cort-r" x="' + x + '" y="' + r + '" width="' + an + '" height="2"/>';
    var cx = x + an / 2;
    return s + '<rect x="' + (cx - 7) + '" y="' + (y + al - 18) + '" width="14" height="11" rx="2" fill="#2b2f3a"/>' +
      '<path d="M' + (cx - 4) + ' ' + (y + al - 18) + 'v-4a4 4 0 0 1 8 0v4" stroke="#2b2f3a" stroke-width="2.4" fill="none"/>';
  }
  /** La cortina de un local cerrado, sola (los <rect> van dentro de un <svg> 300×150). */
  function cortina() { return cortinaEn(64, 80, 172, 70); }

  /* lo que se ve por los aparadores de cada vecino */
  function interior(v) {
    var s = '', i, col = ['#e8473a', '#ffc93c', '#3fb37f', '#2f8fe0', '#f28a5b', '#b56ce8'];
    if (v === 'beto') {
      var pan = ['#f6c99a', '#f39bb5', '#fff0d6', '#c88a52'];
      [[66, 128], [172, 234]].forEach(function (ap, a) {
        s += '<rect x="' + ap[0] + '" y="108" width="62" height="3" fill="rgba(0,0,0,.25)"/><rect x="' + ap[0] + '" y="134" width="62" height="3" fill="rgba(0,0,0,.25)"/>';
        for (i = 0; i < 3; i++) {
          s += '<circle cx="' + (ap[0] + 14 + i * 17) + '" cy="101" r="7" fill="' + pan[(i + a) % 4] + '"/>';
          s += '<circle cx="' + (ap[0] + 14 + i * 17) + '" cy="127" r="7" fill="' + pan[(i + a + 2) % 4] + '"/>';
        }
      });
    } else if (v === 'mau') {
      for (var f = 0; f < 3; f++) {
        s += '<rect x="68" y="' + (100 + f * 17) + '" width="58" height="3" fill="rgba(0,0,0,.28)"/>';
        for (i = 0; i < 5; i++) s += '<rect x="' + (70 + i * 11) + '" y="' + (89 + f * 17) + '" width="9" height="11" rx="1.5" fill="' + col[(f + i) % 6] + '"/>';
      }
      s += '<rect x="178" y="84" width="50" height="62" rx="5" fill="#f4f7fb"/><rect x="183" y="89" width="40" height="44" rx="3" fill="#9fd3ec"/>';
      for (i = 0; i < 5; i++) s += '<rect x="' + (186 + i * 7.4) + '" y="104" width="5" height="16" rx="2" fill="' + col[i] + '"/>';
    } else if (v === 'vale') {
      s += '<circle cx="97" cy="110" r="18" fill="none" stroke="#fffaf0" stroke-width="5"/>' +
        '<rect x="95" y="128" width="4" height="22" fill="#2b2f3a"/>' +
        '<circle cx="203" cy="110" r="19" fill="#fff6e6" stroke="#a86a3e" stroke-width="4"/>';
      for (i = 0; i < 6; i++) {
        var a2 = i * Math.PI / 3;
        s += '<circle cx="' + (203 + Math.cos(a2) * 7).toFixed(1) + '" cy="' + (110 + Math.sin(a2) * 7).toFixed(1) + '" r="4.5" fill="#ec4899"/>';
      }
      s += '<circle cx="203" cy="110" r="4" fill="#ffc93c"/>';
    } else if (v === 'lupe') {
      s += '<rect x="72" y="84" width="50" height="56" rx="3" fill="#24312a" stroke="#7a4a2a" stroke-width="3"/>' +
        '<text x="97" y="104" text-anchor="middle" font-size="12" font-weight="900" fill="#f2eedf" font-family="Nunito, sans-serif">HOY</text>' +
        '<text x="97" y="122" text-anchor="middle" font-size="11" font-weight="800" fill="#f2eedf" font-family="Nunito, sans-serif">mole</text>' +
        '<rect x="176" y="130" width="54" height="4" fill="rgba(0,0,0,.3)"/>' +
        '<path d="M182 112h22v16a4 4 0 0 1-4 4h-14a4 4 0 0 1-4-4z" fill="#3b2a22"/>' +
        '<path d="M208 116h18v12a4 4 0 0 1-4 4h-10a4 4 0 0 1-4-4z" fill="#c4420a"/>';
    } else if (v === 'ramiro') {
      [[70, 118], [96, 118], [83, 96], [178, 118], [204, 118]].forEach(function (c) {
        s += '<rect x="' + c[0] + '" y="' + c[1] + '" width="26" height="30" rx="8" fill="#d9c39a" stroke="#8a6d3e" stroke-width="2"/>';
      });
      s += '<rect x="194" y="86" width="26" height="24" rx="3" fill="#3b3f4a"/><rect x="198" y="89" width="18" height="6" fill="#9fd39f"/>';
    }
    return s;
  }

  /** El local de un vecino: muro, letrero, toldo, dos aparadores y la puerta;
      cerrado = cortina abajo. `n` solo varía el color de las casas de los lados. */
  function fachada(v, est, n, ligera) {
    var cer = est === 'cerrado', t = NEGOCIO_DE[v] || ['', ''], s = svgAbre(cer ? 'is-cerrado' : '');
    s += ligera ? ladosLigeros(n || 0) : lados(n || 0, !cer);
    s += '<rect class="' + (MURO[v] || 'vj-k3') + '" x="52" y="30" width="196" height="122"/><rect class="vj-pretil" x="46" y="22" width="208" height="12" rx="3"/>';
    s += '<rect class="vj-letrero-l" x="64" y="37" width="172" height="31" rx="5"/>' +
      '<text class="vj-letrero-t" x="150" y="55" font-size="16" text-anchor="middle" letter-spacing="1.5">' + esc(t[0]) + '</text>' +
      '<text class="vj-letrero-t" x="150" y="65" font-size="8" text-anchor="middle" letter-spacing="2">' + esc(t[1]) + '</text>';
    s += '<rect class="vj-hueco" x="66" y="78" width="62" height="72"/><rect class="vj-hueco" x="172" y="78" width="62" height="72"/>';
    /* en la calle (ligera) solo el local de hoy enseña su aparador: ahorra nodos (4.5) */
    if (!cer && (!ligera || ligera === 'hoy')) s += interior(v);
    s += '<rect class="vj-puerta" x="134" y="84" width="32" height="66" rx="3"/>';
    /* el toldo a rayas: dos trazos (las blancas y las de color), no ocho */
    var tb = '', tc = '';
    for (var i = 0; i < 8; i++) {
      var seg = 'M' + (62 + i * 22) + ' 70h22v7l-11 5l-11-5z';
      if (i % 2) tc += seg; else tb += seg;
    }
    s += '<path d="' + tb + '" fill="#fff4dc"/><path d="' + tc + '" fill="' + (TOLDO[v] || '#e5483b') + '"/>';
    if (cer) s += cortina();
    return s + '</svg>';
  }

  /** Dos casas del barrio (paradas sin vecino todavía: niveles 2 a 8). */
  function casitas(est, n, ligera) {
    n = n || 0;
    var luz = est !== 'cerrado', v = luz ? 'vj-vent vj-vent--luz' : 'vj-vent', k1 = 1 + (n % 6), k2 = 1 + ((n + 2) % 6), s = svgAbre();
    s += ligera ? ladosLigeros(n + 1) : lados(n + 1, luz);
    s += '<rect class="vj-k' + k1 + '" x="52" y="44" width="98" height="108"/><rect class="vj-pretil" x="48" y="36" width="106" height="10" rx="2"/>';
    s += '<rect class="' + v + '" x="64" y="62" width="30" height="36" rx="2"/><path class="vj-herr" style="stroke-width:2" d="M79 62v36M64 80h30"/>';
    s += '<rect class="vj-puerta" x="108" y="94" width="28" height="58" rx="3"/>';
    s += '<rect class="vj-k' + k2 + '" x="152" y="58" width="96" height="94"/><rect class="vj-pretil" x="148" y="50" width="104" height="10" rx="2"/>';
    s += '<rect class="vj-tinaco" x="214" y="28" width="24" height="22" rx="5"/>';
    s += '<rect class="' + (luz && n % 2 ? v : 'vj-vent') + '" x="164" y="76" width="30" height="34" rx="2"/><path class="vj-herr" style="stroke-width:2" d="M179 76v34M164 93h30"/>';
    s += '<rect class="vj-puerta" x="208" y="100" width="28" height="52" rx="3"/>';
    return s + '</svg>';
  }

  /* El texto del letrero de un puesto o local: corto y en mayúsculas. */
  function rotulo(t, max) {
    t = String(t || '').toUpperCase();
    return t.length > max ? t.slice(0, max - 1) + '…' : t;
  }

  /* El puesto de quien juega: toldo del color de su negocio, mesa y su mercancía. */
  function svgPuesto(negocio) {
    var s = svgAbre(), i;
    s += lados(4, true);
    s += '<rect x="80" y="64" width="5" height="88" fill="#59606f"/><rect x="215" y="64" width="5" height="88" fill="#59606f"/>';
    for (i = 0; i < 8; i++) s += '<path class="' + (i % 2 ? 'ua-toldo-b' : 'ua-toldo-n') + '" d="M' + (66 + i * 21) + ' 52h21v14l-10.5 6l-10.5-6z"/>';
    s += '<rect class="ua-toldo-b ua-toldo-s" x="92" y="80" width="116" height="20" rx="4" stroke-width="2.5"/>' +
      '<text x="150" y="94.5" text-anchor="middle" font-size="11" font-weight="900" fill="#4a3410" font-family="Nunito, sans-serif" letter-spacing="1">' + esc(rotulo(negocio, 18)) + '</text>';
    s += '<rect x="70" y="122" width="160" height="10" rx="2" fill="#a86a3e"/><rect x="76" y="132" width="148" height="20" fill="#7a4a2a"/>';
    var alt = [16, 22, 13, 19, 24, 15, 20], col = ['#f4e3c3', '#f6c99a', '#e9d5ff', '#ffd6e0'];
    for (i = 0; i < 7; i++) {
      s += '<rect x="' + (84 + i * 20) + '" y="' + (122 - alt[i]) + '" width="12" height="' + alt[i] + '" rx="2" fill="' + col[i % 4] + '" stroke="rgba(0,0,0,.2)"/>';
    }
    return s + '</svg>';
  }

  /* La meta: el local propio, con su listón de inauguración. */
  function svgLocal(negocio) {
    var s = svgAbre(), i;
    s += lados(2, true);
    s += '<rect class="vj-k4" x="40" y="14" width="220" height="138"/><rect class="vj-pretil" x="34" y="6" width="232" height="12" rx="3"/>';
    s += '<rect x="56" y="22" width="188" height="34" rx="6" fill="#fff4dc" stroke="#6b4915" stroke-width="3"/>' +
      '<text x="150" y="45" text-anchor="middle" font-size="17" font-weight="900" fill="#6b4915" font-family="Nunito, sans-serif" letter-spacing="2">' + esc(rotulo(negocio, 16)) + '</text>';
    s += '<rect class="vj-hueco" x="56" y="66" width="80" height="86"/><rect class="vj-hueco" x="164" y="66" width="80" height="86"/>';
    for (i = 0; i < 4; i++) {
      s += '<rect x="' + (62 + i * 18) + '" y="' + (110 - i % 2 * 8) + '" width="12" height="' + (24 + i % 2 * 8) + '" rx="2" fill="#f6c99a"/>';
      s += '<rect x="' + (170 + i * 18) + '" y="' + (110 - (i + 1) % 2 * 8) + '" width="12" height="' + (24 + (i + 1) % 2 * 8) + '" rx="2" fill="#e9d5ff"/>';
    }
    s += '<rect class="vj-puerta" x="138" y="76" width="24" height="76" rx="3"/>';
    s += '<path d="M40 96l220 -10" stroke="#e0242f" stroke-width="6"/><path d="M146 92l-10 16l8 -2l4 8z M154 91l10 16l-8 -2l-4 8z" fill="#e0242f"/>';
    return s + '</svg>';
  }

  /* El crucero chico (para la hoja del Reto real): calle, paso de cebra y semáforo. */
  function cruceroMini(listo) {
    var s = svgAbre(), i;
    s += lados(5, true);
    s += '<rect class="vj-k2" x="52" y="40" width="196" height="60"/><rect class="vj-pretil" x="46" y="32" width="208" height="10" rx="2"/>';
    s += '<rect class="vj-vent vj-vent--luz" x="70" y="54" width="30" height="30" rx="2"/><rect class="vj-vent" x="200" y="54" width="30" height="30" rx="2"/>';
    s += '<rect x="0" y="100" width="300" height="50" fill="var(--vj-e-calle)"/><rect x="0" y="98" width="300" height="4" fill="var(--vj-e-guarnicion)"/>';
    for (i = 0; i < 6; i++) s += '<rect x="' + (112 + i * 14) + '" y="106" width="8" height="40" fill="rgba(240,240,230,.85)"/>';
    s += '<rect x="234" y="40" width="5" height="60" fill="#3a3f4c"/><rect x="226" y="14" width="21" height="40" rx="5" fill="#23262f"/>' +
      '<circle cx="236.5" cy="24" r="6" fill="' + (listo ? '#3b3f48' : '#ff4b4b') + '"/><circle cx="236.5" cy="42" r="6" fill="' + (listo ? '#43c95e' : '#3b3f48') + '"/>';
    return s + '</svg>';
  }

  /* ---------- la calle: posiciones y tramos ---------- */
  function opuesto(l) { return l === 'izq' ? 'der' : 'izq'; }
  /* posición en la fila, como calc() */
  function x(p) {
    if (p <= 0) return 'calc(var(--ua-lado) / 2)';
    if (p >= 1) return 'calc(100% - var(--ua-lado) / 2)';
    return 'calc(var(--ua-lado) + (100% - 2 * var(--ua-lado)) * ' + p + ')';
  }
  /* un tramo de huella: dorado lo andado, color del nivel hacia hoy, apagado lo demás */
  function tramo(a, b, est, abajo) {
    var i = Math.min(a, b), f = Math.max(a, b);
    return '<span class="ua-huella is-' + (est || 'cerrado') + '" style="left:' + x(i) + ';width:calc(' + x(f) + ' - ' + x(i) + ')' +
      (abajo ? ';bottom:' + abajo : '') + '"></span>';
  }
  function chispaHTML(clase, estilo) {
    var svg = w.Mascot && w.Mascot.svg ? w.Mascot.svg('happy') : '';
    return '<div class="' + clase + '" style="' + estilo + '" aria-hidden="true"><div class="mascot">' + svg + '</div></div>';
  }

  /* ---------- lotes: completos (con fachada) o planos (se dibujan al acercarse) ----------
     La receta de cada lote va en data-dib de .ua-lotes: «f,beto,cerrado,7,hoy» (fachada)
     o «c,abierto,8,» (casitas), separadas por «|». Así perezosa() dibuja la fila con un
     solo innerHTML y la fila mide lo mismo antes y después (alto fijo en rem). */
  function loteHTML(receta) {
    var r = receta.split(',');
    var hoy = r[r.length - 1] === 'hoy';
    var dib = r[0] === 'f' ? fachada(r[1], r[2], +r[3], hoy ? 'hoy' : true) : casitas(r[1], +r[2], true);
    return '<div class="ua-lote' + (hoy ? ' is-hoy' : '') + '">' + dib + '</div>';
  }
  function lotesHTML(recetas) { return recetas.split('|').map(loteHTML).join(''); }
  function lotesPlanos(recetas) {
    return recetas.split('|').map(function (rc, i) {
      var r = rc.split(',');
      var k = 1 + ((+(r[0] === 'f' ? r[3] : r[2]) + i) % 6);
      return '<div class="ua-lote ua-lote--plano ua-lote--k' + k + (r[r.length - 1] === 'hoy' ? ' is-hoy' : '') + '"></div>';
    }).join('');
  }
  function lotes(recetas, completa) {
    if (completa) return '<div class="ua-lotes">' + lotesHTML(recetas) + '</div>';
    return '<div class="ua-lotes" data-dib="' + esc(recetas) + '">' + lotesPlanos(recetas) + '</div>';
  }

  /* ---------- la parada ---------- */
  function parada(p, pos) {
    var h = '', etiqueta = '', clase = 'ua-parada is-' + p.estado;
    if (p.opcional && p.estado !== 'hecho' && p.estado !== 'hoy') clase = 'ua-parada is-opcional';
    if (p.estado === 'hecho') {
      /* las tres estrellas en un solo nodo (las pinta el CSS): la calle hecha tiene 50 */
      h += '<span class="ua-parada__estrellas is-e' + Math.max(0, Math.min(3, p.estrellas)) + '" aria-hidden="true"></span>';
    }
    if (p.opcional && p.estado !== 'hecho') etiqueta = '<span class="ua-parada__etiqueta">opcional</span>';
    var dentro = p.estado === 'hecho' ? ico('check') : p.estado === 'cerrado' ? ico('candado') : String(p.num);
    h += '<span class="ua-parada__disco">' + dentro + etiqueta +
      (p.misionPendiente ? '<span class="ua-parada__mision">' + ico('diana') + '</span>' : '') + '</span>';
    h += '<span class="ua-parada__poste"></span>';
    return '<button type="button" class="' + clase + '" data-parada="' + esc(p.id) + '" style="left:' + x(pos) +
      ';--lv:' + p.lv.color + ';--lv-s:' + p.lv.dark + '" aria-label="' + esc(p.aria) + '">' + h + '</button>';
  }

  /**
   * Una fila: dos paradas (o una y un lote libre) en zigzag.
   * @param item  { nivel, lv, entrada, salida, paradas[1..2], n, sale }
   * @param opc   { completa, llega, tablero (html del botón), tableroChico }
   */
  function fila(item, opc) {
    opc = opc || {};
    var slots = item.entrada === 'izq' ? [0.25, 0.75] : [0.75, 0.25];
    var cerrada = item.paradas.every(function (p) { return p.estado === 'cerrado'; });
    var h = '<div class="ua-fila' + (cerrada ? ' is-cerrada' : '') + '" style="--lv:' + item.lv.color + ';--lv-s:' + item.lv.dark + '">';

    /* los dos lotes, en el orden de la pantalla (izquierda, derecha) */
    var recetas = ['', ''];
    item.paradas.forEach(function (p, i) {
      var donde = slots[i] < .5 ? 0 : 1;
      var v = p.vecino || p.anfitrion;
      var est = p.estado === 'cerrado' ? 'cerrado' : 'abierto';
      var semilla = item.n * 2 + i;
      recetas[donde] = (v ? 'f,' + v + ',' + est + ',' + semilla : 'c,' + est + ',' + semilla) + ',' + (p.estado === 'hoy' ? 'hoy' : '');
    });
    var hueco = item.paradas.length < 2 ? (slots[1] < .5 ? 0 : 1) : -1;
    if (hueco >= 0) recetas[hueco] = 'c,' + (item.paradas[0].estado === 'cerrado' ? 'cerrado' : 'abierto') + ',' + (item.n + 5) + ',';
    h += lotes(recetas.join('|'), opc.completa);
    h += '<span class="ua-banqueta"></span><span class="ua-muro"></span>';

    /* la huella: entrada → paradas → salida */
    var pts = [item.entrada === 'izq' ? 0 : 1].concat(item.paradas.map(function (p, i) { return slots[i]; }))
      .concat([item.salida === 'izq' ? 0 : 1]);
    for (var k = 0; k < pts.length - 1; k++) {
      h += tramo(pts[k], pts[k + 1], item.paradas[k] ? item.paradas[k].tramo : item.sale);
    }
    h += '<span class="ua-escalera ua-escalera--' + item.salida + ' is-' + item.sale + '"><i></i></span>';

    /* el letrero del tablero: en el lote libre o, si no hay, colgado del lado contrario al ¡HOY! */
    if (opc.tablero) {
      var tx = hueco >= 0 ? (hueco ? .75 : .25) : null;
      if (tx === null) {
        var iHoy = -1;
        item.paradas.forEach(function (p, i) { if (p.estado === 'hoy') iHoy = i; });
        tx = iHoy >= 0 ? (slots[iHoy] < .5 ? .75 : .25) : .5;
      }
      h += opc.tablero.replace('class="ua-tablero', 'style="left:' + x(tx) + '" class="ua-tablero' + (hueco < 0 ? ' ua-tablero--chico' : ''));
    }

    item.paradas.forEach(function (p, i) {
      if (p.estado === 'hoy') {
        var haciaEntrada = item.entrada === 'izq' ? -1 : 1;
        /* el vecino sale a su puerta del lado contrario a la entrada; el letrero se cuelga del
           lado de la entrada para no taparle la cara; Chispa espera del lado por donde llegó */
        if (p.vecino && w.Elenco && w.Elenco.persona) {
          h += '<div class="ua-vecino" aria-hidden="true" style="left:calc(' + x(slots[i]) + ' + ' + (2.7 * -haciaEntrada) + 'rem)">' +
            '<div class="pj-marco">' + w.Elenco.persona(p.vecino, 'reposo') + '</div></div>';
        }
        if (!opc.sinChispa) {
          h += chispaHTML('ua-chispa' + (opc.llega ? ' is-llega' : ''),
            'left:calc(' + x(slots[i]) + ' + ' + (2.9 * haciaEntrada) + 'rem);--desde:' + (5 * haciaEntrada) + 'rem');
        }
        h += '<span class="ua-letrero-hoy" aria-hidden="true" style="left:calc(' + x(slots[i]) + ' + ' + (1.9 * haciaEntrada) + 'rem)">¡Hoy!' +
          (p.vecinoNombre ? ' <small>con ' + esc(p.vecinoNombre) + '</small>' : '') + '</span>';
      }
      h += parada(p, slots[i]);
    });
    return h + '</div>';
  }

  /**
   * El crucero: el Reto real al final de la cuadra.
   * @param item  { nivel, lv, entrada, salida, reto (parada tipo reto), sale, hechas }
   * @param opc   { actual (focos que laten), tablero (html) }
   */
  function crucero(item, opc) {
    opc = opc || {};
    var r = item.reto, i;
    var listo = r.estado !== 'cerrado';
    var h = '<div class="ua-crucero' + (listo ? '' : ' is-cerrada') + (opc.actual ? ' is-actual' : '') +
      '" style="--lv:' + item.lv.color + ';--lv-s:' + item.lv.dark + '">';
    var gdat = item.lv.color + '|' + item.hechas;
    h += opc.completa ? '<div class="ua-guirnalda">' + guirnalda(gdat) + '</div>' : '<div class="ua-guirnalda" data-g="' + esc(gdat) + '"></div>';
    h += '<span class="ua-crucero__banq"></span>';
    return cruceroResto(item, opc, h, r, listo);
  }

  /* papel picado del color del nivel: un foco por parada; prendidos los hechos */
  function guirnalda(dat) {
    var d2 = dat.split('|'), color = d2[0], hechas = +d2[1], i;
    var g = '<svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 2Q200 34 400 2" stroke="rgba(120,110,100,.6)" stroke-width="1.5" fill="none"/>';
    var colores = [color, '#ffd23f', color, '#ff4f8b', color, '#1cb0f6'];
    for (i = 0; i < 16; i++) {
      var t = (i + .5) / 16, xx = t * 400, yy = 2 + 4 * 16 * t * (1 - t) * 2;
      if (i % 2) {
        var prendido = (i - 1) / 2 < hechas ? ' is-prendido' : '';
        g += '<circle class="ua-foco-luz' + prendido + '" cx="' + xx.toFixed(1) + '" cy="' + (yy + 6).toFixed(1) + '" r="9"/>' +
          '<circle class="ua-foco' + prendido + '" cx="' + xx.toFixed(1) + '" cy="' + (yy + 6).toFixed(1) + '" r="4"/>';
      } else {
        g += '<path d="M' + (xx - 9).toFixed(1) + ' ' + yy.toFixed(1) + 'h18v14l-3 3l-3-3l-3 3l-3-3l-3 3l-3-3z" fill="' + colores[(i / 2) % 6] + '"/>';
      }
    }
    return g + '</svg>';
  }

  function cruceroResto(item, opc, h, r, listo) {
    h += '<span class="ua-crucero__calle"></span><span class="ua-crucero__cebra"></span>';
    h += '<span class="ua-banqueta"></span><span class="ua-muro"></span>';
    var bajo = 'calc(var(--ua-muro-h) + var(--ua-banq) / 2 - .25rem)';
    var alto = 'calc(var(--ua-muro-h) + var(--ua-banq) * 1.5 + 4.6rem - .25rem)';
    /* abajo: de la entrada al paso de cebra; en medio, lo cruza; arriba: a la salida */
    h += tramo(item.entrada === 'izq' ? 0 : 1, .5, r.tramo, bajo);
    h += '<span class="ua-huella ua-huella--cruza is-' + item.sale + '"></span>';
    h += tramo(.5, item.salida === 'izq' ? 0 : 1, item.sale, alto);
    h += '<span class="ua-escalera ua-escalera--' + item.salida + ' ua-escalera--alta is-' + item.sale + '"><i></i></span>';
    var semX = item.entrada === 'izq' ? .3 : .7;
    h += '<span class="ua-semaforo ' + (listo ? 'is-verde' : 'is-rojo') + '" style="left:' + x(semX) + '" aria-hidden="true"><i></i><i></i><i></i></span>';
    if (opc.tablero) h += opc.tablero.replace('class="ua-tablero', 'style="left:' + x(item.entrada === 'izq' ? .9 : .1) + '" class="ua-tablero ua-tablero--chico ua-tablero--crucero');
    h += '<button type="button" class="ua-reto is-' + r.estado + '" data-parada="' + esc(r.id) + '" aria-label="' + esc(r.aria) + '">' +
      '<span class="ua-reto__t">Reto real</span><span class="ua-reto__disco">' + (r.estado === 'cerrado' ? ico('candado') : r.estado === 'hecho' ? ico('check') : ico('corona')) + '</span></button>';
    if (r.estado === 'hoy') {
      h += '<span class="ua-letrero-hoy ua-letrero-hoy--reto" aria-hidden="true">¡Hoy!</span>';
      if (!opc.sinChispa) h += chispaHTML('ua-chispa' + (opc.llega ? ' is-llega' : ''), 'left:calc(50% + 4rem);--desde:4rem');
    }
    return h + '</div>';
  }

  /**
   * Abajo del todo: tu puesto (lleva a «Mi emprendimiento»).
   * @param negocio  nombre del negocio o «tu idea»
   * @param opc      { sale (tramo que sube), chispa (primera vez: Chispa espera aquí) }
   */
  function inicio(negocio, opc) {
    opc = opc || {};
    var h = '<div class="ua-inicio">';
    h += '<div class="ua-lotes"><div class="ua-lote ua-lote--puesto">' + svgPuesto(negocio) + '</div><div class="ua-lote">' + casitas('abierto', 9) + '</div></div>';
    h += '<span class="ua-banqueta"></span><span class="ua-muro"></span>' + tramo(.25, 1, opc.sale || 'cerrado');
    h += '<span class="ua-escalera ua-escalera--der is-' + (opc.sale || 'cerrado') + '"><i></i></span>';
    if (opc.chispa) h += chispaHTML('ua-chispa ua-chispa--inicio', 'left:' + x(.5));
    h += '<button type="button" class="vj-rotulo ua-inicio__rotulo" data-accion="puesto">' +
      '<span class="ua-inicio__k">Aquí empiezas</span><span class="ua-inicio__t">Tu puesto · ' + esc(negocio) + '</span></button>';
    return h + '</div>';
  }

  /**
   * Arriba del todo: la meta final, tu local. Toca el cartel → «Mi Negocio».
   * @param texto  lo que tendrás al terminar (o lo que ya tienes)
   * @param opc    { negocio, entra ('izq'|'der'), titulo }
   */
  function metaFinal(texto, opc) {
    opc = opc || {};
    var h = '<div class="ua-meta-final">';
    h += '<button type="button" class="ua-meta-final__cartel" data-accion="meta">' +
      '<span class="vj-letrero vj-letrero--oro">' + esc(opc.titulo || 'Meta final · Tu local') + '</span>' +
      '<span class="ua-meta-final__p">' + esc(texto) + '</span></button>';
    h += '<div class="ua-lotes"><div class="ua-lote">' + svgLocal(opc.negocio || 'TU LOCAL') + '</div></div>';
    h += '<span class="ua-banqueta"></span><span class="ua-muro"></span>';
    h += tramo(opc.entra === 'der' ? 1 : 0, .5, opc.tramo || 'cerrado');
    return h + '</div>';
  }

  /**
   * El letrero del tablero del barrio (sin posición: la pone fila() o crucero()).
   * @param datos  { retos: n hechos, total, premios, semana: { hechas, total } | null }
   */
  function tablero(datos) {
    var aria = 'Tablero del barrio: retos ' + datos.retos + ' de ' + datos.total +
      (datos.premios ? ', ' + datos.premios + (datos.premios === 1 ? ' premio por reclamar' : ' premios por reclamar') : '') +
      (datos.semana ? ', tu semana ' + datos.semana.hechas + ' de ' + datos.semana.total : '');
    var h = '<button type="button" class="ua-tablero" data-accion="tablero" aria-label="' + esc(aria) + '">' +
      '<span class="ua-tablero__k">Tablero</span>' +
      '<span class="ua-tablero__papel">' + (datos.premios ? '<b>¡Premio!</b> ' : '') + 'Retos · ' + datos.retos + ' de ' + datos.total + '</span>';
    if (datos.semana) h += '<span class="ua-tablero__papel">Tu semana · ' + datos.semana.hechas + ' de ' + datos.semana.total + '</span>';
    return h + '</button>';
  }

  /**
   * Dibuja las fachadas de las filas lejanas cuando se acercan (600 px antes),
   * una sola vez. raiz = .ua-calle (con la raíz implícita el margen no saltaría
   * su recorte). Devuelve el observador, para hacer disconnect() al repintar;
   * sin IntersectionObserver lo dibuja todo de una y devuelve null.
   */
  function perezosa(raiz) {
    var pend = raiz ? raiz.querySelectorAll('.ua-lotes[data-dib], .ua-guirnalda[data-g]') : [];
    function dibuja(n) {
      var r = n.getAttribute('data-dib'), g = n.getAttribute('data-g');
      if (r != null) { n.removeAttribute('data-dib'); n.innerHTML = lotesHTML(r); }
      else if (g != null) { n.removeAttribute('data-g'); n.innerHTML = guirnalda(g); }
    }
    if (!('IntersectionObserver' in w)) {
      for (var i = 0; i < pend.length; i++) dibuja(pend[i]);
      return null;
    }
    var obs = new w.IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);
        dibuja(e.target);
      });
    }, { root: raiz, rootMargin: '600px 0px' });
    for (var j = 0; j < pend.length; j++) obs.observe(pend[j]);
    return obs;
  }

  w.CalleDibujo = {
    fila: fila, crucero: crucero, fachada: fachada, casitas: casitas, cortina: cortina,
    inicio: inicio, metaFinal: metaFinal, tablero: tablero, perezosa: perezosa,
    /* para la mini escena de la hoja del encargo */
    puesto: svgPuesto, local: svgLocal, cruceroMini: cruceroMini, x: x, opuesto: opuesto, esc: esc
  };
})(window);
