/* baldtuna.js - scheda Tuner di bald tuna: arco, scelta della corda, letture del microfono.
   Il microfono e' acceso solo con questa pagina aperta e visibile.
   automatico: la corda e' quella dell'accordatura piu' vicina alla nota sentita.
   manuale:    toccando una chiave si sente la nota di riferimento e si cerca solo quella corda; "Auto" torna indietro.
   ottave:     la nota di una corda, una o piu' ottave sopra, vale come quella corda (La3: corda del La, "La A3"). */
(function (d) {
    'use strict';
    var VERDE = 5;              /* intonata entro +-5 centesimi */
    var OGNI = 60;              /* ms tra due letture */
    var TIENI = 2500;           /* ms in cui resta l'ultima lettura quando la corda tace */
    var VICINO = 100;           /* centesimi: entro questa distanza vale la corda vera, prima delle ottave sopra */
    var OTTAVA = 50;            /* tolleranza per le note delle ottave sopra (100 mentre la si sta gia' leggendo) */
    var LONTANO = 600;          /* oltre, il suono non e' di nessuna corda */
    var HZ_MAX = 1050;          /* nota piu' acuta cercata */
    var T = window.TunaData, A = window.TunaAudio, TR = window.TunaLingua.t;
    function $(id) { return d.getElementById(id); }

    /* ---------- arco ---------- */
    /* scala a quattro tratti uguali di 12,5 gradi: 0 - 12,5 - 25 - 50 - 100 centesimi. Fino a 25 un grado per centesimo,
       poi la lancetta si muove la meta' (25-50) e un quarto (50-100) */
    var CX = 378, CY = 609, R = 264, ROSSO = '#ff3b30', GIALLO = '#ffd60a', VERDEC = '#00f57a';
    function gradi(c) { var v = Math.min(100, Math.abs(c)); v = v <= 25 ? v : v <= 50 ? 25 + (v - 25) / 2 : 37.5 + (v - 50) / 4; return c < 0 ? -v : v; }
    function punto(c, raggio) { var a = gradi(c) * Math.PI / 180; return (CX + raggio * Math.sin(a)).toFixed(1) + ' ' + (CY - raggio * Math.cos(a)).toFixed(1); }
    function arcoDa(a, b) { return 'M' + punto(a, R) + ' A' + R + ' ' + R + ' 0 0 1 ' + punto(b, R); }
    function spicchio(a, b, g) { return '<path d="' + arcoDa(a, b) + ' L' + punto(b, 160) + ' A160 160 0 0 0 ' + punto(a, 160) + ' Z" fill="url(#' + g + ')"/>'; }
    (function () {
        function grad(id, c) { return '<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="' + CX + '" cy="' + CY + '" r="' + R + '"><stop offset=".62" stop-color="' + c + '" stop-opacity="0"/><stop offset="1" stop-color="' + c + '" stop-opacity=".7"/></radialGradient>'; }
        /* tacche: ogni 2,5 fino a 25, ogni 5 fino a 50, ogni 10 fino a 100 (sempre alla stessa distanza); lunghe quelle col numero */
        function tacche(segno) {
            var s = '';
            for (var c = VERDE + 2.5; c <= 100; c += c < 25 ? 2.5 : c < 50 ? 5 : 10) { var k = c === 25 || c === 50 || c === 100 ? 34 : c === 12.5 ? 24 : 16; s += 'M' + punto(c * segno, R - 4) + ' L' + punto(c * segno, R - k) + ' '; }
            return s;
        }
        function lato(cls, da, a, segno, col, g) { return '<g class="ala ' + cls + '">' + spicchio(da, a, g) + '<path d="' + arcoDa(da, a) + '" stroke="' + col + '" stroke-width="9" fill="none"/><path d="' + tacche(segno) + '" stroke="' + col + '" stroke-width="2.6"/></g>'; }
        var o = '<defs>' + grad('a-r', ROSSO) + grad('a-g', GIALLO) + grad('a-v', VERDEC) + '</defs>' + lato('sx', -100, -VERDE, -1, ROSSO, 'a-r') + lato('dx', VERDE, 100, 1, GIALLO, 'a-g');
        o += '<g class="ala ok">' + spicchio(-VERDE, VERDE, 'a-v') + '<path d="' + arcoDa(-VERDE, VERDE) + '" stroke="' + VERDEC + '" stroke-width="14" fill="none"/></g>';
        [-100, -50, -25, 25, 50, 100].forEach(function (c) { var p = punto(c, R + 25).split(' '); o += '<text class="s-num" x="' + p[0] + '" y="' + (+p[1] + 5) + '">' + (c < 0 ? '−' : '+') + Math.abs(c) + '</text>'; });
        o += '<text class="s-stato" x="378" y="304"></text><text class="s-cent" x="378" y="411"></text>' +
            '<text class="s-seg ala sx" style="fill:' + ROSSO + '" x="236" y="482">♭</text><text class="s-seg ala dx" style="fill:' + GIALLO + '" x="520" y="482">♯</text>' +
            '<text x="378" y="473"><tspan class="s-it"></tspan><tspan class="s-en" dx="8"></tspan></text><text class="s-hz" x="378" y="507"></text>';
        o += '<g class="ago"><path d="M364 317 H392 L381 388 H375 Z"/></g>';       /* lancetta: per ultima, sopra a tutto */
        $('arco').innerHTML = o;
    })();
    var arco = $('arco');
    function q(s) { return arco.querySelector(s); }
    var ago = q('.ago'), sStato = q('.s-stato'), sCent = q('.s-cent'), sIt = q('.s-it'), sEn = q('.s-en'), sHz = q('.s-hz');
    function num(v, n) { return window.TunaLingua.lingua === 'en' ? v.toFixed(n) : v.toFixed(n).replace('.', ','); }
    function scrivi(n, t) { if (n.textContent !== t) n.textContent = t; }

    /* ---------- paletta e menu ---------- */
    var acc = null, manuale = -1, corda = -1;
    function evidenzia(k) {
        corda = k;
        $('tavola').querySelectorAll('[data-corda]').forEach(function (n) { n.classList.toggle('on', +n.dataset.corda === k); });
    }
    function disegna() {
        acc = TunaInfo();
        $('tavola').innerHTML = TunaPaletta.disegna(T.strumento().id);
        $('tavola').querySelectorAll('.chiave').forEach(function (n) {
            var x = T.nota(acc.note[+n.dataset.corda], acc.bem);
            n.querySelector('.k-it').textContent = x.p; n.querySelector('.k-en').textContent = x.s;
            n.setAttribute('aria-label', TR('Corda') + ' ' + (acc.note.length - n.dataset.corda) + ', ' + x.p + ', ' + x.s);
        });
        A.prepara(T.strumento().tipo, acc.note.map(T.hz));
        automatico();
    }

    function automatico() { manuale = -1; $('auto').hidden = true; azzera(); evidenzia(-1); attesa(); }
    $('auto').addEventListener('click', function () { A.zitto(); automatico(); });
    function scegli(k) {
        manuale = k; $('auto').hidden = false;
        azzera(); evidenzia(k); A.suona(T.hz(acc.note[k]), T.strumento().tipo); attesa();
    }
    $('tavola').addEventListener('click', function (e) { var n = e.target.closest('.chiave'); if (n) scegli(+n.dataset.corda); });
    $('tavola').addEventListener('keydown', function (e) { var n = e.target.closest('.chiave'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); scegli(+n.dataset.corda); } });

    /* ---------- letture ---------- */
    var ultime = [], nuova = -1, volte = 0, quando = 0, mostrato = null;
    function azzera() { ultime = []; nuova = -1; volte = 0; quando = 0; mostrato = null; }
    function notaGrande(k, ott) {
        if (k < 0) { scrivi(sIt, '–'); scrivi(sEn, ''); return; }
        var x = T.nota(acc.note[k], acc.bem, ott); scrivi(sIt, x.p); scrivi(sEn, x.s);
    }
    /* nessun suono: in manuale resta la nota scelta con la sua frequenza */
    function attesa() {
        arco.dataset.stato = 'attesa'; ago.style.transform = 'rotate(0deg)';
        scrivi(sStato, ''); scrivi(sCent, '');
        notaGrande(manuale); scrivi(sHz, manuale < 0 ? '' : num(T.hz(acc.note[manuale]), 1) + ' Hz');
    }
    function centesimi(f, k) { return 1200 * Math.log(f / T.hz(acc.note[k])) / Math.LN2; }
    /* corda di una nota in automatico: { k: corda, ott: ottave sopra } oppure null */
    function quale(f) {
        var v = { k: -1, c: Infinity, ott: 0 }, o = { k: -1, c: Infinity, ott: 0 };
        acc.note.forEach(function (m, i) {
            var c = centesimi(f, i), n = Math.round(c / 1200), s = Math.abs(c - 1200 * n);
            if (Math.abs(c) < v.c) v = { k: i, c: Math.abs(c), ott: 0 };
            if (n > 0 && (s < o.c - 1 || (s < o.c + 1 && n < o.ott))) o = { k: i, c: s, ott: n };
        });
        if (v.c <= VICINO) return v;
        if (o.k >= 0 && o.c <= (mostrato === o.k + 100 * o.ott || v.c > LONTANO ? 100 : OTTAVA)) return o;
        return v.c <= LONTANO ? v : null;
    }
    function leggi() {
        /* si cercano le note da un po' sotto la corda piu' grave fino alle ottave sopra */
        var basso = Math.min.apply(null, (manuale < 0 ? acc.note : [acc.note[manuale]]).map(T.hz)) / Math.pow(2, (manuale < 0 ? 600 : 1300) / 1200);
        var x = A.leggi(basso, HZ_MAX), ora = Date.now(), k = manuale, ott = 0;
        if (x) {
            if (k < 0) { var s = quale(x.hz); if (s) { k = s.k; ott = s.ott; } else x = null; }
            else if (centesimi(x.hz, k) > LONTANO) ott = Math.round(centesimi(x.hz, k) / 1200);
        }
        if (!x) {
            if (ora - quando > TIENI) { if (manuale < 0 && corda >= 0) evidenzia(-1); ultime = []; nuova = -1; attesa(); }
            return;
        }
        /* la corda cambia solo dopo 3 letture uguali: l'attacco della nota non la fa saltare */
        var id = k + 100 * ott;
        if (id !== mostrato) {
            if (id !== nuova) { nuova = id; volte = 0; ultime = []; }
            ultime.push(x.hz);
            if (++volte < 3) return;
            mostrato = id; if (manuale < 0) evidenzia(k);
        } else { nuova = id; ultime.push(x.hz); }
        if (ultime.length > 5) ultime.shift();
        quando = ora;
        var f = ultime.slice().sort(function (a, b) { return a - b; })[ultime.length >> 1], c = centesimi(f, k) - 1200 * ott, i = Math.round(c);
        var st = Math.abs(c) <= VERDE ? 'intonata' : c < 0 ? 'calante' : 'crescente', nome = TR({ intonata: 'Intonata', calante: 'Calante', crescente: 'Crescente' }[st]);
        if (arco.dataset.stato !== st) $('voce').textContent = T.nota(acc.note[k], acc.bem).p + ' ' + nome;
        arco.dataset.stato = st;
        ago.style.transform = 'rotate(' + gradi(c).toFixed(1) + 'deg)';
        scrivi(sStato, nome); scrivi(sCent, (i > 0 ? '+' : i < 0 ? '−' : '') + Math.abs(i) + ' cent');
        notaGrande(k, ott); scrivi(sHz, num(f, 1) + ' Hz');
    }

    /* ---------- microfono: acceso con la pagina visibile ---------- */
    var timer = null, accendendo = false;
    var ERRORI = {
        NotAllowedError: 'Il microfono è bloccato. Consentilo nei permessi del sito, poi tocca qui.',
        NotFoundError: 'Nessun microfono trovato. Tocca qui per riprovare.',
        NotReadableError: 'Il microfono è occupato da un\'altra app. Chiudila, poi tocca qui.',
        NotSupportedError: 'Questo browser non permette di usare il microfono.'
    };
    function avviso(t) { $('avviso').hidden = !t; if (t) scrivi($('avviso'), TR(t)); }
    function serve() { return d.visibilityState === 'visible'; }
    function microfono() {
        if (!serve()) { accendendo = false; A.spegni(); A.zitto(); clearInterval(timer); timer = null; avviso(''); azzera(); if (acc) { if (manuale < 0) evidenzia(-1); attesa(); } return; }
        if (A.acceso() || accendendo) return;
        accendendo = true;
        A.accendi().then(function (e) {
            if (e === 'annullato') return;
            accendendo = false;
            if (e !== 'ok') { avviso(ERRORI[e] || TR('Microfono non disponibile') + ' (' + e + '). ' + TR('Tocca qui per riprovare.')); return; }
            avviso('');
            clearInterval(timer);
            timer = setInterval(function () {
                if (!A.acceso()) { clearInterval(timer); timer = null; avviso('Il microfono si è spento. Tocca qui per riaccenderlo.'); return; }
                /* alcuni telefoni aspettano un tocco prima di far partire l'audio */
                if (!A.pronto()) { A.sveglia(); if (++fermo > 8) avviso('Tocca lo schermo per iniziare.'); return; }
                if (fermo) { fermo = 0; avviso(''); }
                leggi();
            }, OGNI);
        });
    }
    var fermo = 0;
    $('avviso').addEventListener('click', function () { A.sveglia(); microfono(); });
    d.addEventListener('pointerup', A.sveglia); d.addEventListener('click', A.sveglia);
    d.addEventListener('visibilitychange', microfono);
    window.addEventListener('pagehide', function () { accendendo = false; A.spegni(); A.zitto(); clearInterval(timer); timer = null; });
    window.addEventListener('pageshow', function (e) { if (e.persisted) { T.rileggi(); disegna(); microfono(); } });

    disegna(); microfono();
})(document);
