/* ==========================================================================
   EL ELENCO — la escena

   El vecino ya como nodo: solo, en un avatar o con su globo, y cómo
   reacciona. Es lo único del módulo que toca el DOM, y va el último: después
   de datos.js, dibujo.js y los cinco personajes.

   No decide nada de la lección. Quién habla, qué dice y con qué momento
   reacciona lo dicen los datos del paso y lo resuelve lesson.js; aquí solo
   se pinta lo que se pide. Tampoco anuncia nada al lector de pantalla: el
   veredicto lo dice la lección, una sola vez.

   No toca el documento al cargarse (solo cuando alguien pide un nodo), para
   que el verificador pueda cargarlo sin navegador.
   ========================================================================== */
(function (w) {
  'use strict';
  var E = w.Elenco;

  /* El ancho del dibujo en cada forma, en px. Son los de la maqueta aprobada
     (lab/juegos.html). El avatar no está aquí: lo fija la hoja, 40 px. */
  var ANCHO = { globo: 112, solo: 130 };
  var FORMAS = ['globo', 'solo', 'avatar'];

  function crea(clase) {
    var n = w.document.createElement('div');
    n.className = clase;
    return n;
  }

  /* El texto llega de los datos de la lección. Si la app está cargada se
     escribe como el resto de la lección, con *negritas* (UI.rich ya escapa
     el HTML); si no —el laboratorio—, como texto plano. Nunca como HTML
     crudo. */
  function escribe(nodo, texto) {
    if (w.UI && w.UI.rich) nodo.innerHTML = w.UI.rich(texto);
    else nodo.textContent = texto;
  }

  /* Lo mismo, para el oído: sin asteriscos y en un solo renglón. */
  function plano(texto) {
    return String(texto == null ? '' : texto).replace(/\*+/g, '').replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }

  /* Repinta el dibujo entero. Así el gesto vuelve a correr aunque se pida
     dos veces seguidas el mismo momento: el nodo es nuevo cada vez. */
  function pinta(marco, id, momento, gesto) {
    marco.innerHTML = E.persona(id, momento);
    var svg = marco.firstChild;
    /* un id que no existe no pinta nada (persona ya avisó): el hueco no se deja */
    marco.hidden = !svg;
    if (svg && svg.classList && (gesto === 'brinca' || gesto === 'niega')) svg.classList.add(gesto);
  }

  /**
   * El dibujo de un vecino, ya como nodo. No se apunta en ningún sitio: es
   * para cuando hace falta su cara más veces (un avatar por mensaje).
   * @param ancho  px, o 'avatar' para el círculo de 40 px. Sin él, ocupa el
   *               ancho de donde se cuelgue.
   */
  E.nodo = function (id, momento, ancho) {
    var marco = crea(ancho === 'avatar' ? 'pj-avatar' : 'pj-marco');
    if (typeof ancho === 'number' && ancho > 0) marco.style.width = ancho + 'px';
    pinta(marco, id, momento);
    return marco;
  };

  /**
   * El vecino en escena.
   * @param opc  { quien, dice, forma, momento }
   *             forma: 'globo' (con su globo; es la de siempre), 'solo'
   *             (grande, sin globo) o 'avatar' (un círculo de 40 px).
   * @return { node, quien, momento(m, gesto), di(texto), leer() }
   */
  E.escena = function (opc) {
    opc = opc || {};
    var id = opc.quien;
    var forma = FORMAS.indexOf(opc.forma) >= 0 ? opc.forma : 'globo';
    var texto = '';
    var marco, globo = null, raiz;

    if (forma === 'avatar') {
      raiz = marco = crea('pj-avatar');
    } else {
      raiz = crea('pj-escena pj-escena--' + forma);
      marco = crea('pj-marco');
      marco.style.width = ANCHO[forma] + 'px';
      raiz.appendChild(marco);
      if (forma === 'globo') {
        globo = crea('pj-globo');
        raiz.appendChild(globo);
      }
    }

    /** Cambia lo que dice. Sin globo no se ve, pero `leer()` lo sigue diciendo. */
    function di(t) {
      texto = t == null ? '' : String(t);
      if (!globo) return;
      escribe(globo, texto);
      globo.hidden = !plano(texto);
    }

    /** Repinta al vecino en ese momento y le pone su gesto. Si no se dice
        cuál, el suyo para ese momento; con '' o false, ninguno. */
    function momento(m, gesto) {
      if (gesto === undefined) gesto = E.gesto(id, m);
      pinta(marco, id, m, gesto);
    }

    /** Para la lectura en voz alta: «Doña Lupe dice: …». Vacío si calla. */
    function leer() {
      var t = plano(texto), n = E.nombre(id);
      return t ? (n ? n + ' dice: ' + t : t) : '';
    }

    pinta(marco, id, opc.momento || 'reposo');
    di(opc.dice);

    return { node: raiz, quien: id, momento: momento, di: di, leer: leer };
  };
})(window);
