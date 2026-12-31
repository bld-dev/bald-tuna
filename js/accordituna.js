/* accordituna.js - scheda Accordi di bald tuna.
   normale:        nota + tipo -> posizioni dalla piu' comoda alla piu' scomoda
   Cerca acceso:   si toccano i tasti sul manico, esce il nome dell'accordo
   Salvataggio: chiave "baldtuna.accordi" = { r: tonica 0-11, t: id del tipo, cerca: pulsante Cerca acceso } */
(function (d) {
    'use strict';
    var KEY = 'baldtuna/baldtuna.accordi', PENNATA = 0.032, ARPEGGIO = 0.34, LUNGO = 15;       /* secondi tra le corde; tasti del manico intero */
    var T = window.TunaData, A = window.TunaAudio, C = window.TunaChord, M = window.TunaManico, TR = window.TunaLingua.t, INGLESE = window.TunaLingua.lingua === 'en';
    function $(id) { return d.getElementById(id); }

    /* ---------- dati ---------- */
    var S = leggiDati(), acc = null, strum = null, pos = [], qui = 0, mano = [], nomi = [];
    function leggiDati() {
        var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
        if (!o || typeof o !== 'object') o = {};
        return { r: o.r >= 0 && o.r < 12 ? Math.floor(o.r) : 0, t: C.tipo(o.t) ? o.t : '', cerca: o.cerca === true };
    }
    function salva() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
    function basso() { return strum.tipo === 'basso'; }
    function uke() { return strum.tipo === 'ukulele'; }
    function nomeDi(r, t, b) { var n = C.tonica(r, t), k = b === null || b === undefined ? null : C.nomeNota(b, r, t); var it = n.it + t.sigla + (k ? '/' + k.it : ''), en = n.en + t.sigla + (k ? '/' + k.en : ''); return { en: en, p: INGLESE ? en : it, s: INGLESE ? it : en }; }

    /* ---------- disegno di una posizione ---------- */
    function figura(f, r, t, passo) {
        var pr = f.filter(function (x) { return x > 0; }), max = pr.length ? Math.max.apply(null, pr) : 1, min = pr.length ? Math.min.apply(null, pr) : 1, da = max <= 5 ? 1 : min, x = C.dita(f) || { dita: f.map(function () { return ''; }), barre: null };
        function ton(i) { return C.mod(acc.note[i] + f[i] - r) === 0; }
        var punti = [];
        f.forEach(function (v, i) { if (v > 0 && !(x.barre && v === x.barre.t)) punti.push({ s: i, t: v, testo: x.dita[i] || '' }); });
        if (x.barre) punti.push({ s: x.barre.da, t: x.barre.t, testo: 1 });
        return M.disegna({ n: f.length, da: da, tasti: 5, tipo: strum.tipo, mancino: T.mancino(), passo: passo, largo: M.largo($('scorri')), punti: punti, barre: x.barre,
            sopra: f.map(function (v, i) { return v < 0 ? 'x' : v === 0 ? (ton(i) ? 'O' : 'o') : ''; }),
            sotto: f.map(function (v, i) { return v < 0 ? '' : t ? C.nomeNota(C.mod(acc.note[i] + v), r, t).p : C.tonica(C.mod(acc.note[i] + v)).p; }) });
    }

    /* ---------- posizioni ---------- */
    function posizioni() {
        var t = C.tipo(S.t);
        pos = C.posizioni(acc.note, S.r, t, strum.tipo, 12);
        qui = 0; titolo(); pagine(); prepara();
    }
    function pagine() {
        $('scorri').innerHTML = pos.map(function (p) { return '<div class="pag">' + figura(p.f, S.r, C.tipo(S.t)) + '</div>'; }).join('');
        $('scorri').scrollLeft = qui * $('scorri').clientWidth;
    }
    var fermo = null;
    $('scorri').addEventListener('scroll', function () {
        clearTimeout(fermo); fermo = setTimeout(function () {
            var i = Math.round($('scorri').scrollLeft / ($('scorri').clientWidth || 1));
            if (TunaScheda.ora === 'accordi' && !S.cerca && i !== qui && pos[i]) { qui = i; titolo(); prepara(); }
        }, 60);
    }, { passive: true });

    /* ---------- Cerca acceso: che accordo e'? ---------- */
    function riconosci() {
        nomi = C.riconosci(acc.note, mano, uke());
        var r = nomi.length ? nomi[0].r : -1, t = nomi.length ? nomi[0].t : null, alto = $('lungo').scrollTop;
        $('lungo').innerHTML = M.disegna({ n: mano.length, da: 1, tasti: LUNGO, tipo: strum.tipo, mancino: T.mancino(), nomi: true, passo: 62, largo: M.largo($('lungo')),
            punti: mano.map(function (v, i) { return { s: i, t: v, testo: v > 0 ? nota(i, v, r, t) : '', tonica: r >= 0 && C.mod(acc.note[i] + v) === r }; }).filter(function (p) { return p.t > 0; }),
            sopra: mano.map(function (v, i) { return v < 0 ? 'x' : v === 0 ? (C.mod(acc.note[i]) === r ? 'O' : 'o') : ''; }) });
        $('lungo').scrollTop = alto;
        titolo(); prepara();
    }
    function nota(i, v, r, t) { var pc = C.mod(acc.note[i] + v); return (t ? C.nomeNota(pc, r, t) : C.tonica(pc)).p; }

    /* ---------- titolo, conteggio ---------- */
    /* nota piu' grave della posizione, se non e' la tonica (Do/Mi); sul basso e' sempre la tonica */
    function bassoDi(p) {
        if (p.b === undefined) { var g = basso() ? null : C.riconosci(acc.note, p.f, uke()).filter(function (x) { return x.r === S.r && x.t.id === S.t; })[0]; p.b = g ? g.basso : null; }
        return p.b;
    }
    function titolo() {
        var n, sotto, conta = '';
        if (!S.cerca) {
            var t = C.tipo(S.t), p = pos[qui]; n = nomeDi(S.r, t, p ? bassoDi(p) : null);
            conta = pos.length ? (qui + 1) + '/' + pos.length : '';
            sotto = t.nome + (p && p.manca.length ? ' · ' + TR('senza') + ' ' + p.manca.map(function (g) { return g === 'T' ? TR('tonica') : g; }).join(', ') : '');
        } else if (nomi.length) {
            n = nomeDi(nomi[0].r, nomi[0].t, nomi[0].basso);
            sotto = nomi.length > 1 ? TR('anche') + ' ' + nomi.slice(1, 4).map(function (y) { return nomeDi(y.r, y.t, y.basso).en; }).join(', ') : nomi[0].t.nome;
        } else { n = { p: '–', s: '' }; sotto = mano.filter(function (v) { return v >= 0; }).length > 1 ? TR('Accordo non riconosciuto') : TR('Tocca i tasti sul manico'); }
        $('nIt').textContent = n.p; $('nEn').textContent = n.s;
        $('conta').textContent = conta; $('sotto').textContent = sotto;
        $('bPenna').disabled = $('bArp').disabled = !suonabile().length;
    }
    /* ---------- suono ---------- */
    function suonabile() {      /* [{ s, hz }] dalla corda piu' grave del manico */
        var f = S.cerca ? mano : pos[qui] ? pos[qui].f : [];
        return f.map(function (v, i) { return v < 0 ? null : { s: i, hz: T.hz(acc.note[i] + v) }; }).filter(Boolean);
    }
    function prepara() { A.prepara(strum.tipo, suonabile().map(function (x) { return x.hz; })); }
    var luci = [];
    function accendi(x, dopo) {
        var s = x.s;
        luci.push(setTimeout(function () {
            var pag = S.cerca ? $('lungo') : $('scorri').children[qui], c = pag && pag.querySelector('.m-corda[data-s="' + s + '"]');
            if (!c) return; c.classList.add('on'); luci.push(setTimeout(function () { c.classList.remove('on'); }, 420));
        }, dopo));
    }
    /* pulsanti spenti: si illuminano solo mentre suonano le loro note */
    var lume = null, acceso = null;
    function spegniTasto() { clearTimeout(lume); if (acceso) { acceso.classList.remove('pieno'); acceso.style.boxShadow = ''; acceso = null; } }
    function accendiTasto(b) { spegniTasto(); acceso = b; b.classList.add('pieno'); b.style.boxShadow = '0 0 16px var(--g-accent)'; }
    function suona(l, passo, tasto) {
        spegniTasto(); if (tasto && l.length) accendiTasto(tasto);
        luci.forEach(clearTimeout); luci = []; d.querySelectorAll('#scorri .m-corda.on, #lungo .m-corda.on').forEach(function (c) { c.classList.remove('on'); });
        if (!l.length) return;
        A.accordo(l.map(function (x) { return x.hz; }), strum.tipo, passo).then(function (k) {
            if (k && tasto) lume = setTimeout(spegniTasto, Math.max(0, (k.inizio - k.ora() + l.length * passo + 0.4) * 1000));
            if (k) l.forEach(function (x, i) { accendi(x, Math.max(0, (k.inizio - k.ora() + i * passo) * 1000)); });
        }, spegniTasto);
    }
    $('bPenna').addEventListener('click', function () { suona(suonabile(), PENNATA, this); });
    $('bArp').addEventListener('click', function () { suona(suonabile(), ARPEGGIO, this); });
    /* tocco su una corda: suona quella */
    $('scorri').addEventListener('click', function (e) {
        var v = e.target.closest('svg'); if (!v) return;
        var q = M.dove(v, e, acc.note.length, T.mancino()), f = pos[qui] && pos[qui].f;
        if (q && f && f[q.s] >= 0) suona([{ s: q.s, hz: T.hz(acc.note[q.s] + f[q.s]) }], 0);
    });
    /* manico intero: mette o toglie il dito (sopra il capotasto: a vuoto / muta) */
    $('lungo').addEventListener('click', function (e) {
        var v = e.target.closest('svg'); if (!v) return;
        var q = M.dove(v, e, acc.note.length, T.mancino()); if (!q || q.t > LUNGO) return;
        mano[q.s] = q.t === 0 ? (mano[q.s] === 0 ? -1 : 0) : mano[q.s] === q.t ? -1 : q.t; riconosci();
        if (mano[q.s] >= 0) suona([{ s: q.s, hz: T.hz(acc.note[q.s] + q.t) }], 0);
    });

    /* ---------- pulsanti e box ---------- */
    function pulsanti() {
        var t = C.tipo(S.t), n = C.tonica(S.r, t);
        $('bNIt').textContent = n.p; $('bNEn').textContent = n.s; $('bT').textContent = t.sigla || TR('Magg.');
        $('bNota').hidden = $('bTipo').hidden = $('scorri').hidden = S.cerca; $('bPulisci').hidden = $('lungo').hidden = !S.cerca;
        $('bCerca').setAttribute('aria-pressed', S.cerca);
    }
    function aggiorna() { spegniTasto(); pulsanti(); if (S.cerca) riconosci(); else posizioni(); }
    $('bCerca').addEventListener('click', function () { S.cerca = !S.cerca; salva(); A.zitto(); aggiorna(); });
    $('bPulisci').addEventListener('click', function () { mano = acc.note.map(function () { return -1; }); A.zitto(); riconosci(); });
    function casella(box, testo, piccolo, on, fai) {
        var b = d.createElement('button'); b.type = 'button'; b.className = 'btn' + (on ? ' on' : ''); b.innerHTML = '<b></b><small></small>'; b.firstChild.textContent = testo; b.lastChild.textContent = piccolo;
        b.addEventListener('click', fai); box.appendChild(b);
    }
    $('bNota').addEventListener('click', function () {
        $('note').innerHTML = '';
        for (var i = 0; i < 12; i++) (function (i) { var n = C.tonica(i, C.tipo(S.t)); casella($('note'), n.p, n.s, i === S.r, function () { S.r = i; salva(); $('dNota').close(); aggiorna(); }); })(i);
        App.apri($('dNota'));
    });
    $('bTipo').addEventListener('click', function () {
        $('tipi').innerHTML = '';
        C.TIPI.forEach(function (t) { casella($('tipi'), t.sigla || TR('Magg.'), t.nome, t.id === S.t, function () { S.t = t.id; salva(); $('dTipo').close(); aggiorna(); }); });
        App.apri($('dTipo'));
    });
    ['dNota', 'dTipo'].forEach(function (k) { $(k).addEventListener('click', function (e) { if (e.target === $(k)) $(k).close(); }); });

    /* ---------- avvio ---------- */
    function tutto() { strum = T.strumento(); acc = TunaInfo($('cInfo')); mano = acc.note.map(function () { return -1; }); nomi = []; aggiorna(); }
    window.addEventListener('resize', function () { $('scorri').scrollLeft = qui * $('scorri').clientWidth; });
    M.seGira(function () { if (TunaScheda.ora !== 'accordi') return; A.zitto(); spegniTasto(); if (S.cerca) riconosci(); else pagine(); });
    window.addEventListener('pagehide', A.zitto);
    d.addEventListener('visibilitychange', function () { if (d.hidden) A.zitto(); });
    TunaScheda('accordi', function () { S = leggiDati(); tutto(); }, function () { A.zitto(); spegniTasto(); });
})(document);
