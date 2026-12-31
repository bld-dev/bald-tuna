/* manualetuna.js - TESTI del manuale di bald tuna (presentazione e istruzioni). La pagina manualetuna.html li mostra e basta:
   per aggiornare il manuale si modifica solo questo file.

   COME SI AGGIORNA
   - Ogni testo e' una coppia: [`italiano`, `inglese`]. La lingua e' quella scelta nel Setup.
   - Quando cambia una funzione: si cerca la sua voce nella sezione e si riscrive la coppia.
   - Funzione nuova: si aggiunge una riga { nome, testo } nella sezione giusta. Funzione tolta: si cancella la sua riga.
   - Sezione nuova: si copia un blocco { titolo, righe } intero. L'indice in cima alla pagina si aggiorna da solo.
   - Alla fine si cambia il numero di versione dell'app, come scritto in js/config.js.

   TIPI DI RIGA
     { testo: [it, en] }                          paragrafo
     { sotto: [it, en] }                          titoletto
     { nome: [it, en], testo: [it, en] }          comando con la sua spiegazione; "icona" (facoltativa) = disegno del pulsante
     { passi: [it, en], lista: [[it, en], ...] }  istruzioni numerate
     { vai: 'pagina.html', testo: [it, en] }      pulsante verso un'altra pagina dell'app
   Nei testi si puo' usare <b>...</b> per i nomi dei pulsanti. */
window.MANUALE = {
    tool: 'bald tuna',
    versione: '1.00.057',

    presentazione: {
        titolo: [`Accorda, tieni il tempo, trova accordi e scale.<br>Raise the roof!`, `Tune up, keep time, find chords and scales.<br>Raise the roof!`],
        testo: [
            [`<b>bald tuna</b> è l'accordatore (tuner) per chitarra, basso e ukulele che c'era già e di cui nessuno sentiva la mancanza ma con l'aggiunta di metronomo, accordi e scale.<br>Un coltellino svizzero per musicisti.`,
             `<b>bald tuna</b> is the tuner for guitar, bass and ukulele that was already there and that nobody was missing, but with a metronome, chords and scales added.<br>A Swiss Army knife for musicians.`]
        ],
        punti: [
            [`<b>Tuner</b> Suoni una corda e la riconosce da solo.`, `<b>Tuner</b> Play a string and it recognizes it by itself.`],
            [`<b>Metronomo</b> Da 30 a 300 BPM, con gli accenti dove vuoi.`, `<b>Metronome</b> From 30 to 300 BPM, with accents wherever you want.`],
            [`<b>Accordi</b> 29 tipi, calcolati sulla tua accordatura.<br>Riconosci l'accordo partendo dalle singole note.`, `<b>Chords</b> 29 types, worked out on your tuning.<br>Identify a chord starting from its single notes.`],
            [`<b>Scale</b> 31 scale sul manico, dalla maggiore alle esotiche.`, `<b>Scales</b> 31 scales on the neck, from major to exotic.`],
            [`<b>Strumenti</b> Chitarra a 6, 7 e 8 corde, basso a 4, 5 e 6, ukulele.`, `<b>Instruments</b> 6, 7 and 8-string guitar, 4, 5 and 6-string bass, ukulele.`]
        ]
    },

    sezioni: [
        {
            titolo: [`Per iniziare`, `Getting started`],
            righe: [
                { passi: [`La prima volta`, `The first time`], lista: [
                    [`Apri il Setup con la rotella delle impostazioni e scegli lo strumento.`, `Open Setup with the settings gear and choose your instrument.`],
                    [`Sempre in Setup, scegli l'accordatura. Se non la cambi, vale quella standard (Sol acuto per l'ukulele).`, `Still in Setup, choose the tuning. If you leave it, the standard one is used (High G for ukulele).`],
                    [`Torna al Tuner e, quando il dispositivo lo chiede, permetti l'uso del microfono.`, `Go back to the Tuner and, when the device asks, allow the microphone.`],
                    [`Suona una corda.`, `Play a string.`]
                ] },
                { nome: [`Le schede`, `The tabs`], testo: [`Tuner, Metronomo, Accordi e Scale si aprono dalla barra: in basso con il dispositivo in verticale, a sinistra in orizzontale. In verticale cambi scheda anche scorrendo col dito verso sinistra o verso destra; dopo l'ultima si torna alla prima.`, `Tuner, Metronome, Chords and Scales open from the bar: at the bottom in portrait, on the left in landscape. In portrait you can also change tab by swiping left or right; after the last one you are back at the first.`] },
                { nome: [`Indietro`, `Back`], testo: [`Chiude quello che è aperto, per esempio il Setup o una finestra di scelta. Se non c'è niente da chiudere, chiede conferma prima di uscire dall'app.`, `Closes whatever is open, such as Setup or a selection window. If there is nothing to close, it asks before leaving the app.`] },
                { nome: [`I nomi delle note`, `Note names`], testo: [`Compaiono sempre in tutti e due i modi. In italiano è grande il nome (La) e piccola la lettera (A), in inglese il contrario. Il numero vicino alla lettera è l'ottava.`, `They always appear both ways. In English the letter is large (A) and the Italian name small (La), in Italian the other way round. The number next to the letter is the octave.`] }
            ]
        },
        {
            titolo: [`Tuner`, `Tuner`],
            righe: [
                { testo: [`Il microfono è acceso solo mentre questa scheda è aperta e visibile. Non c'è niente da avviare.`, `The microphone is on only while this tab is open and visible. There is nothing to start.`] },
                { passi: [`Accordare`, `Tuning up`], lista: [
                    [`Suona una corda alla volta e lasciala vibrare. La sua chiave si illumina sulla paletta.`, `Play one string at a time and let it ring. Its peg lights up on the headstock.`],
                    [`Guarda la lancetta: a sinistra la corda è calante, quindi tendila. A destra è crescente, quindi allentala.`, `Watch the needle: on the left the string is flat, so tighten it. On the right it is sharp, so loosen it.`],
                    [`Quando la lancetta è al centro e tutto diventa verde, la corda è intonata.`, `When the needle is centered and everything turns green, the string is in tune.`]
                ] },
                { nome: [`La scala`, `The dial`], testo: [`Indica i centesimi: 100 sono un semitono, cioè un tasto. Vicino al centro la lancetta si muove di più, per la regolazione fine. La corda è intonata entro 5 centesimi. Sotto la nota leggi la frequenza in Hz.`, `It shows cents: 100 make a half step, that is one fret. Near the center the needle moves more, for fine tuning. The string is in tune within 5 cents. Below the note you can read the frequency in Hz.`] },
                { nome: [`Tocca una chiave`, `Tap a peg`], testo: [`Senti la nota giusta e da quel momento viene cercata solo quella corda. Serve quando una corda è molto lontana dalla sua nota, per esempio appena montata.`, `You hear the correct note and from then on only that string is searched for. Useful when a string is far from its note, for example when it has just been fitted.`] },
                { nome: [`Auto`, `Auto`], testo: [`Compare dopo aver toccato una chiave. Toccalo per tornare al riconoscimento automatico.`, `Appears after you tap a peg. Tap it to go back to automatic recognition.`] },
                { nome: [`Ottave sopra`, `Higher octaves`], testo: [`Anche la stessa nota una o più ottave sopra viene letta come quella corda.`, `The same note one or more octaves higher is also read as that string.`] },
                { sotto: [`Se non sente niente`, `If it hears nothing`] },
                { nome: [`Microfono bloccato`, `Microphone blocked`], testo: [`Permettilo nelle impostazioni del sito, poi tocca l'avviso sullo schermo.`, `Allow it in the site settings, then tap the message on the screen.`] },
                { nome: [`Microfono occupato`, `Microphone in use`], testo: [`Chiudi l'altra app che lo sta usando, poi tocca l'avviso.`, `Close the other app that is using it, then tap the message.`] },
                { nome: [`"Tocca lo schermo per iniziare"`, `"Tap the screen to start"`], testo: [`Alcuni dispositivi accendono l'audio solo dopo un tocco. Basta toccare un punto qualsiasi.`, `Some devices only turn audio on after a tap. Tap anywhere.`] }
            ]
        },
        {
            titolo: [`Metronomo`, `Metronome`],
            righe: [
                { nome: [`Rotella dei BPM`, `BPM wheel`], testo: [`Girala col dito per cambiare velocità, da 30 a 300 BPM. Un giro completo vale 60 BPM. Sulla rotella lo swipe non cambia scheda.`, `Turn it with your finger to change speed, from 30 to 300 BPM. A full turn is 60 BPM. Swiping on the wheel does not change tab.`] },
                { nome: [`Tap`, `Tap`], testo: [`Batti a tempo al centro della rotella: i BPM si impostano da soli. Bastano due tocchi, con qualcuno in più il valore è più preciso. Dopo due secondi e mezzo di pausa si ricomincia a contare.`, `Tap in time at the center of the wheel: the BPM set themselves. Two taps are enough, a few more give a more precise value. After a pause of two and a half seconds it starts counting again.`] },
                { nome: [`I quadrati`, `The squares`], testo: [`Ognuno è un battito e si illumina quando suona. Toccalo per mettere o togliere l'accento: puoi averne più di uno, o nessuno. All'inizio è accentato solo il primo. Gli accenti vengono ricordati per ogni tempo.`, `Each one is a beat and lights up when it sounds. Tap it to add or remove the accent: you can have more than one, or none. At first only the first beat is accented. Accents are remembered for each time signature.`] },
                { nome: [`Tempo`, `Time signature`], testo: [`Il pulsante con i due numeri grandi. Scegli tra 2/4, 3/4, 4/4, 5/4, 6/8, 7/8, 9/8 e 12/8, oppure componi un tempo libero: da 1 a 16 battiti, con figura 2, 4, 8 o 16. Poi tocca <b>Usa</b>.`, `The button with two large numbers. Choose 2/4, 3/4, 4/4, 5/4, 6/8, 7/8, 9/8 or 12/8, or build a custom one: from 1 to 16 beats, with note value 2, 4, 8 or 16. Then tap <b>Use</b>.`] },
                { nome: [`BPM nei tempi in ottavi`, `BPM in eighth-note times`], testo: [`I BPM contano sempre i quadrati. In 6/8, quindi, contano gli ottavi.`, `BPM always count the squares. So in 6/8 they count eighth notes.`] },
                { nome: [`Avvia e Ferma`, `Start and Stop`], testo: [`Il metronomo si ferma anche cambiando scheda o app. Mentre suona lo schermo resta acceso, se il dispositivo lo permette.`, `The metronome also stops when you change tab or app. While it plays the screen stays on, if the device allows it.`] },
                { nome: [`Suono`, `Sound`], testo: [`Si sceglie in Setup: Legnetto, Bip, Campanaccio o Charleston.`, `Chosen in Setup: Woodblock, Beep, Cowbell or Hi-hat.`] }
            ]
        },
        {
            titolo: [`Accordi`, `Chords`],
            righe: [
                { passi: [`Trovare un accordo`, `Finding a chord`], lista: [
                    [`Tocca il pulsante con il nome della nota e scegli quella che vuoi.`, `Tap the button with the note name and choose the one you want.`],
                    [`Tocca <b>Tipo</b> e scegli il tipo: maggiore, minore, settima e così via.`, `Tap <b>Type</b> and choose the type: major, minor, seventh and so on.`],
                    [`Scorri il manico col dito per vedere le altre posizioni, dalla più comoda alla più scomoda. Qui lo swipe non cambia scheda. In alto a destra c'è il conteggio, per esempio 2/7.`, `Swipe the neck to see the other positions, from the easiest to the hardest. Here swiping does not change tab. The count is at the top right, for example 2/7.`]
                ] },
                { sotto: [`Leggere il disegno`, `Reading the diagram`] },
                { nome: [`Numeri nei pallini`, `Numbers in the dots`], testo: [`Il dito da usare: 1 indice, 2 medio, 3 anulare, 4 mignolo. Una barra lunga è il barrè.`, `The finger to use: 1 index, 2 middle, 3 ring, 4 little finger. A long bar is a barre.`] },
                { nome: [`Cerchio e X`, `Circle and X`], testo: [`Sopra il manico, il cerchio è una corda a vuoto e la X una corda da non suonare. Il cerchio più marcato è la tonica.`, `Above the neck, a circle is an open string and an X is a string not to play. The bolder circle is the root.`] },
                { nome: [`Note sotto le corde`, `Notes below the strings`], testo: [`Sono le note che stai suonando, corda per corda.`, `The notes you are playing, string by string.`] },
                { nome: [`"senza 5"`, `"without 5"`], testo: [`In quella posizione manca il grado indicato. Succede quando le note sono più delle dita o delle corde: l'accordo si riconosce lo stesso.`, `That position leaves out the degree shown. It happens when there are more notes than fingers or strings: the chord is still recognizable.`] },
                { nome: [`Do/Mi`, `C/E`], testo: [`Dopo la barra c'è la nota più grave, quando non è la tonica.`, `After the slash is the lowest note, when it is not the root.`] },
                { sotto: [`Ascoltare`, `Listening`] },
                { nome: [`Pennata e Arpeggio`, `Strum and Arpeggio`], testo: [`Pennata suona le corde quasi insieme, Arpeggio una dopo l'altra. Toccando una sola corda sul manico senti solo quella.`, `Strum plays the strings almost together, Arpeggio one after the other. Tap a single string on the neck to hear just that one.`] },
                { sotto: [`Cerca: che accordo è?`, `Find: which chord is it?`] },
                { passi: [`Dalle dita al nome`, `From fingers to name`], lista: [
                    [`Accendi <b>Cerca</b>: compare il manico intero, fino al 15° tasto.`, `Turn on <b>Find</b>: the whole neck appears, up to the 15th fret.`],
                    [`Tocca i tasti che stai premendo. Toccando di nuovo lo stesso tasto lo togli.`, `Tap the frets you are pressing. Tap the same fret again to remove it.`],
                    [`Tocca sopra il capotasto per rendere una corda a vuoto o muta.`, `Tap above the nut to make a string open or muted.`],
                    [`In alto leggi il nome dell'accordo. Se può chiamarsi in altri modi, li trovi sotto dopo "anche".`, `The chord name appears at the top. If it can have other names, they are listed below after "also".`]
                ] },
                { nome: [`Azzera`, `Clear`], testo: [`Toglie tutte le dita dal manico. Per tornare agli accordi spegni <b>Cerca</b>.`, `Removes all the fingers from the neck. To go back to chords, turn <b>Find</b> off.`] }
            ]
        },
        {
            titolo: [`Scale`, `Scales`],
            righe: [
                { testo: [`Scegli la tonica e la scala con i primi due pulsanti: sul manico compaiono tutte le note della scala, fino al 15° tasto. In verticale il manico si scorre col dito.`, `Choose the root and the scale with the first two buttons: all the notes of the scale appear on the neck, up to the 15th fret. In portrait, scroll the neck with your finger.`] },
                { nome: [`I colori`, `The colors`], testo: [`Bianco la tonica, arancione la terza, verde la quinta, viola la nota caratteristica. Le note scure sono di passaggio.`, `White is the root, orange the third, green the fifth, purple the characteristic note. The dark ones are passing notes.`] },
                { nome: [`Ascolta`, `Listen`], testo: [`Suona la scala in salita, dalla tonica a quella dell'ottava sopra. Le note si illuminano sul manico mentre suonano.`, `Plays the scale going up, from the root to the one an octave above. The notes light up on the neck as they play.`] },
                { nome: [`Tocca il manico`, `Tap the neck`], testo: [`Senti la nota di quel punto, anche se è fuori dalla scala.`, `You hear the note at that spot, even if it is outside the scale.`] },
                { nome: [`Metronomo`, `Metronome`], testo: [`Avvia il metronomo senza cambiare scheda, con i BPM, il tempo, gli accenti e il suono già scelti. Il pulsante lampeggia bianco sugli accenti e azzurro sugli altri battiti.`, `Starts the metronome without changing tab, with the BPM, time signature, accents and sound already chosen. The button flashes white on accents and light blue on the other beats.`] },
                { testo: [`Il pulsante <b>?</b> della scheda spiega come leggere e studiare le scale, e le descrive una per una.`, `The <b>?</b> button in this tab explains how to read and practice scales, and describes them one by one.`] },
                { vai: 'guidatuna.html', testo: [`Apri le spiegazioni delle scale`, `Open the scale explanations`] }
            ]
        },
        {
            titolo: [`Setup`, `Setup`],
            righe: [
                { testo: [`Si apre dalla rotella delle impostazioni; toccandola di nuovo si chiude. Ogni scelta vale subito e resta salvata.`, `Opens from the settings gear; tap it again to close. Every choice applies at once and is saved.`] },
                { nome: [`Installa`, `Install`], testo: [`Mette <b>bald tuna</b> tra le app del dispositivo. Compare solo se l'hai aperto nel browser da baldofabioscotti.it. Su iPhone usa Condividi, poi Aggiungi alla schermata Home.`, `Adds <b>bald tuna</b> to the device's apps. It appears only if you opened it in the browser from baldofabioscotti.it. On iPhone use Share, then Add to Home Screen.`] },
                { nome: [`Tutorial`, `Tutorial`], testo: [`Apre queste pagine.`, `Opens these pages.`] },
                { nome: [`Strumento`, `Instrument`], testo: [`Chitarra a 6, 7 o 8 corde, basso a 4, 5 o 6 corde, ukulele. Per ogni strumento viene ricordata la sua accordatura.`, `6, 7 or 8-string guitar, 4, 5 or 6-string bass, ukulele. Each instrument remembers its own tuning.`] },
                { nome: [`La di riferimento`, `Reference A`], testo: [`Di solito 440 Hz. Cambialo, da 430 a 450, solo per suonare con strumenti accordati diversamente. Il pulsante <b>440 Hz</b> riporta al valore normale.`, `Usually 440 Hz. Change it, from 430 to 450, only to play with instruments tuned differently. The <b>440 Hz</b> button restores the normal value.`] },
                { nome: [`Accordatura`, `Tuning`], testo: [`Standard, Drop e standard abbassate. Per la chitarra a 6 corde anche aperte e modali: Open G, Open D, Open E, Open C e DADGAD. Per l'ukulele Sol acuto, Sol grave, baritono e in Re.`, `Standard, Drop and lowered standard. For 6-string guitar also open and modal: Open G, Open D, Open E, Open C and DADGAD. For ukulele High G, Low G, baritone and in D.`] },
                { passi: [`Creare un'accordatura`, `Creating a tuning`], lista: [
                    [`Tocca <b>Nuova accordatura</b>: si parte da quella in uso.`, `Tap <b>New tuning</b>: it starts from the one in use.`],
                    [`Scrivi un nome e regola ogni corda con − e +, un semitono alla volta. Si può scendere di 12 semitoni e salire di 5 rispetto alla standard.`, `Enter a name and adjust each string with − and +, a half step at a time. You can go down 12 half steps and up 5 from standard.`],
                    [`Tocca <b>Salva</b>: l'accordatura è subito in uso.`, `Tap <b>Save</b>: the tuning is in use right away.`]
                ] },
                { nome: [`Modifica ed Elimina`, `Edit and Delete`], testo: [`Compaiono sotto ogni accordatura creata da te. Per eliminare serve un secondo tocco su <b>Conferma</b>, entro tre secondi.`, `They appear under each tuning you created. To delete, tap again on <b>Confirm</b> within three seconds.`] },
                { nome: [`Suono del metronomo`, `Metronome sound`], testo: [`Toccandone uno lo scegli e lo ascolti.`, `Tap one to choose it and hear it.`] },
                { nome: [`Manico per mancini`, `Left-handed neck`], testo: [`Rovescia il manico in Accordi e Scale.`, `Flips the neck in Chords and Scales.`] },
                { nome: [`Lingua`, `Language`], testo: [`Italiano o inglese.`, `Italian or English.`] }
            ]
        }
    ]
};
