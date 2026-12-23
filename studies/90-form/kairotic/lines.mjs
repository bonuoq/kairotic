// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 90 · form: three lines to govern, as small as can be heard — a drone (its version a pitch, its
// inlet 1 a filter from 0 to 1), a motif (its version which motif), and a microphone that tells attacks. The page
// keeps them in step with what the form holds them to (sync), each frame; nothing here decides anything.
// Web Audio, so plain JS; the RMS of the microphone walks samples, so it stays out of the page's ClojureScript.

const MOTIFS = { 1: [60, 63, 67, 70], 2: [62, 65, 69, 72, 74, 72], 3: [67, 65, 63, 62, 60, 58, 60, 62] };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

export function testLines() {
  let ctx = null, drone = null, motif = null, timer = null, step = 0, mic = null;
  const want = { "@drone": { pin: null, mute: true, cutoff: 0.3 }, "@motif": { pin: null, mute: true } };
  function build() {
    ctx = new AudioContext();
    const osc = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    osc.type = "sawtooth"; f.type = "lowpass"; f.Q.value = 4; g.gain.value = 0;
    osc.connect(f).connect(g).connect(ctx.destination); osc.start();
    drone = { osc, f, g };
    const mg = ctx.createGain(); mg.gain.value = 0; mg.connect(ctx.destination);
    motif = { g: mg };
    timer = setInterval(tick, 250);
  }
  function tick() {
    const m = want["@motif"];
    if (!ctx || m.mute || m.pin === null) return;
    const notes = MOTIFS[m.pin] || MOTIFS[1 + (m.pin % 3)], n = notes[step++ % notes.length], t = ctx.currentTime;
    const o = ctx.createOscillator(), e = ctx.createGain();
    o.type = "triangle"; o.frequency.value = hz(n); e.gain.setValueAtTime(0, t);
    e.gain.linearRampToValueAtTime(0.25, t + 0.01); e.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(e).connect(motif.g); o.start(t); o.stop(t + 0.25);
  }
  function apply() {
    if (!ctx) return;
    const t = ctx.currentTime, d = want["@drone"], m = want["@motif"];
    drone.osc.frequency.setTargetAtTime(55 * 2 ** (((d.pin ?? 12) - 12) / 12), t, 0.05);
    drone.f.frequency.setTargetAtTime(80 * 2 ** (6 * Math.max(0, Math.min(1, d.cutoff))), t, 0.05);
    drone.g.gain.setTargetAtTime(d.mute || d.pin === null ? 0 : 0.12, t, 0.08);
    motif.g.gain.setTargetAtTime(m.mute || m.pin === null ? 0 : 0.6, t, 0.08);
  }
  return {
    /** Sound on (after a gesture, as browsers ask). */
    on() { if (!ctx) build(); if (ctx.state === "suspended") ctx.resume(); apply(); },
    off() { if (ctx) ctx.suspend(); },
    get playing() { return !!ctx && ctx.state === "running"; },
    /** What the form holds the lines to: lines() of a performance, and the drone's filter (its inlet 1) if a curve
     *  or a message drives it. */
    sync(lines, cutoff) {
      for (const l of ["@drone", "@motif"]) if (lines[l]) { want[l].pin = lines[l].pin; want[l].mute = lines[l].mute; }
      if (typeof cutoff === "number") want["@drone"].cutoff = cutoff;
      apply();
    },
    /** The microphone: onAttack() at each attack heard (the level jumps over a threshold, 250 ms apart). → its level. */
    async listen(onAttack, { threshold = 0.08 } = {}) {
      if (!ctx) build();
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      const src = ctx.createMediaStreamSource(s), an = ctx.createAnalyser(); an.fftSize = 1024; src.connect(an);
      const buf = new Float32Array(an.fftSize);
      let last = 0, prev = 0;
      mic = { level: 0, stream: s, id: setInterval(() => {
        an.getFloatTimeDomainData(buf);
        let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length), now = performance.now();
        mic.level = rms;
        if (rms > threshold && rms > prev * 1.8 && now - last > 250) { last = now; onAttack(); }
        prev = rms * 0.5 + prev * 0.5;
      }, 20) };
      return () => mic && mic.level;
    },
    deaf() { if (mic) { clearInterval(mic.id); mic.stream.getTracks().forEach((t) => t.stop()); mic = null; } },
    get level() { return mic ? mic.level : null; },
  };
}
