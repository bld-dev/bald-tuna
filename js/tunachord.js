/* tunachord.js - motore degli accordi di bald tuna: tipi, nomi delle note, ricerca delle posizioni, riconoscimento.
   Nessuna diteggiatura e' scritta a mano: si calcolano sull'accordatura scelta, quindi valgono per ogni strumento.
   Corde dalla prima a sinistra (0 = la piu' grave); tasti: -1 = corda muta, 0 = a vuoto. */
(function (w) {
    'use strict';
    /* id, sigla, nome, intervalli in semitoni dalla tonica, gradi, intervalli che si possono togliere (in ordine) */
    var TIPI = [
        ['', '', 'maggiore', [0, 4, 7], ['T', '3', '5'], [7]],
        ['m', 'm', 'minore', [0, 3, 7], ['T', '♭3', '5'], [7]],
        ['5', '5', 'quinta (power chord)', [0, 7], ['T', '5'], []],
        ['7', '7', 'settima', [0, 4, 7, 10], ['T', '3', '5', '♭7'], [7]],
        ['maj7', 'maj7', 'settima maggiore', [0, 4, 7, 11], ['T', '3', '5', '7'], [7]],
        ['m7', 'm7', 'minore settima', [0, 3, 7, 10], ['T', '♭3', '5', '♭7'], [7]],
        ['mmaj7', 'm(maj7)', 'minore settima maggiore', [0, 3, 7, 11], ['T', '♭3', '5', '7'], [7]],
        ['6', '6', 'sesta', [0, 4, 7, 9], ['T', '3', '5', '6'], [7]],
        ['m6', 'm6', 'minore sesta', [0, 3, 7, 9], ['T', '♭3', '5', '6'], [7]],
        ['69', '6/9', 'sesta e nona', [0, 4, 7, 9, 2], ['T', '3', '5', '6', '9'], [7]],
        ['sus2', 'sus2', 'sospeso seconda', [0, 2, 7], ['T', '2', '5'], []],
        ['sus4', 'sus4', 'sospeso quarta', [0, 5, 7], ['T', '4', '5'], []],
        ['7sus4', '7sus4', 'settima sospesa quarta', [0, 5, 7, 10], ['T', '4', '5', '♭7'], [7]],
        ['add9', 'add9', 'nona aggiunta', [0, 4, 7, 2], ['T', '3', '5', '9'], [7]],
        ['madd9', 'm(add9)', 'minore nona aggiunta', [0, 3, 7, 2], ['T', '♭3', '5', '9'], [7]],
        ['9', '9', 'nona', [0, 4, 7, 10, 2], ['T', '3', '5', '♭7', '9'], [7]],
        ['maj9', 'maj9', 'nona maggiore', [0, 4, 7, 11, 2], ['T', '3', '5', '7', '9'], [7]],
        ['m9', 'm9', 'minore nona', [0, 3, 7, 10, 2], ['T', '♭3', '5', '♭7', '9'], [7]],
        ['11', '11', 'undicesima', [0, 4, 7, 10, 2, 5], ['T', '3', '5', '♭7', '9', '11'], [7, 4, 2]],
        ['m11', 'm11', 'minore undicesima', [0, 3, 7, 10, 2, 5], ['T', '♭3', '5', '♭7', '9', '11'], [7, 2]],
        ['13', '13', 'tredicesima', [0, 4, 7, 10, 2, 9], ['T', '3', '5', '♭7', '9', '13'], [7, 2]],
        ['dim', 'dim', 'diminuito', [0, 3, 6], ['T', '♭3', '♭5'], []],
        ['dim7', 'dim7', 'settima diminuita', [0, 3, 6, 9], ['T', '♭3', '♭5', '♭♭7'], []],
        ['m7b5', 'm7♭5', 'semidiminuito', [0, 3, 6, 10], ['T', '♭3', '♭5', '♭7'], []],
        ['aug', 'aug', 'aumentato', [0, 4, 8], ['T', '3', '♯5'], []],
        ['7#5', '7♯5', 'settima, quinta aumentata', [0, 4, 8, 10], ['T', '3', '♯5', '♭7'], []],
        ['7b5', '7♭5', 'settima, quinta diminuita', [0, 4, 6, 10], ['T', '3', '♭5', '♭7'], []],
        ['7b9', '7♭9', 'settima, nona minore', [0, 4, 7, 10, 1], ['T', '3', '5', '♭7', '♭9'], [7, 0]],
        ['7#9', '7♯9', 'settima, nona aumentata', [0, 4, 7, 10, 3], ['T', '3', '5', '♭7', '♯9'], [7]]
    ].map(function (t) { return { id: t[0], sigla: t[1], nome: w.TunaLingua.t(t[2]), int: t[3], gradi: t[4], via: t[5] }; });
    function tipo(id) { for (var i = 0; i < TIPI.length; i++) if (TIPI[i].id === id) return TIPI[i]; return null; }
    function mod(a) { return ((a % 12) + 12) % 12; }

    /* ---------- nomi ---------- */
    var LETT = [0, 2, 4, 5, 7, 9, 11], IT = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], EN = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    /* tonica: lettera e alterazione piu' usate, diverse per accordi maggiori e minori */
    var MAG = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];
    var MIN = [[0, 0], [0, 1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [6, -1], [6, 0]];
    var ALT = { '-2': '♭♭', '-1': '♭', 0: '', 1: '♯', 2: '♯♯' };
    function scritta(l, a) { return w.TunaLingua.nota({ it: IT[l] + ALT[a], en: EN[l] + ALT[a] }); }
    function tonica(r, t) { var x = (t && t.int.indexOf(3) >= 0 && t.int.indexOf(4) < 0 ? MIN : MAG)[r]; return scritta(x[0], x[1]); }
    /* nome di una nota dentro l'accordo: la terza di Re e' Fa diesis, mai Sol bemolle */
    function nomeNota(pc, r, t) {
        var i = t.int.indexOf(mod(pc - r));
        if (i < 0) return tonica(pc, null);
        var x = (t.int.indexOf(3) >= 0 && t.int.indexOf(4) < 0 ? MIN : MAG)[r], g = t.gradi[i], n = g === 'T' ? 1 : +g.replace(/[♭♯]/g, '');
        var l = (x[0] + n - 1) % 7, a = mod(pc - LETT[l] + 6) - 6;
        return Math.abs(a) <= 1 ? scritta(l, a) : tonica(pc, null);
    }

    /* ---------- dita ---------- */
    /* restituisce { dita: [..0 = nessuno], barre: null | { t, da, a } } oppure null se non si puo' fare con 4 dita */
    function dita(f) {
        var pr = [], i, min = 99;
        f.forEach(function (t, s) { if (t > 0) { pr.push([t, s]); min = Math.min(min, t); } });
        var out = f.map(function () { return 0; });
        if (!pr.length) return { dita: out, barre: null };
        var base = pr.filter(function (p) { return p[0] === min; }), da = base[0][1], a = base[base.length - 1][1], barre = null;
        if (base.length > 1 && pr.length > 3) {
            var ok = true;
            for (i = da; i <= a; i++) if (f[i] === 0) ok = false;
            if (ok) barre = { t: min, da: da, a: a };
        }
        var resto = pr.filter(function (p) { return !barre || p[0] !== min; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; });
        if (resto.length + (barre ? 1 : 0) > 4) return null;
        if (barre) base.forEach(function (p) { out[p[1]] = 1; });
        var prec = barre ? 1 : 0;
        resto.forEach(function (p, k) {
            var d = Math.max(prec + 1, p[0] - min + 1), max = 4 - (resto.length - 1 - k);
            prec = out[p[1]] = Math.min(d, max);
        });
        return { dita: out, barre: barre };
    }

    /* posizioni imparate da tutti, solo per l'accordatura standard a 6 corde (anche abbassata): passano davanti alle altre.
       APERTE al loro posto, BARRE spostabili lungo il manico (1 = tasto del barre) */
    var APERTE = 'x32010 xx0232 022100 320003 x02220 x02210 022000 xx0231 020100 x02020 xx0212 320001 x32310 x21202 x32000 x02010 020000 xx0211 xx0233 x02230 x02200 022200 xx0230 x32030 xx3210 022xxx x022xx xx023x'.split(' ');
    var BARRE = '133211 133111 131211 131111 x13331 x13321 x13131 x13121 x13231'.split(' ');
    function nota(f, note) {
        var st = [5, 5, 5, 4, 5];
        if (note.length !== 6 || st.some(function (d, i) { return note[i + 1] - note[i] !== d; })) return 0;
        function testo(g) { return g.map(function (x) { return x < 0 ? 'x' : x; }).join(''); }
        if (APERTE.indexOf(testo(f)) >= 0) return 5;
        var m = Math.min.apply(null, f.filter(function (x) { return x >= 0; }));
        return m > 0 && BARRE.indexOf(testo(f.map(function (x) { return x < 0 ? x : x - m + 1; }))) >= 0 ? 2.5 : 0;
    }

    /* ---------- ricerca delle posizioni ---------- */
    var TASTI = 15;
    /* note: accordatura in MIDI; modo: 'chitarra' | 'basso' | 'ukulele'. Dalla piu' comoda alla piu' scomoda, al massimo quante */
    function posizioni(note, r, t, modo, quante) {
        var N = note.length, pcs = t.int.map(function (x) { return mod(x + r); }), basso = modo === 'basso', uke = modo === 'ukulele';
        var maxS = basso ? 3 : 6, minS = basso ? Math.min(t.int.length, 3) : uke ? N : Math.min(4, Math.max(3, t.int.length));
        if (t.id === '5') { minS = 2; maxS = basso ? 2 : 4; if (uke) minS = 3; }
        /* note indispensabili: si tolgono quelle facoltative solo se le corde non bastano */
        var serve = t.int.slice(), via = t.via.slice(), possibili = Math.min(maxS, N);
        if (basso) {            /* basso: tonica, terza (o sospesa) e la nota che caratterizza l'accordo */
            if (t.int.length > 3) { var ca = [10, 11].filter(function (x) { return t.int.indexOf(x) >= 0; })[0]; serve = [0, t.int[1], ca === undefined ? t.int[t.int.length - 1] : ca]; }
        } else {
            var fac = []; while (via.length) { var v = via.shift(); if (serve.length > possibili || t.int.length > 4 || (v === 7 && t.int.length > 3)) { fac.push(v); if (serve.length > possibili) serve.splice(serve.indexOf(v), 1); } }
            serve = serve.filter(function (x) { return fac.indexOf(x) < 0; });
        }
        var chiave = {}, trovate = [];
        function valuta(f) {
            var s = [], i, bassa = Infinity, pb = -1, usa = {};
            for (i = 0; i < N; i++) if (f[i] >= 0) { s.push(i); var m = note[i] + f[i]; usa[mod(m - r)] = (usa[mod(m - r)] || 0) + 1; if (m < bassa) { bassa = m; pb = mod(m - r); } }
            if (s.length < minS) return;
            for (i = 0; i < serve.length; i++) if (!usa[serve[i]]) return;
            if (basso && pb !== 0) return;
            var k = f.join(','); if (chiave[k]) return; chiave[k] = 1;
            var d = dita(f); if (!d) return;
            var pr = f.filter(function (x) { return x > 0; }), min = pr.length ? Math.min.apply(null, pr) : 0, max = pr.length ? Math.max.apply(null, pr) : 0;
            var mute = 0, vuote = 0; for (i = s[0]; i <= s[s.length - 1]; i++) if (f[i] < 0) mute++;
            f.forEach(function (x) { if (x === 0) vuote++; });
            if (mute > 1 || (mute && uke)) return;
            if (vuote && max > 5) return;                         /* corde a vuoto con la mano in alto: suona slegato */
            var nd = d.barre ? 1 + pr.filter(function (x) { return x !== min; }).length : pr.length;
            var mancano = t.int.filter(function (x) { return !usa[x]; }).length;
            var alte = N - 1 - s[s.length - 1];                             /* corde acute non suonate */
            var p = nd * 1.0 + (d.barre ? 1.1 : 0) + (max > min ? (max - min) * 0.8 : 0) + (max - min > 2 ? 1.8 : 0) + min * (basso ? 0.2 : 0.5) + mute * 3 + mancano * 1.8 +
                (pb !== 0 && !uke ? (pb === 7 ? 4.2 : 5.5) : 0) - Math.min(s.length, uke ? 4 : 6) * (basso ? 0.2 : t.id === '5' ? 0.3 : 1.15) - vuote * 0.3 + (basso || t.id === '5' ? 0 : alte * 1.1);
            if (basso) p += bassa < 33 ? 2 : 0;                              /* troppo grave: confuso */
            if (uke && (usa[0] || 0) === 0) p += 2;
            p += Math.max(0, (usa[4] || usa[3] || 0) - 2) * 0.8;             /* troppe terze */
            p -= nota(f, note);
            trovate.push({ f: f.slice(), dita: d.dita, barre: d.barre, p: p, manca: t.gradi.filter(function (g, j) { return !usa[t.int[j]]; }) });
        }
        function cerca(da) {
            var opz = note.map(function (n) {
                var o = uke ? [] : [-1];
                if (pcs.indexOf(mod(n)) >= 0) o.push(0);
                for (var x = da; x < da + 4; x++) if (x <= TASTI && pcs.indexOf(mod(n + x)) >= 0) o.push(x);
                return o;
            }), f = [];
            (function giu(i, suona) {
                if (suona > maxS) return;
                if (i === N) { valuta(f); return; }
                if (suona + N - i < minS) return;
                opz[i].forEach(function (x) { f[i] = x; giu(i + 1, suona + (x >= 0 ? 1 : 0)); });
            })(0, 0);
        }
        for (var da = 1; da <= TASTI - 3; da++) cerca(da);
        trovate.sort(function (a, b) { return a.p - b.p; });
        /* niente doppioni: una posizione contenuta in un'altra gia' scelta (o che la contiene) non si ripete */
        var scelte = [];
        trovate.some(function (x) {
            var doppia = scelte.some(function (y) {
                var d1 = 0, d2 = 0, div = 0;
                x.f.forEach(function (v, i) { var z = y.f[i]; if (v === z) return; if (v < 0) d1++; else if (z < 0) d2++; else div++; });
                return div === 0 && (d1 === 0 || d2 === 0);
            });
            if (!doppia) scelte.push(x);
            return scelte.length >= (quante || 12);
        });
        return scelte;
    }

    /* ---------- riconoscimento ---------- */
    /* f: tasti di ogni corda. Nomi possibili, dal piu' probabile: [{ r, t, basso }] (basso: nota piu' grave se non e' la tonica) */
    function riconosci(note, f, uke) {
        var pc = {}, bassa = Infinity;
        f.forEach(function (x, i) { if (x >= 0) { pc[mod(note[i] + x)] = 1; bassa = Math.min(bassa, note[i] + x); } });
        var l = Object.keys(pc).map(Number), b = mod(bassa), out = [];
        if (l.length < 2) return [];
        l.forEach(function (r) {
            TIPI.forEach(function (t, ord) {
                var s = l.map(function (x) { return mod(x - r); });
                if (s.some(function (x) { return t.int.indexOf(x) < 0; })) return;
                var m = t.int.filter(function (x) { return s.indexOf(x) < 0; });
                if (m.some(function (x) { return t.via.indexOf(x) < 0; }) || m.indexOf(0) >= 0) return;
                out.push({ r: r, t: t, basso: r === b || uke ? null : b, p: m.length * 3 + (r === b ? 0 : uke ? 1 : 2.5) + ord * 0.05, manca: t.gradi.filter(function (g, j) { return m.indexOf(t.int[j]) >= 0; }) });
            });
        });
        return out.sort(function (x, y) { return x.p - y.p; });
    }

    w.TunaChord = { TIPI: TIPI, tipo: tipo, mod: mod, tonica: tonica, nomeNota: nomeNota, dita: dita, posizioni: posizioni, riconosci: riconosci, TASTI: TASTI };
})(window);
