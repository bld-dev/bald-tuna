/* tunadata.js - dati di bald tuna: strumenti, accordature, nomi delle note, salvataggi.
   Note in numeri MIDI (69 = La4 = A4), sempre dalla corda piu' grave (a sinistra guardando la paletta) alla piu' acuta.
   Per aggiungere un'accordatura basta una riga in ACC.

   Salvataggio: chiave "baldtuna" = {
     strum: id dello strumento,  acc: { strumento: id dell'accordatura },  la: Hz del La di riferimento,
     mancino: true = manico degli Accordi rovesciato,
     mie: { strumento: [ { id, nome, note: [..] } ] }   accordature personalizzate } */
(function (w) {
    'use strict';
    var KEY = 'baldtuna/baldtuna', L = w.TunaLingua, TR = L.t;        /* lingua: js/tunapagina.js */
    var LA_MIN = 430, LA_MAX = 450, LA_BASE = 440;
    var GIU = 12, SU = 5;               /* personalizzate: semitoni sotto e sopra la nota standard di ogni corda */

    var STRUMENTI = [
        { id: 'g6',  nome: 'Chitarra 6', tipo: 'chitarra', std: [40, 45, 50, 55, 59, 64] },
        { id: 'g7',  nome: 'Chitarra 7', tipo: 'chitarra', std: [35, 40, 45, 50, 55, 59, 64] },
        { id: 'g8',  nome: 'Chitarra 8', tipo: 'chitarra', std: [30, 35, 40, 45, 50, 55, 59, 64] },
        { id: 'b4',  nome: 'Basso 4',    tipo: 'basso',    std: [28, 33, 38, 43] },
        { id: 'b5',  nome: 'Basso 5',    tipo: 'basso',    std: [23, 28, 33, 38, 43] },
        { id: 'b6',  nome: 'Basso 6',    tipo: 'basso',    std: [23, 28, 33, 38, 43, 48] },
        { id: 'uke', nome: 'Ukulele',    tipo: 'ukulele',  std: [67, 60, 64, 69] }
    ];

    STRUMENTI.forEach(function (s) { s.nome = TR(s.nome); });

    /* gruppo, nome, note; bem = true: scritte con i bemolle invece dei diesis */
    function a(id, gruppo, nome, note, bem) { return { id: id, gruppo: TR(gruppo), nome: TR(nome), note: note, bem: !!bem }; }
    function giu(std, n) { return std.map(function (m) { return m - n; }); }
    /* drop: tutte le corde giu' di n semitoni, la piu' grave di altri 2 */
    function drop(std, n) { var o = giu(std, n); o[0] -= 2; return o; }

    var DROP = {
        g6: [['Drop D', 0], ['Drop C♯', 1], ['Drop C', 2], ['Drop B', 3], ['Drop A', 5]],
        g7: [['Drop A', 0], ['Drop G♯', 1], ['Drop G', 2]],
        g8: [['Drop E', 0], ['Drop D♯', 1], ['Drop D', 2]],
        b4: [['Drop D', 0], ['Drop C♯', 1], ['Drop C', 2]],
        b5: [['Drop A', 0]],
        b6: [['Drop A', 0]]
    };
    var APERTE = {
        g6: [
            a('openg', 'Aperte e modali', 'Open G', [38, 43, 50, 55, 59, 62]),
            a('opend', 'Aperte e modali', 'Open D', [38, 45, 50, 54, 57, 62]),
            a('opene', 'Aperte e modali', 'Open E', [40, 47, 52, 56, 59, 64]),
            a('openc', 'Aperte e modali', 'Open C', [36, 43, 48, 55, 60, 64]),
            a('dadgad', 'Aperte e modali', 'DADGAD', [38, 45, 50, 55, 57, 62])
        ]
    };
    var UKE = [
        a('std', 'Standard', 'Sol acuto', [67, 60, 64, 69]),
        a('lowg', 'Standard', 'Sol grave', [55, 60, 64, 69]),
        a('bari', 'Standard', 'Baritono', [50, 55, 59, 64]),
        a('inre', 'Standard', 'In Re', [69, 62, 66, 71])
    ];
    var ABBASSATE = [['½ tono sotto', 1, true], ['1 tono sotto', 2, false], ['1 tono e ½ sotto', 3, false], ['2 toni sotto', 4, true]];

    var ACC = {};
    STRUMENTI.forEach(function (s) {
        var l = s.id === 'uke' ? UKE.slice() : [a('std', 'Standard', 'Standard', s.std)];
        (DROP[s.id] || []).forEach(function (d) { l.push(a('drop' + d[1], 'Drop', d[0], drop(s.std, d[1]))); });
        ABBASSATE.forEach(function (d) { l.push(a('giu' + d[1], 'Standard abbassate', d[0], giu(s.std, d[1]), d[2])); });
        ACC[s.id] = l.concat(APERTE[s.id] || []);
    });

    /* ---------- note ---------- */
    var IT = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
    var EN = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
    var ITB = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
    var ENB = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
    /* { it: 'Mi', en: 'E', ott: 2, p: nome grande, s: nome piccolo, secondo la lingua; l'ottava sta con la lettera }. su: ottave sopra */
    function nota(m, bem, su) {
        var c = ((m % 12) + 12) % 12, ott = Math.floor(m / 12) - 1;
        return L.nota({ it: (bem ? ITB : IT)[c], en: (bem ? ENB : EN)[c], ott: ott }, ott + (su || 0));
    }
    function hz(m) { return D.la * Math.pow(2, (m - 69) / 12); }
    function lettere(acc) { return acc.note.map(function (m) { return nota(m, acc.bem).en; }).join(' '); }

    /* ---------- salvataggi ---------- */
    var D = { strum: 'g6', acc: {}, la: LA_BASE, mancino: false, mie: {} };
    function strumento(id) { for (var i = 0; i < STRUMENTI.length; i++) if (STRUMENTI[i].id === id) return STRUMENTI[i]; return null; }
    function valida(s, x) {
        return x && typeof x.id === 'string' && typeof x.nome === 'string' && Array.isArray(x.note) && x.note.length === s.std.length &&
            x.note.every(function (m, i) { return Math.round(m) === m && m >= s.std[i] - GIU && m <= s.std[i] + SU; });
    }
    function leggi() {
        var o = null;
        D.strum = 'g6'; D.acc = {}; D.la = LA_BASE; D.mancino = false; D.mie = {};
        try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
        if (!o || typeof o !== 'object') return;
        if (strumento(o.strum)) D.strum = o.strum;
        if (o.acc && typeof o.acc === 'object') D.acc = o.acc;
        D.mancino = o.mancino === true;
        if (o.la >= LA_MIN && o.la <= LA_MAX) D.la = Math.round(o.la);
        STRUMENTI.forEach(function (s) {
            var l = o.mie && o.mie[s.id];
            if (Array.isArray(l)) D.mie[s.id] = l.filter(function (x) { return valida(s, x); });
        });
    }
    leggi();
    function salva() { try { localStorage.setItem(KEY, JSON.stringify(D)); return true; } catch (e) { return false; } }

    function mie() { return D.mie[D.strum] || []; }
    function elenco() {
        return ACC[D.strum].concat(mie().map(function (x) { var o = a(x.id, 'Personalizzate', '', x.note); o.nome = x.nome; return o;      /* i nomi scritti dall'utente non si traducono */ }));
    }
    function attuale() {
        var l = elenco(), id = D.acc[D.strum];
        for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
        return l[0];
    }

    w.TunaData = {
        STRUMENTI: STRUMENTI, LA_MIN: LA_MIN, LA_MAX: LA_MAX, LA_BASE: LA_BASE, GIU: GIU, SU: SU,
        rileggi: leggi,         /* pagina ripresa dalla memoria del browser: le altre schede possono aver cambiato i dati */
        nota: nota, hz: hz, lettere: lettere,
        strumento: function () { return strumento(D.strum); },
        setStrumento: function (id) { if (strumento(id)) { D.strum = id; salva(); } },
        elenco: elenco, attuale: attuale,
        setAccordatura: function (id) { D.acc[D.strum] = id; salva(); },
        la: function () { return D.la; },
        setLa: function (v) { D.la = Math.min(LA_MAX, Math.max(LA_MIN, Math.round(v))); salva(); },
        mancino: function () { return D.mancino; },
        setMancino: function (v) { D.mancino = !!v; salva(); },
        mie: mie,
        /* id presente = modifica, altrimenti nuova; restituisce l'id, oppure null se il telefono non salva */
        salvaMia: function (id, nome, note) {
            var l = D.mie[D.strum] || (D.mie[D.strum] = []), x = l.filter(function (y) { return y.id === id; })[0];
            if (!x) { x = { id: 'mia' + Date.now() }; l.push(x); }
            x.nome = nome; x.note = note.slice();
            return salva() ? x.id : null;
        },
        eliminaMia: function (id) {
            D.mie[D.strum] = mie().filter(function (y) { return y.id !== id; });
            if (D.acc[D.strum] === id) delete D.acc[D.strum];
            salva();
        }
    };
})(window);
