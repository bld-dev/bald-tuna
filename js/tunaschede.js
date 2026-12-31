/* tunaschede.js - cambio di scheda, Setup e comando indietro di baldtuna.html. Va caricato per ultimo.
   1. Scheda da mostrare all'apertura e dopo una ricarica
   2. Cambio di scheda: tocco sulla barra in basso, swipe (solo in verticale)
   3. Cose che si aprono (Setup, finestre di scelta): indietro chiude prima quelle
   4. Setup
   Ogni scheda dice cosa fare quando compare e quando sparisce con TunaScheda (js/tunapagina.js).

   App.apri(finestra)   apre una finestra di scelta (<dialog>)
   App.riapriSetup()    da chiamare prima di cambiare lingua o di aprire il Tutorial: al ritorno il Setup si riapre */
(function (w, d) {
    'use strict';
    var corpo = d.body, vista = d.getElementById('vista'), menu = d.getElementById('menu'), setup = d.getElementById('p-setup'), rotella = d.getElementById('bSetup');
    var schede = vista.children, tasti = menu.querySelectorAll('button');
    var calmo = w.matchMedia('(prefers-reduced-motion: reduce)'), sdraiato = w.matchMedia('(orientation: landscape)');

    function legge(k) { var v = null; try { v = sessionStorage.getItem(CONFIG.id + k); sessionStorage.removeItem(CONFIG.id + k); } catch (e) {} return v; }
    function scrive(k, v) { try { sessionStorage.setItem(CONFIG.id + k, v); } catch (e) {} }

    /* ---------------- 1. scheda all'apertura ----------------
       La prima, tranne quando: si arriva dalla barra del Tutorial o delle spiegazioni ("/vai"), si e' ricaricata la pagina,
       oppure ci si torna con indietro (per esempio dalle spiegazioni delle scale). Allora e' quella che era aperta */
    function valida(n) { n = parseInt(n, 10); return n >= 0 && n < tasti.length ? n : 0; }
    function schedaIniziale() {
        var vai = legge('/vai'), aperta = legge('/scheda'), n = performance.getEntriesByType('navigation')[0];
        if (vai !== null) return valida(vai);
        return n && (n.type === 'reload' || n.type === 'back_forward') ? valida(aperta) : 0;
    }

    /* ---------------- 2. cambio di scheda ---------------- */
    var corrente = schedaIniziale(), cambio = null, luce = null, sfumaFino = 0, tocco = null;
    scrive('/scheda', corrente);

    /* evidenziazione della barra: prende posto e misure del pulsante scelto, cosi' vale in basso e a sinistra */
    function accendi() {
        var b = tasti[corrente];
        tasti.forEach(function (x, i) { if (i === corrente) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
        if (!b.offsetWidth) return;
        menu.style.setProperty('--px', b.offsetLeft + 'px'); menu.style.setProperty('--py', b.offsetTop + 'px');
        menu.style.setProperty('--pw', b.offsetWidth + 'px'); menu.style.setProperty('--ph', b.offsetHeight + 'px');
    }
    function accendiSubito() { menu.classList.add('ferma'); accendi(); void menu.offsetWidth; menu.classList.remove('ferma'); }
    function disegna() {
        for (var i = 0; i < schede.length; i++) schede[i].hidden = i !== corrente;
        corpo.dataset.scheda = schede[corrente].dataset.nome;
        w.scrollTo(0, 0);
        TunaScheda.entra(schede[corrente].dataset.nome);
    }
    function vai(n) {
        if (n < 0 || n >= tasti.length || n === corrente) return;
        var attesa = calmo.matches ? 0 : 250;
        corrente = n; scrive('/scheda', n);
        clearTimeout(cambio); clearTimeout(luce);
        TunaScheda.esci();
        sfumaFino = Date.now() + 2 * attesa;
        corpo.classList.add('cambia');
        cambio = setTimeout(function mostra() {
            if (tocco) { cambio = setTimeout(mostra, 30); return; }         /* altro swipe in corso: si aspetta */
            cambio = null;
            disegna();
            corpo.classList.remove('cambia');
            luce = setTimeout(accendi, attesa);                             /* l'evidenziazione si sposta a dissolvenza finita */
        }, attesa);
    }
    /* cambio di scheda senza dissolvenza, oppure fine immediata di quello in corso */
    function subito(n) {
        clearTimeout(cambio); clearTimeout(luce); cambio = null; sfumaFino = 0;
        corrente = n; scrive('/scheda', n);
        corpo.classList.remove('cambia');
    }
    App.sfuma = function () { return Date.now() < sfumaFino; };

    d.addEventListener('touchstart', function (e) {
        tocco = null;
        if (e.touches.length !== 1 || passoSetup || sdraiato.matches || d.querySelector('dialog[open]') || e.target.closest('#menu, input, textarea, select')) return;
        if (!App.sfuma() && e.target.closest('[data-swipe-proprio]')) return;
        tocco = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        /* in ascolto sull'elemento toccato: gli eventi arrivano anche se intanto la schermata cambia */
        var el = e.target;
        function fine(ev) {
            el.removeEventListener('touchend', fine); el.removeEventListener('touchcancel', fine);
            var t = tocco; tocco = null;
            if (!t || ev.type !== 'touchend') return;
            var dx = ev.changedTouches[0].clientX - t.x, dy = ev.changedTouches[0].clientY - t.y;
            if (Math.abs(dx) < 50 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
            vai((corrente + (dx < 0 ? 1 : -1) + tasti.length) % tasti.length);      /* giro circolare */
        }
        el.addEventListener('touchend', fine, { passive: true }); el.addEventListener('touchcancel', fine, { passive: true });
    }, { passive: true });
    menu.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) vai(Array.prototype.indexOf.call(tasti, b)); });
    w.addEventListener('resize', accendiSubito);

    /* ---------------- 3. indietro ----------------
       Ogni cosa che si apre si mette in cima a "strada" con la sua funzione di chiusura; indietro chiude l'ultima.
       Con la strada vuota compare l'avviso di chiusura dell'app (js/base.js) */
    var AVVIO = Date.now(), strada = [], inRitorno = 0, sospesi = [], android = /Android/i.test(navigator.userAgent) && !!w.CloseWatcher;
    function spia(p) {
        /* senza un tocco recente i browser non lo permettono, o uniscono questo passo a quello prima: allora si aspetta il prossimo tocco.
           setTimeout: prima deve aggiungere la sua voce js/base.js */
        if (navigator.userActivation && !navigator.userActivation.isActive) {
            d.addEventListener('click', function () { setTimeout(function () { if (strada.indexOf(p) >= 0) spia(p); }, 0); }, { once: true, capture: true });
            return;
        }
        if (!android && inRitorno) { sospesi.push(p); return; }              /* si sta ancora tornando indietro: la voce si aggiunge dopo */
        if (!android) { history.pushState({ chiudi: 1, passo: strada.indexOf(p) + 1, id: AVVIO }, ''); p.voce = true; return; }
        try { p.w = new w.CloseWatcher(); p.w.onclose = function () { p.w = null; togli(p); }; } catch (e) {}
    }
    function apriPasso(chiudi) {
        var p = { chiudi: chiudi }, s = history.state; strada.push(p);
        /* Setup riaperto dopo il cambio di lingua: la sua voce c'e' gia' nella cronologia, si riprende quella */
        if (!android && strada.length === 1 && s && s.passo === 1 && s.id !== AVVIO) { history.replaceState({ chiudi: 1, passo: 1, id: AVVIO }, ''); p.voce = true; } else spia(p);
        return p;
    }
    function togli(p) { var i = strada.indexOf(p); if (i < 0) return; while (strada.length > i) { var q = strada.pop(); if (q.w) { var x = q.w; q.w = null; x.destroy(); } q.chiudi(); } }
    /* passo aperto senza un tocco (Setup riaperto tornando dal Tutorial): il primo indietro arriva a js/base.js, che lo passa qui */
    App.indietro = function () { var p = strada[strada.length - 1]; if (!p || p.w || p.voce) return false; togli(p); return true; };
    /* chiusura chiesta da un pulsante dell'app: si tolgono anche le voci dalla cronologia */
    function chiudiPasso(p) {
        var i = strada.indexOf(p); if (i < 0) return;
        var n = strada.slice(i).filter(function (q) { return q.voce; }).length; togli(p);
        if (n) { inRitorno++; history.go(-n); }
    }
    if (!android) w.addEventListener('popstate', function (e) {
        if (inRitorno) { if (!--inRitorno) sospesi.splice(0).forEach(function (p) { if (strada.indexOf(p) >= 0) spia(p); }); return; }
        var s = e.state || {}, n = s.passo || 0; if (n && s.id !== AVVIO) { history.go(-n); return; }                     /* voci di prima di un ricaricamento: si saltano */
        if (strada.length > n) togli(strada[n]);
    });

    /* finestre di scelta. Su Android indietro le chiude gia' il browser */
    App.apri = function (f) {
        f.showModal();
        if (android) return;
        var p = apriPasso(function () { if (f.open) f.close(); });
        f.addEventListener('close', function () { chiudiPasso(p); }, { once: true });
    };

    /* ---------------- 4. Setup ---------------- */
    var passoSetup = null;
    function mostraSetup(aperto) {
        vista.hidden = menu.hidden = aperto; setup.hidden = !aperto;
        if (aperto) rotella.setAttribute('aria-current', 'page'); else rotella.removeAttribute('aria-current');
        if (aperto) { corpo.dataset.scheda = 'setup'; w.scrollTo(0, 0); TunaScheda.entra('setup'); } else { disegna(); accendiSubito(); }
        if (!calmo.matches) [d.querySelector('.topbar'), aperto ? setup : vista, menu].forEach(function (e) { e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); });
    }
    function apriSetup() {
        if (passoSetup) return;
        TunaScheda.esci(); subito(corrente);
        passoSetup = apriPasso(function () { passoSetup = null; TunaScheda.esci(); mostraSetup(false); });
        mostraSetup(true);
    }
    rotella.addEventListener('click', function () { if (passoSetup) chiudiPasso(passoSetup); else apriSetup(); });
    App.riapriSetup = function () { scrive('/setup', '1'); };

    /* titolo: porta al Tuner */
    function alTuner() { if (passoSetup) { subito(0); chiudiPasso(passoSetup); } else vai(0); }
    d.getElementById('logo').addEventListener('click', alTuner);
    d.getElementById('logo').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alTuner(); } });

    /* ---------------- avvio ---------------- */
    if (legge('/setup')) { apriSetup(); } else { disegna(); accendiSubito(); }
    /* pagina ripresa dalla memoria del browser: e' ancora com'era, con il Setup aperto se lo era */
    w.addEventListener('pageshow', function (e) {
        if (!e.persisted) return;
        var n = legge('/vai'), s = legge('/setup');
        TunaData.rileggi();
        if (n !== null) { subito(valida(n)); if (passoSetup) { chiudiPasso(passoSetup); return; } }
        if (passoSetup) TunaScheda.entra('setup'); else if (s) apriSetup(); else { disegna(); accendiSubito(); }
    });
})(window, document);
