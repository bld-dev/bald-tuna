/* tunametro.js - metronomo di bald tuna: impostazioni salvate e suoni, usati dalle schede Metronomo e Scale e dal Setup.
   Salvataggio: chiave "baldtuna.metro" = { bpm, tempo: "4/4", suono: id, accenti: { "4/4": [0, ...] } }   battiti da 0 */
(function (w) {
    'use strict';
    var KEY = 'baldtuna/baldtuna.metro', MIN = 30, MAX = 300, BATTITI = 16, DEN = [2, 4, 8, 16];
    function bpm(v) { v = Math.round(+v); return isFinite(v) ? Math.min(MAX, Math.max(MIN, v)) : 100; }
    function tempo(t) {
        var m = /^(\d+)\/(\d+)$/.exec(t), n = m ? +m[1] : 0, d = m ? +m[2] : 0;
        return n >= 1 && n <= BATTITI && DEN.indexOf(d) >= 0 ? t : null;
    }
    function leggi() {
        var o = null;
        try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
        if (!o || typeof o !== 'object') o = {};
        return { bpm: bpm(o.bpm === undefined ? 100 : o.bpm), tempo: tempo(o.tempo) || '4/4', suono: /^(legno|bip|campana|charleston)$/.test(o.suono) ? o.suono : 'legno',
            accenti: o.accenti && typeof o.accenti === 'object' ? o.accenti : {} };
    }
    function salva(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }

    /* ---------- suoni, creati al momento: colpo(contesto audio, suono, accento, istante) ---------- */
    var SUONI = [['legno', 'Legnetto'], ['bip', 'Bip'], ['campana', 'Campanaccio'], ['charleston', 'Charleston']];
    var fruscio = null;
    function rumore(ctx) {
        if (!fruscio || fruscio.sampleRate !== ctx.sampleRate) {
            fruscio = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.2), ctx.sampleRate);
            var x = fruscio.getChannelData(0); for (var i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
        }
        return fruscio;
    }
    function tono(ctx, tipo, hz, vol, dur, t, filtro) {
        var o = ctx.createOscillator(), g = ctx.createGain(), u = o;
        o.type = tipo; o.frequency.value = hz;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        if (filtro) { var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = filtro; f.Q.value = 2; o.connect(f); u = f; }
        u.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
    }
    function soffio(ctx, tipo, hz, vol, dur, t) {
        var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        s.buffer = rumore(ctx); f.type = tipo; f.frequency.value = hz;
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(t); s.stop(t + dur);
    }
    function colpo(ctx, suono, acc, t) {
        if (suono === 'bip') tono(ctx, 'sine', acc ? 1760 : 880, acc ? 0.8 : 0.5, acc ? 0.09 : 0.06, t);
        else if (suono === 'campana') { var k = acc ? 1.25 : 1; tono(ctx, 'square', 562 * k, acc ? 0.5 : 0.28, 0.22, t, 1000); tono(ctx, 'square', 845 * k, acc ? 0.5 : 0.28, 0.18, t, 1400); }
        else if (suono === 'charleston') soffio(ctx, 'highpass', acc ? 6500 : 8500, acc ? 0.9 : 0.45, acc ? 0.14 : 0.05, t);
        else { tono(ctx, 'sine', acc ? 1320 : 920, acc ? 0.95 : 0.6, 0.055, t); tono(ctx, 'triangle', acc ? 2750 : 1980, acc ? 0.35 : 0.2, 0.03, t); soffio(ctx, 'bandpass', 2500, acc ? 0.35 : 0.2, 0.012, t); }
    }

    w.TunaMetro = { SUONI: SUONI, colpo: colpo, MIN: MIN, MAX: MAX, BATTITI: BATTITI, DEN: DEN, bpm: bpm, tempo: tempo, leggi: leggi, salva: salva };
})(window);
