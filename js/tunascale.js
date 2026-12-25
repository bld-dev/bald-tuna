/* tunascale.js - elenco delle scale di bald tuna e nomi delle loro note.
   Per aggiungere una scala basta una riga in GRUPPI: id, nome, gradi rispetto alla scala maggiore, grado caratteristico
   (viola; vuoto = nessuno), spiegazione (guidatuna.html). I semitoni si ricavano dai gradi. */
(function (w) {
    'use strict';
    var GRUPPI = [
        ['Principali', [
            ['mag', 'Maggiore', '1 2 3 4 5 6 7', '', 'Il classico Do Re Mi. Luminosa e serena, è il metro con cui si misurano tutte le altre.'],
            ['min', 'Minore naturale', '1 2 ♭3 4 5 ♭6 ♭7', '', 'Malinconica. È la minore più usata in rock, pop e metal.'],
            ['arm', 'Minore armonica', '1 2 ♭3 4 5 ♭6 7', '7', 'Minore con la settima alzata: il salto tra ♭6 e 7 le dà un tono drammatico e un po\' orientale.'],
            ['mel', 'Minore melodica', '1 2 ♭3 4 5 6 7', '6 7', 'Minore nella terza e maggiore nel resto. Molto usata nel jazz.']]],
        ['Pentatoniche e blues', [
            ['pmin', 'Pentatonica minore', '1 ♭3 4 5 ♭7', '', 'Cinque note, quasi impossibile sbagliare. È la base degli assoli rock e blues.'],
            ['pmag', 'Pentatonica maggiore', '1 2 3 5 6', '', 'Cinque note dal suono aperto: country, folk, pop.'],
            ['blu', 'Blues minore', '1 ♭3 4 ♭5 5 ♭7', '♭5', 'Pentatonica minore più la "blue note", il ♭5: usala di passaggio, senza fermarti.'],
            ['blm', 'Blues maggiore', '1 2 ♭3 3 5 6', '♭3', 'Pentatonica maggiore con la ♭3 che scivola verso la 3: blues più allegro.']]],
        ['Modi', [
            ['dor', 'Dorica', '1 2 ♭3 4 5 6 ♭7', '6', 'Minore con la sesta maggiore, meno cupa. Funk, jazz e rock anni \'70.'],
            ['fri', 'Frigia', '1 ♭2 ♭3 4 5 ♭6 ♭7', '♭2', 'Minore con la seconda abbassata: scura e tesa, tra flamenco e metal.'],
            ['lid', 'Lidia', '1 2 3 ♯4 5 6 7', '♯4', 'Maggiore con la quarta alzata: sognante, da colonna sonora.'],
            ['mis', 'Misolidia', '1 2 3 4 5 6 ♭7', '♭7', 'Maggiore con la settima abbassata: il suono del rock e degli accordi di settima.'],
            ['loc', 'Locria', '1 ♭2 ♭3 4 ♭5 ♭6 ♭7', '♭5', 'La più instabile: la quinta è diminuita, quindi manca l\'appoggio verde.']]],
        ['Esotiche', [
            ['spa', 'Spagnola (frigia dominante)', '1 ♭2 3 4 5 ♭6 ♭7', '♭2', 'Frigia con la terza maggiore. Flamenco, klezmer, musica mediorientale.'],
            ['biz', 'Bizantina (doppia armonica)', '1 ♭2 3 4 5 ♭6 7', '♭2 7', 'Due salti larghi che si sentono subito. È detta anche scala araba: è quella di "Misirlou".'],
            ['ung', 'Ungherese minore', '1 2 ♭3 ♯4 5 ♭6 7', '♯4', 'Minore armonica con la quarta alzata: drammatica, legata alla musica gitana.'],
            ['rum', 'Rumena (dorica ♯4)', '1 2 ♭3 ♯4 5 6 ♭7', '♯4', 'Dorica con la quarta alzata: Balcani e klezmer.'],
            ['nap', 'Napoletana minore', '1 ♭2 ♭3 4 5 ♭6 7', '♭2', 'Minore armonica con la seconda abbassata: teatrale, da opera.'],
            ['per', 'Persiana', '1 ♭2 3 4 ♭5 ♭6 7', '♭5', 'Molto tesa, senza quinta giusta. Dà un colore mediorientale.'],
            ['egi', 'Egiziana', '1 2 4 5 ♭7', '4', 'Cinque note senza la terza: né allegra né triste, sospesa.'],
            ['hir', 'Hirajoshi (Giappone)', '1 2 ♭3 5 ♭6', '♭6', 'Cinque note, dall\'accordatura del koto. Delicata e malinconica.'],
            ['kum', 'Kumoi (Giappone)', '1 2 ♭3 5 6', '6', 'Come la Hirajoshi ma con la sesta maggiore: più luminosa.'],
            ['ins', 'In-sen (Giappone)', '1 ♭2 4 5 ♭7', '♭2', 'Cinque note senza la terza, misteriosa.'],
            ['iwa', 'Iwato (Giappone)', '1 ♭2 4 ♭5 ♭7', '♭5', 'La più inquieta tra le giapponesi: niente terza né quinta giusta.'],
            ['pel', 'Pelog (Bali)', '1 ♭2 ♭3 5 ♭6', '♭2', 'Imita il gamelan indonesiano, che in realtà ha un\'intonazione tutta sua.'],
            ['eni', 'Enigmatica', '1 ♭2 3 ♯4 ♯5 ♯6 7', '♯4 ♯5 ♯6', 'Usata da Giuseppe Verdi nell\'Ave Maria dei "Quattro pezzi sacri". Strana per scelta.']]],
        ['Simmetriche', [
            ['esa', 'Esatonale', '1 2 3 ♯4 ♯5 ♭7', '♯4 ♯5', 'Tutti toni interi: galleggia senza mai riposare, come nei sogni dei film.'],
            ['dts', 'Diminuita tono-semitono', '1 2 ♭3 4 ♭5 ♭6 6 7', '♭5 6', 'Alterna un tono e un semitono. Sta sugli accordi diminuiti.'],
            ['dst', 'Diminuita semitono-tono', '1 ♭2 ♭3 3 ♯4 5 6 ♭7', '♭2 ♯4', 'Alterna un semitono e un tono. Sta sugli accordi di settima, nel jazz.'],
            ['aum', 'Aumentata', '1 ♭3 3 5 ♯5 7', '♯5', 'Alterna salti di tre semitoni e di uno: moderna e spigolosa.'],
            ['cro', 'Cromatica', '1 ♭2 2 ♭3 3 4 ♭5 5 ♭6 6 ♭7 7', '', 'Tutte e dodici le note. Serve per la tecnica e per i passaggi.']]]
    ];
    var BASE = [0, 2, 4, 5, 7, 9, 11], TUTTE = {}, TR = w.TunaLingua.t;
    function alt(g) { return (g.match(/♯/g) || []).length - (g.match(/♭/g) || []).length; }
    function num(g) { return +g.replace(/[♭♯]/g, ''); }
    GRUPPI = GRUPPI.map(function (g) {
        return { nome: TR(g[0]), scale: g[1].map(function (x) {
            var gr = x[2].split(' '), car = x[3] ? x[3].split(' ') : [], terza = gr.indexOf('3') >= 0 ? '3' : '♭3';
            return TUTTE[x[0]] = { id: x[0], nome: TR(x[1]), testo: TR(x[4]), gradi: gr.map(function (q) {
                return { g: q, i: BASE[num(q) - 1] + alt(q), c: q === '1' ? 'g-t' : car.indexOf(q) >= 0 ? 'g-c' : q === terza ? 'g-3' : q === '5' ? 'g-5' : 'g-p' };
            }) };
        }) };
    });

    /* ---------- nomi ---------- */
    var IT = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], EN = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], SEGNO = { '-1': '♭', 0: '', 1: '♯' };
    var MAG = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];
    var MIN = [[0, 0], [0, 1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [6, -1], [6, 0]];
    function mod(a) { return ((a % 12) + 12) % 12; }
    function scritta(l, a) { return w.TunaLingua.nota({ it: IT[l] + SEGNO[a], en: EN[l] + SEGNO[a] }); }
    function radice(r, s) { return (s && !s.gradi.some(function (x) { return x.g === '3'; }) && s.gradi.some(function (x) { return x.g === '♭3'; }) ? MIN : MAG)[r]; }
    function tonica(r, s) { var x = radice(r, s); return scritta(x[0], x[1]); }
    /* note della scala dalla tonica in su: [{ g grado, i semitoni, c colore, pc, p nome grande, s nome piccolo }]. Una lettera per grado; i doppi
       diesis e bemolle, e la cromatica, si scrivono con il nome semplice */
    function note(r, s) {
        var x = radice(r, s);
        return s.gradi.map(function (q) {
            var pc = mod(r + q.i), l = (x[0] + num(q.g) - 1) % 7, a = mod(pc - BASE[l] + 6) - 6, n = s.id !== 'cro' && Math.abs(a) <= 1 ? scritta(l, a) : tonica(pc);
            return { g: q.g, i: q.i, c: q.c, pc: pc, p: n.p, s: n.s };
        });
    }
    w.TunaScale = { GRUPPI: GRUPPI, scala: function (id) { return TUTTE[id] || null; }, note: note, tonica: tonica, mod: mod };
})(window);
