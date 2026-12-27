// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 98 · notebook: its lines sounding (Web Audio): notes made of the partials of @timbre, a count-in, and
// the microphone as notes (Study 81's mic.mjs). It decides nothing.
import { hz, partials } from "./runs.mjs";
import { yin, rms, segmenter } from "../../81-exercises/kairotic/mic.mjs";

export function sound() {
  let ctx = null, live = [], timers = [], over = null, mic = null;
  const on = () => { ctx ??= new AudioContext(); if (ctx.state === "suspended") ctx.resume(); return ctx; };
  function note(midi, timbre, t = null, len = 0.4) {
    const c = on(), at = t ?? c.currentTime, o = c.createOscillator(), g = c.createGain(), amps = partials(timbre);
    o.setPeriodicWave(c.createPeriodicWave(new Float32Array(amps.length + 1), Float32Array.from([0, ...amps])));
    o.frequency.value = hz(midi);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.2, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.05, at + len * 0.8); g.gain.linearRampToValueAtTime(0, at + len);
    o.connect(g).connect(c.destination); o.start(at); o.stop(at + len + 0.02);
    live.push(o); o.onended = () => { live = live.filter((x) => x !== o); };
  }
  function stop() {
    for (const o of live) try { o.stop(); } catch { /* not started */ }
    live = []; timers.forEach(clearTimeout); timers = [];
    const f = over; over = null; if (f) f(false);
  }
  return {
    note, stop,
    now: () => performance.now() / 1000,
    /** Notes (MIDI) one after another at a tempo: onNote(i) as each sounds, onOver(whole) when it ends or is stopped. */
    play(midis, tempo, timbre, onNote, onOver) {
      stop();
      const c = on(), b = 60 / tempo, s = c.currentTime + 0.06;
      midis.forEach((m, i) => { note(m, timbre, s + i * b, b * 0.95); timers.push(setTimeout(() => onNote(i), (0.06 + i * b) * 1000)); });
      over = onOver;
      timers.push(setTimeout(() => { over = null; onOver(true); }, (0.06 + midis.length * b) * 1000));
    },
    /** Four clicks at a tempo. */
    count(tempo, onOver) {
      stop();
      const c = on(), b = 60 / tempo, s = c.currentTime + 0.06;
      for (let i = 0; i < 4; i++) {
        const o = c.createOscillator(), g = c.createGain(), t = s + i * b;
        o.frequency.value = i ? 1000 : 1500; g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.06); live.push(o);
      }
      over = onOver; timers.push(setTimeout(() => { over = null; onOver(true); }, (0.06 + 4 * b) * 1000));
    },
    /** The microphone, one line at a time: onNote(midi) as each note begins. */
    async listen(onNote) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const c = on(), an = c.createAnalyser(), buf = new Float32Array(2048), seg = segmenter();
      an.fftSize = 2048; c.createMediaStreamSource(stream).connect(an);
      const id = setInterval(() => {
        an.getFloatTimeDomainData(buf);
        const level = rms(buf), p = level >= 0.01 ? yin(buf, c.sampleRate, { fmin: 70 }) : null;
        const n = seg.push({ t: performance.now() / 1000, hz: p && p.clarity > 0.8 ? p.hz : null, level });
        if (n) onNote(n.midi);
      }, 23);
      mic = { stream, id };
    },
    deaf() { if (mic) { clearInterval(mic.id); mic.stream.getTracks().forEach((t) => t.stop()); mic = null; } },
  };
}
