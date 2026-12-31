/* tunapaletta.js - disegno SVG delle palette di bald tuna, una per strumento.
   Coordinate: quelle delle immagini di riferimento (756 x 1344), riquadro x 103-653, y 545-1090.

   ORDINE DELLE CORDE, come sullo strumento vero: la corda piu' grave va alla chiave a sinistra piu' vicina al
   manico, poi si sale; dopo l'ultima a sinistra si riparte da destra in alto e si scende.
   Per ogni chiave: [perno x, perno y, bordo della paletta x, bordo y]; "sx" dal basso in alto, "dx" dall'alto in basso.

   TunaPaletta.disegna(id) restituisce il testo dell'SVG: ogni chiave e' un gruppo class="chiave" data-corda="0..",
   con dentro le scritte .k-it (Mi) ed .k-en (E2) che riempie baldtuna.js */
(function (w) {
    'use strict';

    var P = {
        g6: {
            bordo: 'M264 585 C300 581 326 553 360 556 C369 557 374 566 378 566 C382 566 387 557 396 556 C430 553 456 581 492 585 C490 650 474 720 474 800 C474 840 478 870 481 905 C474 938 441 946 441 990 H315 C315 946 282 938 275 905 C278 870 282 840 282 800 C282 720 266 650 264 585 Z',
            legno: 'mogano', filo: '#c98f5e', chiavi: 'ovale', copri: [378, 850, 985], sella: ['#efe2bd', 981], manico: [313, 443], ottone: 4,
            sx: [[314, 857, 277, 857], [313, 760, 279, 760], [312, 661, 271, 661]],
            dx: [[444, 661, 485, 661], [442, 760, 477, 760], [441, 857, 479, 857]]
        },
        g7: {
            bordo: 'M264 568 C290 549 330 556 362 575 C400 597 440 607 489 598 C488 660 471 720 473 775 C474 820 484 860 489 905 C480 930 443 950 441 990 H315 C313 955 282 935 272 908 C278 850 283 810 282 760 C281 700 266 640 264 568 Z',
            legno: 'nero', filo: '#5a5d61', chiavi: 'ovale', copri: [378, 868, 985], sella: ['#3a3c3f', 983], manico: [314, 442], ottone: 4,
            sx: [[310, 888, 275, 888], [314, 810, 280, 810], [315, 732, 281, 732], [313, 653, 273, 653]],
            dx: [[441, 665, 483, 665], [439, 761, 474, 761], [444, 857, 482, 857]]
        },
        g8: {
            bordo: 'M262 588 C305 586 330 555 378 555 C426 555 451 586 495 588 C492 650 476 730 476 800 C476 860 484 905 494 955 C480 990 450 1000 450 1036 H306 C306 1000 276 990 262 955 C272 905 280 860 280 800 C280 730 264 650 262 588 Z',
            legno: 'nero', filo: '#5a5d61', chiavi: 'ovale', copri: [378, 905, 1030], sella: ['#3a3c3f', 1027], manico: [307, 450], ottone: 5,
            sx: [[305, 928, 267, 928], [313, 838, 280, 838], [314, 748, 278, 748], [311, 660, 271, 660]],
            dx: [[444, 660, 485, 660], [441, 748, 478, 748], [442, 838, 477, 838], [450, 928, 489, 928]]
        },
        b4: {
            bordo: 'M331 1000 V978 C330 955 283 962 277 938 C276 915 340 720 366 620 C376 575 392 555 430 555 C470 555 493 584 493 618 C493 662 449 662 447 704 C446 760 484 820 485 876 C486 915 426 925 425 975 V1000 Z',
            legno: 'acero', filo: '#a87b45', chiavi: 'foglia', giro: 15, sella: ['#f2ead2', 996], manico: [331, 425], ottone: 4, vite: true, rondella: [403, 863],
            sx: [[329, 917, 287, 905], [353, 827, 310, 815], [377, 736, 336, 724], [402, 644, 362, 632]], dx: []
        },
        b5: {
            bordo: 'M319 990 V972 C318 945 276 935 270 905 C276 860 330 715 346 635 C354 582 374 553 412 553 C450 553 480 576 480 604 C480 620 452 628 452 675 C452 745 480 800 488 868 C488 905 434 915 433 972 V990 Z',
            legno: 'noce', filo: '#8f5526', chiavi: 'foglia', giro: 13, sella: ['#f2ead2', 983], manico: [319, 433], ottone: 5, vite: true, rondella: [387, 866],
            sx: [[316, 897, 277, 887], [337, 812, 300, 802], [359, 729, 322, 719], [381, 642, 345, 632]],
            dx: [[436, 810, 476, 800]]
        },
        b6: {
            bordo: 'M300 558 C330 550 362 558 388 578 C410 595 432 606 455 605 C460 650 452 700 462 760 C468 810 482 850 488 890 C478 925 443 945 443 990 H313 C313 945 278 925 268 890 C276 850 290 810 296 760 C304 700 304 640 300 558 Z',
            legno: 'ebano', filo: '#8a6250', chiavi: 'farfalla', copri: [378, 874, 985], sella: ['#efe2bd', 981], manico: [313, 443], ottone: 6, vite: true,
            sx: [[313, 857, 274, 857], [330, 760, 296, 760], [341, 661, 303, 661]],
            dx: [[414, 661, 455, 661], [426, 760, 462, 760], [442, 857, 481, 857]]
        },
        uke: {
            bordo: 'M272 590 C315 586 340 555 378 555 C416 555 441 586 484 590 C485 680 476 780 471 872 C462 905 442 915 441 960 H315 C314 915 294 905 285 872 C280 780 271 680 272 590 Z',
            legno: 'mogano', filo: '#b9764a', chiavi: 'perla', sella: ['#efe2bd', 951], manico: [313, 443], ottone: 0, tasti: [1040, 1125, 1205, 1281],
            sx: [[323, 819, 282, 819], [320, 680, 276, 680]],
            dx: [[436, 680, 480, 680], [433, 819, 474, 819]]
        }
    };
    var LEGNI = {       /* bordo, centro, bordo, venatura, opacita' venatura */
        mogano: ['#7d4226', '#a45f3b', '#7a3f24', '#4a2010', .34],
        noce:   ['#a3602f', '#c98448', '#9c5a2b', '#6b3512', .32],
        acero:  ['#d9b27a', '#f0d3a2', '#d2a96f', '#a87842', .30],
        nero:   ['#17191b', '#26282b', '#141517', '#000000', 0],
        ebano:  ['#1d1b1b', '#322e2d', '#1b1919', '#0a0808', .55]
    };

    function r(v) { return Math.round(v * 10) / 10; }

    /* venature: linee quasi verticali, sempre le stesse (niente caso) */
    function vene(col, op) {
        if (!op) return '<path d="M430 545 L498 545 V760 L330 990 H300 Z" fill="#fff" opacity=".05"/>';
        var o = '';
        for (var i = 0; i < 46; i++) {
            var x = 258 + i * 5.3, s = Math.sin(i * 12.9898) * 43758.5453, c = s - Math.floor(s), d = 5 + c * 9;
            o += '<path d="M' + r(x) + ' 545 C' + r(x + d * (c - .3)) + ' 680 ' + r(x - d * .7) + ' 800 ' + r(x + d * .4) + ' 1010" stroke-width="' + r(.5 + c * 1.7) + '" opacity="' + r(.35 + c * .65) + '"/>';
        }
        return '<g fill="none" stroke="' + col + '" opacity="' + op + '">' + o + '</g>';
    }

    /* chiavi: disegnate verso sinistra partendo dal bordo della paletta (0,0); a destra si specchiano */
    var CHIAVI = {
        ovale: '<rect x="-20" y="-5" width="24" height="10" fill="url(#t-asse)"/><rect x="-17" y="-8" width="9" height="16" rx="2" fill="url(#t-asse)"/>' +
            '<g class="pala"><path d="M-20 -17 C-22 -26 -31 -30 -41 -29 C-55 -27 -60 -20 -61 -6 L-61 8 C-60 21 -55 28 -41 29 C-31 30 -22 26 -20 17 Z" fill="url(#t-metallo)"/>' +
            '<path d="M-61 2 L-20 2 V17 C-22 26 -31 30 -41 29 C-55 28 -60 21 -61 8 Z" fill="#000" opacity=".13"/><path d="M-49 -26 C-55 -22 -57 -14 -57 -4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".75"/></g>',
        perla: '<rect x="-20" y="-5" width="24" height="10" fill="url(#t-asse)"/><rect x="-16" y="-8" width="8" height="16" rx="2" fill="url(#t-asse)"/>' +
            '<g class="pala"><path d="M-19 -18 C-21 -26 -30 -30 -40 -29 C-53 -27 -58 -18 -58 0 C-58 18 -53 27 -40 29 C-30 30 -21 26 -19 18 Z" fill="url(#t-perla)"/><path d="M-47 -24 C-52 -19 -53 -10 -53 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/></g>',
        foglia: '<rect x="-30" y="-5" width="34" height="10" rx="2" fill="url(#t-asse)"/>' +
            '<g class="pala"><path d="M-24 -4 C-30 -9 -32 -14 -33 -22 C-35 -36 -56 -38 -60 -24 C-61 -19 -60 -16 -62 -14 C-78 -14 -80 12 -63 14 C-60 16 -61 19 -60 24 C-56 38 -35 36 -33 22 C-32 14 -30 9 -24 4 Z" fill="url(#t-metallo)"/><path d="M-72 2 C-60 4 -42 4 -26 2 C-31 8 -32 14 -33 22 C-35 36 -56 38 -60 24 C-61 19 -60 16 -63 14 C-70 13 -73 8 -72 2 Z" fill="#000" opacity=".12"/></g>',
        farfalla: '<rect x="-18" y="-5" width="22" height="10" fill="url(#t-asse)"/><rect x="-13" y="-8" width="8" height="16" rx="2" fill="url(#t-asse)"/>' +
            '<g class="pala"><path d="M-17 -7 C-28 -9 -35 -14 -40 -27 C-43 -34 -58 -33 -61 -25 C-63 -14 -57 -9 -57 0 C-57 9 -63 14 -61 25 C-58 33 -43 34 -40 27 C-35 14 -28 9 -17 7 Z" fill="url(#t-metallo)"/><path d="M-57 2 H-17 V7 C-28 9 -35 14 -40 27 C-43 34 -58 33 -61 25 C-62 14 -57 9 -57 2 Z" fill="#000" opacity=".16"/></g>'
    };

    function disegna(id) {
        var p = P[id], L = LEGNI[p.legno], l = p.sx.concat(p.dx), n = l.length, mx = p.manico[0], mw = p.manico[1] - mx, ys = p.sella[1], i;
        var o = '<svg class="paletta" viewBox="103 545 550 545" preserveAspectRatio="xMidYMax meet" role="group" aria-label="' + w.TunaLingua.t('Paletta') + '"><defs>' +
            '<linearGradient id="t-legno" x1="0" x2="1"><stop offset="0" stop-color="' + L[0] + '"/><stop offset=".5" stop-color="' + L[1] + '"/><stop offset="1" stop-color="' + L[2] + '"/></linearGradient>' +
            '<linearGradient id="t-tasti" x1="0" x2="1"><stop offset="0" stop-color="#2c1c16"/><stop offset=".5" stop-color="#4a3128"/><stop offset="1" stop-color="#2a1a15"/></linearGradient>' +
            '<linearGradient id="t-metallo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f5f6"/><stop offset=".5" stop-color="#c3c7cb"/><stop offset="1" stop-color="#868c93"/></linearGradient>' +
            '<linearGradient id="t-perla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset=".6" stop-color="#ece4d2"/><stop offset="1" stop-color="#b9ae98"/></linearGradient>' +
            '<linearGradient id="t-luce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef8ff"/><stop offset="1" style="stop-color:var(--tn-luce)"/></linearGradient>' +
            '<linearGradient id="t-asse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d5d8db"/><stop offset=".5" stop-color="#8a9097"/><stop offset="1" stop-color="#4b5056"/></linearGradient>' +
            '<radialGradient id="t-perno" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#f0f1f2"/><stop offset=".55" stop-color="#a1a6ab"/><stop offset="1" stop-color="#5a6067"/></radialGradient>' +
            '<radialGradient id="t-alone"><stop offset="0" style="stop-color:var(--tn-luce)" stop-opacity=".55"/><stop offset="1" style="stop-color:var(--tn-luce)" stop-opacity="0"/></radialGradient>' +
            '<clipPath id="t-taglio"><path d="' + p.bordo + '"/></clipPath></defs>';

        /* manico: va oltre il fondo del riquadro, lo taglia la pagina */
        o += '<rect x="' + mx + '" y="' + (ys - 4) + '" width="' + mw + '" height="520" fill="url(#t-tasti)"/>' +
            '<path d="M' + mx + ' ' + ys + ' V1500 M' + (mx + mw) + ' ' + ys + ' V1500" stroke="#120b08" stroke-width="2" opacity=".7"/>';
        (p.tasti || [1079, 1172, 1260, 1343]).forEach(function (y) { o += '<rect x="' + mx + '" y="' + y + '" width="' + mw + '" height="4" fill="#c9c6bd"/>'; });

        /* paletta */
        o += '<path d="' + p.bordo + '" fill="#000" opacity=".35" transform="translate(0 5)"/><g clip-path="url(#t-taglio)"><path d="' + p.bordo + '" fill="url(#t-legno)"/>' + vene(L[3], L[4]) +
            '<path d="' + p.bordo + '" fill="none" stroke="#000" stroke-width="16" opacity=".16"/><path d="' + p.bordo + '" fill="none" stroke="' + p.filo + '" stroke-width="7"/></g>' +
            '<path d="' + p.bordo + '" fill="none" stroke="#160d08" stroke-width="1.5" opacity=".8"/>';
        if (p.copri) {      /* coperchietto del truss rod con le tre viti */
            var cx = p.copri[0], a = p.copri[1], b = p.copri[2], z = [[cx, a + 13], [cx - 25, b - 17], [cx + 25, b - 17]];
            o += '<path d="M' + cx + ' ' + a + ' C' + (cx + 22) + ' ' + a + ' ' + (cx + 16) + ' ' + (a + 45) + ' ' + (cx + 38) + ' ' + b + ' H' + (cx - 38) + ' C' + (cx - 16) + ' ' + (a + 45) + ' ' + (cx - 22) + ' ' + a + ' ' + cx + ' ' + a + ' Z" fill="#202327" stroke="#4a4f55" stroke-width="1.5"/>';
            z.forEach(function (v) { o += '<circle cx="' + v[0] + '" cy="' + v[1] + '" r="4.2" fill="url(#t-perno)"/><path d="M' + (v[0] - 2.4) + ' ' + (v[1] - 2.4) + ' l4.8 4.8" stroke="#33383d" stroke-width="1.2"/>'; });
        }
        o += '<rect x="' + (mx - 1) + '" y="' + ys + '" width="' + (mw + 2) + '" height="15" rx="3" fill="' + p.sella[0] + '" stroke="#000" stroke-opacity=".45"/>';

        /* chiavi, perni, corde, scritte */
        var aste = '', perni = '', corde = '', passo = (mw - 26) / (n - 1);
        l.forEach(function (c, k) {
            var sx = k < p.sx.length, g = p.giro || 0, tx = sx ? c[2] - (g ? 96 : 89) : c[2] + (g ? 96 : 89), ky = c[3] - (g ? 10 : 0), cx = sx ? c[2] - 41 : c[2] + 41;
            if (g) cx += sx ? -4 : 4;
            aste += '<g class="chiave" data-corda="' + k + '" role="button" tabindex="0"><rect class="tocco" x="' + (sx ? c[2] - 172 : c[2]) + '" y="' + (ky - 44) + '" width="172" height="88"/>' +
                '<circle class="alone" cx="' + cx + '" cy="' + ky + '" r="62" fill="url(#t-alone)"/><circle class="anello" cx="' + cx + '" cy="' + ky + '" r="42"/>' +
                '<g transform="translate(' + c[2] + ' ' + c[3] + ')' + (sx ? '' : ' scale(-1 1)') + (g ? ' rotate(' + g + ')' : '') + '">' + CHIAVI[p.chiavi] + '</g>' +
                '<text class="k-it" x="' + tx + '" y="' + (ky + 4) + '" text-anchor="' + (sx ? 'end' : 'start') + '"></text>' +
                '<text class="k-en" x="' + tx + '" y="' + (ky + 28) + '" text-anchor="' + (sx ? 'end' : 'start') + '"></text></g>';
            perni += '<circle cx="' + c[0] + '" cy="' + (c[1] + 2) + '" r="23" fill="#000" opacity=".3"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="22" fill="url(#t-perno)" stroke="#3a3f45" stroke-width="1.2"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="13.5" fill="url(#t-perno)" stroke="#4a5057" stroke-width="1.5"/>';
            /* corda: dal fianco del perno alla sella, poi dritta sul manico; le piu' gravi sono piu' spesse e color bronzo */
            var xs = mx + 13 + passo * k, lato = xs >= c[0] ? 9 : -9, sp = id === 'uke' ? 3 : r((p.vite ? 6 : 4.4) - (p.vite ? 3 : 2.9) * k / (n - 1)), avv = k < p.ottone;
            var d = 'M' + (c[0] + lato) + ' ' + c[1] + ' L' + r(xs) + ' ' + ys + ' V1500';
            corde += '<path d="' + d + '" stroke="#000" stroke-width="' + sp + '" opacity=".35" transform="translate(2 2)"/><path class="corda" data-corda="' + k + '" d="' + d + '" stroke="' + (id === 'uke' ? '#e9ebec' : avv ? '#b08a55' : '#c4c9ce') + '" stroke-width="' + sp + '"/>' +
                (avv ? '<path d="' + d + '" stroke="#3f2b14" stroke-width="' + sp + '" stroke-dasharray="1 2.2" opacity=".55"/>' : '');
            corde += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (p.vite ? 12 : 8) + '" fill="url(#t-perno)" stroke="' + (avv ? '#8a6636' : '#5a6067') + '" stroke-width="' + (avv ? 3 : 2) + '"/>' +
                (p.vite ? '<path d="M' + (c[0] - 8) + ' ' + (c[1] + 5) + ' L' + (c[0] + 8) + ' ' + (c[1] - 5) + '" stroke="#24282c" stroke-width="4.5"/>' : '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="3" fill="#3a3f45"/>');
        });
        o += aste + perni + '<g fill="none" stroke-linejoin="round">' + corde + '</g>';
        if (p.rondella) o += '<circle cx="' + p.rondella[0] + '" cy="' + p.rondella[1] + '" r="17" fill="url(#t-perno)" stroke="#3a3f45"/><circle cx="' + p.rondella[0] + '" cy="' + p.rondella[1] + '" r="7" fill="#7b8188" stroke="#3a3f45"/>';
        return o + '</svg>';
    }
    w.TunaPaletta = { disegna: disegna };
})(window);
