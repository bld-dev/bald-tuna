/* settuna.js - scheda Setup di bald tuna: lingua, strumento, La di riferimento, accordatura e personalizzate; mancini (Accordi e Scale); suono del metronomo. */
(function (d) {
    'use strict';
    var T = window.TunaData, L = window.TunaLingua, TR = L.t;
    function $(id) { return d.getElementById(id); }

    /* lingua: si salva e la pagina si riapre tradotta */
    $('lingua').querySelectorAll('button').forEach(function (b) {
        b.classList.toggle('on', b.dataset.l === L.lingua); b.setAttribute('aria-pressed', b.dataset.l === L.lingua);
        b.addEventListener('click', function () { L.cambia(b.dataset.l); });
    });

    /* rotella toccata di nuovo: chiude il Setup e torna alla pagina dell'app da cui si era arrivati; se non c'e', al Tuner */
    var uscito = false;
    window.addEventListener('pageshow', function () { uscito = false; });
    $('esciSetup').addEventListener('click', function (e) {
        e.preventDefault();
        if (uscito) return;
        uscito = true;
        var passi = passiAllaPagina();
        if (!passi) { App.vai('baldtuna.html'); return; }
        d.body.classList.add('fade-out');
        setTimeout(function () { history.go(-passi); }, App.durata());
    });
    /* passi indietro nella cronologia fino alla pagina prima, saltando le voci del Setup stesso; 0 = non e' una pagina dell'app */
    function passiAllaPagina() {
        function pulito(u) { return String(u || '').split(/[?#]/)[0]; }
        var n = window.navigation, qui = pulito(location.href), prima = pulito(d.referrer), passi = 1, cartella = new URL('./', location.href).href;
        if (n && n.entries && n.currentEntry) {
            var l = n.entries(), i = n.currentEntry.index;
            while (i > 0 && pulito(l[i].url) === qui) i--;
            prima = pulito(l[i].url); passi = n.currentEntry.index - i;
        }
        return prima !== qui && prima.indexOf(cartella) === 0 && CONFIG.pagine.indexOf(prima.slice(cartella.length)) >= 0 ? passi : 0;
    }

    /* presentazione e manuale: indietro torna qui */
    $('tutorial').addEventListener('click', function () { App.vai('manualetuna.html'); });

    function impostazioni() {
        var s = T.strumento();
        $('strum').innerHTML = '';
        T.STRUMENTI.forEach(function (x) {
            var b = d.createElement('button'); b.type = 'button'; b.className = 'btn' + (x.id === s.id ? ' on' : ''); b.textContent = x.nome;
            b.setAttribute('aria-pressed', x.id === s.id);
            b.addEventListener('click', function () { if (x.id !== T.strumento().id) { T.setStrumento(x.id); chiudi(); impostazioni(); } });
            $('strum').appendChild(b);
        });
        $('laV').textContent = T.la();
        $('laMeno').disabled = T.la() <= T.LA_MIN; $('laPiu').disabled = T.la() >= T.LA_MAX; $('laBase').disabled = T.la() === T.LA_BASE;
        TunaMenu();
        $('perStrum').textContent = L.lingua === 'en' ? 'For ' + s.nome.toLowerCase().replace(/^(\w+) (\d)$/, '$2-string $1') : 'Per ' + s.nome.toLowerCase() + (s.id === 'uke' ? '' : ' corde');
        $('mancino').setAttribute('aria-checked', T.mancino());
        $('mie').innerHTML = '';
        T.mie().forEach(function (x) {
            var r = d.createElement('div'); r.className = 'mia';
            r.innerHTML = '<b></b><span></span><div class="due"><button type="button" class="btn">' + TR('Modifica') + '</button><button type="button" class="btn">' + TR('Elimina') + '</button></div>';
            r.querySelector('b').textContent = x.nome;
            r.querySelector('span').textContent = x.note.map(function (m) { return T.nota(m).it; }).join(' ') + ' (' + T.lettere(x) + ')';
            var b = r.querySelectorAll('button');
            b[0].addEventListener('click', function () { modifica(x); });
            b[1].addEventListener('click', function () {      /* secondo tocco entro 3 secondi = conferma */
                if (b[1].dataset.ok) { T.eliminaMia(x.id); chiudi(); impostazioni(); return; }
                b[1].dataset.ok = '1'; b[1].textContent = TR('Conferma');
                setTimeout(function () { delete b[1].dataset.ok; b[1].textContent = TR('Elimina'); }, 3000);
            });
            $('mie').appendChild(r);
        });
    }
    $('mancino').addEventListener('click', function () { T.setMancino(!T.mancino()); this.setAttribute('aria-checked', T.mancino()); });
    $('accSel').addEventListener('change', function () { T.setAccordatura(this.value); TunaMenu(); });
    function la(v) { T.setLa(v); impostazioni(); }
    $('laMeno').addEventListener('click', function () { la(T.la() - 1); });
    $('laPiu').addEventListener('click', function () { la(T.la() + 1); });
    $('laBase').addEventListener('click', function () { la(T.LA_BASE); });

    /* editor: parte dall'accordatura in uso; ogni corda sale o scende di un semitono */
    var ed = null;
    function chiudi() { ed = null; $('editor').hidden = true; $('nuova').hidden = false; }
    function modifica(x) {
        ed = { id: x ? x.id : null, note: (x || T.attuale()).note.slice() };
        $('edNome').value = x ? x.nome : ''; $('edStato').textContent = '';
        $('editor').hidden = false; $('nuova').hidden = true;
        corde(); $('editor').scrollIntoView({ block: 'center' });
    }
    function corde() {
        var s = T.strumento().std, box = $('edCorde'); box.innerHTML = '';
        ed.note.forEach(function (m, i) {
            var r = d.createElement('div'), x = T.nota(m), n = ed.note.length - i; r.className = 'ed';
            r.innerHTML = '<i>' + TR('Corda') + ' ' + n + '</i><button type="button" class="btn tondo" aria-label="' + TR('Abbassa la corda') + ' ' + n + '">−</button><div>' + x.p + '<small>' + x.s + '</small></div><button type="button" class="btn tondo" aria-label="' + TR('Alza la corda') + ' ' + n + '">+</button>';
            var b = r.querySelectorAll('button');
            b[0].disabled = m <= s[i] - T.GIU; b[1].disabled = m >= s[i] + T.SU;
            b[0].addEventListener('click', function () { ed.note[i]--; corde(); });
            b[1].addEventListener('click', function () { ed.note[i]++; corde(); });
            box.appendChild(r);
        });
    }
    $('nuova').addEventListener('click', function () { modifica(null); });
    $('edAnnulla').addEventListener('click', chiudi);
    $('editor').addEventListener('submit', function (e) {
        e.preventDefault();
        var nome = $('edNome').value.trim();
        if (!nome) { $('edStato').textContent = TR('Scrivi un nome.'); $('edNome').focus(); return; }
        var id = T.salvaMia(ed.id, nome, ed.note);
        if (!id) { $('edStato').textContent = TR('Il dispositivo non riesce a salvare.'); return; }
        T.setAccordatura(id);                       /* la nuova accordatura e' subito quella in uso */
        chiudi(); impostazioni();
    });

    /* suono del metronomo: toccandolo si sceglie e si ascolta (accento e due battiti) */
    var ctx = null;
    function suoni() {
        var M = window.TunaMetro, s = M.leggi();
        $('suono').innerHTML = '';
        M.SUONI.forEach(function (x) {
            var b = d.createElement('button'); b.type = 'button'; b.className = 'btn' + (x[0] === s.suono ? ' on' : ''); b.textContent = TR(x[1]); b.setAttribute('aria-pressed', x[0] === s.suono);
            b.addEventListener('click', function () {
                var o = M.leggi(), AC = window.AudioContext || window.webkitAudioContext; o.suono = x[0]; M.salva(o); suoni();
                if (!AC) return;
                if (ctx) ctx.close();
                ctx = new AC();
                ctx.resume().then(function () { var t = ctx.currentTime + 0.06; [0, 0.4, 0.8].forEach(function (k, i) { M.colpo(ctx, x[0], i === 0, t + k); }); });
            });
            $('suono').appendChild(b);
        });
    }

    /* installazione come app (js/base.js) */
    $('installa').hidden = App.installata();
    $('bInstalla').addEventListener('click', function () {
        var b = this; b.disabled = true; $('stInstalla').textContent = '';
        App.installa().then(function (m) { $('stInstalla').textContent = m; b.disabled = false; });
    });

    chiudi(); impostazioni(); suoni();
    window.addEventListener('pageshow', function (e) { if (e.persisted) { T.rileggi(); chiudi(); impostazioni(); suoni(); } });
})(document);
