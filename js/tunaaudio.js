/* tunaaudio.js - audio di bald tuna: microfono, riconoscimento dell'altezza, nota di riferimento.
   Il suono del microfono viene solo analizzato al momento: niente viene registrato.
   Le note di riferimento sono registrazioni vere (cartella snd/, licenza CC0, fonti in settuna.html).

   COME SI TROVA LA NOTA (cerca): quanto il suono assomiglia a se stesso spostato nel tempo (autocorrelazione
   normalizzata). Lo spostamento migliore e' il periodo della corda. Funziona anche quando il telefono non sente
   la fondamentale (bassi): le armoniche hanno lo stesso periodo.
     1. ricerca veloce sul suono ridotto di 4 volte, da F_MIN a F_MAX
     2. misura fine sul suono pieno, su piu' periodi insieme (errore diviso per il numero di periodi)

   CON RUMORE INTORNO (Rumore): se cosi' non si trova una nota pulita si guarda lo spettro del suono. Una nota e' una
   fila di righe (fondamentale e armoniche) che spunta sopra il rumore anche quando il rumore e' forte.
     - rumore di fondo = livello delle frequenze vicine e, per i ronzii continui (motori, ventole), cio' che e'
       rimasto sempre presente negli ultimi secondi
     - si sceglie la nota con la fila di righe piu' alta; vale solo se piu' letture di seguito sono d'accordo */
(function (w) {
    'use strict';
    var N = 8192;                   /* campioni analizzati: circa 0,17 s */
    var F_MIN = 20, F_MAX = 1100;   /* Hz */
    var LIVELLO = 0.0025;           /* volume minimo (0-1) */
    var CHIAREZZA = 0.88;           /* quanto deve essere netta la nota (0-1) */
    var PICCO = 0.94;               /* primo picco accettato rispetto al migliore: piu' basso = rischio di ottava sopra */
    var DURATA = 2.6;               /* secondi della pizzicata di riserva (senza registrazioni) */

    var ctx = null, flusso = null, sorgente = null, analisi = null, dati = null, turno = 0, mutoFino = 0, voce = null;
    var RID = 4, FIR = (function () {       /* filtro prima di ridurre il suono */
        var n = 24, f = [], s = 0, i;
        for (i = 0; i < n; i++) {
            var x = i - (n - 1) / 2, h = Math.sin(Math.PI * x * 0.2) / (Math.PI * x) * (0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / n));
            f.push(h); s += h;
        }
        return f.map(function (v) { return v / s; });
    })();

    /* somiglianza del suono con se stesso spostato di t campioni, su una finestra di W campioni */
    function simile(x, W, t) {
        var r = 0, m = 0;
        for (var j = 0; j < W; j++) { var p = x[j], q = x[j + t]; r += p * q; m += p * p + q * q; }
        return m > 0 ? 2 * r / m : 0;
    }
    function vertice(a, b, c) { var d = a - 2 * b + c; return d < 0 ? Math.max(-0.5, Math.min(0.5, 0.5 * (a - c) / d)) : 0; }

    /* picco vicino a t0 (entro +-R), con posizione tra un campione e l'altro */
    function fine(x, t0, R) {
        var a = Math.max(2, Math.round(t0) - R), b = Math.round(t0) + R, W = x.length - b - 2, v = [], best = -2, bi = 0;
        if (W < 512) return null;
        for (var t = a - 1; t <= b + 1; t++) v.push(simile(x, W, t));
        for (var i = 1; i < v.length - 1; i++) if (v[i] > best) { best = v[i]; bi = i; }
        return { t: a - 1 + bi + vertice(v[bi - 1], v[bi], v[bi + 1]), c: best };
    }

    /* restituisce { hz, chiaro } oppure null */
    function cerca(x, sr) {
        var n = x.length, i, j, media = 0, e = 0;
        for (i = 0; i < n; i++) media += x[i];
        media /= n;
        for (i = 0; i < n; i++) { var z = x[i] - media; e += z * z; }
        if (Math.sqrt(e / n) < LIVELLO) return null;

        var m = Math.floor((n - FIR.length) / RID), y = new Float32Array(m);
        for (i = 0; i < m; i++) { var s = 0, k0 = i * RID; for (j = 0; j < FIR.length; j++) s += FIR[j] * (x[k0 + j] - media); y[i] = s; }
        var sy = sr / RID, tMax = Math.min(Math.floor(sy / F_MIN), Math.floor(m / 2)), tMin = Math.max(2, Math.floor(sy / F_MAX));
        var W = m - tMax - 1, v = new Float32Array(tMax + 2);
        for (i = 0; i <= tMax + 1 && i + W <= m; i++) v[i] = simile(y, W, i);

        /* picchi: uno per ogni tratto positivo dopo il primo passaggio sotto lo zero */
        i = 1;
        while (i <= tMax && v[i] > 0) i++;
        var picchi = [], top = 0;
        while (i <= tMax) {
            while (i <= tMax && v[i] <= 0) i++;
            var p = -1;
            while (i <= tMax && v[i] > 0) { if (v[i] >= v[i - 1] && v[i] >= v[i + 1] && (p < 0 || v[i] > v[p])) p = i; i++; }
            if (p >= tMin) { var c = v[p] - 0.25 * (v[p - 1] - v[p + 1]) * vertice(v[p - 1], v[p], v[p + 1]); picchi.push([p + vertice(v[p - 1], v[p], v[p + 1]), c]); top = Math.max(top, c); }
        }
        if (top < CHIAREZZA) return null;
        var T = 0;
        for (i = 0; i < picchi.length; i++) if (picchi[i][1] >= top * PICCO) { T = picchi[i][0] * RID; break; }
        if (!T) return null;

        var f1 = fine(x, T, RID + 2);
        if (!f1 || f1.c < CHIAREZZA) return null;
        var k = Math.min(6, Math.floor(n * 0.3 / f1.t));
        if (k > 1) { var f2 = fine(x, f1.t * k, Math.min(8, Math.max(3, Math.floor(f1.t / 3)))); if (f2 && f2.c > CHIAREZZA - 0.1) return { hz: sr * k / f2.t, chiaro: f1.c }; }
        return { hz: sr / f1.t, chiaro: f1.c };
    }

    /* ---------- nota in mezzo al rumore ---------- */
    var M = 16384;                  /* punti dello spettro (suono di N campioni allungato con zeri) */
    var ARM = 12;                   /* armoniche considerate */
    var FORZA = 12;                 /* altezza minima della fila di righe: piu' basso = piu' sensibile ma piu' note sbagliate */
    var ACCORDO = 4, VICINE = 45;   /* letture di seguito d'accordo, entro questi centesimi */
    var BLOCCO = 1000, BLOCCHI = 8; /* ronzii: minimo di BLOCCHI periodi da BLOCCO ms */

    var fin = new Float32Array(N), cosT = new Float32Array(M / 2), senT = new Float32Array(M / 2), giro = new Uint16Array(M);
    (function () {
        for (var i = 0; i < N; i++) fin[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
        for (i = 0; i < M / 2; i++) { cosT[i] = Math.cos(2 * Math.PI * i / M); senT[i] = Math.sin(2 * Math.PI * i / M); }
        for (i = 0; i < M; i++) { var r = 0, b = i; for (var k = M; k > 1; k >>= 1) { r = r << 1 | b & 1; b >>= 1; } giro[i] = r; }
    })();
    var re = new Float32Array(M), im = new Float32Array(M);
    function spettro(x, quanti) {       /* potenza delle prime "quanti" frequenze */
        var m = 0, i, j, k;
        for (i = 0; i < N; i++) m += x[i];
        m /= N;
        for (i = 0; i < M; i++) { j = giro[i]; re[i] = j < N ? (x[j] - m) * fin[j] : 0; im[i] = 0; }
        for (var l = 2; l <= M; l <<= 1) {
            var h = l >> 1, st = M / l;
            for (i = 0; i < M; i += l) for (j = i, k = 0; j < i + h; j++, k += st) {
                var a = re[j + h] * cosT[k] + im[j + h] * senT[k], c = im[j + h] * cosT[k] - re[j + h] * senT[k];
                re[j + h] = re[j] - a; im[j + h] = im[j] - c; re[j] += a; im[j] += c;
            }
        }
        var p = new Float32Array(quanti);
        for (i = 0; i < quanti; i++) p[i] = re[i] * re[i] + im[i] * im[i] + 1e-12;
        return p;
    }

    function Rumore() {
        var lisc = null, blocchi = [], inizio = 0, prima = [];
        /* ronzii continui: minimo, negli ultimi secondi, dello spettro ammorbidito */
        function fondo(p, ora) {
            var i;
            if (!lisc) { lisc = p.slice(); inizio = ora; blocchi = [p.slice()]; return null; }
            var b = blocchi[blocchi.length - 1];
            for (i = 0; i < p.length; i++) { lisc[i] += 0.25 * (p[i] - lisc[i]); if (lisc[i] < b[i]) b[i] = lisc[i]; }
            if (ora - inizio > BLOCCO) { inizio = ora; blocchi.push(lisc.slice()); if (blocchi.length > BLOCCHI) blocchi.shift(); }
            if (blocchi.length < 6) return null;
            var o = blocchi[0].slice();
            for (var k = 1; k < blocchi.length; k++) for (i = 0; i < o.length; i++) if (blocchi[k][i] < o[i]) o[i] = blocchi[k][i];
            return o;
        }
        /* altezza di ogni frequenza sopra il rumore vicino, in log2 (1 = 3 dB), da 0 a 11 */
        function righe(p, cont) {
            var n = p.length, L = new Float32Array(n), cen = [], val = [], a = 2, i;
            while (a < n) {
                var w = Math.round(Math.max(28, a * 0.35)), z = Math.min(n, a + w), v = Array.prototype.slice.call(p, a, z).sort(function (x, y) { return x - y; });
                cen.push((a + z) / 2); val.push(Math.log2(v[Math.floor(v.length * 0.3)] / 0.357)); a = z;
            }
            for (i = 1, a = 0; i < n; i++) {
                while (a < cen.length - 2 && i > cen[a + 1]) a++;
                var t = cen.length > 1 ? Math.max(0, Math.min(1, (i - cen[a]) / (cen[a + 1] - cen[a]))) : 0, f = cen.length > 1 ? val[a] + (val[a + 1] - val[a]) * t : val[0];
                if (cont) f = Math.max(f, Math.log2(cont[i]) + 2);
                L[i] = Math.max(0, Math.min(11, Math.log2(p[i]) - f));
            }
            return L;
        }
        function presso(L, b) { var i = Math.round(b); return i + 1 < L.length ? Math.max(L[i - 1], L[i], L[i + 1]) : 0; }
        function trova(x, sr, min, max, ora) {
            var pb = sr / M, p = spettro(x, Math.min(M / 2, Math.ceil(5200 / pb))), L = righe(p, fondo(p, ora)), best = 0, f0 = 0, h;
            for (var f = min; f <= max; f *= 1.005) {
                var s = 0;
                for (h = 1; h <= ARM && h * f < 5000; h++) {
                    var w = Math.pow(h, -0.6);
                    s += w * presso(L, h * f / pb);
                    if (h > 1 || f > 60) s -= 0.5 * w * L[Math.round((h - 0.5) * f / pb)];     /* energia fra le righe: ottava sbagliata */
                }
                if (s > best) { best = s; f0 = f; }
            }
            if (best < FORZA) return null;
            /* se le righe in mezzo ci sono quasi tutte, la nota vera e' un'ottava (o una dodicesima) piu' sotto:
               succede quando un rumore cupo copre le prime armoniche */
            for (var dv = 3; dv >= 2; dv--) {
                var fs = f0 / dv, si = 0, qu = 0;
                if (fs < min * 0.98) continue;
                for (h = 1; h <= ARM && h * fs < 5000; h++) if (h % dv) { qu++; if (presso(L, h * fs / pb) > 4.5) si++; }
                if (si >= 3 && si >= qu * 0.4) { f0 = fs; break; }
            }
            /* misura: media delle righe trovate, ognuna divisa per il suo numero */
            var l = [];
            for (h = 1; h <= 8; h++) {
                var c = Math.round(h * f0 / pb), g = Math.max(2, Math.round(c * 0.012)), k = -1;
                for (var i = Math.max(2, c - g); i <= c + g && i < p.length - 1; i++) if (p[i] >= p[i - 1] && p[i] >= p[i + 1] && (k < 0 || p[i] > p[k])) k = i;
                if (k > 0 && L[k] > 3) l.push([(k + vertice(Math.log(p[k - 1]), Math.log(p[k]), Math.log(p[k + 1]))) * pb / h, L[k] * h]);
            }
            if (!l.length) return null;
            var o = l.slice().sort(function (a, b) { return a[0] - b[0]; }), cen = 0, tot = 0, so = 0, su = 0;
            l.forEach(function (v) { tot += v[1]; });
            for (i = 0; i < o.length; i++) { cen += o[i][1]; if (cen >= tot / 2) { f = o[i][0]; break; } }
            l.forEach(function (v) { if (Math.abs(1200 * Math.log2(v[0] / f)) < 25) { so += v[0] * v[1]; su += v[1]; } });
            return { hz: so / su, chiaro: 0, forza: best };
        }
        /* una lettura alla volta: prima il metodo preciso, poi quello per il rumore, confermato da ACCORDO letture */
        this.leggi = function (x, sr, min, max, ora) {
            var e = 0, i;
            for (i = 0; i < N; i += 4) e += x[i] * x[i];
            var r = cerca(x, sr), d = e / (N / 4) > LIVELLO * LIVELLO ? trova(x, sr, min, max, ora) : null;
            if (r && r.hz >= min && r.hz <= max) { prima = []; return r; }
            if (!d) { prima = []; return null; }
            if (prima.length && Math.abs(1200 * Math.log2(d.hz / prima[prima.length - 1])) > VICINE) prima = [];
            prima.push(d.hz);
            if (prima.length > ACCORDO) prima.shift();
            return prima.length === ACCORDO ? d : null;
        };
    }

    /* ---------- microfono ---------- */
    var orecchio = null;
    function contesto() {
        if (!ctx) { var AC = w.AudioContext || w.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
        return ctx;
    }
    function sveglia() { if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); } }

    /* risultato: 'ok', 'annullato' (nel frattempo si e' cambiata schermata) oppure il nome dell'errore del browser */
    function accendi() {
        spegni();
        var mio = ++turno;
        if (!w.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.resolve('NotSupportedError');
        return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (f) {
            if (mio !== turno) { ferma(f); return 'annullato'; }
            var a = contesto();
            if (!a) { ferma(f); return 'NotSupportedError'; }
            flusso = f;
            sorgente = a.createMediaStreamSource(f);
            analisi = a.createAnalyser(); analisi.fftSize = N; analisi.smoothingTimeConstant = 0;
            orecchio = new Rumore();
            sorgente.connect(analisi);                  /* solo analisi: il microfono non va all'altoparlante */
            dati = new Float32Array(N);
            sveglia();
            return 'ok';
        }).catch(function (e) { return mio === turno ? (e && e.name) || 'Error' : 'annullato'; });
    }
    function ferma(f) { f.getTracks().forEach(function (t) { t.stop(); }); }
    function spegni() {
        turno++;
        if (sorgente) { try { sorgente.disconnect(); } catch (e) {} }
        if (flusso) ferma(flusso);
        flusso = sorgente = analisi = null;
    }
    function acceso() { return !!(flusso && flusso.getAudioTracks().some(function (t) { return t.readyState === 'live'; })); }
    /* una lettura fra min e max Hz: { hz, chiaro } oppure null; durante la nota di riferimento non si ascolta */
    function leggi(min, max) {
        if (!analisi || !ctx || ctx.state !== 'running' || ctx.currentTime < mutoFino) return null;
        analisi.getFloatTimeDomainData(dati);
        return orecchio.leggi(dati, ctx.sampleRate, min || F_MIN, max || F_MAX, Date.now());
    }

    /* ---------- nota di riferimento: registrazioni vere ----------
       Una ogni 2-4 semitoni: si usa la piu' vicina, accelerata o rallentata quanto serve. I numeri sono la frequenza vera
       di ogni file, misurata: cosi' la nota esce intonata anche se lo strumento registrato non lo era.
       File: snd/<strumento><nota MIDI>.mp3 */
    var SUONI = {
        chitarra: { 40: 81.773, 43: 97.495, 46: 116.02, 49: 137.798, 52: 163.996, 55: 195.171, 58: 231.496, 61: 275.402, 64: 327.002, 68: 412.507, 71: 490.527, 74: 582.91, 77: 693.518, 80: 824.316 },
        basso: { 25: 34.686, 28: 41.236, 30: 46.359, 33: 54.891, 36: 65.349, 39: 77.73, 42: 92.151, 45: 109.86, 48: 130.466, 51: 164.09, 54: 173.837, 57: 218.478, 60: 259.138, 63: 307.113 },
        ukulele: { 50: 147.161, 53: 174.98, 55: 196.173, 57: 221.006, 59: 248.503, 62: 294.903, 65: 349.712, 67: 392.624, 69: 440.768, 71: 497.712, 76: 661.087, 79: 783.452, 84: 1050.358 }
    };
    var VS = '5.03.042', pronti = {};       /* VS: da cambiare se cambiano i file di snd/ */
    function registrazione(tipo, hz) {
        var best = null, l = SUONI[tipo] || {};
        Object.keys(l).forEach(function (m) { var d = Math.abs(Math.log2(hz / l[m])); if (!best || d < best.d) best = { d: d, hz: l[m], file: 'snd/' + tipo + m + '.mp3?v=' + VS }; });
        return best;
    }
    function carica(file) {
        if (!pronti[file]) pronti[file] = fetch(file).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
            .then(function (b) { return new Promise(function (ok, no) { contesto().decodeAudioData(b, ok, no); }); })
            .then(function (b) { pronti[file].buffer = b; return b; });
        pronti[file].catch(function () { delete pronti[file]; });
        return pronti[file];
    }
    /* scarica in anticipo le registrazioni delle corde, cosi' il primo tocco suona subito */
    function prepara(tipo, lista) { if (contesto()) lista.forEach(function (hz) { var r = registrazione(tipo, hz); if (r) carica(r.file); }); }

    /* riserva, se una registrazione non si carica: somma di armoniche che si spengono, le alte prima */
    function pizzicata(hz, sr) {
        var n = Math.floor(sr * DURATA), o = new Float32Array(n), max = 0, i;
        var quante = Math.max(4, Math.min(40, Math.floor(4200 / hz))), cala = hz < 110 ? 1.2 : 1.5;
        for (var h = 1; h <= quante; h++) {
            var f = hz * h, amp = Math.pow(h, -cala) * (0.35 + Math.abs(Math.sin(Math.PI * h * 0.21))), dec = 1.5 + h * 0.22 + hz / 400;
            var om = 2 * Math.PI * f / sr;
            for (i = 0; i < n; i++) o[i] += amp * Math.exp(-dec * i / sr) * Math.sin(om * i);
        }
        var att = sr * 0.004, fin = sr * 0.15;
        for (i = 0; i < n; i++) { o[i] *= Math.min(1, i / att) * Math.min(1, (n - i) / fin); max = Math.max(max, Math.abs(o[i])); }
        for (i = 0; i < n; i++) o[i] *= 0.85 / max;
        return o;
    }
    var richiesta = 0;
    function suona(hz, tipo) {
        var a = contesto();
        if (!a) return;
        sveglia(); zitto();
        var mia = ++richiesta, r = registrazione(tipo, hz);
        mutoFino = a.currentTime + 4;                                        /* non si ascolta gia' durante il caricamento */
        function parti(b, vel) {
            if (mia !== richiesta) return;
            voce = a.createBufferSource(); voce.buffer = b; voce.playbackRate.value = vel;
            var g = a.createGain(), dur = Math.min(b.duration / vel, 3.4), t = a.currentTime;
            g.gain.setValueAtTime(1, t); g.gain.setValueAtTime(1, t + dur - 0.3); g.gain.linearRampToValueAtTime(0, t + dur);
            voce.connect(g); g.connect(a.destination); voce.start(t); voce.stop(t + dur);
            mutoFino = t + dur + N / a.sampleRate + 0.1;                     /* fino a quando nei campioni non c'e' piu' il telefono */
        }
        function riserva() { var o = pizzicata(hz, a.sampleRate), b = a.createBuffer(1, o.length, a.sampleRate); b.getChannelData(0).set(o); parti(b, 1); }
        if (!r) { riserva(); return; }
        var p = carica(r.file);
        if (p.buffer) parti(p.buffer, hz / r.hz); else p.then(function (b) { parti(b, hz / r.hz); }, riserva);
    }
    /* piu' corde insieme (Accordi): lista di Hz dalla prima suonata, passo = secondi tra una e l'altra.
       staccate = true: ogni nota si spegne quando parte la successiva (scale).
       Restituisce una promessa con l'istante d'inizio, per accendere le corde a tempo */
    var gruppo = [];
    function accordo(lista, tipo, passo, staccate) {
        var a = contesto();
        if (!a) return Promise.reject();
        sveglia(); zitto();
        var mia = ++richiesta, reg = lista.map(function (hz) { return registrazione(tipo, hz); });
        return Promise.all(reg.map(function (r) { return carica(r.file); })).then(function (b) {
            if (mia !== richiesta) return null;
            var t = a.currentTime + 0.05, tutti = a.createGain(), lim = a.createDynamicsCompressor();
            tutti.gain.value = lista.length > 1 ? (passo > 0.1 ? 0.8 : 1.5 / Math.sqrt(lista.length) * 0.75) : 1;
            tutti.connect(lim); lim.connect(a.destination);
            b.forEach(function (buf, i) {
                var s = a.createBufferSource(), g = a.createGain(), vel = lista[i] / reg[i].hz, da = t + i * passo, dur = Math.min(buf.duration / vel, staccate && i < b.length - 1 ? passo + 0.1 : 3.4), coda = staccate ? 0.1 : 0.3;
                s.buffer = buf; s.playbackRate.value = vel;
                g.gain.setValueAtTime(1, da); g.gain.setValueAtTime(1, da + dur - coda); g.gain.linearRampToValueAtTime(0, da + dur);
                s.connect(g); g.connect(tutti); s.start(da); s.stop(da + dur); gruppo.push(s);
            });
            return { ora: function () { return a.currentTime; }, inizio: t };
        });
    }
    function zitto() {
        gruppo.forEach(function (s) { try { s.stop(); } catch (e) {} }); gruppo = [];
        richiesta++; if (voce) { try { voce.stop(); } catch (e) {} voce = null; } mutoFino = 0; }

    w.TunaAudio = {
        accendi: accendi, spegni: spegni, acceso: acceso, leggi: leggi, suona: suona, accordo: accordo, prepara: prepara, zitto: zitto, sveglia: sveglia,
        pronto: function () { return !!ctx && ctx.state === 'running'; },
        suonando: function () { return !!ctx && ctx.currentTime < mutoFino; },
        cerca: cerca, pizzicata: pizzicata, Rumore: Rumore
    };
})(window);
