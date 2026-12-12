/* ==========================================================================
   js/core/ico-calle.js — los iconos dibujados de «La calle»

   El objeto I de la maqueta aprobada (lab/interfaz-a.html, 1261-1291), tal
   cual: cada entrada es el HTML de un <svg> de 24×24 con aria-hidden="true"
   y focusable="false", pintado con currentColor (toma el color del texto).
   Sin emojis: donde hoy se pinta un emoji que js/core/iconos.js ya cambia
   por SVG, se deja como está.

   Uso:  el('span', { html: IcoCalle.fuego })   o   IcoCalle.svg('fuego')
   IcoCalle.svg(nombre) devuelve '' si el nombre no existe (nada se rompe).
   ES5 a propósito (iOS 15).
   ========================================================================== */
(function (w) {
  'use strict';

  function ico(d1, extra) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"' + (extra || '') + '>' + d1 + '</svg>'; }
  var I = {
    fuego: ico('<path fill="currentColor" d="M12 2c1 3.5 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.6 1.3-4.3 2.6-5.6.2 1.8 1 3 2.3 3.6C11 8.7 10.6 5.4 12 2z"/><path fill="#ffd166" d="M12 13c1.3 1.2 2.6 2.4 2.6 4a2.6 2.6 0 0 1-5.2 0c0-1.3.9-2.2 1.6-2.9.2.7.6 1.1 1 1.3z"/>'),
    corazon: ico('<path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.3C.9 8.4 2.9 4.5 6.6 4.5c2.2 0 3.6 1.2 4.4 2.5.8-1.3 2.2-2.5 4.4-2.5 3.7 0 5.7 3.9 4.2 7.2C19.5 16.4 12 21 12 21z"/>'),
    moneda: ico('<circle cx="12" cy="12" r="9.5" fill="currentColor"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#a87b00" stroke-width="1.8"/><path d="M12 8.2v7.6M10 10.2h3.2a1.5 1.5 0 0 1 0 3H10.8a1.5 1.5 0 0 0 0 3H14" stroke="#a87b00" stroke-width="1.6" fill="none" stroke-linecap="round"/>'),
    xp: ico('<path fill="currentColor" d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/>'),
    brujula: ico('<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path fill="currentColor" d="M15.8 8.2l-2 5.6-5.6 2 2-5.6z"/>'),
    trofeo: ico('<path fill="currentColor" d="M7 3h10v2h3v2.5a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.4V17h3v3H8v-3h3v-2.6A5 5 0 0 1 8.4 11.5H8a4 4 0 0 1-4-4V5h3zm-1 4v.5A2 2 0 0 0 7 9.3V7zm12 0v2.3a2 2 0 0 0 1-1.8V7z"/>'),
    calle: ico('<path fill="currentColor" d="M11 2h2v3h6l2 2.5L19 10h-6v2h-2v-2H5l-2-2.5L5 5h6zm0 12h2v8h-2z"/><path fill="currentColor" opacity=".55" d="M5 14h14v4H5z"/>'),
    fabrica: ico('<path fill="currentColor" d="M2 21V10l5 3V10l5 3V10l5 3V4h4v17zm4-5v2h2v-2zm5 0v2h2v-2zm5 0v2h2v-2z"/>'),
    mentor: ico('<path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path fill="#ffd166" d="M12 6.5l1.1 2.4 2.4.3-1.8 1.7.5 2.5-2.2-1.3-2.2 1.3.5-2.5-1.8-1.7 2.4-.3z"/>'),
    negocio: ico('<path fill="currentColor" d="M2 10l2-6h16l2 6c0 1.7-1.3 3-3 3a3 3 0 0 1-2.5-1.3A3 3 0 0 1 12 13a3 3 0 0 1-2.5-1.3A3 3 0 0 1 7 13a3 3 0 0 1-2.5-1.3A3 3 0 0 1 2 10zm2 5h16v6H4zm6 2v4h4v-4z"/>'),
    perfil: ico('<rect x="2.2" y="5.2" width="19.6" height="14.6" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="8.5" cy="11" r="2.4" fill="currentColor"/><path d="M4.9 16.8c.6-1.9 2-2.8 3.6-2.8s3 .9 3.6 2.8z" fill="currentColor"/><path d="M14 10h4.6M14 13.5h4.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    candado: ico('<path fill="currentColor" d="M7 10V8a5 5 0 0 1 10 0v2h1v11H6V10zm2 0h6V8a3 3 0 0 0-6 0z"/>'),
    check: ico('<path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
    corona: ico('<path fill="currentColor" d="M3 8l4.5 3.5L12 5l4.5 6.5L21 8l-2 11H5z"/>'),
    regalo: ico('<path fill="currentColor" d="M3 8h18v4H3zm1 5h7v8H4zm9 0h7v8h-7zM11 8h2v13h-2z"/><path d="M12 8C9 8 7 6.5 8 5s3.4.2 4 3c.6-2.8 3-4.5 4-3s-1 3-4 3z" fill="none" stroke="currentColor" stroke-width="1.8"/>'),
    info: ico('<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 10.5v6M12 7v.4" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>'),
    mic: ico('<rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>'),
    bocina: ico('<path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4zm12.5-1.5a6 6 0 0 1 0 9l-1.4-1.4a4 4 0 0 0 0-6.2z"/>'),
    x: ico('<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" fill="none"/>'),
    engrane: ico('<path fill="currentColor" d="M10.3 2h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.6.5v3.4l-2.6.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.6h-3.4l-.5-2.6-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9L2 13.7v-3.4l2.6-.5.8-1.9-1.5-2.2 2.4-2.4 2.2 1.5 1.9-.8zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/>'),
    libreta: ico('<path fill="currentColor" d="M5 3h11a3 3 0 0 1 3 3v15H7a2 2 0 0 1-2-2zm2 14v2h10v-2zM8 6v2h8V6z"/>'),
    reloj: ico('<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 7v5.2l3.4 2" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/>'),
    juego: ico('<path fill="currentColor" d="M7 7h10a5 5 0 0 1 4.9 6l-.8 3.8a2.6 2.6 0 0 1-4.5 1.2L14.4 16H9.6l-2.2 2a2.6 2.6 0 0 1-4.5-1.2L2.1 13A5 5 0 0 1 7 7zm0 3v1.5H5.5v2H7V15h2v-1.5h1.5v-2H9V10zm9.5.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm-2 2.6a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/>'),
    diana: ico('<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>'),
    pasos: ico('<path fill="currentColor" d="M7.5 2.5c1.9 0 2.8 2.4 2.5 5.4-.2 1.8-1 2.6-2.4 2.6S5.2 9.7 5 7.9C4.7 4.9 5.6 2.5 7.5 2.5zM5.4 12h4.3l-.4 2.6a2 2 0 0 1-3.6.3zM16.5 8.5c1.9 0 2.8 2.4 2.5 5.4-.2 1.8-1 2.6-2.4 2.6s-2.4-.8-2.6-2.6c-.3-3 .6-5.4 2.5-5.4zM14.4 18h4.3l-.4 2.6a2 2 0 0 1-3.6.3z"/>'),
    rayo: ico('<path fill="currentColor" d="M13.5 2L4 13.5h6.5L9.5 22 20 9.5h-6.5z"/>'),
    estrella: '<svg class="vj-estrella" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4l2.95 6.1 6.65.85-4.9 4.6 1.3 6.6L12 17.3l-6 3.25 1.3-6.6-4.9-4.6 6.65-.85z"/></svg>',
    estrellita: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4l2.95 6.1 6.65.85-4.9 4.6 1.3 6.6L12 17.3l-6 3.25 1.3-6.6-4.9-4.6 6.65-.85z"/></svg>'
  };

  /** El SVG de un icono por su nombre, o cadena vacía si no existe. */
  I.svg = function (nombre) {
    var s = Object.prototype.hasOwnProperty.call(I, nombre) ? I[nombre] : null;
    return typeof s === 'string' ? s : '';
  };

  w.IcoCalle = I;
})(window);
