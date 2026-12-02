// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 80 · which strategy answers (discussion #536, point 8). A strategy is data (strategies.edn): when
// it holds, which engine with which arguments, its weight, and why. The chooser keeps no more than the last choice and
// a seeded random: the same events and the same file give the same answers, live or all at once.

/** Does one test hold of a value? A value: equal · null: absent · "any": present · ["<", x] … · ["between", a, b] ·
 *  ["in", a, b, …]. (EDN's keywords are read as their names: [:< 2] is ["<", 2].) */
export function test(t, v) {
  if (t === null) return v === null || v === undefined;
  if (t === "any") return v !== null && v !== undefined;
  if (Array.isArray(t)) {
    const [op, ...a] = t;
    if (v === null || v === undefined) return false;
    switch (op) {
      case "<": return v < a[0];
      case "<=": return v <= a[0];
      case ">": return v > a[0];
      case ">=": return v >= a[0];
      case "between": return v >= a[0] && v <= a[1];
      case "in": return a.includes(v);
      default: throw new Error(`an unknown test [:${op} …]`);
    }
  }
  if (t && typeof t === "object") return v && typeof v === "object" && holds(t, v);
  return v === t;
}

/** Does every test of a :when hold of an event? */
export function holds(when, event) {
  return Object.entries(when || {}).every(([k, t]) => test(t, event[k]));
}

/** A small seeded random (mulberry32): the same seed, the same numbers. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A chooser over a strategies file. choose(events) — the events heard at one moment (a phrase's end, and the key
 *  change it told, if any) — → {strategy, event, candidates, why} or null when nothing holds and :otherwise is nil. */
export function chooser(file) {
  const C = file.chooser || {}, all = file.strategies || [];
  const random = rng(C.seed ?? 1);
  let last = null;
  return {
    choose(events) {
      const candidates = [];
      for (const s of all) {
        const e = events.find((ev) => holds(s.when, ev));
        if (!e) continue;
        if (s.id === last && !(s.repeat ?? C.repeat)) continue;
        candidates.push({ s, e });
      }
      // (only the highest :priority among those that hold)
      const top = Math.max(...candidates.map((c) => c.s.priority ?? 0));
      candidates.splice(0, candidates.length, ...candidates.filter((c) => (c.s.priority ?? 0) === top));
      let pick = null;
      if (candidates.length) {
        const total = candidates.reduce((a, c) => a + (c.s.weight ?? 1), 0);
        let r = random() * total;
        pick = candidates.find((c) => (r -= c.s.weight ?? 1) < 0) || candidates[candidates.length - 1];
      }
      if (!pick) {
        if (!C.otherwise) { last = null; return null; }
        pick = { s: { id: "otherwise", do: { engine: C.otherwise }, why: "no strategy holds" }, e: events[0] };
      }
      last = pick.s.id;
      return { strategy: pick.s, event: pick.e, candidates: candidates.map((c) => c.s.id), why: pick.s.why || "" };
    },
  };
}
