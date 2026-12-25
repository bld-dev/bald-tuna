/* tunamanico.js - disegno SVG del manico per gli Accordi, visto di fronte: corda piu' grave a sinistra (mancini: a destra).
   TunaManico.disegna({
     n corde, da: primo tasto mostrato, tasti: quanti, tipo: 'chitarra' | 'basso' | 'ukulele', mancino, nomi: true = nei pallini c'e' il nome della nota,
     punti: [{ s corda, t tasto (0 = a vuoto, sopra il capotasto), testo, tonica, grado: classe del colore (Scale), m: nota MIDI }], barre: { t, da, a, testo }, sopra: ['x' | 'o' | ''], sotto: [testo], passo: altezza di un tasto,
     largo: { w, h } = manico in orizzontale, grande quanto quel riquadro: capotasto a sinistra (mancini: a destra), corda piu' grave in basso })
   Il disegno si calcola sempre in verticale: in orizzontale si ruotano legno, corde e capotasti, mentre pallini e scritte si spostano e restano dritti. */
(function (w) {
    'use strict';
    var L = 400, CX = 200, conto = 0;       /* conto: ogni disegno ha sfumature con nome proprio (quelle di un disegno nascosto non si vedrebbero) */
    var SEGNI = { chitarra: [3, 5, 7, 9, 12, 15], basso: [3, 5, 7, 9, 12, 15], ukulele: [5, 7, 10, 12, 15] };
    function r(v) { return Math.round(v * 10) / 10; }
    function disegna(o) {
        var n = o.n, dist = Math.min(48, 290 / (n - 1)), larg = dist * (n - 1), x0 = CX - larg / 2, su = 46, giu = o.sotto ? 44 : 14, H = o.passo || 76, i, t, y, G = o.largo, gira = G && o.mancino;
        if (gira) o.mancino = false;         /* in orizzontale i mancini specchiano la lunghezza, non le corde */
        function xs(s) { return r(o.mancino ? x0 + larg - s * dist : x0 + s * dist); }
        var ci = x0 + larg + 25, alt = larg + 64;        /* orizzontale: bordo alto del disegno e sua altezza, numeri dei tasti compresi */
        if (G) H = Math.max(42, Math.min(o.passo ? 84 : 112, (alt * G.w / G.h - su - giu) / o.tasti));
        function ys(t) { return su + (t - o.da + 0.5) * H; }        /* centro del tasto */
        var alto = su + o.tasti * H + giu, fondo = su + o.tasti * H + 6, a = x0 - 17, b = larg + 34, R = Math.min(19, dist * 0.46), K = ++conto;
        /* dal disegno verticale allo schermo */
        function X(x, y) { return r(G ? (gira ? alto - y : y) : x); }
        function Y(x, y) { return r(G ? ci - x : y); }
        var s = '<svg class="manico' + (G ? ' largo' : '') + '" viewBox="0 0 ' + (G ? r(alto) + ' ' + r(alt) : L + ' ' + alto) + '" data-su="' + su + '" data-h="' + H + '" data-da="' + o.da + '"' + (G ? ' data-ci="' + ci + '" data-lungo="' + (gira ? alto : 0) + '"' : '') + '><defs>' +
            '<linearGradient id="m-legno' + K + '" x1="0" x2="1"><stop offset="0" stop-color="#2a1a14"/><stop offset=".5" stop-color="#4d3226"/><stop offset="1" stop-color="#291912"/></linearGradient>' +
            '<linearGradient id="m-ferro' + K + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f4f5"/><stop offset=".5" stop-color="#b3b8bd"/><stop offset="1" stop-color="#6c7278"/></linearGradient>' +
            '<radialGradient id="m-perla' + K + '" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fbf8ee"/><stop offset="1" stop-color="#b8b09a"/></radialGradient></defs>';
        var giro = G ? '<g transform="matrix(0 -1 ' + (gira ? -1 : 1) + ' 0 ' + (gira ? r(alto) : 0) + ' ' + ci + ')">' : '<g>', numeri = '';
        s += giro + '<rect x="' + a + '" y="' + su + '" width="' + b + '" height="' + (fondo - su) + '" fill="url(#m-legno' + K + ')"/>';
        for (i = 0; i < 22; i++) { var c = Math.sin(i * 12.9898) * 43758.5453; c -= Math.floor(c); s += '<path d="M' + r(a + (i + c) * b / 22) + ' ' + su + ' V' + fondo + '" stroke="#160c08" stroke-width="' + r(0.4 + c * 1.3) + '" opacity="' + r(0.25 + c * 0.35) + '"/>'; }
        for (t = o.da; t < o.da + o.tasti; t++) if (SEGNI[o.tipo].indexOf(t) >= 0) {
            y = ys(t);
            s += t === 12 ? '<circle cx="' + r(CX - larg * 0.26) + '" cy="' + y + '" r="7.5" fill="url(#m-perla' + K + ')"/><circle cx="' + r(CX + larg * 0.26) + '" cy="' + y + '" r="7.5" fill="url(#m-perla' + K + ')"/>' : '<circle cx="' + CX + '" cy="' + y + '" r="7.5" fill="url(#m-perla' + K + ')"/>';
        }
        for (i = o.da === 1 ? 1 : 0; i <= o.tasti; i++) s += '<rect x="' + a + '" y="' + (su + i * H - 2.5) + '" width="' + b + '" height="5" rx="2" fill="url(#m-ferro' + K + ')"/>';
        if (o.da === 1) s += '<rect x="' + (a - 1) + '" y="' + (su - 11) + '" width="' + (b + 2) + '" height="12" rx="3" fill="#efe2bd" stroke="#000" stroke-opacity=".5"/>';
        /* numero del tasto, di fianco: il primo mostrato e quelli con il segno */
        for (t = o.da; t < o.da + o.tasti; t++) if (t === o.da ? o.da > 1 : SEGNI[o.tipo].indexOf(t) >= 0) numeri += G ? '<text class="m-num" x="' + X(a - 13, ys(t)) + '" y="' + (Y(a - 13, ys(t)) + 6) + '">' + t + '</text>' : '<text class="m-num" x="' + (a - 12) + '" y="' + (ys(t) + 6) + '" text-anchor="end">' + t + '</text>';
        for (i = 0; i < n; i++) {
            var sp = o.tipo === 'ukulele' ? 2.6 : r((o.tipo === 'basso' ? 5.6 : 4.2) - (o.tipo === 'basso' ? 2.4 : 2.7) * i / (n - 1)), avv = o.tipo === 'basso' || (o.tipo === 'chitarra' && i < n - 2);
            s += '<path d="M' + xs(i) + ' ' + (su - 8) + ' V' + fondo + '" stroke="#000" stroke-width="' + sp + '" opacity=".4" transform="translate(' + (G ? -2 : 2) + ' 0)"/><path class="m-corda" data-s="' + i + '" d="M' + xs(i) + ' ' + (su - 8) + ' V' + fondo + '" stroke="' + (avv ? '#b9945f' : '#d3d7da') + '" stroke-width="' + sp + '"/>';
        }
        if (o.barre) { var x1 = Math.min(xs(o.barre.da), xs(o.barre.a)), x2 = Math.max(xs(o.barre.da), xs(o.barre.a)); s += '<rect class="m-barre" x="' + (x1 - R) + '" y="' + (ys(o.barre.t) - R) + '" width="' + (x2 - x1 + 2 * R) + '" height="' + 2 * R + '" rx="' + R + '"/>'; }
        s += '</g>' + numeri;
        (o.punti || []).forEach(function (p) {
            var qy = p.t ? ys(p.t) : 18, px = X(xs(p.s), qy), py = Y(xs(p.s), qy), rr = p.t ? R : Math.min(16, R);
            s += '<g class="m-punto' + (p.tonica ? ' tonica' : '') + (p.grado ? ' ' + p.grado : '') + '"' + (p.m ? ' data-m="' + p.m + '"' : '') + '><circle cx="' + px + '" cy="' + py + '" r="' + r(rr) + '"/><text x="' + px + '" y="' + (py + (o.nomi ? 5 : 7)) + '" style="font-size:' + (o.nomi ? r(Math.min(15, rr * 0.82)) : Math.min(21, R * 1.15)) + 'px">' + p.testo + '</text>' +
                '</g>';
        });
        (o.sopra || []).forEach(function (v, i) { if (v) { var cx = X(xs(i), 19), cy = Y(xs(i), 19); s += v === 'x' ? '<path class="m-x" d="M' + r(cx - 7) + ' ' + r(cy - 7) + ' l14 14 M' + r(cx + 7) + ' ' + r(cy - 7) + ' l-14 14"/>' : '<circle class="m-o' + (v === 'O' ? ' tonica' : '') + '" cx="' + cx + '" cy="' + cy + '" r="8"/>'; } });
        (o.sotto || []).forEach(function (v, i) { if (v) s += '<text class="m-nota" x="' + X(xs(i), fondo + 20) + '" y="' + (G ? Y(xs(i), 0) + 6 : fondo + 26) + '" style="font-size:' + (n > 6 ? 14 : 17) + 'px">' + v + '</text>'; });
        return s + '</svg>';
    }
    /* corda e tasto sotto un tocco: { s, t } (t = 0 sopra il capotasto) */
    function dove(svg, e, n, mancino) {
        var m = svg.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m), G = svg.dataset.ci, dist = Math.min(48, 290 / (n - 1)), x0 = CX - dist * (n - 1) / 2, s;
        if (G) { q = { x: G - q.y, y: +svg.dataset.lungo ? svg.dataset.lungo - q.x : q.x }; mancino = false; }      /* orizzontale: si torna al disegno verticale */
        s = Math.round((q.x - x0) / dist);
        if (q.x < x0 - dist * 0.7 || q.x > x0 + dist * (n - 0.3)) return null;
        s = Math.max(0, Math.min(n - 1, s));
        return { s: mancino ? n - 1 - s : s, t: q.y < +svg.dataset.su ? 0 : Math.floor((q.y - svg.dataset.su) / svg.dataset.h) + +svg.dataset.da };
    }
    /* riquadro del manico orizzontale per disegna(): misure di un elemento se lo schermo e' in orizzontale, altrimenti niente */
    var giacente = w.matchMedia('(orientation: landscape)');
    function largo(e) { return giacente.matches && e.clientWidth && e.clientHeight ? { w: e.clientWidth, h: e.clientHeight } : null; }
    /* chiama fai() quando si ruota lo schermo o cambia la finestra */
    function seGira(fai) { var t = null; w.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fai, 80); }); }
    w.TunaManico = { largo: largo, seGira: seGira, disegna: disegna, dove: dove };
})(window);
