/* ==========================================================================
   TIENDA — se abre como panel inferior desde la barra superior
   ========================================================================== */
(function (w, d) {
  'use strict';

  var UI = w.UI, el = UI.el, C = w.CONFIG;

  function open() {
    var s = w.Store.state;
    var list = el('div', { class: 'ua-tienda__lista' });

    C.SHOP.forEach(function (item) {
      var afford = s.coins >= item.price;
      var extra = '';
      /* Con Impulso la recarga de vidas no se puede comprar: sería cobrar
         monedas por algo que ya tiene. La tienda es lo único que cobra
         primero y entrega después, así que un artículo que no cambia nada
         sería dinero del juego tirado sin aviso. */
      if (item.id === 'hearts' && w.Engine.energiaIlimitada()) extra = 'Ya tienes energía sin límite';
      else if (item.id === 'hearts' && s.hearts >= C.VIDAS.max) extra = 'Ya tienes todas las vidas';
      if (item.id === 'freeze' && s.freezes >= (item.max || 3)) extra = 'Máximo alcanzado (' + s.freezes + ')';
      if (item.id === 'double' && s.boostUntil && Date.now() < s.boostUntil) extra = 'Activo ahora';
      var blocked = !!extra || !afford;
      /* «La calle»: el texto sigue siendo `extra || item.desc`; solo cuando
         no hay otra razón y no alcanzan las monedas se añade cuánto falta. */
      var falta = (!extra && !afford) ? 'Te faltan ' + UI.num(item.price - s.coins) + ' 🪙' : '';

      var btn = el('button', {
        class: 'shop-item vj-ficha--boton ua-tienda__art', type: 'button', disabled: blocked ? true : null,
        onclick: function () { buy(item, btn); }
      }, [
        el('span', { class: 'shop-item__ico ua-tienda__ico', 'aria-hidden': 'true', text: item.icon }),
        el('span', { class: 'ua-tienda__txt' }, [
          el('span', { class: 'ua-tienda__nom', text: item.name }),
          el('span', { class: 'ua-tienda__desc', text: extra || item.desc }),
          falta ? el('span', { class: 'ua-tienda__falta', text: falta }) : null
        ]),
        el('span', { class: 'vj-chip vj-chip--oro ua-tienda__precio' }, [
          el('span', { 'aria-hidden': 'true', text: '🪙' }), el('span', { text: String(item.price) }),
          el('span', { class: 'vj-oculto', text: ' monedas' })
        ])
      ]);
      list.appendChild(btn);
    });

    // El saldo como la ficha de monedas del marcador.
    var saldo = el('div', { class: 'vj-ficha ua-ficha ua-ficha--monedas ua-tienda__saldo' }, [
      el('span', { 'aria-hidden': 'true', html: (w.IcoCalle && w.IcoCalle.svg('moneda')) || '🪙' }),
      el('b', { class: 'ua-ficha__n', text: UI.num(s.coins) }),
      el('span', { class: 'vj-oculto', text: ' monedas' })
    ]);

    UI.sheet([
      el('div', { class: 'ua-tienda__cab' }, [
        el('p', { class: 'ua-tienda__intro', text: 'Ganas monedas completando lecciones, misiones y retos semanales.' }),
        saldo
      ]),
      list
    ], { titulo: 'La tienda' });
  }

  function buy(item, node) {
    var s = w.Store.state;
    if (s.coins < item.price) { UI.toast('No tienes suficientes monedas', 'red', '🪙'); return; }

    // Validaciones antes de cobrar: nunca se cobra por algo que no se puede entregar.
    if (item.id === 'audit' && w.MentorScreen.seccionesLlenas() < 1) {
      UI.toast('Primero llena alguna sección de Mi Negocio', 'red', '📂', 3200);
      return;
    }

    w.Engine.addCoins(-item.price);

    switch (item.id) {
      case 'hearts':
        w.Engine.refillHearts();
        UI.toast('Vidas al máximo', 'green', '❤️');
        break;
      case 'freeze':
        w.Store.set(function (st) { st.freezes = (st.freezes || 0) + 1; }, 'shop');
        UI.toast('Congelador añadido: ' + w.Store.state.freezes, 'blue', '🧊');
        break;
      case 'double':
        w.Store.set(function (st) { st.boostUntil = Date.now() + 30 * 60 * 1000; }, 'shop');
        UI.toast('XP doble activo por 30 minutos', 'gold', '⚡');
        break;
      case 'hint':
        w.Store.set(function (st) { st.hints = (st.hints || 0) + 3; }, 'shop');
        UI.toast('3 pistas añadidas', 'purple', '💡');
        break;
      case 'audit':
        UI.closeSheet();
        setTimeout(function () { w.MentorScreen.audit(); }, 340);
        w.App.renderChrome();
        return;
    }

    w.Sound.cash();
    w.FX.stars(node, 16);
    w.App.renderChrome();
    UI.closeSheet();
    setTimeout(open, 320);
  }

  w.Shop = { open: open };
})(window, document);
