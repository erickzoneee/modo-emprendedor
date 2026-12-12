/* ==========================================================================
   LIGA — clasificación semanal entre emprendedores
   «La calle» (v1.34.0, docs/plan-interfaz.md 3.6): cabecera, trofeo con el
   letrero de oro de la liga, cinturón de fichas (cada una sigue avisando al
   tocarla), la tabla como renglones de libreta, Chispa en su caja de diálogo
   y los retos con «Reclamar». En ancho, tabla y retos lado a lado (.ua-dos).
   ========================================================================== */
(function (w, d) {
  'use strict';

  var UI = w.UI, el = UI.el, C = w.CONFIG;

  /** Chispa con su caja de diálogo (placa «CHISPA»), la colita hacia ella. */
  function chispaCaja(mood, hijos) {
    return el('div', { class: 'ua-chispa-caja' }, [
      el('div', { class: 'mascot mascot--sm', 'aria-hidden': 'true', html: w.Mascot.svg(mood) }),
      el('div', { class: 'vj-dialogo ua-chispa-caja__voz' }, [
        el('span', { class: 'vj-dialogo__placa', 'aria-hidden': 'true', text: 'Chispa' })
      ].concat(hijos))
    ]);
  }

  function render() {
    var tier = w.Engine.leagueTier();
    var league = C.LEAGUES[tier];
    var board = w.Engine.leagueBoard();
    var myPos = board.findIndex(function (r) { return r.me; }) + 1;
    var sinPuntos = !(w.Store.state.league && w.Store.state.league.xp > 0);

    var root = el('div', { class: 'screen ua-liga' });
    root.appendChild(UI.cabecera('Liga de la semana'));

    /* Cinturón de ligas: fichas del kit; la tuya late. Tocar cualquiera sigue
       diciendo desde cuántos XP se entra (como hoy). */
    var belt = el('div', { class: 'vj-chips ua-liga__cinturon' });
    C.LEAGUES.forEach(function (l, i) {
      belt.appendChild(el('button', {
        class: 'vj-chip ua-liga__pin' + (i <= tier ? ' is-on' : '') + (i === tier ? ' is-aqui vj-late' : ''),
        type: 'button', title: l.name,
        'aria-label': 'Liga ' + l.name + (i === tier ? ', la tuya' : (i < tier ? ', ya la pasaste' : ', desde ' + UI.num(l.min) + ' XP')),
        onclick: function () {
          w.Sound.tap();
          UI.toast(l.name + ' · desde ' + UI.num(l.min) + ' XP', i <= tier ? 'gold' : 'blue', l.icon);
        }
      }, [
        el('span', { class: 'ua-liga__pin-ico', 'aria-hidden': 'true', text: l.icon }),
        el('span', { text: l.name })
      ]));
    });

    root.appendChild(el('section', { class: 'ua-liga__trofeo' }, [
      el('div', { class: 'ua-liga__copa', 'aria-hidden': 'true', text: league.icon }),
      el('h2', { class: 'vj-letrero vj-letrero--oro ua-liga__nombre', text: 'Liga ' + league.name }),
      el('p', { class: 'ua-liga__puesto',
        text: sinPuntos ? 'Esta semana aún no tienes puesto'
          : (myPos <= 3 ? '¡Estás en el podio! Los 3 primeros suben de liga el domingo.'
                        : 'Puesto #' + myPos + ' · los 3 primeros suben de liga') }),
      belt
    ]));

    /* Lo que dice Chispa. Sin XP esta semana: el estado vacío, con la salida. */
    if (sinPuntos) {
      root.appendChild(chispaCaja('think', [
        el('p', { class: 'ua-chispa-caja__t', text: 'Esta semana todavía no sumas puntos: una lección y entras a la tabla.' }),
        UI.btn('Jugar una lección', { variant: 'brand', block: false, onClick: function () { UI.Router.go('home'); } })
      ]));
    } else {
      root.appendChild(chispaCaja(myPos <= 3 ? 'party' : 'think', [
        el('p', { class: 'ua-chispa-caja__t', text: myPos <= 3
          ? 'Vas en el podio. Una lección más al día lo asegura.'
          : 'Te faltan ' + UI.num(Math.max(0, board[2].xp - board[myPos - 1].xp) + 1) + ' XP para entrar al podio. Eso son unas ' +
            UI.count(Math.max(1, Math.ceil(Math.max(0, board[2].xp - board[myPos - 1].xp) / 40)), 'lección', 'lecciones') + '.' })
      ]));
    }

    /* Tabla: renglones de libreta; el podio en oro, plata y bronce. */
    var list = el('div', { class: 'ua-libreta ua-liga__tabla stagger' });
    board.forEach(function (row, i) {
      var pos = i + 1;
      list.appendChild(el('div', { class: 'ua-renglon ua-liga__fila' + (row.me ? ' is-yo' : '') }, [
        el('span', { class: 'ua-liga__pos' + (pos <= 3 ? ' is-p' + pos : ''), text: String(pos) }),
        el('span', { class: 'ua-renglon__t', text: row.me ? (row.name + ' (tú)') : row.name }),
        el('span', { class: 'ua-renglon__est', text: UI.num(row.xp) + ' XP' })
      ]));
    });
    var tabla = el('section', { class: 'ua-liga__bloque' }, [el('h2', { class: 'ua-h', text: 'Esta semana' }), list]);

    /* Retos semanales */
    var weekly = w.Engine.weeklyList();
    var wl = el('div', { class: 'ua-tiles' });
    weekly.forEach(function (item) {
      var claimable = item.complete && !item.claimed;
      var card = el('button', { class: 'ua-tile ua-liga__reto' + (item.claimed ? ' is-hecho' : ''), type: 'button',
        onclick: function () {
          w.Sound.tap();
          if (claimable && w.Engine.claimWeekly(item.ch.id)) {
            w.FX.stars(card, 24);
            UI.toast('+' + item.ch.xp + ' XP · +' + item.ch.coins + ' monedas', 'gold', '🎁');
            UI.Router.refresh();
          }
        } }, [
        el('span', { class: 'ua-liga__reto-fila' }, [
          el('span', { class: 'ua-tile__ico', 'aria-hidden': 'true', text: item.claimed ? '✅' : item.ch.icon }),
          el('span', { class: 'ua-tile__t' }, [
            el('span', { text: item.ch.title }),
            el('small', { text: '+' + item.ch.xp + ' XP · +' + item.ch.coins + ' 🪙' })
          ]),
          claimable ? el('span', { class: 'vj-chip vj-chip--oro' }, [el('span', { text: '🎁' }), el('span', { text: 'Reclamar' })])
                    : el('span', { class: 'ua-renglon__est', text: item.progress + '/' + item.ch.goal })
        ]),
        UI.pbar(item.pct, item.claimed ? 'green' : 'gold', true)
      ]);
      if (claimable) card.classList.add('glow-pulse');
      wl.appendChild(card);
    });
    var retos = el('section', { class: 'ua-liga__bloque' }, [el('h2', { class: 'ua-h', text: 'Retos de la semana' }), wl]);

    root.appendChild(el('div', { class: 'ua-dos ua-liga__dos' }, [tabla, retos]));

    root.appendChild(el('p', { class: 'ua-liga__nota',
      text: 'Los demás participantes son simulados: la liga existe para darte ritmo, no para compararte con nadie real.' }));

    return root;
  }

  UI.Router.register('league', render);
})(window, document);
