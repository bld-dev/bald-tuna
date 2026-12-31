/* tunapagina.js - parti comuni alle pagine e alle schede di bald tuna: lingua, avvio e fine delle schede, strumento e accordatura in uso,
   ritorno dalle pagine di spiegazioni, pagina ferma in uscita. Va caricato prima degli altri script della pagina. */

/* ---------- lingua ----------
   Le pagine sono scritte in italiano; in inglese ogni scritta si cerca qui sotto (italiano: inglese) e, se manca, resta com'e'.
   TunaLingua.t('Avvia') -> 'Start' oppure 'Avvia'.   Salvataggio: chiave KEY = 'en' | 'it', predefinito 'it' (letta anche da js/splashtuna.js) */
(function (w, d) {
    'use strict';
    var KEY = 'baldtuna/baldtuna.lingua', EN = {
        /* parti comuni */
        'Metronomo': 'Metronome', 'Accordi': 'Chords', 'Scale': 'Scales', 'bald tuna, vai al Tuner': 'bald tuna, go to Tuner', 'Annulla': 'Cancel', 'Chiudi': 'Close',
        /* avviso di chiusura e installazione (js/base.js) */
        'Vuoi chiudere bald tuna?': 'Close bald tuna?', 'Premi ancora Indietro per uscire': 'Press Back again to exit',
        'App bald tuna già installata': 'bald tuna app already installed', 'Installazione di bald tuna avviata': 'Installing bald tuna', 'Installazione annullata': 'Installation cancelled', 'Impossibile installare bald tuna': 'Cannot install bald tuna',
        'la pagina non è aperta in HTTPS': 'the page is not open over HTTPS', 'il browser non supporta le app web': 'the browser does not support web apps', 'service worker non registrato': 'service worker not registered',
        'su iPhone usa Condividi → Aggiungi alla schermata Home': 'on iPhone use Share → Add to Home Screen',
        'il browser non ha proposto l\'installazione (app forse già installata, oppure browser non compatibile)': 'the browser did not offer installation (the app may already be installed, or the browser is not compatible)',
        /* Tuner */
        'Intonata': 'In tune', 'Calante': 'Flat', 'Crescente': 'Sharp', 'Corda': 'String', 'Paletta': 'Headstock',
        'Il microfono è bloccato. Consentilo nei permessi del sito, poi tocca qui.': 'The microphone is blocked. Allow it in the site permissions, then tap here.',
        'Nessun microfono trovato. Tocca qui per riprovare.': 'No microphone found. Tap here to try again.',
        'Il microfono è occupato da un\'altra app. Chiudila, poi tocca qui.': 'Another app is using the microphone. Close it, then tap here.',
        'Questo browser non permette di usare il microfono.': 'This browser does not allow microphone use.',
        'Microfono non disponibile': 'Microphone not available', 'Tocca qui per riprovare.': 'Tap here to try again.',
        'Il microfono si è spento. Tocca qui per riaccenderlo.': 'The microphone turned off. Tap here to turn it back on.', 'Tocca lo schermo per iniziare.': 'Tap the screen to start.',
        /* Metronomo */
        'Avvia': 'Start', 'Ferma': 'Stop', 'Tempo': 'Time signature', 'Scegli il tempo': 'Choose the time signature', 'Libero': 'Custom', 'Battiti': 'Beats', 'Figura': 'Note', 'Meno battiti': 'Fewer beats', 'Più battiti': 'More beats', 'Usa': 'Use',
        'Battito': 'Beat', 'accento': 'accent', 'tocca per cambiare': 'tap to change', 'Legnetto': 'Woodblock', 'Bip': 'Beep', 'Campanaccio': 'Cowbell', 'Charleston': 'Hi-hat',
        /* Accordi */
        'Cerca': 'Find', 'Tipo': 'Type', 'Azzera': 'Clear', 'Pennata': 'Strum', 'Arpeggio': 'Arpeggio', 'Nota': 'Note', 'Scegli la nota': 'Choose the note', 'Scegli il tipo': 'Choose the type', 'Tipo di accordo': 'Chord type',
        'Magg.': 'Maj.', 'senza': 'without', 'tonica': 'root', 'anche': 'also', 'Accordo non riconosciuto': 'Chord not recognized', 'Tocca i tasti sul manico': 'Tap the frets on the neck',
        'maggiore': 'major', 'minore': 'minor', 'quinta (power chord)': 'fifth (power chord)', 'settima': 'dominant seventh', 'settima maggiore': 'major seventh', 'minore settima': 'minor seventh', 'minore settima maggiore': 'minor major seventh',
        'sesta': 'sixth', 'minore sesta': 'minor sixth', 'sesta e nona': 'six nine', 'sospeso seconda': 'suspended second', 'sospeso quarta': 'suspended fourth', 'settima sospesa quarta': 'seventh suspended fourth',
        'nona aggiunta': 'added ninth', 'minore nona aggiunta': 'minor added ninth', 'nona': 'ninth', 'nona maggiore': 'major ninth', 'minore nona': 'minor ninth', 'undicesima': 'eleventh', 'minore undicesima': 'minor eleventh', 'tredicesima': 'thirteenth',
        'diminuito': 'diminished', 'settima diminuita': 'diminished seventh', 'semidiminuito': 'half-diminished', 'aumentato': 'augmented', 'settima, quinta aumentata': 'seventh, sharp fifth', 'settima, quinta diminuita': 'seventh, flat fifth',
        'settima, nona minore': 'seventh, flat ninth', 'settima, nona aumentata': 'seventh, sharp ninth',
        /* Scale */
        'Spiegazioni': 'Explanations', 'Scala': 'Scale', 'Ascolta': 'Listen', 'Tonica': 'Root', 'Scegli la tonica': 'Choose the root', 'Scegli la scala': 'Choose the scale',
        'Principali': 'Main', 'Pentatoniche e blues': 'Pentatonic and blues', 'Modi': 'Modes', 'Esotiche': 'Exotic', 'Simmetriche': 'Symmetrical',
        'Maggiore': 'Major', 'Minore naturale': 'Natural minor', 'Minore armonica': 'Harmonic minor', 'Minore melodica': 'Melodic minor', 'Pentatonica minore': 'Minor pentatonic', 'Pentatonica maggiore': 'Major pentatonic', 'Blues minore': 'Minor blues', 'Blues maggiore': 'Major blues',
        'Dorica': 'Dorian', 'Frigia': 'Phrygian', 'Lidia': 'Lydian', 'Misolidia': 'Mixolydian', 'Locria': 'Locrian', 'Spagnola (frigia dominante)': 'Spanish (Phrygian dominant)', 'Bizantina (doppia armonica)': 'Byzantine (double harmonic)', 'Ungherese minore': 'Hungarian minor',
        'Rumena (dorica ♯4)': 'Romanian (Dorian ♯4)', 'Napoletana minore': 'Neapolitan minor', 'Persiana': 'Persian', 'Egiziana': 'Egyptian', 'Hirajoshi (Giappone)': 'Hirajoshi (Japan)', 'Kumoi (Giappone)': 'Kumoi (Japan)', 'In-sen (Giappone)': 'In-sen (Japan)', 'Iwato (Giappone)': 'Iwato (Japan)',
        'Enigmatica': 'Enigmatic', 'Esatonale': 'Whole tone', 'Diminuita tono-semitono': 'Diminished whole-half', 'Diminuita semitono-tono': 'Diminished half-whole', 'Aumentata': 'Augmented', 'Cromatica': 'Chromatic',
        'Il classico Do Re Mi. Luminosa e serena, è il metro con cui si misurano tutte le altre.': 'The classic Do Re Mi. Bright and serene, it is the yardstick for all the others.',
        'Malinconica. È la minore più usata in rock, pop e metal.': 'Melancholic. The most common minor scale in rock, pop and metal.',
        'Minore con la settima alzata: il salto tra ♭6 e 7 le dà un tono drammatico e un po\' orientale.': 'Minor with a raised seventh: the leap between ♭6 and 7 gives it a dramatic, slightly Eastern tone.',
        'Minore nella terza e maggiore nel resto. Molto usata nel jazz.': 'Minor in the third, major in the rest. Widely used in jazz.',
        'Cinque note, quasi impossibile sbagliare. È la base degli assoli rock e blues.': 'Five notes, almost impossible to get wrong. The foundation of rock and blues solos.',
        'Cinque note dal suono aperto: country, folk, pop.': 'Five notes with an open sound: country, folk, pop.',
        'Pentatonica minore più la "blue note", il ♭5: usala di passaggio, senza fermarti.': 'Minor pentatonic plus the "blue note", the ♭5: use it in passing, without stopping on it.',
        'Pentatonica maggiore con la ♭3 che scivola verso la 3: blues più allegro.': 'Major pentatonic with the ♭3 sliding into the 3: a happier blues.',
        'Minore con la sesta maggiore, meno cupa. Funk, jazz e rock anni \'70.': 'Minor with a major sixth, less dark. Funk, jazz and \'70s rock.',
        'Minore con la seconda abbassata: scura e tesa, tra flamenco e metal.': 'Minor with a lowered second: dark and tense, between flamenco and metal.',
        'Maggiore con la quarta alzata: sognante, da colonna sonora.': 'Major with a raised fourth: dreamy, like a film score.',
        'Maggiore con la settima abbassata: il suono del rock e degli accordi di settima.': 'Major with a lowered seventh: the sound of rock and of seventh chords.',
        'La più instabile: la quinta è diminuita, quindi manca l\'appoggio verde.': 'The most unstable: the fifth is diminished, so the green resting point is missing.',
        'Frigia con la terza maggiore. Flamenco, klezmer, musica mediorientale.': 'Phrygian with a major third. Flamenco, klezmer, Middle Eastern music.',
        'Due salti larghi che si sentono subito. È detta anche scala araba: è quella di "Misirlou".': 'Two wide leaps you hear right away. Also called the Arabic scale: it is the one in "Misirlou".',
        'Minore armonica con la quarta alzata: drammatica, legata alla musica gitana.': 'Harmonic minor with a raised fourth: dramatic, linked to Romani music.',
        'Dorica con la quarta alzata: Balcani e klezmer.': 'Dorian with a raised fourth: the Balkans and klezmer.',
        'Minore armonica con la seconda abbassata: teatrale, da opera.': 'Harmonic minor with a lowered second: theatrical, operatic.',
        'Molto tesa, senza quinta giusta. Dà un colore mediorientale.': 'Very tense, with no perfect fifth. It adds a Middle Eastern color.',
        'Cinque note senza la terza: né allegra né triste, sospesa.': 'Five notes without the third: neither happy nor sad, suspended.',
        'Cinque note, dall\'accordatura del koto. Delicata e malinconica.': 'Five notes, from the tuning of the koto. Delicate and melancholic.',
        'Come la Hirajoshi ma con la sesta maggiore: più luminosa.': 'Like Hirajoshi but with a major sixth: brighter.',
        'Cinque note senza la terza, misteriosa.': 'Five notes without the third, mysterious.',
        'La più inquieta tra le giapponesi: niente terza né quinta giusta.': 'The most restless of the Japanese scales: no third and no perfect fifth.',
        'Imita il gamelan indonesiano, che in realtà ha un\'intonazione tutta sua.': 'It imitates the Indonesian gamelan, which actually has a tuning all its own.',
        'Usata da Giuseppe Verdi nell\'Ave Maria dei "Quattro pezzi sacri". Strana per scelta.': 'Used by Giuseppe Verdi in the Ave Maria of the "Quattro pezzi sacri". Strange by design.',
        'Tutti toni interi: galleggia senza mai riposare, come nei sogni dei film.': 'All whole steps: it floats without ever resting, like dreams in films.',
        'Alterna un tono e un semitono. Sta sugli accordi diminuiti.': 'Alternates a whole step and a half step. Fits diminished chords.',
        'Alterna un semitono e un tono. Sta sugli accordi di settima, nel jazz.': 'Alternates a half step and a whole step. Fits seventh chords, in jazz.',
        'Alterna salti di tre semitoni e di uno: moderna e spigolosa.': 'Alternates leaps of three half steps and one: modern and angular.',
        'Tutte e dodici le note. Serve per la tecnica e per i passaggi.': 'All twelve notes. Useful for technique and for passing notes.',
        /* guida */
        'I colori': 'The colors', 'Tonica.': 'Root.', 'È la nota di casa: dà il nome alla scala, che parte e finisce lì.': 'The home note: it gives the scale its name, and the scale starts and ends there.',
        'Terza.': 'Third.', 'Decide il carattere: maggiore (3) suona allegra, minore (♭3) malinconica.': 'It sets the mood: major (3) sounds happy, minor (♭3) melancholic.',
        'Quinta.': 'Fifth.', 'La più stabile dopo la tonica: un appoggio sicuro.': 'The most stable after the root: a safe resting point.',
        'Nota caratteristica.': 'Characteristic note.', 'Quella che dà alla scala il suo sapore. Nella maggiore e in altre scale semplici non c\'è.': 'The one that gives the scale its flavor. The major scale and other simple ones don\'t have it.',
        'Note di passaggio.': 'Passing notes.', 'Servono per andare da un appoggio all\'altro.': 'They take you from one resting point to the next.',
        'Dove non c\'è un pallino, la nota è fuori dalla scala.': 'Where there is no dot, the note is outside the scale.', 'Mentre ascolti, la nota che suona si illumina.': 'While you listen, the note being played lights up.',
        'Come si legge': 'How to read it',
        'Le note della scala sono poche, ma ognuna si trova in più punti del manico: per questo i pallini sono tanti. Non vanno suonati tutti, basta un percorso.': 'A scale has only a few notes, but each one is found in several places on the neck: that is why there are so many dots. You don\'t play them all, one path is enough.',
        'Parti da una tonica bianca su una corda grave e sali: prima le note della stessa corda, poi la corda accanto, restando con la mano entro quattro o cinque tasti, fino alla tonica successiva.': 'Start from a white root on a low string and go up: first the notes on the same string, then the next string, keeping your hand within four or five frets, until you reach the next root.',
        'I numeri sotto il nome della scala sono i': 'The numbers under the scale name are the', 'gradi': 'degrees', ': la distanza dalla tonica. ♭ vuol dire un tasto più in basso, ♯ uno più in alto rispetto alla scala maggiore.': ': the distance from the root. ♭ means one fret lower, ♯ one fret higher than in the major scale.',
        'Come esercitarsi': 'How to practice', '1. Tocca Ascolta e segui le note che si accendono.': '1. Tap Listen and follow the notes as they light up.',
        '2. Suona la scala salendo e scendendo, piano e a tempo col metronomo.': '2. Play the scale up and down, slowly and in time with the metronome.',
        '3. Improvvisa con tutte le note, ma fermati solo su bianco, arancione e verde: sentirai che lì la frase riposa.': '3. Improvise with all the notes, but stop only on white, orange and green: you will hear the phrase come to rest there.',
        '4. Poi prova a fermarti sul viola: è il colore della scala.': '4. Then try stopping on purple: it is the color of the scale.',
        'Per cambiare tonica basta spostare la stessa forma lungo il manico, se non usa corde a vuoto.': 'To change the root, just move the same shape along the neck, as long as it uses no open strings.',
        /* Setup */
        'Lingua': 'Language', 'Strumento': 'Instrument', 'La di riferimento': 'Reference A', 'Abbassa di 1 Hz': 'Lower by 1 Hz', 'Alza di 1 Hz': 'Raise by 1 Hz', 'Accordatura': 'Tuning', 'Personalizzate': 'Custom', 'Nuova accordatura': 'New tuning', 'Nome': 'Name', 'Salva': 'Save',
        'Accordi e Scale': 'Chords and Scales', 'Manico per mancini': 'Left-handed neck', 'Suono del metronomo': 'Metronome sound', 'Installa bald tuna': 'Install bald tuna', 'Installa': 'Install', 'Versione e crediti': 'Version and credits', 'Confezionato da': 'Canned by',
        'Suoni (licenza CC0): Martin HD28, Jeff Learman, Baldo Fabio Scotti, Black And Blue Basses, Karoryfer Samples, Spanish classical guitar, FreePats.': 'Sounds (CC0 license): Martin HD28, Jeff Learman, Baldo Fabio Scotti, Black And Blue Basses, Karoryfer Samples, Spanish classical guitar, FreePats.',
        'Modifica': 'Edit', 'Elimina': 'Delete', 'Conferma': 'Confirm', 'Abbassa la corda': 'Lower string', 'Alza la corda': 'Raise string', 'Scrivi un nome.': 'Enter a name.', 'Il dispositivo non riesce a salvare.': 'The device cannot save.',
        /* strumenti e accordature */
        'Chitarra 6': 'Guitar 6', 'Chitarra 7': 'Guitar 7', 'Chitarra 8': 'Guitar 8', 'Basso 4': 'Bass 4', 'Basso 5': 'Bass 5', 'Basso 6': 'Bass 6',
        'Standard abbassate': 'Lowered standard', 'Aperte e modali': 'Open and modal', 'Sol acuto': 'High G', 'Sol grave': 'Low G', 'Baritono': 'Baritone', 'In Re': 'In D', '½ tono sotto': '½ step down', '1 tono sotto': '1 step down', '1 tono e ½ sotto': '1½ steps down', '2 toni sotto': '2 steps down'
    };
    function leggi() { var v = null; try { v = localStorage.getItem(KEY); } catch (e) {} return v === 'en' ? 'en' : 'it'; }
    var L = leggi();
    function t(s) { return L === 'en' && Object.prototype.hasOwnProperty.call(EN, s) ? EN[s] : s; }
    /* traduce le scritte gia' nella pagina (testi, aria-label), tenendo gli spazi intorno */
    function pagina(e) {
        if (L !== 'en') return;
        var g = d.createTreeWalker(e, NodeFilter.SHOW_TEXT), n;
        while ((n = g.nextNode())) if (!/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) {
            var p = n.data.trim().replace(/\s+/g, ' '), q = t(p);
            if (p && q !== p) n.data = (/^\s/.test(n.data) && q[0] !== ':' ? ' ' : '') + q + (/\s$/.test(n.data) ? ' ' : '');
        }
        e.querySelectorAll('[aria-label]').forEach(function (x) { x.setAttribute('aria-label', t(x.getAttribute('aria-label'))); });
    }
    /* nota con i due nomi: p = quello in grande, s = quello piccolo (italiano: Do e C; inglese: C e Do). ott: ottava, sempre accanto alla lettera */
    function nota(n, ott) { var e = n.en + (ott === undefined ? '' : ott); n.p = L === 'en' ? e : n.it; n.s = L === 'en' ? n.it : e; return n; }
    w.TunaLingua = {
        t: t, nota: nota, lingua: L,
        cambia: function (v) { if (v === L) return; try { localStorage.setItem(KEY, v); } catch (e) {} if (leggi() === v) { App.riapriSetup(); location.reload(); } }
    };
    d.documentElement.lang = L;
    pagina(d.body);
    /* pagina ripresa dalla memoria del browser dopo un cambio di lingua: si ricarica */
    w.addEventListener('pageshow', function (e) { if (e.persisted && leggi() !== L) location.reload(); });
    App.t = t;                               /* avvisi di js/base.js */
})(window, document);

/* ---------- schede di baldtuna.html ----------
   TunaScheda(nome, entra, esce)   "entra" si esegue quando la scheda compare, "esce" quando sparisce ('tuner', 'metronomo', 'accordi', 'scale', 'setup')
   TunaScheda.ora                  scheda visibile; vuoto durante il cambio
   TunaScheda.entra(nome) e TunaScheda.esci() li usa js/tunaschede.js */
(function (w) {
    'use strict';
    var elenco = [];
    function tutte(nome, cosa) { elenco.forEach(function (x) { if (x.nome === nome && x[cosa]) x[cosa](); }); }
    var S = w.TunaScheda = function (nome, entra, esce) { elenco.push({ nome: nome, entra: entra, esce: esce }); };
    S.ora = '';
    S.entra = function (nome) { S.ora = nome; tutte(nome, 'entra'); };
    S.esci = function () { var n = S.ora; S.ora = ''; if (n) tutte(n, 'esce'); };
})(window);

/* ---------- Tutorial e spiegazioni: ritorno all'app ----------
   I collegamenti con data-vai aprono una scheda di baldtuna.html (0 = Tuner, 1, 2, 3) o il Setup ("setup"): si lascia scritto quale.
   Si ascolta su window, prima degli altri script della pagina */
(function (w, d) {
    'use strict';
    w.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[data-vai]'); if (!a) return;
        try {
            sessionStorage.removeItem(CONFIG.id + '/vai'); sessionStorage.removeItem(CONFIG.id + '/setup');
            if (a.dataset.vai === 'setup') sessionStorage.setItem(CONFIG.id + '/setup', '1'); else sessionStorage.setItem(CONFIG.id + '/vai', a.dataset.vai);
        } catch (er) {}
    }, true);
    /* si torna alla pagina da cui si e' arrivati, oppure la nuova pagina prende il posto di questa nella cronologia.
       Cosi' l'avviso "Vuoi chiudere ...?" (js/base.js) compare solo all'ultimo indietro */
    if (d.body.dataset.scheda !== 'guida') return;
    function pulito(u) { return String(u || '').split(/[?#]/)[0]; }
    function prima() {
        var n = w.navigation; if (!n || !n.entries || !n.currentEntry) return pulito(d.referrer);
        var i = n.currentEntry.index; return i > 0 ? pulito(n.entries()[i - 1].url) : '';
    }
    d.addEventListener('click', function (e) {
        var a = e.target.closest('a[href]'); if (!a) return;
        e.preventDefault();
        var ms = App.durata();
        d.body.classList.add('fade-out');
        setTimeout(function () { if (prima() === pulito(a.href)) history.back(); else location.replace(a.href); }, ms);
    }, true);
    w.addEventListener('pageshow', function (e) { if (e.persisted) d.body.classList.remove('fade-out'); });
})(window, document);

/* ---------- strumento in uso, menu, uscita ---------- */
(function (d) {
    'use strict';
    /* strumento e accordatura in uso, scritti nella riga in alto della scheda, i (si cambiano in Setup); restituisce l'accordatura */
    window.TunaInfo = function (i) {
        var T = window.TunaData, acc = T.attuale();
        i.innerHTML = '<b></b><span></span>'; i.firstChild.textContent = T.strumento().nome + ' · ' + acc.nome; i.lastChild.textContent = T.lettere(acc);
        return acc;
    };
    /* menu dell'accordatura (Setup): riempie #accSel, #accNome, #accNote con quella scelta e la restituisce */
    window.TunaMenu = function () {
        var T = window.TunaData, acc = T.attuale(), sel = d.getElementById('accSel'), g = {};
        sel.innerHTML = '';
        T.elenco().forEach(function (x) {
            if (!g[x.gruppo]) { g[x.gruppo] = d.createElement('optgroup'); g[x.gruppo].label = x.gruppo; sel.appendChild(g[x.gruppo]); }
            g[x.gruppo].appendChild(new Option(x.nome + ' (' + T.lettere(x) + ')', x.id, false, x.id === acc.id));
        });
        d.getElementById('accNome').textContent = acc.nome; d.getElementById('accNote').textContent = '(' + T.lettere(acc) + ')';
        return acc;
    };

    /* uscendo verso un'altra pagina le misure si bloccano in pixel: se il telefono ridimensiona la finestra durante la
       dissolvenza (barre di sistema), la pagina che sparisce non si sposta. Tornando indietro si sbloccano */
    var b = d.body, barra = d.querySelector('.barra');
    d.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a) return;
        var r = barra.getBoundingClientRect(), h = b.getBoundingClientRect();
        if (r.height > r.width) barra.style.height = r.height + 'px'; else b.style.setProperty('--tn-barra', r.height + 'px');      /* barra a sinistra o in basso */
        b.style.width = h.width + 'px'; b.style.height = h.height + 'px';
        barra.style.top = r.top + 'px'; barra.style.bottom = 'auto';
    }, true);
    window.addEventListener('pageshow', function (e) {
        if (!e.persisted) return;
        b.style.removeProperty('--tn-barra'); b.style.width = b.style.height = ''; barra.style.top = barra.style.bottom = barra.style.height = '';
    });
})(document);
