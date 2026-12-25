/* scaletuna.js - scheda Scale di bald tuna: tonica + scala -> note sul manico con i colori dei gradi, ascolto.
   Salvataggio: chiave "baldtuna.scale" = { r: tonica 0-11, s: id della scala } */
(function (d) {
    'use strict';
    var KEY = 'baldtuna/baldtuna.scale', PASSO = 0.34, LUNGO = 15;        /* secondi tra le note; tasti mostrati */
    var T = window.TunaData, A = window.TunaAudio, K = window.TunaScale, M = window.TunaManico, INGLESE = window.TunaLingua.lingua === 'en';
    var S = leggiDati(), acc = null, strum = null, luci = [];
    function $(id) { return d.getElementById(id); }
    function leggiDati() {
        var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
        if (!o || typeof o !== 'object') o = {};
        return { r: o.r >= 0 && o.r < 12 ? Math.floor(o.r) : 0, s: K.scala(o.s) ? o.s : 'mag' };
    }
    function salva() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

    function mostra() {
        var s = K.scala(S.s), l = K.note(S.r, s), n = K.tonica(S.r, s), punti = [];
        var corto = s.nome.replace(/ \(.*/, '');
        $('nome').textContent = n.p + ' ' + (INGLESE ? corto : corto.toLowerCase());
        $('nome').classList.toggle('lungo', $('nome').textContent.length > 15);
        $('bNIt').textContent = n.p; $('bNEn').textContent = n.s; $('bS').textContent = corto;
        $('gradi').innerHTML = l.map(function (x) { return '<span class="pal ' + x.c + '"><b>' + x.p + '</b><small>' + x.g + '</small></span>'; }).join('');
        $('gradi').classList.toggle('molte', l.length > 8);
        acc.note.forEach(function (m, c) {
            for (var t = 0; t <= LUNGO; t++) l.forEach(function (x) { if (x.pc === K.mod(m + t)) punti.push({ s: c, t: t, testo: x.p, grado: x.c, m: m + t }); });
        });
        $('lungo').innerHTML = M.disegna({ n: acc.note.length, da: 1, tasti: LUNGO, tipo: strum.tipo, mancino: T.mancino(), nomi: true, punti: punti, passo: 62, largo: M.largo($('lungo')) });
        A.prepara(strum.tipo, salita().map(T.hz));
    }
    /* la scala in salita, dalla tonica piu' grave comoda a quella dell'ottava sopra: note MIDI */
    function salita() {
        var b = Math.max(Math.min.apply(null, acc.note), { chitarra: 40, basso: 28, ukulele: 0 }[strum.tipo]);
        while (K.mod(b) !== S.r) b++;
        return K.scala(S.s).gradi.map(function (x) { return b + x.i; }).concat(b + 12);
    }
    /* pulsanti spenti: si illuminano solo mentre suonano le loro note */
    var lume = null, acceso = null;
    function spegniTasto() { clearTimeout(lume); if (acceso) { acceso.classList.remove('pieno'); acceso.style.boxShadow = ''; acceso = null; } }
    function accendiTasto(b) { spegniTasto(); acceso = b; b.classList.add('pieno'); b.style.boxShadow = '0 0 16px var(--g-accent)'; }
    function suona(l, tasto) {
        spegniTasto(); if (tasto) accendiTasto(tasto);
        luci.forEach(clearTimeout); luci = []; d.querySelectorAll('.m-punto.on').forEach(function (p) { p.classList.remove('on'); });
        A.accordo(l.map(T.hz), strum.tipo, PASSO, true).then(function (k) {
            if (k && tasto) lume = setTimeout(spegniTasto, Math.max(0, (k.inizio - k.ora() + l.length * PASSO + 0.1) * 1000));
            if (k) l.forEach(function (m, i) {
                luci.push(setTimeout(function () {
                    d.querySelectorAll('#lungo [data-m="' + m + '"]').forEach(function (p) { p.classList.add('on'); luci.push(setTimeout(function () { p.classList.remove('on'); }, 330)); });
                }, Math.max(0, (k.inizio - k.ora() + i * PASSO) * 1000)));
            });
        }, spegniTasto);
    }
    $('bAsc').addEventListener('click', function () { suona(salita(), this); });
    $('lungo').addEventListener('click', function (e) {          /* tocco sul manico: suona quella nota */
        var v = e.target.closest('svg'), q = v && M.dove(v, e, acc.note.length, T.mancino());
        if (q && q.t <= LUNGO) suona([acc.note[q.s] + q.t]);
    });

    /* ---------- box di scelta ---------- */
    function scegli(box, fai) { fai(); salva(); box.close(); A.zitto(); spegniTasto(); mostra(); $('lungo').scrollTop = 0; }
    $('bNota').addEventListener('click', function () {
        $('note').innerHTML = '';
        for (var i = 0; i < 12; i++) (function (i) {
            var n = K.tonica(i, K.scala(S.s)), b = d.createElement('button'); b.type = 'button'; b.className = 'btn' + (i === S.r ? ' on' : '');
            b.innerHTML = '<b>' + n.p + '</b><small>' + n.s + '</small>';
            b.addEventListener('click', function () { scegli($('dNota'), function () { S.r = i; }); }); $('note').appendChild(b);
        })(i);
        $('dNota').showModal();
    });
    $('bScala').addEventListener('click', function () {
        var box = $('scale'); box.innerHTML = '';
        K.GRUPPI.forEach(function (g) {
            var t = d.createElement('div'), l = d.createElement('div'); t.className = 'section-title'; t.textContent = g.nome; l.className = 'due';
            g.scale.forEach(function (s) {
                var b = d.createElement('button'); b.type = 'button'; b.className = 'btn nome-scala' + (s.id === S.s ? ' on' : ''); b.textContent = s.nome;
                b.addEventListener('click', function () { scegli($('dScala'), function () { S.s = s.id; }); }); l.appendChild(b);
            });
            box.appendChild(t); box.appendChild(l);
        });
        $('dScala').showModal();
        var on = box.querySelector('.on'); if (on) on.scrollIntoView({ block: 'center' });
    });
    ['dNota', 'dScala'].forEach(function (k) { $(k).addEventListener('click', function (e) { if (e.target === $(k)) $(k).close(); }); });

    function tutto() { strum = T.strumento(); acc = TunaInfo(); mostra(); }
    M.seGira(function () { A.zitto(); spegniTasto(); mostra(); });
    window.addEventListener('pagehide', A.zitto);
    d.addEventListener('visibilitychange', function () { if (d.hidden) A.zitto(); });
    window.addEventListener('pageshow', function (e) { if (e.persisted) { T.rileggi(); S = leggiDati(); tutto(); } });
    tutto();
})(document);
