// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 103 · workshop: its notes sounding (Web Audio), two plain instruments: one bowed, one struck. A note's weight is its
// loudness and how bright it is. And the microphone, as notes (Study 81's mic.mjs). It decides nothing.
import { yin, rms, segmenter } from "../../81-exercises/kairotic/mic.mjs";

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
export function sound() {
  let ctx = null, live = [], timers = [], over = null, mic = null;
  const on = () => { ctx ??= new AudioContext(); if (ctx.state === "suspended") ctx.resume(); return ctx; };
  function note({ midi, dur = 0.4, weight = 0.5, bowed = false }, t = null) {
    const c = on(), at = t ?? c.currentTime, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), v = 0.05 + 0.28 * weight * weight;
    o.type = bowed ? "sawtooth" : "triangle"; o.frequency.value = hz(midi);
    f.type = "lowpass"; f.frequency.value = Math.min(9000, (bowed ? 500 : 900) + 2600 * weight + hz(midi) * 2);
    const up = bowed ? 0.035 : 0.006, len = Math.max(up + 0.03, dur);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v * (bowed ? 0.7 : 1.3), at + up);
    if (bowed) g.gain.setValueAtTime(v * 0.7, at + Math.max(up, len - 0.05)); else g.gain.exponentialRampToValueAtTime(v * 0.25, at + len);
    g.gain.linearRampToValueAtTime(0, at + len + 0.05);
    o.connect(f).connect(g).connect(c.destination); o.start(at); o.stop(at + len + 0.07);
    live.push(o); o.onended = () => { live = live.filter((x) => x !== o); };
    return (r = 0.12) => { const n = c.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, r / 3); try { o.stop(n + r * 2); } catch { /* over */ } };
  }
  function click(t, first) {
    const c = on(), o = c.createOscillator(), g = c.createGain();
    o.frequency.value = first ? 1500 : 1000; g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.06); live.push(o);
  }
  function stop() {
    for (const o of live) try { o.stop(); } catch { /* not started */ }
    live = []; timers.forEach(clearTimeout); timers = [];
    const f = over; over = null; if (f) f(false);
  }
  return {
    note, stop,
    /** Notes ({on, dur, midi} in crotchets, {weight, bowed}) at a tempo, after `count` clicks: onNote(note) as each sounds,
     *  onStart() when the count is over, onOver(whole). */
    play(notes, tempo, { count = 0, onNote = () => {}, onStart = () => {}, onOver = () => {} } = {}) {
      stop();
      const c = on(), b = 60 / tempo, s = c.currentTime + 0.08, z = 0.08 + count * b, end = Math.max(0, ...notes.map((n) => n.on + n.dur));
      for (let i = 0; i < count; i++) click(s + i * b, i === 0);
      for (const n of notes) {
        if (n.click) { click(s + (count + n.on) * b, false); timers.push(setTimeout(() => onNote(n), (z + n.on * b) * 1000)); continue; }
        note({ ...n, dur: n.dur * b * (n.short ? 0.55 : 0.96) }, s + (count + n.on) * b);
        timers.push(setTimeout(() => onNote(n), (z + n.on * b) * 1000));
      }
      timers.push(setTimeout(onStart, z * 1000));
      over = onOver;
      timers.push(setTimeout(() => { over = null; onOver(true); }, (z + end * b) * 1000 + 60));
    },
    /** Notes that sound while something is held: from their first, at a tempo, those that end last kept until let go → () lets go. */
    hold(notes, tempo, { onNote = () => {} } = {}) {
      stop();
      const c = on(), b = 60 / tempo, from = Math.min(...notes.map((n) => n.on)), end = Math.max(...notes.map((n) => n.on + n.dur)), offs = [], ts = [];
      for (const n of notes) {
        const go = () => { offs.push(note({ ...n, dur: n.on + n.dur > end - 0.01 ? 20 : n.dur * b * 0.96 }, c.currentTime + 0.005)); onNote(n); };
        if (n.on - from < 0.01) go(); else ts.push(setTimeout(go, (n.on - from) * b * 1000));
      }
      return () => { ts.forEach(clearTimeout); offs.forEach((f) => f()); };
    },
    /** The microphone, one line at a time: onNote(midi) as each note begins. */
    async listen(onNote) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const c = on(), an = c.createAnalyser(), buf = new Float32Array(2048), seg = segmenter();
      an.fftSize = 2048; c.createMediaStreamSource(stream).connect(an);
      const id = setInterval(() => {
        an.getFloatTimeDomainData(buf);
        const level = rms(buf), p = level >= 0.01 ? yin(buf, c.sampleRate, { fmin: 60 }) : null;
        const n = seg.push({ t: performance.now() / 1000, hz: p && p.clarity > 0.8 ? p.hz : null, level });
        if (n) onNote(n.midi);
      }, 23);
      mic = { stream, id };
    },
    deaf() { if (mic) { clearInterval(mic.id); mic.stream.getTracks().forEach((t) => t.stop()); mic = null; } },
  };
}
