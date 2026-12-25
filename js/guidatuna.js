/* guidatuna.js - elenco delle scale nella pagina di spiegazioni, dai dati di tunascale.js. */
(function (d) {
    'use strict';
    d.getElementById('elenco').innerHTML = window.TunaScale.GRUPPI.map(function (g) {
        return '<div class="box"><div class="section-title">' + g.nome + '</div>' + g.scale.map(function (s) {
            return '<div class="una"><b>' + s.nome + '</b><div class="gradi soli' + (s.gradi.length > 8 ? ' molte' : '') + '">' + s.gradi.map(function (x) { return '<span class="pal ' + x.c + '">' + x.g + '</span>'; }).join('') + '</div><p class="testo">' + s.testo + '</p></div>';
        }).join('') + '</div>';
    }).join('');
})(document);
