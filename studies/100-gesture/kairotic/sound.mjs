// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 100 · gesture: the page's sound (Web Audio): the microphone, or the stand-in pianist, as samples in the
// order they sound; and the electronics' grains played. It decides nothing.
import { makeup } from "./electronics.mjs";

const TAP = `registerProcessor("kairotic-tap", class extends AudioWorkletProcessor {
  constructor() { super(); this.x = new Float32Array(1024); this.n = 0; }
  process([input]) {
    const c = input[0];
    for (let i = 0; i < 128; i++) { this.x[this.n++] = c ? c[i] : 0; if (this.n === 1024) { this.port.postMessage({ x: this.x.slice(), t: currentTime + (i + 1) / sampleRate }); this.n = 0; } }
    return true;
  }
});`;
const HANN = Float32Array.from({ length: 33 }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / 32));

export function sound() {
  let ctx = null, tap = null, out = null, mic = null, hears = null, live = new Set(), offset = 0, count = 0;
  async function on() {
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: "interactive" });
      const url = URL.createObjectURL(new Blob([TAP], { type: "text/javascript" })); await ctx.audioWorklet.addModule(url); URL.revokeObjectURL(url);
      tap = new AudioWorkletNode(ctx, "kairotic-tap", { numberOfInputs: 1, numberOfOutputs: 1 });
      const mute = ctx.createGain(); mute.gain.value = 0; tap.connect(mute).connect(ctx.destination); // (a node nothing hears is not run)
      out = ctx.createDynamicsCompressor(); out.threshold.value = -6; out.ratio.value = 12; out.connect(ctx.destination);
      tap.port.onmessage = ({ data }) => { if (!hears) return; count += data.x.length; offset = data.t - count / ctx.sampleRate; hears(data.x); };
    }
    if (ctx.state === "suspended") await ctx.resume();
    return ctx.sampleRate;
  }
  return {
    on, get rate() { return ctx ? ctx.sampleRate : 48000; }, get mic() { return !!mic; },
    /** f(samples) hears from now on, its time from 0 (null: nobody). */
    hear(f) { hears = f; count = 0; },
    async listen() {
      await on();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const src = ctx.createMediaStreamSource(stream); src.connect(tap); mic = { stream, src };
    },
    deaf() { if (mic) { mic.src.disconnect(); mic.stream.getTracks().forEach((t) => t.stop()); mic = null; } },
    /** The stand-in: samples heard as if they were played, and sounding. */
    async play(samples, heard = true) {
      await on();
      const b = ctx.createBuffer(1, samples.length, ctx.sampleRate), s = ctx.createBufferSource(); b.copyToChannel(samples, 0); s.buffer = b;
      s.connect(out); if (heard) s.connect(tap); s.start(); live.add(s); s.onended = () => live.delete(s);
    },
    /** A grain of the recording, at its time of the performance (or at once, if that has passed). */
    grain(g, rec) {
      const sr = ctx.sampleRate, a = Math.round(g.at * sr), n = Math.min(rec.length - a, Math.ceil(g.dur * g.rate * sr) + 2); if (a < 0 || n < 32) return;
      const b = ctx.createBuffer(1, n, sr), s = ctx.createBufferSource(), e = ctx.createGain(), p = ctx.createStereoPanner(), t = Math.max(ctx.currentTime + 0.005, offset + g.t);
      b.copyToChannel(rec.subarray(a, a + n), 0); s.buffer = b; s.playbackRate.value = g.rate; p.pan.value = g.pan;
      const m = g.gain * (g.makeup ?? makeup(rec, sr, g)); e.gain.value = 0; e.gain.setValueCurveAtTime(HANN.map((v) => v * m), t, g.dur);
      s.connect(e).connect(p).connect(out); s.start(t); s.stop(t + g.dur + 0.01); live.add(s); s.onended = () => { live.delete(s); p.disconnect(); };
    },
    hush() { for (const s of live) try { s.stop(); } catch { /* over */ } live.clear(); },
  };
}
