/* metrotuna.js - scheda Metronomo di bald tuna.
   I colpi si programmano in anticipo sull'orologio dell'audio (AVANTI secondi), cosi' il ritmo e' preciso anche se la
   pagina rallenta; i quadrati si accendono quando il colpo esce davvero dall'altoparlante.
   Ogni quadrato e' un battito: con i tempi in /8 i BPM contano gli ottavi. Cambiando scheda o app il metronomo si ferma.
   Battendo al centro della rotella (Tap) si trovano i BPM. */
(function (d) {
    'use strict';
    var TEMPI = ['2/4', '3/4', '4/4', '5/4', '6/8', '7/8', '9/8', '12/8'];
    var AVANTI = 0.12, OGNI = 25;       /* secondi programmati in anticipo, ms tra due controlli */
    var GRADI = 6;                      /* gradi di rotazione per 1 BPM: un giro = 60 BPM */
    var M = window.TunaMetro, S = M.leggi(), TR = window.TunaLingua.t;
    function $(id) { return d.getElementById(id); }

    /* ---------- tempo, accenti, quadrati ---------- */
    function battiti() { return +S.tempo.split('/')[0]; }
    /* accenti del tempo scelto; mai toccati = solo il primo battito */
    function accenti() { var a = S.accenti[S.tempo]; return Array.isArray(a) ? a : [0]; }
    function accento(i) { return accenti().indexOf(i) >= 0; }
    function quadri() {
        var n = battiti(), box = $('quadri'), col = n <= 8 ? n : Math.ceil(n / 2);
        box.innerHTML = '';
        box.style.gridTemplateColumns = 'repeat(' + col + ', minmax(0, ' + (n <= 4 ? 92 : 64) + 'px))';
        for (var i = 0; i < n; i++) (function (i) {
            var b = d.createElement('button'); b.type = 'button'; b.className = 'q';
            function stato() { var a = accento(i); b.classList.toggle('acc', a); b.setAttribute('aria-pressed', a); b.setAttribute('aria-label', TR('Battito') + ' ' + (i + 1) + (a ? ', ' + TR('accento') : '')); }
            b.addEventListener('click', function () {
                S.accenti[S.tempo] = accento(i) ? accenti().filter(function (x) { return x !== i; }) : accenti().concat(i).sort(function (a, b) { return a - b; });
                M.salva(S); stato();
            });
            stato(); box.appendChild(b);
        })(i);
    }
    function mostraTempo() {
        var t = S.tempo.split('/');
        $('tN').textContent = t[0]; $('tD').textContent = t[1];
        $('tempo').setAttribute('aria-label', TR('Tempo') + ' ' + t[0] + ' ' + t[1] + ', ' + TR('tocca per cambiare'));
        quadri();
    }
    function cambiaTempo(t) { if (M.tempo(t) && t !== S.tempo) { S.tempo = t; M.salva(S); daCapo(); mostraTempo(); } }

    /* ---------- box di scelta del tempo: i comuni, oppure libero (battiti e figura) ---------- */
    var box = $('scelta'), lib = { n: 4, d: 4 };
    function mostraBox() {
        $('comuni').innerHTML = '';
        TEMPI.forEach(function (t) {
            var b = d.createElement('button'); b.type = 'button'; b.className = 'btn' + (t === S.tempo ? ' on' : ''); b.textContent = t;
            b.addEventListener('click', function () { cambiaTempo(t); box.close(); });
            $('comuni').appendChild(b);
        });
        mostraLibero();
    }
    function mostraLibero() {
        $('lN').textContent = lib.n; $('lMeno').disabled = lib.n <= 1; $('lPiu').disabled = lib.n >= M.BATTITI;
        $('figure').innerHTML = '';
        M.DEN.forEach(function (x) {
            var b = d.createElement('button'); b.type = 'button'; b.className = 'btn' + (x === lib.d ? ' on' : ''); b.textContent = x; b.setAttribute('aria-pressed', x === lib.d);
            b.addEventListener('click', function () { lib.d = x; mostraLibero(); });
            $('figure').appendChild(b);
        });
        $('lUsa').textContent = TR('Usa') + ' ' + lib.n + '/' + lib.d;
    }
    $('tempo').addEventListener('click', function () { var t = S.tempo.split('/'); lib = { n: +t[0], d: +t[1] }; mostraBox(); App.apri(box); });
    $('lMeno').addEventListener('click', function () { lib.n--; mostraLibero(); });
    $('lPiu').addEventListener('click', function () { lib.n++; mostraLibero(); });
    $('lUsa').addEventListener('click', function () { cambiaTempo(lib.n + '/' + lib.d); box.close(); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });       /* tocco fuori dal box */

    /* ---------- rotella ---------- */
    (function () {
        /* data-swipe-proprio: sulla rotella lo swipe non cambia scheda; negli angoli intorno al cerchio si' */
        var o = '<g class="r-tutta" data-swipe-proprio><circle cx="160" cy="160" r="152" fill="transparent"/><circle class="r-bordo" cx="160" cy="160" r="148" fill="none" stroke="none" stroke-width="2"/><g id="rGira">';
        for (var i = 0; i < 60; i++) { var l = i % 5 === 0; o += '<path d="M160 ' + (l ? 20 : 23) + ' V' + (l ? 40 : 34) + '" style="stroke:var(' + (l ? '--sky-pieno' : '--tn-tacca') + ')" stroke-width="' + (l ? 4 : 2) + '" stroke-linecap="round" transform="rotate(' + i * 6 + ' 160 160)"/>'; }
        o += '<circle cx="160" cy="64" r="15" style="fill:var(--sky-pieno)"/><circle cx="160" cy="64" r="15" fill="none" stroke="#e3f4ff" stroke-width="2"/></g>' +
            '<g id="rCentro"><circle class="r-tap" cx="160" cy="160" r="78"/><text class="r-u" x="160" y="122">BPM</text><text class="r-bpm" x="160" y="184" id="rBpm"></text><text class="r-u r-t" x="160" y="213">TAP</text></g></g>';
        $('rotella').innerHTML = o;
    })();
    var rot = $('rotella'), angolo = 0, resto = 0, prima = null;
    function mostraBpm() {
        $('rBpm').textContent = S.bpm; $('rBpm').style.fontSize = S.bpm > 99 ? '66px' : '';
        $('rGira').setAttribute('transform', 'rotate(' + angolo.toFixed(1) + ' 160 160)');
        rot.setAttribute('aria-valuenow', S.bpm);
    }
    function direzione(e) { var r = rot.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; }
    function gira(gradi) {
        var v = S.bpm;
        resto += gradi;
        var n = Math.trunc(resto / GRADI);
        if (n) { resto -= n * GRADI; S.bpm = M.bpm(S.bpm + n); }
        if (S.bpm !== v || (S.bpm > M.MIN && S.bpm < M.MAX)) angolo += gradi; else resto = 0;      /* a fine corsa si ferma */
        mostraBpm();
    }
    rot.setAttribute('aria-valuemin', M.MIN); rot.setAttribute('aria-valuemax', M.MAX);
    rot.addEventListener('pointerdown', function (e) {
        if (App.sfuma()) return;                /* le schede stanno cambiando: vale lo swipe */
        if (e.target.closest('#rCentro')) { e.preventDefault(); tap(e.timeStamp || performance.now()); return; }
        prima = direzione(e); resto = 0; rot.setPointerCapture(e.pointerId); e.preventDefault();
    });
    rot.addEventListener('pointermove', function (e) {
        if (prima === null) return;
        var a = direzione(e), g = a - prima;
        prima = a; gira(g > 180 ? g - 360 : g < -180 ? g + 360 : g);
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { rot.addEventListener(t, function () { if (prima !== null) { prima = null; M.salva(S); } }); });
    rot.addEventListener('keydown', function (e) {
        var n = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key];
        if (n) { e.preventDefault(); resto = 0; gira(n * GRADI); M.salva(S); }
    });

    /* ---------- Tap: battendo al centro della rotella i BPM si impostano da soli ----------
       Media degli ultimi intervalli, senza quelli troppo diversi (colpo saltato o doppio). Dopo PAUSA ms si ricomincia */
    var ULTIMI = 12, PAUSA = 2500, colpi = [], spento = null;
    function tap(ora) {
        var v = [], i;
        if (colpi.length && ora - colpi[colpi.length - 1] > PAUSA) colpi = [];
        if (colpi.length && ora - colpi[colpi.length - 1] < 120) return;        /* due dita insieme */
        colpi.push(ora); if (colpi.length > ULTIMI + 1) colpi.shift();
        for (i = 1; i < colpi.length; i++) v.push(colpi[i] - colpi[i - 1]);
        if (v.length) {
            var m = v.slice().sort(function (a, b) { return a - b; })[v.length >> 1];
            v = v.filter(function (x) { return Math.abs(x - m) < m * 0.25; });
            S.bpm = M.bpm(60000 * v.length / v.reduce(function (a, b) { return a + b; }, 0)); M.salva(S); mostraBpm();
        }
        $('rCentro').classList.add('on'); clearTimeout(spento); spento = setTimeout(function () { $('rCentro').classList.remove('on'); }, 90);
    }

    /* ---------- audio (suoni in tunametro.js, scelta in Setup) ---------- */
    var ctx = null;
    function audio() {
        if (!ctx) {
            var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
            ctx = new AC();
        }
        if (ctx.state !== 'running') ctx.resume();
        return ctx;
    }

    /* ---------- avvia e ferma ---------- */
    var attivo = false, timer = null, prossimo = 0, quale = 0, coda = [], veglia = null, giro = 0;
    function daCapo() { quale = 0; coda = []; spegni(); if (attivo && ctx) prossimo = Math.max(prossimo, ctx.currentTime + 0.05); }
    function spegni() { d.querySelectorAll('.q.on').forEach(function (q) { q.classList.remove('on'); }); }
    function programma() {
        if (!attivo || ctx.state !== 'running') return;
        if (prossimo < ctx.currentTime - 0.2) prossimo = ctx.currentTime + 0.05;        /* pagina rimasta ferma: niente raffica di colpi */
        while (prossimo < ctx.currentTime + AVANTI) {
            M.colpo(ctx, S.suono, accento(quale), prossimo);
            coda.push({ i: quale, t: prossimo });
            prossimo += 60 / S.bpm; quale = (quale + 1) % battiti();
        }
    }
    function luci() {
        if (!attivo) return;
        var ora = ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0), q = $('quadri').children, dur = Math.min(0.16, 30 / S.bpm);
        while (coda.length && coda[0].t <= ora) { var c = coda.shift(); spegni(); if (q[c.i]) q[c.i].classList.add('on'); giro = c.t + dur; }
        if (giro && ora > giro) { spegni(); giro = 0; }
        requestAnimationFrame(luci);
    }
    function avvia() {
        var a = audio(); if (!a || attivo) return;
        attivo = true; quale = 0; coda = []; prossimo = a.currentTime + 0.08;
        timer = setInterval(programma, OGNI); programma(); requestAnimationFrame(luci); pulsante();
        a.resume().then(function () { if (attivo) { prossimo = Math.max(prossimo, a.currentTime + 0.05); programma(); } });
        /* schermo acceso mentre suona: spegnendosi fermerebbe il metronomo */
        if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (v) { if (attivo) veglia = v; else v.release(); }).catch(function () {});
    }
    function ferma() {
        if (!attivo) return;
        attivo = false; clearInterval(timer); coda = []; spegni(); pulsante();
        if (ctx) { ctx.close(); ctx = null; }                    /* toglie anche i colpi gia' programmati */
        if (veglia) { veglia.release(); veglia = null; }
    }
    function pulsante() { var b = $('avvia'); b.textContent = TR(attivo ? 'Ferma' : 'Avvia'); b.classList.toggle('attivo', attivo); }
    $('avvia').addEventListener('click', function () { if (attivo) ferma(); else avvia(); });
    d.addEventListener('visibilitychange', function () { if (d.hidden) ferma(); });
    window.addEventListener('pagehide', ferma);

    TunaScheda('metronomo', function () { S = M.leggi(); colpi = []; mostraTempo(); mostraBpm(); }, ferma);      /* il suono puo' essere cambiato in Setup */
})(document);
