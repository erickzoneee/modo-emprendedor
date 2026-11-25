/* ==========================================================================
   CHISPA VIVO — el personaje que respira y reacciona

   Un solo componente para toda la app: <chispa-vivo>. Las pantallas no
   animan nada por su cuenta; solo le cuentan a Chispa qué pasó:

     el.reaccion('celebracion')   → reacciona y vuelve sola al reposo
     el.atencion(true)            → mientras la persona resuelve algo

   Los seis estados de la primera versión:
     reposo · saludo · atencion · celebracion · animo · especial

   Detrás de la misma API hay dos formas de pintarlo:

     · FOTOS, la provisional: las 7 poses 3D renderizadas, con respiración,
       brincos, giros y cambios de cara. No parpadea ni mueve los ojos,
       porque cada modelo es una sola pieza: eso necesita el personaje por
       capas.
     · RIVE, la definitiva: un archivo .riv con su máquina de estados. Con
       el atributo riv="…" el componente la usa, y ninguna pantalla cambia
       una sola línea.

   Dos reglas que no se negocian:
     · Fuera de la pantalla, o con la app en segundo plano, no se mueve
       nada: ni un fotograma, ni un temporizador.
     · Con «reducir movimiento», Chispa cambia de cara pero no brinca, no
       gira y no echa confeti.
   ========================================================================== */
(function (w, d) {
  'use strict';

  var POSES = ['feliz', 'pensando', 'explicando', 'celebrando', 'triste', 'dinero', 'sorpresa'];

  /* La pose de reposo. La feliz tiene los brazos arriba, que es mucha
     energía para estar quieta: cuando exista la pose neutral, va aquí. */
  var POSE_REPOSO = 'feliz';
  var POSE_ATENCION = 'pensando';

  var REDUCIDO = w.matchMedia ? w.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  /* ------------------------------ Movimientos ------------------------------
     Cada uno recibe t (de 0 a 1 dentro de su tramo) y devuelve cuánto se
     mueve Chispa: y en fracciones de su alto (negativo es hacia arriba),
     sx y sy como escala, y r en grados. Se componen multiplicando escalas y
     sumando lo demás, así un brinco puede llevar giro encima.               */

  var PI = Math.PI;
  function suave(k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function sale(k) { return 1 - (1 - k) * (1 - k); }

  var MOV = {
    quieto: function () { return {}; },
    agacharse: function (f) { return function (t) { var e = sale(t); return { sy: 1 - f * e, sx: 1 + f * .6 * e }; }; },
    salto: function (h) { return function (t) { var a = Math.sin(PI * t); return { y: -h * a, sy: 1 + .07 * a, sx: 1 / Math.sqrt(1 + .07 * a) }; }; },
    aterrizar: function (f) { return function (t) { var a = Math.sin(PI * t); return { sy: 1 - f * a, sx: 1 + f * .6 * a }; }; },
    balanceo: function (grados, veces) { return function (t) { return { r: grados * Math.sin(2 * PI * veces * t) * (1 - t) }; }; },
    encoger: function (f) { return function (t) { var e = suave(Math.min(1, t * 2.2)); return { sy: 1 - f * e, sx: 1 + f * .3 * e, y: f * .35 * e, r: -2 * e }; }; },
    pop: function (f) { return function (t) { var a = Math.sin(PI * t); return { sy: 1 + f * a, sx: 1 + f * a }; }; },
    vuelta: function (h) { return function (t) { var a = Math.sin(PI * t); return { y: -h * a, sy: 1 + .06 * a, sx: 1 / Math.sqrt(1 + .06 * a), r: 360 * suave(t) }; }; }
  };

  /* Las reacciones, tramo por tramo. ms es lo que dura cada tramo; fx marca
     el tramo que lanza confeti. Duran entre 1 y 2,5 segundos: más largo se
     vuelve un estorbo para quien está aprendiendo.                         */
  var REACCIONES = {
    saludo: [
      { pose: 'feliz', ms: 140, mov: MOV.agacharse(.10) },
      { pose: 'feliz', ms: 380, mov: MOV.salto(.16) },
      { pose: 'feliz', ms: 140, mov: MOV.aterrizar(.10) },
      { pose: 'feliz', ms: 700, mov: MOV.balanceo(7, 2) }
    ],
    celebracion: [
      { pose: 'celebrando', ms: 110, mov: MOV.agacharse(.10) },
      { pose: 'celebrando', ms: 300, mov: MOV.salto(.12) },
      { pose: 'celebrando', ms: 110, mov: MOV.aterrizar(.08) },
      { pose: 'celebrando', ms: 260, mov: MOV.salto(.07) },
      { pose: 'celebrando', ms: 120, mov: MOV.aterrizar(.06) },
      { pose: 'celebrando', ms: 260, mov: MOV.quieto() }
    ],
    // Primero acompaña (triste), después anima (explicando): «va otra vez».
    animo: [
      { pose: 'triste', ms: 760, mov: MOV.encoger(.05) },
      { pose: 'explicando', ms: 180, mov: MOV.pop(.05) },
      { pose: 'explicando', ms: 300, mov: MOV.salto(.05) },
      { pose: 'explicando', ms: 620, mov: MOV.balanceo(4, 1) }
    ],
    especial: [
      { pose: 'sorpresa', ms: 380, mov: MOV.pop(.08) },
      { pose: 'celebrando', ms: 170, mov: MOV.agacharse(.14) },
      { pose: 'celebrando', ms: 680, mov: MOV.vuelta(.34), fx: true },
      { pose: 'celebrando', ms: 190, mov: MOV.aterrizar(.12) },
      { pose: 'celebrando', ms: 520, mov: MOV.balanceo(6, 2) }
    ]
  };

  /* Para Rive: el nombre de cada entrada de su máquina de estados. El .riv
     tiene que traer exactamente estos nombres (ver lab/chispa-vivo.html).  */
  var RIVE = { maquina: 'Chispa', atencion: 'atencion', reducido: 'reducido',
               disparos: { saludo: 'saludo', celebracion: 'celebrar', animo: 'animo', especial: 'especial' },
               evento: 'termino' };

  var cacheImg = {};
  function img(url) {
    if (!cacheImg[url]) { var i = new Image(); i.decoding = 'async'; i.src = url; cacheImg[url] = i; }
    return cacheImg[url];
  }

  class ChispaVivo extends HTMLElement {
    constructor() {
      super();
      this._estado = 'reposo';
      this._atento = false;
      this._tramos = null; this._tramo = 0; this._enTramo = 0;
      this._fin = null;
      this._pose = null;
      this._t = 0; this._antes = 0; this._raf = 0;
      /* Se da por visible hasta que el observador diga lo contrario: la app
         suele ponerlo y saludar en la misma línea, antes de que el
         observador conteste por primera vez. */
      this._visible = true;
      this._mirada = { cuando: 4000, desde: 0, hacia: 0 };
      this._pop = 1;
    }

    /* ------------------------------ Ciclo de vida ------------------------------ */

    connectedCallback() {
      if (this._listo) return;
      this._listo = true;
      this.setAttribute('role', 'img');
      if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Chispa');
      this._base = this.getAttribute('base') || 'assets/chispa/';
      this.innerHTML =
        '<span class="cv-sombra"></span>' +
        '<span class="cv-cuerpo"><img class="cv-a" alt=""><img class="cv-b" alt=""></span>';
      this._cuerpo = this.querySelector('.cv-cuerpo');
      this._a = this.querySelector('.cv-a');
      this._b = this.querySelector('.cv-b');
      this._sombra = this.querySelector('.cv-sombra');
      this._ponerPose(this.getAttribute('pose') || POSE_REPOSO, true);

      var yo = this;
      this._io = new IntersectionObserver(function (e) {
        yo._visible = e[e.length - 1].isIntersecting;
        yo._despierta();
      });
      this._io.observe(this);
      this._alCambiarVista = function () { yo._despierta(); };
      d.addEventListener('visibilitychange', this._alCambiarVista);
      this._alCambiarMovimiento = function () { yo._ponerPose(yo._poseActual(), true); yo._pinta({}); };
      if (REDUCIDO.addEventListener) REDUCIDO.addEventListener('change', this._alCambiarMovimiento);

      // Las demás poses se piden cuando el teléfono está libre: son ~10 KB c/u.
      var pedir = function () { POSES.forEach(function (p) { img(yo._url(p)); }); };
      if (w.requestIdleCallback) w.requestIdleCallback(pedir, { timeout: 2500 }); else w.setTimeout(pedir, 800);

      if (this.hasAttribute('riv')) this._rive();
    }

    disconnectedCallback() {
      this._listo = false;
      w.cancelAnimationFrame(this._raf); this._raf = 0;
      w.clearTimeout(this._tGuardia); w.clearTimeout(this._tReducido);
      if (this._io) this._io.disconnect();
      d.removeEventListener('visibilitychange', this._alCambiarVista);
      if (REDUCIDO.removeEventListener) REDUCIDO.removeEventListener('change', this._alCambiarMovimiento);
      if (this._r) { try { this._r.cleanup(); } catch (e) {} this._r = null; }
      if (this._fin) { this._fin(); this._fin = null; }
    }

    /* --------------------------------- La API --------------------------------- */

    get estado() { return this._estado; }

    /** Menos movimiento: lo pide el sistema, o la app con movimiento="reducido". */
    _quieto() { return REDUCIDO.matches || this.getAttribute('movimiento') === 'reducido'; }

    static get observedAttributes() { return ['movimiento']; }
    attributeChangedCallback() { if (this._listo) { this._pinta({}); this._despierta(); } }

    /** Una reacción breve. Devuelve una promesa que se cumple al volver al reposo. */
    reaccion(nombre) {
      var yo = this;
      if (!REACCIONES[nombre]) return Promise.resolve(nombre === 'reposo');
      // La especial no se corta: es el momento grande y se ve completa.
      if (this._estado === 'especial' && nombre !== 'especial') return Promise.resolve(false);
      if (this._fin) { this._fin(false); this._fin = null; }
      this._estado = nombre;
      this._emite('chispa:inicio', nombre);
      if (this._r) return this._riveDispara(nombre);
      this._tramos = REACCIONES[nombre]; this._tramo = 0; this._enTramo = 0;
      this._ponerPose(this._tramos[0].pose);
      if (this._tramos[0].fx) this._confeti();
      var total = duracion(this._tramos);
      return new Promise(function (ok) {
        yo._fin = ok;
        /* La promesa siempre se cumple. Una pantalla puede estar esperándola
           para enseñar los resultados, y un teléfono que deja de pintar (o
           un Chispa que nadie ve) no puede dejarla colgada. */
        w.clearTimeout(yo._tGuardia);
        yo._tGuardia = w.setTimeout(function () { if (yo._fin === ok) yo._termina(); }, total + 1500);
        yo._despierta();
      });
    }

    /** Atención sostenida: mientras la persona hace un ejercicio o dicta. */
    atencion(si) {
      this._atento = !!si;
      if (this._r) { this._riveBool(RIVE.atencion, this._atento); return; }
      if (!this._tramos) { this._estado = this._atento ? 'atencion' : 'reposo'; this._ponerPose(this._poseActual()); }
      this._despierta();
    }

    /* ------------------------------ Fotos (hoy) ------------------------------ */

    _url(pose) {
      // De 160 px para abajo basta la foto chica: 384 px cubren la pantalla 2x.
      var chica = (this.clientWidth || 160) <= 160;
      return this._base + 'chispa-' + pose + (chica ? '-chica' : '') + '.webp';
    }

    _poseActual() {
      if (this._tramos) return this._tramos[this._tramo].pose;
      return this._atento ? POSE_ATENCION : (this.getAttribute('pose') || POSE_REPOSO);
    }

    /* Cambiar de cara con dos fotos encimadas: la nueva aparece en 90 ms y el
       cuerpo hace un «pop» que tapa el cambio, como un dibujo animado.     */
    _ponerPose(pose, sinPop) {
      if (pose === this._pose && !sinPop) return;
      this._pose = pose;
      var url = this._url(pose);
      var nueva = this._a.classList.contains('is-on') ? this._b : this._a;
      var vieja = nueva === this._a ? this._b : this._a;
      if (nueva.getAttribute('src') !== url) nueva.src = url;
      nueva.classList.add('is-on'); vieja.classList.remove('is-on');
      if (!sinPop && !this._quieto()) this._pop = .94;
    }

    _despierta() {
      if (this._r) { this._riveVista(); return; }
      var vivo = this._visible && !d.hidden && this._listo;
      if (!vivo) {
        w.cancelAnimationFrame(this._raf); this._raf = 0;
        // Una reacción que nadie ve se da por terminada: no hay nada que esperar.
        if (this._tramos) this._termina();
        return;
      }
      if (this._quieto()) { this._pasoReducido(); return; }
      if (!this._raf) { this._antes = 0; this._raf = w.requestAnimationFrame(this._cuadro.bind(this)); }
    }

    /* Con menos movimiento no hay bucle: la reacción enseña su cara principal
       el tiempo que dura y vuelve al reposo con un temporizador.           */
    _pasoReducido() {
      var yo = this;
      w.cancelAnimationFrame(this._raf); this._raf = 0;
      this._pinta({});
      if (!this._tramos) { this._ponerPose(this._poseActual(), true); return; }
      var total = this._tramos.reduce(function (s, x) { return s + x.ms; }, 0);
      var principal = this._tramos[this._tramos.length - 1].pose;
      this._ponerPose(principal, true);
      w.clearTimeout(this._tReducido);
      this._tReducido = w.setTimeout(function () { yo._termina(); }, Math.max(1200, total));
    }

    _cuadro(ahora) {
      this._raf = 0;
      if (!this._visible || d.hidden || !this._listo) return;
      var dt = this._antes ? Math.min(ahora - this._antes, 50) : 16;
      this._antes = ahora;
      this._t += dt;

      var m = this._reposo(dt);
      if (this._tramos) {
        this._enTramo += dt;
        var tr = this._tramos[this._tramo];
        while (tr && this._enTramo >= tr.ms) {
          this._enTramo -= tr.ms; this._tramo++;
          tr = this._tramos[this._tramo];
          if (tr) { this._ponerPose(tr.pose); if (tr.fx) this._confeti(); }
        }
        if (!tr) { this._termina(); }
        else m = mezcla(m, tr.mov(this._enTramo / tr.ms));
      }
      this._pop += (1 - this._pop) * Math.min(1, dt / 70);
      if (this._pop > .995) this._pop = 1;
      this._pinta(m);
      this._raf = w.requestAnimationFrame(this._cuadro.bind(this));
    }

    /* El reposo: respira, se balancea poco y de vez en cuando «mira» a un
       lado. Con atención respira más lento y se queda inclinada.          */
    _reposo(dt) {
      var t = this._t / 1000;
      var atento = this._atento && !this._tramos;
      var periodo = atento ? 4.2 : 3.2;
      var r = Math.sin(2 * PI * t / periodo);
      var m = { y: -.006 * r, sy: 1 + .013 * r, sx: 1 - .007 * r, r: atento ? -2.5 + .8 * Math.sin(2 * PI * t / 5) : 0 };
      if (!atento && !this._tramos) {
        var mi = this._mirada;
        mi.desde += dt;
        if (mi.desde > mi.cuando) { mi.desde = 0; mi.cuando = 4500 + Math.random() * 4500; mi.hacia = (Math.random() < .5 ? -1 : 1) * (2 + Math.random() * 2); }
        var k = mi.desde < 500 ? suave(mi.desde / 500) : mi.desde < 1700 ? 1 : mi.desde < 2200 ? 1 - suave((mi.desde - 1700) / 500) : 0;
        m.r += mi.hacia * k;
      }
      return m;
    }

    _termina() {
      w.clearTimeout(this._tGuardia); w.clearTimeout(this._tReducido);
      var fin = this._fin;
      this._tramos = null; this._fin = null;
      var antes = this._estado;
      this._estado = this._atento ? 'atencion' : 'reposo';
      this._ponerPose(this._poseActual());
      this._emite('chispa:fin', antes);
      if (fin) fin(true);
    }

    _pinta(m) {
      var y = (m.y || 0), sx = (m.sx || 1) * this._pop, sy = (m.sy || 1) * this._pop, r = m.r || 0;
      this._cuerpo.style.transform = 'translateY(' + (y * 100).toFixed(2) + '%) rotate(' + r.toFixed(2) + 'deg) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
      var alto = Math.max(0, -y);
      this._sombra.style.transform = 'translateX(-50%) scale(' + (1 - alto * 1.6).toFixed(3) + ')';
      this._sombra.style.opacity = (1 - alto * 2).toFixed(3);
    }

    _confeti() {
      if (this._quieto()) return;
      if (w.FX && w.FX.burst) w.FX.burst(this, { count: 46 });
    }

    _emite(tipo, estado) {
      this.dispatchEvent(new CustomEvent(tipo, { bubbles: true, detail: { estado: estado } }));
    }

    /* --------------------------- Rive (la definitiva) ---------------------------
       Se activa con riv="chispa.riv" cuando ya esté cargado el motor de Rive
       (window.rive, de @rive-app/canvas-lite, que viaja dentro de la app).
       Las fotos se quedan debajo como respaldo hasta que el .riv carga.    */

    _rive() {
      var R = w.rive, yo = this;
      if (!R || !R.Rive) return;
      var lienzo = d.createElement('canvas');
      lienzo.className = 'cv-rive';
      this.appendChild(lienzo);
      this._r = new R.Rive({
        src: this.getAttribute('riv'),
        canvas: lienzo,
        autoplay: false,
        stateMachines: RIVE.maquina,
        layout: new R.Layout({ fit: R.Fit.Contain, alignment: R.Alignment.BottomCenter }),
        onLoad: function () {
          yo._r.resizeDrawingSurfaceToCanvas();
          yo._riveBool(RIVE.reducido, yo._quieto());
          yo.classList.add('is-rive');
          yo._riveVista();
        }
      });
      // Rive no sabe si se ve: el mismo observador de las fotos le avisa
      // por _despierta(), que con Rive solo pausa o reanuda.
      this._r.on(R.EventType.RiveEvent, function (e) {
        if (e && e.data && e.data.name === RIVE.evento && yo._fin) yo._termina();
      });
      w.cancelAnimationFrame(this._raf); this._raf = 0;
    }

    _riveVista() {
      if (!this._r) return;
      if (this._visible && !d.hidden) this._r.play(); else this._r.pause();
    }

    _riveEntrada(nombre) {
      var e = this._r && this._r.stateMachineInputs(RIVE.maquina);
      return e ? e.filter(function (x) { return x.name === nombre; })[0] : null;
    }

    _riveBool(nombre, valor) { var e = this._riveEntrada(nombre); if (e) e.value = valor; }

    _riveDispara(nombre) {
      var yo = this, e = this._riveEntrada(RIVE.disparos[nombre]);
      if (e) e.fire();
      if (nombre === 'especial') this._confeti();
      // Si el .riv no avisa al terminar, el reloj de las fotos hace de respaldo.
      var total = REACCIONES[nombre].reduce(function (s, x) { return s + x.ms; }, 0);
      return new Promise(function (ok) {
        yo._fin = ok;
        w.setTimeout(function () { if (yo._fin === ok) yo._termina(); }, total + 400);
      });
    }
  }

  function duracion(tramos) { return tramos.reduce(function (s, x) { return s + x.ms; }, 0); }

  function mezcla(a, b) {
    return {
      y: (a.y || 0) + (b.y || 0),
      sx: (a.sx || 1) * (b.sx || 1),
      sy: (a.sy || 1) * (b.sy || 1),
      r: (a.r || 0) + (b.r || 0)
    };
  }

  /* Su ropa viaja con él mientras vive en lab/. En la app se muda a
     css/chispa-vivo.css, como todo lo demás. */
  if (!d.getElementById('cv-estilo')) {
    var st = d.createElement('style');
    st.id = 'cv-estilo';
    st.textContent =
      'chispa-vivo{display:block;position:relative;width:160px;aspect-ratio:1;flex:none;contain:layout paint}' +
      '.cv-sombra{position:absolute;left:50%;bottom:4%;width:46%;height:7%;border-radius:50%;transform:translateX(-50%);' +
        'background:radial-gradient(closest-side,rgba(16,32,58,.22),rgba(16,32,58,0))}' +
      '.cv-cuerpo{position:absolute;inset:0;transform-origin:50% 88%;will-change:transform}' +
      '.cv-cuerpo img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity 90ms linear}' +
      '.cv-cuerpo img.is-on{opacity:1}' +
      '.cv-rive{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .25s}' +
      'chispa-vivo.is-rive .cv-rive{opacity:1}chispa-vivo.is-rive .cv-cuerpo,chispa-vivo.is-rive .cv-sombra{opacity:0}' +
      '@media (prefers-reduced-motion: reduce){.cv-cuerpo img{transition:none}}';
    d.head.appendChild(st);
  }

  if (!w.customElements.get('chispa-vivo')) w.customElements.define('chispa-vivo', ChispaVivo);

  w.ChispaVivo = { POSES: POSES, REACCIONES: Object.keys(REACCIONES), RIVE: RIVE };
})(window, document);
