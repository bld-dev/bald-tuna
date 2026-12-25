/* config.js - dati di bald tuna, letti dalle pagine (js/base.js) e dal service worker (sw.js).

   NUOVA VERSIONE: cambiare il numero qui e in tutti i "?v=" delle pagine (cerca e sostituisci 1.00.048 in tutta la cartella).
   Il numero in fondo allo splash e nel Setup si aggiorna da solo. */
self.CONFIG = {
    id: 'baldtuna',                 /* nome della copia salvata per l'uso senza rete */
    nome: 'Bald Tuna',               /* nome negli avvisi e nell'installazione */
    versione: '1.00.048',
    /* pagine in cui l'ultimo "indietro" chiede "Vuoi chiudere Bald Tuna?" */
    pagine: [
        'splashtuna.html',
        'baldtuna.html',
        'metrotuna.html',
        'accordituna.html',
        'scaletuna.html',
        'guidatuna.html',
        'settuna.html'
    ]
};
