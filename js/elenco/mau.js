(function (E) { 'use strict';
  var ELENCO = E.ELENCO, DETALLES = E.DETALLES, tono = E.tono, brazo = E.brazo, mano = E.mano,
      palma = E.palma, flor = E.flor, palomita = E.palomita, tache = E.tache, corazon = E.corazon,
      globo = E.globo, OSCURO = E.OSCURO, LINEA = E.LINEA;
  /* Mau, 19 años — el fantasma del «info?». Buena onda y distraído: no te
     ignora por grosero, anda en su celular y le da pena decir que no. */
  E.viste('mau', {
    piel: '#8D5A3B', pelo: '#2A1A12', ropa: '#58B6F0', cuerpo: 'flaco', rubor: .32,
    caras: { reposo: 'distraido', acierto: 'mirandote', fallo: 'apenada', sorpresa: 'sorpresa' },
    extras: []
  });

  /* Rizos a la vista, audífonos naranjas de diadema (su semáforo: puestos no
     te oye, al cuello te está escuchando), celular negro visto por detrás,
     sudadera azul cielo con la capucha abajo y mochila gris de un tirante.
     Vive ladeado hacia la orilla izquierda, como quien ya se va. */
  DETALLES.mau = function (p, momento) {
    /* Los grados que vive ladeado (reposo y fallo). Es el único número: mau.css
       lo repite una sola vez, en --mau-inclina. Si cambia aquí, cambia allá. */
    var INCLINA = -6;
    var NARANJA = '#FF7A1A', GRIS = '#8D97A8', GLOBO = '#A3ADBE', VISTO = '#34B7F1', LUZ = '#86D6FF';
    var correa = tono(GRIS, -.25);
    var acierto = momento === 'acierto', fallo = momento === 'fallo', sorpresa = momento === 'sorpresa';
    var enCelular = !acierto && !sorpresa;          /* reposo y fallo: pegado a la pantalla */
    var forro = tono(p.ropa, -.24), sombraNaranja = tono(NARANJA, -.2);

    /* varios círculos en un solo trazo: así un montón de rizos cuenta como una forma */
    function rizos(lista) {
      return lista.map(function (q) {
        var r = +q[2].toFixed(1), d = +(2 * r).toFixed(1);
        return 'M' + +(q[0] - r).toFixed(1) + ' ' + +q[1].toFixed(1) + 'a' + r + ' ' + r + ' 0 1 0 ' + d + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -d + ' 0';
      }).join('');
    }
    var corona = [];
    for (var i = -4; i <= 4; i++) {
      var a = i * 18 * Math.PI / 180;
      corona.push([60 + 28 * Math.sin(a), 53 - 28 * Math.cos(a), 9.3]);
    }
    var fleco = [[34.5, 41.5, 5.5], [39.5, 31.5, 6], [50, 28.5, 6], [60, 27.5, 6], [70, 28.5, 6], [80.5, 31.5, 6], [85.5, 41.5, 5.5]];

    /* celular visto por detrás; (x, y) es su esquina de arriba a la izquierda.
       Mientras lo mira, la pantalla le saca un resplandor por la orilla. */
    function celular(x, y, giro) {
      return '<g transform="rotate(' + giro + ' ' + (x + 7.5) + ' ' + (y + 12) + ')">' +
        (enCelular ? '<rect x="' + (x - 2) + '" y="' + (y - 2) + '" width="19" height="28" rx="5.5" fill="' + LUZ + '" opacity=".45"/>' : '') +
        '<rect x="' + x + '" y="' + y + '" width="15" height="24" rx="3.5" fill="#15171F" stroke="#A9DDFB" stroke-width="1.6"/>' +
        '<circle cx="' + (x + 4.3) + '" cy="' + (y + 4.7) + '" r="2" fill="#6C7689"/></g>';
    }
    function cojin(x, y, giro) {
      return '<g transform="rotate(' + giro + ' ' + x + ' ' + y + ')"><ellipse cx="' + x + '" cy="' + y + '" rx="6.5" ry="10" fill="' + NARANJA + '"/>' +
        '<ellipse cx="' + x + '" cy="' + y + '" rx="2.6" ry="5.6" fill="' + sombraNaranja + '"/></g>';
    }

    /* ---- los audífonos: el semáforo ---- */
    var puestos =
      '<path d="M30 50 C28 12 92 12 90 50" stroke="' + NARANJA + '" stroke-width="5.5" fill="none" stroke-linecap="round"/>' +
      cojin(29.5, 57, 0) + cojin(90.5, 57, 0);
    var alCuello =
      '<g class="cascos"><path d="M41 91 C43 106 77 106 79 91" stroke="' + NARANJA + '" stroke-width="5.5" fill="none" stroke-linecap="round"/>' +
      cojin(39.5, 90, -12) + cojin(80.5, 90, 12) + '</g>';

    /* ---- brazos ---- */
    var bolsa = '<path d="M44 119 H76 L80 136 H40Z" fill="' + tono(p.ropa, -.13) + '" stroke="' + LINEA + '" stroke-width="1.2"/>';
    var derecho = acierto
      ? '<g class="saluda">' + brazo('M81 103 L96 107 L103 78', p.ropa, 12) + mano(103.5, 73, p.piel, 6) + '</g>'
      : brazo('M81 103 Q89 119 73 126', p.ropa, 12);                 /* metida en la bolsa */
    var izquierdo =
      sorpresa ? brazo('M39 103 L31 121 L44 124', p.ropa, 12) + celular(37, 101, -13) + mano(45.5, 124.5, p.piel, 5.5) :
      acierto  ? brazo('M39 103 L31 121 L45 120', p.ropa, 12) + celular(38, 97, -8) + mano(46, 120.5, p.piel, 5.5) :
                 brazo('M39 103 L31 121 L45 116', p.ropa, 12) + celular(38, 92, -6) + mano(46, 115.5, p.piel, 5.5);

    /* ---- lo que flota (quieto, encima de todo) ---- */
    var encima =
      acierto ?
        '<g class="va">' + globo(7, 71, 27, 18, '#43C95E', 'der') +
        '<text x="20.5" y="84.2" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="12" fill="#FFFFFF">va</text></g>' :
      fallo ?
        '<g class="visto"><g class="flota">' + palomita(91, 42, 1.7, VISTO) + palomita(99, 42, 1.7, VISTO) +
        '<ellipse cx="89" cy="66" rx="5.2" ry="6.6" fill="#FFFFFF" stroke="' + GRIS + '" stroke-width="1.4"/>' +
        '<ellipse cx="101" cy="66" rx="5.2" ry="6.6" fill="#FFFFFF" stroke="' + GRIS + '" stroke-width="1.4"/>' +
        '<circle cx="87.3" cy="67.6" r="2.7" fill="' + OSCURO + '"/><circle cx="99.3" cy="67.6" r="2.7" fill="' + OSCURO + '"/></g></g>' :
      sorpresa ?
        '<path class="susto" d="M82 15 l2.5 -6.5 M89 21 l5.5 -5 M93.5 29.5 l7 -2.5" stroke="#FFB020" stroke-width="2.8" fill="none" stroke-linecap="round"/>' :
        '<g class="escribe">' + globo(4, 4, 25, 16, GLOBO, 'der') +
        '<circle class="punto" cx="10.5" cy="12" r="2.1" fill="#FFFFFF"/><circle class="punto" cx="16.5" cy="12" r="2.1" fill="#FFFFFF"/>' +
        '<circle class="punto" cx="22.5" cy="12" r="2.1" fill="#FFFFFF"/></g>';

    return {
      /* la mochila, tras el hombro: el asa, el bulto y la línea del cierre (lejos
         de donde llega el tirante, para que no parezca que el tirante sigue).
         Va en «espalda»: respira con el cuerpo pero no cabecea */
      espalda:
        '<path d="M85.5 82 Q90.5 71 95.5 82" stroke="' + correa + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
        '<rect x="79" y="80" width="23" height="30" rx="8" fill="' + GRIS + '"/>' +
        '<path d="M86.5 98.5 H98" stroke="' + correa + '" stroke-width="2" fill="none" stroke-linecap="round"/>',
      cuerpo:
        /* la capucha, abajo y hecha bolas tras el cuello */
        '<path d="M38 100 C34 79 86 79 82 100 C75 90 45 90 38 100Z" fill="' + forro + '"/>' +
        /* el tirante cruza el pecho y se pierde en la mochila: más oscuro y más angosto que el bulto */
        '<path d="M82 90.5 L34 127" stroke="' + correa + '" stroke-width="5"/>' +
        '<path d="M57.5 93 L57 108 M65.5 93 L66.5 110" stroke="' + forro + '" stroke-width="4.2" stroke-linecap="round"/>' +
        '<path d="M57.5 93 L57 108 M65.5 93 L66.5 110" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>' +
        (acierto ? alCuello : ''),
      /* la corona de rizos, con un borde claro detrás para que no se pierda sobre el fondo oscuro */
      oreja:
        '<path d="' + rizos(corona.map(function (q) { return [q[0], q[1], q[2] + 1.3]; })) + '" fill="' + tono(p.pelo, .3) + '"/>' +
        '<path d="' + rizos(corona) + '" fill="' + p.pelo + '"/>',
      /* un filo de luz del celular bajo la barbilla (la luz fuerte está en el celular) */
      cara: enCelular ? '<path d="M42 75.5 A29 29 0 0 0 68 81 Q55 79.6 42 75.5Z" fill="' + LUZ + '" opacity=".3"/>' : '',
      pelo:
        '<path d="M31.5 47 C30 14 90 14 88.5 47 L85 41 C80 28 40 28 35 41Z" fill="' + p.pelo + '"/>' +
        '<path d="' + rizos(fleco) + '" fill="' + p.pelo + '"/>' +
        '<path d="M43 28.5 q3.5 -4.5 8 -2 M62 24 q4 -3 8 .5 M79 32 q3.5 1 4 5.5" stroke="' + tono(p.pelo, .2) + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
      frente: acierto ? '' : puestos,
      brazos: derecho + bolsa + izquierdo,
      encima: encima,
      mirada: enCelular ? [-2.2, 1.2] : null,
      rostro: fallo ? ['abiertos', 'tristes', 'plana'] : null,
      inclina: acierto ? 0 : sorpresa ? -2 : INCLINA,
      desliza: fallo ? -9.5 : 0,
      opacidad: fallo ? .44 : 0
    };
  };
})(window.Elenco);
