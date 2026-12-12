/* ==========================================================================
   PLAZA — la pantalla

   Dos estados, y hoy no hay más:

     · SIN PUESTO   Se le enseña la vitrina que saldría, línea por línea, para
                    que la revise y la corrija. Es la pantalla importante: es
                    donde decide si esto le da confianza.
     · CON PUESTO   La plaza. Hoy está vacía, y lo dice. No hay vecinos
                    inventados y no los va a haber: la Liga puede permitirse
                    rivales simulados porque ahí lo que está en juego son
                    puntos, pero aquí el botón dice "Veo valor" y un vecino
                    que nunca contesta sería una mentira, no un adorno.

   LA SEGUNDA PROMESA
   Vive aquí dentro y no en un archivo propio: son cuarenta líneas y solo la
   llama esta pantalla. Reutiliza el molde de js/core/promesa.js entero —misma
   escena, mismas tres filas, mismo botón— porque quien vio "Tu idea es tuya"
   tiene que reconocer al instante que esto es lo mismo, un escalón más
   arriba. La tercera fila dice que todavía no le ve nadie, y eso es verdad
   hoy: el día que la Plaza abra, esa fila cambia.
   ========================================================================== */
(function (w, d) {
  'use strict';

  var UI = w.UI, el = UI.el;

  function P() { return w.Plaza; }

  /* ==================================================================
     LA SEGUNDA PROMESA
     ================================================================== */

  var PROMESA_TITULO = 'Tu puesto lo abres tú 🏪';
  var PROMESA_ENTRADA = 'Puedo armarte una vitrina con lo que ya me contaste. Tú decides si la abro.';

  /* La tercera fila cambia sola según exista o no la Plaza, y no es un
     detalle: es una promesa, y una promesa solo se puede hacer cuando se
     puede cumplir.

     Sin servidor, lo único cierto es que nadie ve tu puesto. Con servidor,
     eso deja de serlo — pero entra en vigor otra cosa que sí se cumple, y
     esta vez porque el código lo impide: hasta que los dos aceptan, la
     conversación no existe en la base. No es una comprobación que alguien
     pueda olvidar; es que no hay fila donde escribir. */
  function filasPromesa() {
    var hayPlaza = w.PlazaNube && w.PlazaNube.hay();
    return [
      ['🔎', 'Sale solo lo que apruebes', 'Lo ves entero antes, y lo puedes cambiar.'],
      ['🔒', 'No salen tus números',      'Precios, costos y tu plan se quedan aquí.'],
      hayPlaza
        ? ['🤝', 'Nadie te escribe primero', 'Solo si los dos quieren hablar.']
        : ['🕯️', 'Todavía no te ve nadie',   'Te aviso el día que la Plaza abra.']
    ];
  }

  var PROMESA_CIERRE = 'Guárdalo tranquilo. Puedes cerrarlo cuando quieras.';

  function promesaVista() {
    var s = w.Store && w.Store.state ? w.Store.state.settings : null;
    return !!(s && s.plazaVista);
  }

  function marcarPromesa() {
    if (!w.Store) return;
    w.Store.set(function (st) { st.settings.plazaVista = true; }, 'plaza');
  }

  function contenidoPromesa(alCerrar) {
    var lista = el('div', { class: 'promesa__lista' });
    filasPromesa().forEach(function (f) {
      lista.appendChild(el('div', { class: 'promesa__fila' }, [
        el('span', { class: 'promesa__fila__ico', text: f[0] }),
        el('span', { class: 'grow', style: { minWidth: '0' } }, [
          el('span', { class: 'promesa__fila__t', text: f[1] }),
          el('span', { class: 'promesa__fila__p', text: f[2] })
        ])
      ]));
    });

    return [
      el('div', { class: 'promesa__escena' }, [
        el('span', { class: 'promesa__aura' }),
        /* Chispa sin accesorios, por lo mismo que en la primera promesa: aquí
           no habla el negocio del usuario, habla Emprendo. */
        el('div', {
          class: 'mascot mascot--md is-happy promesa__chispa',
          html: w.Mascot.svg('happy', { plano: true, etiqueta: 'Chispa abriendo la Plaza' })
        })
      ]),
      el('h2', { class: 'h3 promesa__titulo', text: PROMESA_TITULO }),
      el('p', { class: 'promesa__texto', text: PROMESA_ENTRADA }),
      lista,
      el('p', { class: 'promesa__cierre', text: PROMESA_CIERRE }),
      UI.btn('Ver mi vitrina', { variant: 'brand', size: 'lg', shiny: true, onClick: alCerrar })
    ];
  }

  /**
   * Enseña la promesa si es la primera vez y luego sigue. `onSeguir` se llama
   * una sola vez salga por donde salga —botón, Esc o toque fuera—, igual que
   * en js/core/promesa.js: un gesto de acompañamiento que atrapa deja de serlo.
   */
  function antesDeAbrir(onSeguir) {
    if (promesaVista()) {
      if (typeof onSeguir === 'function') onSeguir();
      return false;
    }

    var hecho = false;
    function seguir() {
      if (hecho) return;
      hecho = true;
      marcarPromesa();
      if (typeof onSeguir === 'function') onSeguir();
    }

    UI.queueModal(function () {
      var m = UI.modal(contenidoPromesa(function () { UI.closeModal(); }), { onClose: seguir });
      if (m && m.box) m.box.classList.add('promesa');
      if (w.Sound) w.Sound.select();
    });
    return true;
  }

  /* ==================================================================
     ENTRAR A LA PLAZA

     Un correo y nada más. No hay contraseña que recordar ni perfil que
     rellenar: el correo sirve para volver a ser tú en otro teléfono y para
     poder pedir que se borre lo tuyo. Nada más.
     ================================================================== */

  function conectar(alEntrar) {
    var input = el('input', { class: 'input', type: 'email', maxlength: '254',
      placeholder: 'tucorreo@ejemplo.com', autocomplete: 'email' });

    var aviso = el('div', { class: 'tiny',
      style: { color: 'var(--red)', display: 'none', textTransform: 'none', letterSpacing: '0' },
      text: 'Ese correo no parece completo. Míralo otra vez.' });

    UI.sheet([
      el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
        el('div', { class: 'mascot mascot--sm', html: w.Mascot.svg('explicando') }),
        el('div', { class: 'speech' }, [
          el('div', { class: 'small', text: 'Te mando un código a tu correo. Con eso entras, sin contraseñas.' })
        ])
      ]),
      input,
      aviso,
      /* La única línea sobre datos que ve dentro de la app. El aviso completo
         vive en la web, no aquí: esto es una frase de Chispa, no un contrato.
         Y se puede cumplir literalmente — el correo se guarda como huella, no
         en claro, así que ni el servidor tiene la lista. */
      /* La frase de Chispa y, debajo, el enlace al aviso completo. El aviso
         entero vive en la web y no aquí dentro: lo que la ley pide tiene una
         forma que no es la de esta app, y meterlo en una hoja convertiría el
         momento de mayor confianza en un contrato. Pero tiene que estar a un
         toque, y justo aquí — que es donde se decide. */
      el('div', { class: 'tiny', style: { textTransform: 'none', letterSpacing: '0' },
        text: 'Tu correo solo sirve para que puedas volver a entrar. No lo enseño a nadie.' }),
      el('a', {
        class: 'tiny',
        style: { textTransform: 'none', letterSpacing: '0', color: 'var(--brand)', display: 'block' },
        href: 'privacidad.html', target: '_blank', rel: 'noopener',
        text: 'Ver el aviso de privacidad'
      }),
      /* La edad, dicha en voz alta. `edadOk` viaja como true en las tres
         puertas —este correo, el código y el enlace— y hasta ahora no se
         enseñaba en ningún sitio: una casilla que se marca sola no es la
         declaración de nadie. Esto no cambia lo que se manda; cambia que se
         ve. Va justo encima del botón porque pulsarlo es lo que la hace, y la
         dice Chispa porque es ella quien abre la puerta. */
      el('p', { class: 'pz-nota',
        text: 'La Plaza es para mayores de 18 años. Al entrar me confirmas que los tienes.' }),
      UI.btn('Mándame el código', { variant: 'brand', size: 'lg', onClick: function () {
        var correo = (input.value || '').trim();
        if (correo.indexOf('@') < 1 || correo.indexOf('.') < 0 || correo.length < 6) {
          aviso.style.display = '';
          w.Sound.wrong();
          return;
        }
        UI.closeSheet();
        UI.toast('Mandando…', 'blue', '📣');
        w.PlazaNube.entrar(correo, true).then(function (r) {
          if (r && r.ok) {
            setTimeout(function () { pedirCodigo(correo, alEntrar); }, 320);
          } else {
            UI.toast(w.PlazaNube.excusa(r), 'red', '🕯️');
          }
        });
      } }),
      UI.btn('Ahora no', { variant: 'flat', onClick: UI.closeSheet })
    ]);
  }

  /* ==================================================================
     EL CÓDIGO DEL CORREO

     La forma de entrar que funciona en todas partes. El enlace abre el
     navegador, y en la app de iPhone —o en la web instalada en un iPhone,
     que guarda en otro sitio que Safari— la sesión se quedaba donde no
     estaba la persona. Seis números escritos a mano acaban justo aquí.

     Es UN campo de verdad, transparente, encima de seis cajas pintadas. Con
     seis campos separados se rompen pegar, borrar hacia atrás y la
     sugerencia que el iPhone pone encima del teclado al ver un código en
     Mail (`autocomplete="one-time-code"`).
     ================================================================== */

  function pedirCodigo(correo, alEntrar) {
    var cajas = [];
    for (var i = 0; i < 6; i++) cajas.push(el('span', { class: 'cod__caja' }));

    var campo = el('input', {
      class: 'cod__campo', type: 'text', inputmode: 'numeric', maxlength: '7',
      autocomplete: 'one-time-code', 'aria-label': 'Código de seis números'
    });
    var caja = el('div', { class: 'cod' }, cajas.concat([campo]));

    var AVISO = 'Si no aparece en unos minutos, mira en spam. Caduca en 15 minutos.';
    var aviso = el('div', { class: 'tiny cod__aviso', text: AVISO });
    var mandando = false;

    function pinta() {
      var v = campo.value.replace(/\D/g, '').slice(0, 6);
      if (campo.value !== v) campo.value = v;
      caja.classList.remove('is-mal');
      cajas.forEach(function (c, i) {
        c.textContent = v[i] || '';
        c.classList.toggle('is-lleno', i < v.length);
        c.classList.toggle('is-actual', i === Math.min(v.length, 5) && d.activeElement === campo);
      });
      if (v.length < 6) {
        aviso.textContent = AVISO;
        aviso.classList.remove('is-mal');
        return;
      }
      if (!mandando) canjear(v);
    }

    function canjear(v) {
      mandando = true;
      campo.blur();
      w.PlazaNube.codigo(correo, v, true).then(function (r) {
        mandando = false;
        if (r && r.ok) {
          caja.classList.add('is-bien');
          setTimeout(function () { UI.closeSheet(); yaDentro(alEntrar); }, 380);
          return;
        }
        w.Sound.wrong();
        void caja.offsetWidth;            // para que la sacudida se repita
        caja.classList.add('is-mal');
        aviso.textContent = w.PlazaNube.excusa(r);
        aviso.classList.add('is-mal');
        /* Gastado o caducado: no tiene sentido seguir escribiendo en este. Se
           manda otro al momento, que es lo que la frase acaba de prometer. */
        if (r && r.error === 'codigo-viejo') otraVez(true);
        else { campo.value = ''; setTimeout(function () { campo.focus(); }, 60); }
      });
    }

    function otraVez(callado) {
      w.PlazaNube.entrar(correo, true).then(function (r) {
        campo.value = '';
        pinta();
        if (!callado) UI.toast(r && r.ok ? 'Te mandé otro' : w.PlazaNube.excusa(r),
          r && r.ok ? 'blue' : 'red', '📣');
      });
    }

    campo.addEventListener('input', pinta);
    campo.addEventListener('focus', pinta);
    campo.addEventListener('blur', pinta);

    UI.sheet([
      el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
        el('div', { class: 'mascot mascot--sm', html: w.Mascot.svg('happy', { plano: true }) }),
        el('div', { class: 'speech' }, [
          el('div', { class: 'small', text: 'Te lo mandé a ' + correo + '. Son seis números.' })
        ])
      ]),
      caja,
      /* Se dice lo del spam porque el dominio es nuevo y de verdad pasa.
         Callarlo es dejar a alguien pensando que la app no funciona. */
      aviso,
      el('div', { class: 'row', style: { justifyContent: 'center', gap: '6px' } }, [
        UI.btn('Mándamelo otra vez', { variant: 'flat', size: 'sm', block: false,
          onClick: function () { otraVez(false); } }),
        UI.btn('Cambiar de correo', { variant: 'flat', size: 'sm', block: false,
          onClick: function () {
            UI.closeSheet();
            setTimeout(function () { conectar(alEntrar); }, 320);
          } })
      ])
    ]);
    pinta();
    setTimeout(function () { try { campo.focus(); } catch (e) {} }, 420);
  }

  /** Lo que pasa al entrar, venga del enlace o del código. */
  function yaDentro(alEntrar) {
    w.Sound.coin();
    UI.toast('Ya estás dentro', 'green', '🤝');
    /* Si ya tenía puesto aprobado, se publica solo: aprobarlo fue su
       decisión y no hay que volver a pedírsela por haber cambiado de
       teléfono. */
    var v = P().vitrina();
    if (v) w.PlazaNube.publicar(v);
    /* Con cuenta, Impulso puede ser otro: el de esa cuenta, o —en el
       iPhone— la compra de Apple, que ahora se ata a ella. */
    if (w.Impulso) w.Impulso.refrescar(true);
    if (typeof alEntrar === 'function') alEntrar();
    else UI.Router.go('plaza');
  }

  /**
   * Mira si venimos de un enlace del correo. Lo llama js/app.js al arrancar.
   *
   * El token viaja en el fragmento (#) y no en la query (?) a propósito: así
   * no sale del navegador, no entra en el historial del servidor ni en la
   * cabecera Referer. Se lee, se canjea, y se borra de la barra de
   * direcciones antes de que a nadie le dé tiempo a copiarla.
   */
  function revisarEnlace() {
    var h = String(w.location.hash || '');
    var m = h.match(/[#&]plaza=([^&]+)/);
    if (!m) return false;

    var token = decodeURIComponent(m[1]);
    try {
      w.history.replaceState(null, '', w.location.pathname + w.location.search);
    } catch (e) { w.location.hash = ''; }

    UI.toast('Entrando…', 'blue', '🕯️');
    w.PlazaNube.confirmar(token, true).then(function (r) {
      if (r && r.ok) {
        yaDentro();
      } else {
        UI.toast(w.PlazaNube.excusa(r), 'red', '🕯️');
      }
    });
    return true;
  }

  /* ==================================================================
     EL PUESTO, DIBUJADO
     ================================================================== */

  function puesto(v, opts) {
    opts = opts || {};
    var P2 = P();
    var cuerpo = [
      el('div', { class: 'puesto__nombre', text: P2.titulo(v) || 'Tu negocio' })
    ];
    var linea = P2.resumen(v);
    if (linea) cuerpo.push(el('div', { class: 'puesto__linea', text: linea }));

    var caja = el('article', {
      class: 'puesto' + (opts.mio ? ' puesto--tuyo' : ''),
      data: { toldo: v.sector || 'otro' }
    }, [
      opts.mio ? el('span', { class: 'puesto__mio', text: 'Tu puesto' }) : null,
      el('header', { class: 'puesto__toldo' }, [
        el('span', { class: 'puesto__sector', text: P2.rotulo(v) })
      ]),
      el('div', { class: 'puesto__cuerpo' }, cuerpo)
    ]);

    var hueco = el('div', { class: 'pz-hueco' + (opts.aura ? ' pz-aura' : '') }, [caja]);

    /* Cómo está decorado. El tuyo se pinta con lo que has elegido AHORA y no
       con lo que salió publicado: quien acaba de cambiarle el toldo tiene que
       verlo cambiado al volver a la Plaza, aunque el servidor todavía no se
       haya enterado. El de otra persona se pinta con lo que trajo su vitrina,
       que es lo único suyo que hay aquí — y pasa por la misma lista blanca,
       porque viene de la red. */
    if (w.Puesto) w.Puesto.decorar(hueco, opts.mio ? w.Puesto.estilo() : v.estilo);

    return hueco;
  }

  /* ==================================================================
     PANTALLA A — REVISAR Y APROBAR
     ================================================================== */

  function pantallaRevisar(p) {
    var P2 = P();
    var pagina = el('div', { class: 'screen ua-pz ua-pz-revisar' });

    pagina.appendChild(UI.cabecera('La Plaza', {
      sub: P2.abierta() ? 'Mi vitrina' : 'Esto es lo que verían',
      atras: function () { UI.Router.back('business'); }
    }));

    /* En compu, dos columnas: Chispa y el puesto fijos a la izquierda; las
       líneas y los botones a la derecha. En teléfono, el mismo orden de
       siempre, en una columna. */
    var izq = el('div', { class: 'ua-pz-izq' });
    var root = el('div', { class: 'ua-pz-der' });
    pagina.appendChild(el('div', { class: 'ua-dos ua-pz-dos' }, [izq, root]));

    izq.appendChild(dialogoChispa('Lo armé con lo que ya me contaste. Cámbialo hasta que suene a ti.'));

    var v = p.vitrina;
    if (v) izq.appendChild(puesto(v, { mio: true }));

    /* Las líneas, una por una. Se tocan para corregirlas: es la misma forma
       que ya tiene Mi Emprendimiento, así que no hay nada nuevo que aprender.

       Están LAS CINCO, incluidas las dos que ya se leen en el puesto de
       arriba. Sí, se repiten — y aun así van: la promesa dice «lo ves entero
       antes, y lo puedes cambiar», y sin estas dos filas el nombre del
       negocio y lo que hace eran justo lo único que no se podía tocar. */
    var lista = el('div', { class: 'card card--tight ua-pz-lista', style: { paddingTop: '6px', paddingBottom: '6px' } });
    P2.EDITABLES.forEach(function (k) {
      lista.appendChild(filaEditable(k, v ? v[k] : ''));
    });
    lista.appendChild(el('div', { class: 'vit-fila ua-renglon' }, [
      el('span', { class: 'grow ua-renglon__t', style: { minWidth: '0' } }, [
        el('span', { class: 'vit-fila__et', text: P2.ETIQUETAS.etapa }),
        el('div', { class: 'vit-fila__val', text: P2.etapaCorta(v) || 'Sin definir' })
      ])
    ]));
    root.appendChild(lista);

    /* Lo que no sale. Va debajo de la vitrina y no encima a propósito: primero
       ve lo que sí sale —que es lo que le preocupa— y después la lista corta
       de lo que se queda. Al revés se lee como un descargo de responsabilidad. */
    var fuera = el('div', { class: 'pz-fuera' }, [
      el('div', { class: 'tiny', style: { fontWeight: '900', color: 'var(--ink-2)', marginBottom: '6px' },
        text: 'Esto se queda aquí' })
    ]);
    P2.NUNCA.forEach(function (t) {
      fuera.appendChild(el('div', { class: 'pz-fuera__f' }, [
        el('span', { text: '✓' }),
        el('span', { text: t })
      ]));
    });
    root.appendChild(fuera);

    /* --------- Qué falta, si falta --------- */
    if (!p.listo) {
      root.appendChild(el('div', { class: 'card card--accent card--tight' }, [
        el('div', { class: 'small', style: { fontWeight: '900' },
          text: 'Todavía no puedo abrirlo' }),
        el('div', { class: 'tiny', style: { marginTop: '6px', textTransform: 'none', letterSpacing: '0' },
          text: 'Me falta ' + juntar(p.faltan).toLowerCase() + '. Tócalo aquí arriba y lo escribes.' })
      ]));
    }

    if (P2.abierta()) {
      root.appendChild(UI.btn('Guardar los cambios', {
        variant: 'brand', size: 'lg', disabled: !p.listo,
        onClick: function () { abrirPuesto(true); }
      }));
      root.appendChild(UI.btn('Cerrar mi puesto', {
        variant: 'flat',
        onClick: function () {
          UI.confirm({
            title: '¿Cierro tu puesto?',
            text: 'Dejo de enseñarlo. Lo que corregiste se queda guardado por si lo abres otra vez.',
            ok: 'Sí, ciérralo', cancel: 'Mejor no', danger: true, mood: 'sad'
          }).then(function (si) {
            if (!si) return;
            P2.retirar();
            if (P2.conectado()) w.PlazaNube.retirar();
            UI.toast('Puesto cerrado', 'blue', '🕯️');
            UI.Router.refresh();
          });
        }
      }));
    } else {
      root.appendChild(UI.btn('Así está bien', {
        variant: 'brand', size: 'lg', shiny: p.listo, disabled: !p.listo,
        onClick: function () { abrirPuesto(false); }
      }));
      root.appendChild(UI.btn('Mejor todavía no', {
        variant: 'flat',
        onClick: function () { UI.Router.back('business'); }
      }));
    }

    return pagina;
  }

  /** Chispa habla en su caja de diálogo de la calle, con su placa. */
  function dialogoChispa(texto) {
    return el('section', { class: 'vj-dialogo ua-pz-dialogo', 'data-quien': 'chispa' }, [
      el('span', { class: 'vj-dialogo__placa', 'aria-hidden': 'true', text: 'Chispa' }),
      el('p', { class: 'vj-dialogo__t', text: texto })
    ]);
  }

  function juntar(lista) {
    if (!lista.length) return '';
    if (lista.length === 1) return lista[0];
    return lista.slice(0, -1).join(', ') + ' y ' + lista[lista.length - 1];
  }

  function filaEditable(clave, valor) {
    var P2 = P();
    return el('button', { class: 'vit-fila ua-renglon', type: 'button', onclick: function () { editar(clave); } }, [
      el('span', { class: 'grow ua-renglon__t', style: { minWidth: '0' } }, [
        el('span', { class: 'vit-fila__et', text: P2.ETIQUETAS[clave] }),
        el('div', {
          class: 'vit-fila__val' + (valor ? '' : ' is-falta'),
          text: valor || 'Todavía no lo has escrito'
        })
      ]),
      el('span', { class: 'vit-fila__lapiz vj-btn vj-btn--sec vj-btn--icono ua-renglon__lapiz', 'aria-hidden': 'true', text: '✍️' })
    ]);
  }

  var PISTA = {
    negocio:  'Como quieras que lo lean. Si no tienes nombre, déjalo vacío.',
    producto: 'Qué haces o qué vendes, en una frase.',
    cliente:  'A quién le sirve. Sin nombres de personas.',
    problema: 'Qué le resuelves a esa persona.',
    valor:    'Qué gana o qué se ahorra quien te compra.'
  };

  function editar(clave) {
    var P2 = P();
    var p = P2.propuesta();
    var actual = p.vitrina ? p.vitrina[clave] : '';

    var input = el('textarea', { class: 'textarea', rows: '3', maxlength: String(P2.TOPES[clave] || 120) });
    input.value = actual || '';

    var aviso = el('div', { class: 'tiny',
      style: { color: 'var(--red)', display: 'none', textTransform: 'none', letterSpacing: '0' },
      text: 'Aquí no pongas correo ni teléfono. Eso se comparte cuando los dos quieran hablar.' });

    UI.sheet([
      el('h2', { class: 'h3', text: P2.ETIQUETAS[clave] }),
      el('div', { class: 'small', text: PISTA[clave] || '' }),
      input,
      aviso,
      UI.btn('Guardar', { variant: 'green', onClick: function () {
        var val = (input.value || '').trim();
        if (val && P2.tieneContacto(val)) {
          aviso.style.display = '';
          w.Sound.wrong();
          /* El aviso de dentro de la hoja puede quedar por debajo del pliegue
             —más aún con el teclado abierto—, y entonces el botón parecería
             no hacer nada. El toast se ve siempre. */
          UI.toast('Aquí no va tu contacto', 'red', '🔒');
          return;
        }
        P2.editar(clave, val);
        UI.closeSheet();
        w.Sound.coin();
        UI.toast('Actualizado', 'green', '💾');
        UI.Router.refresh();
      } }),
      UI.btn('Volver a lo que yo tenía', { variant: 'flat', onClick: function () {
        P2.editar(clave, '');
        UI.closeSheet();
        UI.Router.refresh();
      } })
    ]);
  }

  function abrirPuesto(yaEstaba) {
    var v = P().aprobar();
    if (!v) { UI.toast('Todavía falta algo', 'red', '✍️'); return; }
    w.Sound.coin();

    /* Si ya está conectado, el puesto sale también hacia la Plaza. Si no, se
       queda guardado aquí y saldrá el día que entre con su correo: aprobar y
       publicar son dos cosas distintas, y mezclarlas obligaría a pedirle el
       correo justo cuando está decidiendo si se fía. */
    if (P().conectado()) {
      w.PlazaNube.publicar(v).then(function (r) {
        if (!r || !r.ok) UI.toast(w.PlazaNube.excusa(r), 'red', '🕯️');
        else P().olvidarVecinos();
      });
    }

    if (yaEstaba) {
      UI.toast('Guardado', 'green', '💾');
      UI.Router.refresh();
      return;
    }

    /* La primera vez se ENTRA a la Plaza, no se refresca la vitrina. Con un
       refresh se aprobaba el puesto y la pantalla se quedaba igual, así que
       parecía que el botón no había hecho nada — justo en el momento que más
       tiene que sentirse. */
    w.FX.celebrate();
    UI.toast('Guardé tu puesto', 'gold', '🏪');
    UI.Router.go('plaza');
  }

  /* ==================================================================
     PANTALLA B — LA PLAZA

     Hoy siempre está vacía. Cuando haya vecinos, aquí es donde entran, y el
     estado vacío se queda para el día que no haya ninguna coincidencia de
     verdad — que es el estado que le da carácter a todo lo demás: si la
     Plaza es capaz de decir "hoy no", el día que diga "mira este" se le
     puede creer.
     ================================================================== */

  /* Se pide una vez por visita, no en cada repintado: la pantalla se refresca
     sola al editar, al enviar y al volver, y sin este freno cada gesto sería
     una llamada al servidor. */
  var pidiendo = false;

  function traerVecinos() {
    if (pidiendo || !P().conectado() || P().preguntado()) return;
    pidiendo = true;

    /* Las tres cosas de una vez y no en tres visitas: quien abre la Plaza
       quiere ver a la vez a quién puede acercarse, quién se acercó a él y
       con quién ya está hablando. Pedirlas por separado haría que la
       pantalla se recompusiera tres veces delante de sus ojos. */
    Promise.all([
      w.PlazaNube.vecinos(),
      w.PlazaNube.recibidos(),
      w.PlazaNube.conversaciones()
    ]).then(function (rs) {
      pidiendo = false;
      if (rs[0] && rs[0].ok) P().guardarVecinos(rs[0].vecinos || []);
      if (rs[1] && rs[1].ok) P().guardarRecibidos(rs[1].recibidos || []);
      if (rs[2] && rs[2].ok) P().guardarCharlas(rs[2].conversaciones || []);
      if (UI.Router.current === 'plaza') UI.Router.refresh();
    });
  }

  /* ==================================================================
     EL MUNDO

     Los planos del lugar, en orden de lejanía. Van todos en css/plaza.css y
     aquí solo se cuelgan: son divs vacíos y decorativos, sin texto que un
     lector de pantalla tenga que leer y sin nada que se pueda tocar.

     El orden del marcado ES el orden de pintado. `.plaza__cont` lleva
     z-index 2 y se queda por encima de todos ellos pase lo que pase.
     ================================================================== */

  /* El orden es el de una escena de verdad, y cada cambio se pagó mirando la
     pantalla: los puestos del fondo van DESPUÉS del suelo —están de pie sobre
     él, no detrás— y también después de la bruma, que es lo que costó dos
     intentos. Con la bruma encima desaparecían: en su borde de arriba es
     opaca del todo, y ahí es justo donde está el horizonte. La bruma no es
     niebla entre ellos y tú; es el vaho del cielo DETRÁS de ellos, y ahora se
     ven recortados contra él, que es lo que hace un horizonte. */
  var PLANOS = [
    'plaza__sol', 'plaza__nubes', 'plaza__suelo', 'plaza__bruma',
    'plaza__lejania', 'plaza__adoquin',
    'plaza__farol plaza__farol--izq', 'plaza__farol plaza__farol--der',
    'plaza__guirnalda', 'plaza__motas'
  ];

  function montarMundo(root) {
    PLANOS.forEach(function (c) {
      root.appendChild(el('div', { class: c, 'aria-hidden': 'true' }));
    });
  }

  /* --- El paralaje ---

     Un solo oyente, puesto una vez al cargar el archivo y nunca quitado. No
     hace falta quitarlo: si la pantalla de arriba no es la Plaza, no hay
     `.plaza` que encontrar y la función se va en una comparación.

     Escribe una sola propiedad —--pz-scroll— y de eso salen los diez planos.
     Mover cada uno desde aquí sería diez escrituras de estilo por cuadro; así
     es una, y quien decide cuánto se mueve cada plano es la hoja de estilo,
     que es donde vive esa decisión. */

  var menosMovimiento = w.matchMedia ? w.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var cuadroPedido = false;

  function seguirScroll() {
    if (cuadroPedido) return;
    cuadroPedido = true;
    w.requestAnimationFrame(function () {
      cuadroPedido = false;
      if (menosMovimiento && menosMovimiento.matches) return;
      var vista = d.getElementById('view');
      var plaza = vista && vista.querySelector('.plaza');
      if (!plaza) return;
      plaza.style.setProperty('--pz-scroll', vista.scrollTop + 'px');
    });
  }

  (function engancharScroll() {
    var vista = d.getElementById('view');
    if (vista) vista.addEventListener('scroll', seguirScroll, { passive: true });
  })();

  /* --- Los sitios libres ---

     Tres, siempre tres. No representan a nadie y no cuentan nada: son el
     hueco que hay al lado de tu puesto. La Plaza no inventa vecinos, pero sí
     puede enseñar que tiene sitio, y eso no es una promesa que se pueda
     incumplir.

     Son botones porque tocar un sitio libre y que se abra "invitar a alguien
     que conoces" es exactamente lo que uno esperaría que pasara. */

  function sitiosLibres() {
    var fila = el('div', { class: 'pz-libres' });
    for (var i = 0; i < 3; i++) {
      fila.appendChild(el('button', {
        class: 'pz-libre', type: 'button',
        'aria-label': 'Sitio libre. Invitar a alguien que conoces',
        onclick: invitar
      }, [el('span', { class: 'pz-libre__t', text: 'Libre' })]));
    }
    return fila;
  }

  function pantallaPlaza() {
    var P2 = P();
    var v = P2.vitrina();

    traerVecinos();

    var root = el('div', { class: 'screen plaza ua-pz-plaza' });
    montarMundo(root);

    var cont = el('div', { class: 'plaza__cont' });
    cont.appendChild(UI.cabecera('La Plaza', {
      sub: 'Tu puesto y quién anda cerca',
      atras: function () { UI.Router.back('business'); }
    }));

    /* Tu puesto, lo que lo acompaña y los sitios libres van juntos: en
       teléfono, en el mismo lugar de siempre; en compu, fijos a la izquierda
       mientras la lista corre a la derecha. */
    var mio = el('div', { class: 'ua-pz-mio' });

    /* Las recomendaciones, si las hay. Se calculan aquí y no antes porque
       dependen de la vitrina aprobada, que puede haber cambiado. */
    var recs = [];
    if (v && w.PlazaMotor) {
      try {
        /* Fuera de las recomendaciones: a quien ya saludaste, quien ya te
           saludó a ti, y con quien ya estás hablando.

           Los dos últimos se me olvidaron y se veía enseguida: la misma
           persona salía dos veces en la misma pantalla, arriba esperando tu
           respuesta y más abajo como una sugerencia para acercarte. Quien ya
           dio el paso no es alguien a quien proponerte dar el paso. */
        var fuera = {};
        for (var k in P2.enviados()) {
          if (Object.prototype.hasOwnProperty.call(P2.enviados(), k)) fuera[k] = 1;
        }
        P2.recibidos().forEach(function (x) { fuera[x.id] = 1; });
        P2.charlas().forEach(function (x) { fuera[x.otro_id] = 1; });

        recs = w.PlazaMotor.recomendar(v, P2.vecinos(), { max: 3, excluir: fuera });
      } catch (e) { recs = []; }
    }
    var hayGente = P2.hayVecinos();

    /* Quien se acercó a ti va ARRIBA DEL TODO, antes que las
       recomendaciones. Es lo único de esta pantalla donde alguien está
       esperando una respuesta tuya, y enterrarlo debajo de tres tarjetas
       sería tratarlo como si fuera lo mismo que una sugerencia. */
    var llegaron = P2.recibidos();
    if (llegaron.length) cont.appendChild(bloqueRecibidos(llegaron));

    /* Las que escondió no se pintan, pero no desaparecen: siguen contando
       para no recomendarle a nadie con quien ya habla —eso lo hace `fuera`,
       arriba, con la lista entera— y siguen a un toque, abajo de las demás.
       Esconder algo sin camino de vuelta sería perderlo en este teléfono. */
    var abiertas = [], escondidas = [];
    var ocultas = w.PlazaNube.ocultas();
    P2.charlas().forEach(function (c) {
      (Object.prototype.hasOwnProperty.call(ocultas, c.id) ? escondidas : abiertas).push(c);
    });
    if (abiertas.length || escondidas.length) cont.appendChild(bloqueCharlas(abiertas, escondidas));

    cont.appendChild(cabecera(recs, hayGente));

    if (recs.length) {
      recs.forEach(function (r, i) {
        if (i > 0) cont.appendChild(el('div', { class: 'camino camino--on' }));
        cont.appendChild(tarjeta(r, v));
      });
      /* El camino que baja hasta tu puesto: la luz viene hacia ti. */
      cont.appendChild(el('div', { class: 'camino camino--on camino--baja' }));
    } else {
      cont.appendChild(el('div', { class: 'grow' }));
      /* El camino que sale de la plaza. Apagado, porque no lleva a nadie
         todavía: lo único que hace es llevar tu puesto a donde ya estás. */
      cont.appendChild(el('div', { class: 'camino camino--largo', style: { marginBottom: '-2px' } }));
      mio.appendChild(el('div', {
        class: 'mascot mascot--md',
        style: { margin: '0 auto -14px', position: 'relative', zIndex: '3' },
        html: w.Mascot.svg('neutral', { etiqueta: 'Chispa en tu puesto' })
      }));
    }

    if (v) mio.appendChild(puesto(v, { mio: true, aura: !recs.length }));

    /* El sitio que hay al lado del tuyo. Va justo debajo del puesto y no al
       final de la pantalla: una plaza es tu puesto Y lo que tiene alrededor,
       y ponerlo detrás de todo lo demás lo convertiría en un pie de página. */
    if (v) mio.appendChild(sitiosLibres());
    cont.appendChild(mio);

    /* Los que ya saludó. Van en su propia sección, debajo de tu puesto, y no
       mezclados con las recomendaciones: los huecos de arriba son para gente
       nueva. Pero tienen que estar en algún sitio — al excluirlos sin más, la
       tarjeta desaparecía al enviar y no quedaba ni rastro de lo que hizo. */
    var esperando = enEspera();
    if (esperando.length) {
      cont.appendChild(el('h2', { class: 'sep', style: { marginTop: '6px' },
        text: UI.count(esperando.length, 'saludo enviado', 'saludos enviados') }));
      esperando.forEach(function (e) { cont.appendChild(tarjeta(e, v)); });
      cont.appendChild(el('div', { class: 'tiny t-center',
        style: { textTransform: 'none', letterSpacing: '0' },
        text: 'Esto tarda. Nunca es por tu idea.' }));
    }

    /* Solo cuando de verdad se ha mirado y no hay nadie. Antes de entrar con
       el correo no se ha preguntado, y decir «cuando alguien llegue lo verás
       aquí» ahí contradice al propio Chispa de arriba, que acaba de pedir el
       correo justo para poder mirar.

       .tiny va en mayúsculas por defecto y aquí no debe: es una frase que
       acompaña, no un rótulo. Mismo apaño que usan las demás pantallas. */
    var yaMire = !w.PlazaNube.hay() || (P2.conectado() && P2.preguntado());
    if (!hayGente && yaMire) {
      cont.appendChild(el('div', { class: 'tiny t-center',
        style: { marginTop: '2px', textTransform: 'none', letterSpacing: '0' },
        text: 'Cuando alguien llegue, lo verás aquí.' }));
    }

    /* Lo que se enseña no está al día: o avanzó en la app, o corrigió una
       línea y no la volvió a aprobar. La copy vale para los dos casos a
       propósito — decir «avanzaste» cuando en realidad fue él quien editó
       sonaría a que la app no se entera de lo que pasa. */
    if (P2.hayNovedad()) {
      cont.appendChild(el('button', { class: 'card card--accent card--tight', type: 'button',
        style: { textAlign: 'left', width: '100%' },
        onclick: function () { UI.Router.go('plaza-vitrina'); } }, [
        el('div', { class: 'small', style: { fontWeight: '900' }, text: 'Tu puesto no está al día' }),
        el('div', { class: 'tiny', style: { marginTop: '4px', textTransform: 'none', letterSpacing: '0' },
          text: 'Cambió algo desde que lo abriste. Míralo y decides.' })
      ]));
    }

    if (w.PlazaNube.hay() && !P2.conectado()) {
      cont.appendChild(UI.btn('Entrar con mi correo', {
        variant: 'brand', size: 'lg', shiny: true,
        onClick: function () { conectar(); }
      }));
    } else if (!hayGente) {
      cont.appendChild(UI.btn('Invitar a alguien que conoces', {
        variant: 'brand', size: 'sm', onClick: invitar
      }));
    }
    /* Decorar va ANTES que revisar la vitrina, y no es un capricho de orden:
       lo de arriba es cómo se ve tu puesto y lo de abajo es lo que dice. La
       mayoría de las veces que alguien vuelve a esta pantalla es por lo
       primero. */
    cont.appendChild(UI.btn('Decorar mi puesto', {
      variant: 'ghost', onClick: function () { UI.Router.go('puesto'); }
    }));
    cont.appendChild(UI.btn('Revisar mi vitrina', {
      variant: 'flat', onClick: function () { UI.Router.go('plaza-vitrina'); }
    }));

    root.appendChild(cont);
    return root;
  }

  /** Los emprendimientos a los que ya les dijo que ve valor, con la forma que
      espera tarjeta(). Se buscan entre los vecinos de ahora: si alguno cerró
      su puesto, simplemente deja de aparecer, que es lo correcto. */
  function enEspera() {
    var P2 = P();
    var enviados = P2.enviados();
    var out = [];
    P2.vecinos().forEach(function (v) {
      if (!enviados[v.id]) return;
      out.push({ vitrina: v, motivo: null, porque: '', icono: '🕯️' });
    });
    return out;
  }

  /* ------------------------- La cabecera -------------------------

     Cuatro estados, y cada uno dice la verdad de su momento. El tercero —hay
     gente pero hoy no encontré razón— es el que le da carácter a todo lo
     demás: si la Plaza es capaz de decir "hoy no", el día que diga "mira
     este" se le puede creer. */

  function cabecera(recs, hayGente) {
    /* Antes de entrar con el correo no se puede decir si hay gente o no: no
       se ha preguntado. Decir «no hay nadie» ahí sería mentir por omisión. */
    if (w.PlazaNube.hay() && !P().conectado()) {
      return UI.chispaDice('sugiriendo',
        'Tu puesto está listo. Dime tu correo y te enseño quién más está aquí.');
    }

    if (P().conectado() && !P().preguntado()) {
      return UI.chispaDice('pensando', 'Estoy mirando quién hay…');
    }

    if (!hayGente) {
      return el('div', { class: 'col', style: { alignItems: 'center', gap: '4px', textAlign: 'center' } }, [
        el('h1', { class: 'h2', text: 'Todavía no hay nadie más aquí.' }),
        el('div', { class: 'small', style: { maxWidth: '250px' },
          text: 'No te voy a inventar vecinos falsos.' })
      ]);
    }

    if (!recs.length) {
      var todosSaludados = P().vecinos().length > 0 &&
        P().vecinos().every(function (x) { return P().yaEnviado(x.id); });
      return UI.chispaDice('explicando', todosSaludados
        ? 'Ya saludaste a todos los que hay. Cuando llegue alguien nuevo, lo verás.'
        : 'Hoy no encontré una razón de verdad. Prefiero no inventarte una.');
    }

    return UI.chispaDice('sugiriendo', recs.length === 1
      ? 'Encontré una razón. No es al azar.'
      : 'Encontré ' + UI.num(recs.length) + ' razones. Ninguna es al azar.');
  }

  /* ------------------------- Quién vio valor en lo tuyo -------------------

     Se enseña su vitrina —la que tenía cuando se acercó, congelada— y para
     qué te buscó. NO se enseña lo que escribió: eso aparece si aceptas, y es
     la regla que sostiene la sección entera. */

  function bloqueRecibidos(lista) {
    var caja = el('div', { class: 'col', style: { gap: '12px' } });

    caja.appendChild(UI.chispaDice('alertando', lista.length === 1
      ? 'Alguien vio valor en lo tuyo.'
      : UI.num(lista.length) + ' personas vieron valor en lo tuyo.'));

    lista.forEach(function (r) {
      var it = w.PlazaMotor.intencion(r.intencion);
      var cuerpo = [
        el('div', { class: 'puesto__nombre', text: P().titulo(r) || 'Un emprendimiento' })
      ];
      var linea = P().resumen(r);
      if (linea) cuerpo.push(el('div', { class: 'puesto__linea', text: linea }));

      cuerpo.push(el('div', { class: 'puesto__porque' }, [
        el('span', { class: 'puesto__porque__ico', text: it ? it.icon : '🤝' }),
        el('span', { text: it ? it.label : 'Quiere hablar contigo' })
      ]));

      var hueco = el('div', { class: 'pz-hueco pz-aura' }, [
        el('article', { class: 'puesto', data: { toldo: r.sector || 'otro' } }, [
          el('header', { class: 'puesto__toldo' }, [
            el('span', { class: 'puesto__sector', text: P().rotulo(r) })
          ]),
          el('div', { class: 'puesto__cuerpo' }, cuerpo),
          el('div', { class: 'puesto__pie', style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, [
            UI.btn('Sí, hablemos', { variant: 'brand', size: 'sm',
              onClick: function () { contestar(r, true); } }),
            UI.btn('Ahora no', { variant: 'flat',
              onClick: function () { contestar(r, false); } }),
            /* «Ahora no» y «Bloquear» no son lo mismo, y aquí tienen que estar
               los dos. Quien se acercó con algo que incomoda no debería
               obligarte a aceptar hablar con él para poder pararlo. */
            botonMas(r)
          ])
        ])
      ]);

      /* Quien se acercó a ti se ve como se veía cuando lo hizo: `estilo` viene
         dentro de la foto congelada de su vitrina, no de la vitrina en vivo. */
      if (w.Puesto) w.Puesto.decorar(hueco, r.estilo);

      caja.appendChild(hueco);
    });

    return caja;
  }

  function contestar(r, acepto) {
    if (!acepto) {
      UI.confirm({
        title: '¿Le digo que no?',
        text: 'No se lo voy a decir con esas palabras: simplemente deja de aparecerte. Puede volver a acercarse más adelante.',
        ok: 'Sí, ahora no', cancel: 'Déjalo ahí', mood: 'think'
      }).then(function (si) {
        if (!si) return;
        w.PlazaNube.responder(r.id, false).then(function (res) {
          if (!res || !res.ok) { UI.toast(w.PlazaNube.excusa(res), 'red', '🕯️'); return; }
          P().olvidarVecinos();
          UI.Router.refresh();
        });
      });
      return;
    }

    UI.toast('Abriendo…', 'blue', '🤝');
    w.PlazaNube.responder(r.id, true).then(function (res) {
      if (!res || !res.ok) { UI.toast(w.PlazaNube.excusa(res), 'red', '🕯️'); return; }

      w.Sound.coin();
      P().olvidarVecinos();

      /* El logro se concede aquí y no en checkBadges(): el hecho que lo
         merece —que los dos aceptaron— vive en el servidor, no en el estado
         local, así que este es el único sitio donde se sabe.

         Con un respiro antes, porque award() abre un modal y viene de cerrar
         una hoja: encimados, la insignia aterriza encima de la hoja todavía
         viva. */
      setTimeout(function () {
        try { w.Engine.award('plaza-puerta'); } catch (e) { /* no es crítico */ }
      }, 700);

      abrirCharla(res.conversacion, r);
    });
  }

  /* ------------------------- Las conversaciones abiertas ------------------- */

  function bloqueCharlas(lista, escondidas) {
    var caja = el('div', { class: 'col', style: { gap: '8px' } });
    if (lista.length) {
      caja.appendChild(el('h2', { class: 'sep', text: UI.count(lista.length, 'conversación', 'conversaciones') }));
    }

    lista.forEach(function (c) {
      caja.appendChild(el('button', {
        class: 'card card--tight', type: 'button',
        style: { display: 'flex', gap: '10px', alignItems: 'center', textAlign: 'left', width: '100%' },
        onclick: function () { abrirCharla(c.id, { id: c.otro_id, negocio: c.negocio, producto: c.producto, idea: c.idea, sector: c.sector }); }
      }, [
        el('span', { style: { fontSize: '22px', flex: 'none' }, text: '💬' }),
        el('span', { class: 'grow', style: { minWidth: '0' } }, [
          el('span', { class: 'small', style: { display: 'block', fontWeight: '900' },
            /* Si el otro retiró su puesto, su vitrina ya no viene. La
               conversación sigue: lo que desaparece es el negocio, no el hilo. */
            text: c.negocio || c.producto || 'Alguien de la Plaza' }),
          el('span', { class: 'tiny', style: { display: 'block', textTransform: 'none', letterSpacing: '0' },
            text: 'Toca para seguir hablando' })
        ]),
        el('span', { style: { flex: 'none', fontSize: '18px' }, text: '›' })
      ]));
    });

    /* Las escondidas, en una línea discreta y al final. No es un rincón
       secreto: es el camino de vuelta, y se dice cuántas hay para que nadie
       crea que se borraron. Va suelta sobre el escenario, sin tarjeta debajo,
       y por eso lleva fondo propio: ver css/plaza.css, en «Más opciones». */
    if (escondidas && escondidas.length) {
      caja.appendChild(el('button', { class: 'pz-mas pz-mas--suelta', type: 'button',
        onclick: function () { w.Sound.tap(); verOcultas(escondidas); } }, [
        el('span', { text: 'Ver ' + UI.count(escondidas.length, 'conversación oculta', 'conversaciones ocultas') })
      ]));
    }

    return caja;
  }

  function verOcultas(lista) {
    /* Un cambio por hoja. La hoja tarda un momento en irse y mientras tanto
       sigue recibiendo toques: sin esto, un doble toque la enseñaría con el
       primero y con el segundo diría que no pudo, porque para entonces ya no
       estaría escondida. */
    var hecho = false;
    var filas = el('div', { class: 'col', style: { gap: '8px' } });
    lista.forEach(function (c) {
      filas.appendChild(el('button', { class: 'card card--tight pz-intencion', type: 'button',
        onclick: function () {
          if (hecho) return;
          hecho = true;
          /* Lo que se dice sale de lo que contesta mostrar(), que solo dice
             que sí si de verdad lo cambió. Sin sesión o sin almacenamiento no
             cambia nada, y decir «ya está» sería justo lo que no pasó. */
          var bien = w.PlazaNube.mostrar(c.id);
          UI.closeSheet();
          if (!bien) {
            UI.toast('No pude cambiarlo en este teléfono', 'red', '📂');
            return;
          }
          UI.toast('Ya está otra vez en tu lista', 'green', '💬');
          UI.Router.refresh();
        } }, [
        el('span', { class: 'pz-intencion__ico', 'aria-hidden': 'true', text: '💬' }),
        el('span', { class: 'grow pz-opcion' }, [
          el('span', { class: 'pz-opcion__t', text: c.negocio || c.producto || 'Alguien de la Plaza' }),
          el('span', { class: 'pz-opcion__p', text: 'Toca para volver a enseñarla' })
        ])
      ]));
    });

    UI.sheet([
      el('h2', { class: 'h3', text: 'Conversaciones ocultas' }),
      el('p', { class: 'pz-nota', text: 'Solo las escondí en este teléfono.' }),
      filas,
      UI.btn('Cerrar', { variant: 'ghost', onClick: UI.closeSheet })
    ]);
  }

  /* ------------------------- La conversación -------------------------

     Se abre como pantalla propia y no como hoja: aquí se escribe, y una hoja
     con el teclado encima deja tres líneas de sitio. */

  var charlaActual = null;

  function abrirCharla(id, otro) {
    charlaActual = { id: id, otro: otro || {}, mensajes: [], cargando: true };
    UI.Router.go('plaza-chat');
    w.PlazaNube.mensajes(id).then(function (r) {
      if (!charlaActual || charlaActual.id !== id) return;
      charlaActual.cargando = false;
      if (r && r.ok) {
        charlaActual.mensajes = r.mensajes || [];
        charlaActual.bloqueada = !!r.bloqueada;
      } else {
        charlaActual.fallo = w.PlazaNube.excusa(r);
      }
      if (UI.Router.current === 'plaza-chat') UI.Router.refresh();
    });
  }

  function pantallaCharla() {
    var root = el('div', { class: 'screen ua-pz ua-pz-col' });
    var c = charlaActual;

    /* En compu la charla es una columna de lectura centrada y a los lados se
       ve la plaza del barrio de fondo. En teléfono la plaza no se pinta. */
    var esc = null;
    try { esc = (w.Barrio && w.Barrio.escena) ? w.Barrio.escena('plaza', { cara: 'happy' }) : null; }
    catch (e) { esc = null; }
    var pagina = el('div', { class: 'ua-pz-charla' }, [
      esc ? el('div', { class: 'ua-pz-fondo vj-escena', 'aria-hidden': 'true' }, [esc.node]) : null,
      root
    ]);

    if (!c) {
      root.appendChild(UI.cabecera('La Plaza', { atras: function () { UI.Router.go('plaza', {}, 'back'); } }));
      root.appendChild(UI.chispaDice('explicando', 'Esa conversación ya no está.'));
      root.appendChild(UI.btn('Volver a la Plaza', { variant: 'brand',
        onClick: function () { UI.Router.go('plaza', {}, 'back'); } }));
      return pagina;
    }

    /* «Más opciones» va en la cabecera y no al final del hilo, que es donde
       estaba «Denunciar o bloquear». Al final quedaba debajo de todos los
       mensajes, justo lo que uno no quiere tener que volver a leer para
       poder pararlo. Arriba se ve siempre, también mientras carga o si la
       conversación ya está cerrada: denunciar u ocultar sigue teniendo
       sentido entonces. */
    var cab = UI.cabecera('La Plaza', {
      sub: c.otro.negocio || c.otro.producto || 'Conversación',
      atras: function () { UI.Router.go('plaza', {}, 'back'); }
    });
    cab.className += ' pz-cabecera';
    if (c.otro.id) cab.appendChild(botonMas(c.otro, c.id));
    root.appendChild(cab);

    if (c.cargando) {
      root.appendChild(UI.chispaDice('pensando', 'Abriendo la conversación…'));
      return pagina;
    }
    if (c.fallo) {
      root.appendChild(UI.chispaDice('acompanando', c.fallo));
      return pagina;
    }

    root.appendChild(UI.chispaDice('explicando',
      'Ya se pueden escribir. Yo me aparto: esto es entre ustedes.'));

    var yo = P().idNube();
    var hilo = el('div', { class: 'col', style: { gap: '10px' } });

    c.mensajes.forEach(function (m) {
      var mio = m.de_id === yo;
      hilo.appendChild(el('div', {
        class: 'pz-msg' + (mio ? ' pz-msg--mio' : ''),
        /* text: y nunca html:. Esto lo escribió otra persona. */
        text: m.texto
      }));
    });
    root.appendChild(hilo);

    if (c.bloqueada) {
      root.appendChild(el('div', { class: 'tiny t-center',
        style: { textTransform: 'none', letterSpacing: '0' },
        text: 'Esta conversación está cerrada.' }));
      return pagina;
    }

    var caja = el('textarea', { class: 'textarea', rows: '3', maxlength: '1200',
      placeholder: 'Escribe lo que quieras decirle' });
    root.appendChild(caja);

    root.appendChild(UI.btn('Enviar', { variant: 'brand', onClick: function () {
      var t = (caja.value || '').trim();
      if (!t) return;
      caja.value = '';
      w.PlazaNube.mensajes(c.id, t).then(function (r) {
        if (!r || !r.ok) { UI.toast(w.PlazaNube.excusa(r), 'red', '🕯️'); caja.value = t; return; }
        c.mensajes = r.mensajes || [];
        UI.Router.refresh();
      });
    } }));

    return pagina;
  }

  /* ------------------------- Más opciones -------------------------

     Bloquear y denunciar vivían juntos en un solo botón, y solo dentro de
     una conversación ya aceptada. Eso dejaba fuera justo los dos sitios
     donde alguien que incomoda aparece primero: su puesto entre las
     recomendaciones y su acercamiento esperando respuesta. Ahora están en
     los tres, detrás del mismo botón y con la misma hoja.

     Y ya no van juntos. Tocar un motivo bloqueaba y denunciaba a la vez, sin
     preguntar: un toque de más y estaba hecho. Ahora cada cosa es una opción
     con su nombre, dice debajo qué pasa después, y antes de mandar nada se
     pregunta. Lo que hace el servidor no cambia: denunciar sigue bloqueando,
     y la confirmación lo dice. */

  function botonMas(otro, charla) {
    var nombre = P().titulo(otro);
    return el('button', {
      class: 'pz-mas', type: 'button',
      /* El nombre del negocio va en lo que oye el lector de pantalla y no en
         lo que se ve: con tres tarjetas en fila, tres «Más opciones» iguales
         no dicen de quién es cada una. Empieza por lo que se lee, para que
         quien maneja el teléfono con la voz lo encuentre diciéndolo. */
      'aria-label': nombre ? 'Más opciones sobre ' + nombre : null,
      onclick: function () { w.Sound.tap(); masOpciones(otro, charla); }
    }, [
      el('span', { class: 'pz-mas__ico', 'aria-hidden': 'true', text: '⋯' }),
      el('span', { text: 'Más opciones' })
    ]);
  }

  function opcion(icono, titulo, linea, alTocar) {
    return el('button', { class: 'card card--tight pz-intencion', type: 'button',
      onclick: function () { w.Sound.tap(); UI.closeSheet(); alTocar(); } }, [
      el('span', { class: 'pz-intencion__ico', 'aria-hidden': 'true', text: icono }),
      el('span', { class: 'grow pz-opcion' }, [
        el('span', { class: 'pz-opcion__t', text: titulo }),
        el('span', { class: 'pz-opcion__p', text: linea })
      ]),
      el('span', { 'aria-hidden': 'true', style: { flex: 'none', color: 'var(--ink-3)' }, text: '›' })
    ]);
  }

  /**
   * La hoja. `charla` es el id de la conversación cuando se abre desde
   * dentro de una, y es lo único que añade la tercera opción: ocultar solo
   * tiene sentido para algo que está en tu lista.
   */
  function masOpciones(otro, charla) {
    var quien = P().titulo(otro) || 'esta persona';
    UI.sheet([
      el('h2', { class: 'h3', text: 'Más opciones' }),
      el('div', { class: 'col', style: { gap: '8px' } }, [
        opcion('🚫', 'Bloquear a ' + quien, 'Ya no verás su puesto ni podrá escribirte.',
          function () { bloquearA(otro); }),
        opcion('🚩', 'Denunciar este puesto', 'Me dices qué pasó y lo revisamos.',
          function () { denunciarA(otro); }),
        charla ? opcion('📂', 'Ocultar esta conversación', 'Solo en tu teléfono.',
          function () { ocultarCharla(charla); }) : null
      ]),
      /* Con su nombre, y no solo el toque fuera de la hoja: quien abrió esto
         por error tiene que ver por dónde se sale. */
      UI.btn('Cerrar', { variant: 'ghost', onClick: UI.closeSheet })
    ]);
  }

  function bloquearA(otro) {
    var quien = P().titulo(otro) || 'esta persona';
    /* Lo que promete es lo que hace el Worker, que lo cuenta
       js/core/plaza-nube.js junto a `bloquear`: ni ves su puesto, ni te
       escribe, ni ve el tuyo. Eso último se dice aunque nadie lo pregunte,
       porque es lo que nadie espera. Y que no tiene vuelta atrás se dice antes
       de pulsar y no después: en la app no hay forma de quitar un bloqueo, y
       en el Worker solo desaparece si se borra una de las dos cuentas. */
    UI.confirm({
      title: '¿Bloqueo a ' + quien + '?',
      text: 'Ya no verás su puesto ni podrá escribirte. Tampoco verá el tuyo. Desde aquí no se puede deshacer.',
      ok: 'Sí, bloquéalo', cancel: 'Mejor no', danger: true, mood: 'think'
    }).then(function (si) {
      if (!si) return;
      w.PlazaNube.bloquear(otro.id).then(function (r) {
        if (!r || !r.ok) { UI.toast(w.PlazaNube.excusa(r), 'red', '🕯️'); return; }
        UI.toast('Listo, lo bloqueé', 'blue', '🔒');
        yaNoEsta(otro.id);
      });
    });
  }

  var MOTIVOS_DENUNCIA = [
    { id: 'suplantacion', label: 'Se hace pasar por otro negocio' },
    { id: 'ofensivo',     label: 'Me escribió algo ofensivo' },
    { id: 'spam',         label: 'Solo manda publicidad' },
    { id: 'estafa',       label: 'Parece una estafa' },
    { id: 'otro',         label: 'Otra cosa' }
  ];

  /* Denunciar, en dos pasos y una pregunta. Primero qué pasó —la misma lista
     de siempre, que es la que entiende el Worker—, después una nota si
     quiere, y antes de mandar, la confirmación que dice lo que va a pasar.
     Tocar un motivo ya no manda nada: solo elige. */
  function denunciarA(otro) {
    var lista = el('div', { class: 'col', style: { gap: '8px' } });
    MOTIVOS_DENUNCIA.forEach(function (m) {
      lista.appendChild(el('button', { class: 'card card--tight pz-intencion', type: 'button',
        onclick: function () {
          w.Sound.tap();
          UI.closeSheet();
          contarDenuncia(otro, m);
        } }, [
        el('span', { class: 'grow', style: { minWidth: '0', fontWeight: '900' }, text: m.label }),
        el('span', { 'aria-hidden': 'true', style: { flex: 'none', color: 'var(--ink-3)' }, text: '›' })
      ]));
    });

    UI.sheet([
      el('h2', { class: 'h3', text: '¿Qué pasó?' }),
      el('p', { class: 'pz-nota', text: 'Elige lo que más se parezca. Antes de mandar nada, te pregunto.' }),
      lista,
      UI.btn('Mejor no', { variant: 'flat', onClick: UI.closeSheet })
    ]);
  }

  function contarDenuncia(otro, motivo) {
    var nota = el('textarea', { class: 'textarea', rows: '4', maxlength: '500',
      'aria-label': 'Lo que me quieras contar. Es opcional',
      placeholder: 'Si quieres, cuéntame qué pasó' });

    /* El Worker guarda vacía la nota que lleva un contacto, y no lo dice. Se
       revisa aquí con el mismo filtro para que no se pierda en silencio: lo
       que escribe alguien que lo está pasando mal no puede desaparecer sin
       que se entere. */
    var aviso = el('p', { class: 'pz-nota pz-nota--mal', style: { display: 'none' },
      text: 'Con teléfonos, correos, enlaces, arrobas o WhatsApp, la nota no me llega. Quítalos y la mando.' });

    var mandando = false;
    var hoja = UI.sheet([
      el('h2', { class: 'h3', text: motivo.label }),
      el('p', { class: 'pz-nota', text: 'Si quieres, cuéntame algo más. Es opcional, y sin datos de contacto.' }),
      nota,
      aviso,
      UI.btn('Mandar la denuncia', { variant: 'brand', onClick: function () {
        if (mandando) return;
        var t = (nota.value || '').trim();
        if (t && P().tieneContacto(t)) {
          aviso.style.display = '';
          w.Sound.wrong();
          // Como en editar(): el aviso de dentro puede quedar bajo el teclado.
          UI.toast('Quita el contacto de la nota', 'red', '🔒');
          return;
        }
        aviso.style.display = 'none';
        nota.blur();   // que el teclado no tape la pregunta

        UI.confirm({
          title: '¿Mando la denuncia?',
          text: 'Lo revisamos, aunque tarda un poco. Y desde ya lo bloqueo: no verás su puesto ni podrá escribirte. Eso no se puede deshacer.',
          ok: 'Sí, mándala', cancel: 'Mejor no', danger: true, mood: 'think'
        }).then(function (si) {
          if (!si) return;
          /* La hoja se queda abierta hasta que el servidor dice que sí. En el
             metro la red se va, y si se cerrara antes, un fallo se llevaría
             con ella lo que escribió. */
          mandando = true;
          UI.toast('Mandando…', 'blue', '🔒');
          w.PlazaNube.denunciar(otro.id, motivo.id, t).then(function (r) {
            mandando = false;
            if (!r || !r.ok) { UI.toast(w.PlazaNube.excusa(r), 'red', '🕯️'); return; }
            // Solo si sigue siendo esta: pudo cerrarla y abrir otra mientras.
            if (hoja.box.isConnected) UI.closeSheet();
            /* Se dice lo que pasa de verdad y no «gracias por tu reporte»:
               el bloqueo es inmediato y lo demás lo mira una persona, que
               tarda. */
            UI.toast('Lo bloqueé. Lo vamos a revisar', 'blue', '🔒');
            yaNoEsta(otro.id);
          });
        });
      } }),
      UI.btn('Mejor no', { variant: 'flat', onClick: UI.closeSheet })
    ]);
  }

  function ocultarCharla(id) {
    /* Lo que no hace se dice tan claro como lo que hace. Ocultar no avisa a
       nadie ni corta nada: si se dejara creer que la otra persona ya no
       puede escribir, esa promesa se rompería en cuanto escribiera. */
    UI.confirm({
      title: '¿Oculto esta conversación?',
      text: 'La quito de tu lista solo en este teléfono, y la puedes volver a enseñar desde la Plaza. Puede seguir escribiéndote; si no quieres que lo haga, mejor bloquéalo.',
      ok: 'Sí, ocúltala', cancel: 'Mejor no', mood: 'think'
    }).then(function (si) {
      if (!si) return;
      if (!w.PlazaNube.ocultar(id)) {
        UI.toast('No pude guardarlo en este teléfono', 'red', '📂');
        return;
      }
      charlaActual = null;
      UI.toast('Listo, la oculté', 'blue', '📂');
      UI.Router.go('plaza', {}, 'back');
    });
  }

  /* Lo que pasa en la pantalla después de bloquear o denunciar, que para lo
     que se ve son lo mismo: ese puesto deja de existir para ti.

     Se quita de lo que ya está en memoria y no se vuelve a preguntar. La
     próxima respuesta del servidor ya no lo traería, y preguntar otra vez
     era repintar la Plaza entera con «Estoy mirando quién hay…» para quitar
     una sola tarjeta — que es lo que hacía antes denunciar.

     Las conversaciones con esa persona se quedan, pero sin su negocio: es
     lo mismo que devolvería el Worker. Su consulta cruza la vitrina del otro
     con los bloqueos, así que de una conversación bloqueada vuelven el id,
     cuándo se abrió, el motivo y con quién, y nada de su puesto. Antes esto
     lo limpiaba olvidarVecinos() de golpe; sin esa llamada, la lista seguía
     enseñando el nombre de quien acabas de bloquear.

     Solo se toca lo que ya se había traído. Si todavía no se había
     preguntado —acaba de aceptar una conversación, por ejemplo—, guardar una
     lista vacía le haría creer a la pantalla que ya miró y que no hay nadie. */
  function yaNoEsta(id) {
    var P2 = P();
    function sigue(x) { return x && x.id !== id; }
    if (P2.preguntado()) P2.guardarVecinos(P2.vecinos().filter(sigue));
    if (P2.preguntadoRecibidos()) P2.guardarRecibidos(P2.recibidos().filter(sigue));

    var tocadas = false;
    var charlas = P2.charlas().map(function (c) {
      if (!c || c.otro_id !== id) return c;
      tocadas = true;
      return { id: c.id, abierta: c.abierta, motivo: c.motivo, otro_id: c.otro_id };
    });
    if (tocadas) P2.guardarCharlas(charlas);

    /* De la conversación abierta se sale solo si es la suya. La respuesta
       tarda, y mientras tanto pudo volver y abrir otra: sacarle de esa sería
       cerrarle algo que no tiene nada que ver.

       La suya se olvida aunque ya no se esté viendo. Sigue en el historial, y
       un «atrás» —el de la vitrina, con el puesto cerrado— la volvería a
       pintar con los mensajes de antes del bloqueo. */
    var esLaSuya = !!(charlaActual && charlaActual.otro && charlaActual.otro.id === id);
    if (esLaSuya) charlaActual = null;

    if (UI.Router.current === 'plaza-chat') {
      if (esLaSuya) UI.Router.go('plaza', {}, 'back');
    } else if (UI.Router.current === 'plaza') {
      UI.Router.refresh();
    }
  }

  /* ------------------------- La tarjeta -------------------------

     Cinco cosas y ni una más: toldo, nombre, qué hace, por qué te lo enseño
     y un botón. El porqué va DENTRO de la tarjeta y no debajo, porque es
     parte de la recomendación, no un pie de página.

     «Más opciones», debajo del botón, no cuenta como sexta: no es algo que
     hacer con ese puesto, es la salida para cuando incomoda. Por eso va en
     voz baja, sin fondo, y nunca compite con «Veo valor». */

  function tarjeta(rec, mia) {
    var P2 = P();
    var v = rec.vitrina;
    var enviado = P2.enviados()[v.id];

    var cuerpo = [
      el('div', { class: 'puesto__nombre', text: P2.titulo(v) || 'Un emprendimiento' })
    ];
    var linea = P2.resumen(v);
    if (linea) cuerpo.push(el('div', { class: 'puesto__linea', text: linea }));

    /* En la lista de espera no hay porqué que enseñar: el motivo ya cumplió
       su función el día que lo saludó, y repetirlo ahí abajo compite con las
       recomendaciones de arriba, que son las que sí piden una decisión. */
    if (rec.porque) {
      cuerpo.push(el('div', { class: 'puesto__porque' }, [
        el('span', { class: 'puesto__porque__ico', text: rec.icono }),
        el('span', { text: rec.porque })
      ]));
    }

    var pie;
    if (enviado) {
      /* Ya dijo que ve valor. No hay chat: hasta que el otro acepte, esto es
         una espera, y así se llama. Se puede deshacer, y hoy deshacerlo es
         gratis porque todavía no salió de aquí. */
      var it = w.PlazaMotor.intencion(enviado.intencion);
      pie = el('button', { class: 'puesto__espera', type: 'button',
        onclick: function () { deshacerValor(rec.vitrina); } }, [
        el('span', { text: '🕯️' }),
        el('span', { class: 'grow', style: { minWidth: '0', textAlign: 'left' } }, [
          el('span', { style: { display: 'block', fontWeight: '900' }, text: 'Le dijiste que ves valor' }),
          el('span', { style: { display: 'block', opacity: '.8' },
            text: it ? it.label : 'Esperando respuesta' })
        ]),
        el('span', { style: { flex: 'none', color: 'var(--ink-3)' }, text: '›' })
      ]);
    } else {
      pie = UI.btn('Veo valor', {
        variant: 'brand', size: 'sm',
        onClick: function () { elegirIntencion(rec, mia); }
      });
    }

    var caja = el('article', {
      class: 'puesto' + (enviado ? ' puesto--enviado' : ''),
      data: { toldo: v.sector || 'otro' }
    }, [
      el('header', { class: 'puesto__toldo' }, [
        el('span', { class: 'puesto__sector', text: P2.rotulo(v) })
      ]),
      el('div', { class: 'puesto__cuerpo' }, cuerpo),
      /* Va en todas las tarjetas ajenas —también en las de los saludos que
         esperan respuesta—, porque poder bloquear a alguien no debería
         depender de en qué lista te caiga. */
      el('div', { class: 'puesto__pie', style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, [
        pie,
        botonMas(v)
      ])
    ]);

    var hueco = el('div', { class: 'pz-hueco' }, [caja]);

    /* Su puesto, como él lo dejó. Pasa por la misma lista blanca que el tuyo
       porque esto viene de la red: lo que no esté en el catálogo se cae al
       puesto de serie en vez de pintarse. */
    if (w.Puesto) w.Puesto.decorar(hueco, v.estilo);

    return hueco;
  }

  function deshacerValor(v) {
    UI.confirm({
      title: '¿Lo retiro?',
      text: 'Dejo de decirle que ves valor en lo suyo. Puedes volver a hacerlo cuando quieras.',
      ok: 'Sí, retíralo', cancel: 'Déjalo así', mood: 'think'
    }).then(function (si) {
      if (!si) return;
      /* Mismo orden que al enviarlo: si el servidor no lo retira, en el
         teléfono tampoco se retira. Si no, la tarjeta desaparecería de aquí
         y el otro seguiría viendo que alguien vio valor en lo suyo. */
      w.PlazaNube.retirarValor(v.id).then(function (r) {
        if (!r || !r.ok) { UI.toast(w.PlazaNube.excusa(r), 'red', '🕯️'); return; }
        P().retirarValor(v.id);
        UI.toast('Retirado', 'blue', '🕯️');
        UI.Router.refresh();
      });
    });
  }

  /* ------------------------- "Veo valor" -------------------------

     Dos pasos y no uno. Primero para qué —eso es lo que el otro va a leer
     antes de decidir si quiere hablar— y después el mensaje. Juntarlos en una
     sola pantalla convertía la decisión en un formulario. */

  function elegirIntencion(rec, mia) {
    var lista = el('div', { class: 'col', style: { gap: '8px' } });

    w.PlazaMotor.INTENCIONES.forEach(function (it) {
      lista.appendChild(el('button', {
        class: 'card card--tight pz-intencion', type: 'button',
        onclick: function () {
          w.Sound.tap();
          UI.closeSheet();
          redactar(rec, mia, it);
        }
      }, [
        el('span', { class: 'pz-intencion__ico', text: it.icon }),
        el('span', { class: 'grow', style: { minWidth: '0', fontWeight: '900' }, text: it.label }),
        el('span', { style: { flex: 'none', color: 'var(--ink-3)' }, text: '›' })
      ]));
    });

    UI.sheet([
      el('h2', { class: 'h3', text: 'Ves valor en ' + (P().titulo(rec.vitrina) || 'esto') }),
      el('div', { class: 'small', text: 'Dime qué te gustaría hacer. Lo va a leer antes de decidir si quiere hablar.' }),
      lista,
      UI.btn('Mejor no', { variant: 'flat', onClick: UI.closeSheet })
    ]);
  }

  function redactar(rec, mia, it) {
    var borrador = w.PlazaMotor.primerMensaje(it.id, rec.motivo, mia);

    /* Siete filas y no cinco: el borrador son tres frases, y a cinco filas
       aparecía una barra de desplazamiento dentro del cuadro. Lo que va a
       mandar con su nombre tiene que poder leerlo entero de un vistazo. */
    var input = el('textarea', { class: 'textarea', rows: '7', maxlength: '600' });
    input.value = borrador;

    var aviso = el('div', { class: 'tiny',
      style: { color: 'var(--red)', display: 'none', textTransform: 'none', letterSpacing: '0' },
      text: 'Todavía no compartas tu contacto. Eso se hace cuando los dos quieran hablar.' });

    UI.sheet([
      el('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, [
        el('div', { class: 'mascot mascot--sm', html: w.Mascot.svg('explicando') }),
        el('div', { class: 'speech' }, [
          el('div', { class: 'small', text: 'Te lo escribí yo. Cámbialo hasta que suene a ti.' })
        ])
      ]),
      el('div', { class: 'row', style: { gap: '8px' } }, [
        el('span', { class: 'chip chip--brand', text: it.icon + ' ' + it.label })
      ]),
      input,
      aviso,
      UI.btn('Enviar', { variant: 'brand', size: 'lg', onClick: function () {
        var texto = (input.value || '').trim();
        if (!texto) { UI.toast('Escribe algo primero', 'red', '✍️'); return; }
        if (P().tieneContacto(texto)) {
          aviso.style.display = '';
          w.Sound.wrong();
          UI.toast('Todavía no pongas tu contacto', 'red', '🔒');
          return;
        }
        /* PRIMERO EL SERVIDOR, Y SOLO SI ACEPTA SE CELEBRA.

           Al revés estaba mal, y lo estuvo: se guardaba en el teléfono, se
           lanzaba el confeti y se decía «Listo. Lo verá cuando abra la app»
           mientras al servidor no llegaba nada. La tarjeta pasaba a
           «esperando» para siempre por algo que nunca se envió, y la persona
           del otro lado no tenía forma de saber que alguien la había buscado.

           Es exactamente la clase de mentira que esta sección entera existe
           para no contar, así que el orden importa: si el servidor no dice
           que sí, aquí no se guarda nada y se dice lo que pasó. */
        UI.toast('Enviando…', 'blue', '📣');

        w.PlazaNube.veoValor(rec.vitrina.id, it.id, rec.motivo, texto).then(function (r) {
          if (!r || !r.ok) {
            UI.toast(w.PlazaNube.excusa(r), 'red', '🕯️');
            return;
          }
          P().veoValor(rec.vitrina.id, it.id, texto);
          UI.closeSheet();
          w.Sound.coin();
          w.FX.celebrate();
          /* Nada de "ya lo sabe": no hay avisos, así que lo sabrá cuando abra
             la app, y eso puede tardar días. */
          UI.toast('Listo. Lo verá cuando abra la app', 'gold', '🕯️');
          UI.Router.refresh();
        });
      } }),
      UI.btn('Ahora no', { variant: 'flat', onClick: UI.closeSheet })
    ]);
  }

  /* La única conexión real que la app puede producir hoy: pasarle el enlace a
     alguien que ya conoce. No promete que esa persona vaya a entrar, y no
     dice que la Plaza esté llena. */
  function invitar() {
    var texto = 'Estoy usando ' + (w.BRAND ? w.BRAND.nombre : 'Modo Emprendedor') +
                ' para armar mi negocio. Te dejo el enlace por si te sirve.';
    var url = (w.BRAND && w.BRAND.dominios.app) || '';

    if (w.navigator && w.navigator.share) {
      w.navigator.share({ text: texto, url: url }).catch(function () { /* canceló */ });
      return;
    }
    // copy() ya avisa por su cuenta al conseguirlo; aquí solo queda el fallo.
    UI.copy(texto + ' ' + url).catch(function () {
      UI.toast('No se pudo copiar aquí', 'red', '📣');
    });
  }

  /* ==================================================================
     RUTAS

     Dos y no una: la plaza y la vitrina son sitios distintos, y con una sola
     ruta el botón de atrás de la vitrina no tendría a dónde volver.
     ================================================================== */

  function renderPlaza() {
    /* Sin puesto abierto no hay plaza que enseñar: se entra por la vitrina.
       Se decide aquí y no en quien llama para que llegar por cualquier
       camino —la puerta de Negocio, un enlace, un refresco— acabe igual. */
    if (!P().abierta()) return pantallaRevisar(P().propuesta());
    return pantallaPlaza();
  }

  function renderVitrina() {
    return pantallaRevisar(P().propuesta());
  }

  UI.Router.register('plaza', renderPlaza);
  UI.Router.register('plaza-vitrina', renderVitrina);
  UI.Router.register('plaza-chat', pantallaCharla);

  /* ==================================================================
     LA PUERTA

     La usa js/screens/business.js. Enseña la promesa la primera vez y luego
     entra. `hayAlgo()` decide si la puerta se pinta siquiera: una entrada que
     lleva a "todavía no hay datos" es peor que no tenerla.
     ================================================================== */

  function abrir() {
    antesDeAbrir(function () { UI.Router.go('plaza'); });
  }

  /** ¿Tiene sentido ofrecerle la Plaza?

      Dos casos, y el segundo se me pasó al escribir esto la primera vez:

        · Todavía no tiene puesto. Solo si la vitrina está lista, porque si no
          la puerta llevaría a una lista de huecos.
        · Ya tiene puesto abierto. SIEMPRE, aunque el perfil se haya quedado
          incompleto después. Con la primera regla sola, quien borrara su
          cliente perdía la única puerta que tenía para revisar o cerrar un
          puesto que sigue guardado. */
  function hayAlgo() {
    try {
      if (P().abierta()) return true;
      var p = P().propuesta();
      return !!(p && p.listo);
    } catch (e) { return false; }
  }

  w.PlazaScreen = {
    open: abrir,
    hayAlgo: hayAlgo,
    /* El puesto dibujado, para que la vista previa de js/screens/puesto.js sea
       el puesto de verdad y no una maqueta parecida. Si algo se ve mal
       decorando, se ve mal en la Plaza: esa es la idea. */
    dibujar: puesto,
    promesa: antesDeAbrir,
    conectar: conectar,
    // lo llama js/app.js al arrancar, por si venimos del enlace del correo
    revisarEnlace: revisarEnlace
  };
})(window, document);
