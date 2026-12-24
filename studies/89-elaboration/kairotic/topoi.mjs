// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/topoi.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as choose from '../../80-answer/kairotic/choose.mjs';
var cadence_holes = ["antepenult", "penult", "last"];
var topoi = [({"id": "compound-64", "family": "cadence", "holes": cadence_holes, "when": ({"type": "authentic", "figure": "sixfour"}), "why": "Compound: the V's two quarters as 6/4–5/3.", "source": ({"book": "IJzerman, Harmony, Counterpoint, Partimento", "ref": "3.1"})}), ({"id": "compound-43", "family": "cadence", "holes": cadence_holes, "when": ({"type": "authentic", "figure": "sus43"}), "why": "Compound: the tonic held over the V's bass as a 4th that falls to the 3rd, 5/4–5/3.", "source": ({"book": "IJzerman, Harmony, Counterpoint, Partimento", "ref": "3.1"})}), ({"id": "with-65", "family": "cadence", "holes": cadence_holes, "when": ({"type": "authentic", "ante-bass": "fa", "ante-chord": "ii", "ante-seventh": true}), "why": "With 6/5 on fa (ii6/5–V–I): Bach's commonest approach to the V (31 % of his authentic cadences).", "source": ({"book": "IJzerman, Harmony, Counterpoint, Partimento", "ref": "6.1"}), "asks": [({"step": "inner-voices", "why": "the 7th of ii6/5 (do) held in its voice from the chord before, falling to ti"})]}), ({"id": "dominant-7", "family": "cadence", "holes": cadence_holes, "when": ({"type": "authentic", "figure": "seven"}), "why": "The V with its 7th, fa, falling to mi.", "source": ({"book": "IJzerman, Harmony, Counterpoint, Partimento", "ref": "6.4"})}), ({"id": "simple", "family": "cadence", "holes": cadence_holes, "when": ({"type": "authentic"}), "why": "Simple: only consonances, the V plain.", "source": ({"book": "IJzerman, Harmony, Counterpoint, Partimento", "ref": "3.1"})}), ({"id": "tenor", "family": "cadence", "holes": cadence_holes, "when": ({"type": "authentic-6", "penult-bass": "re"}), "why": "Tenor cadence: the bass re–do, the V as 4/3.", "source": ({"book": "IJzerman, Harmony, Counterpoint, Partimento", "ref": "6.1"})}), ({"id": "leading-tone", "family": "cadence", "holes": cadence_holes, "when": ({"type": "authentic-6"}), "why": "The bass ti–do, the V as 6/5 or vii°6.", "source": ({"book": "IJzerman, Harmony, Counterpoint, Partimento", "ref": "6.5"})}), ({"id": "plagal", "family": "cadence", "holes": cadence_holes, "when": ({"type": "plagal"}), "why": "Plagal: IV (or IV6) to I.", "source": ({"book": "IJzerman, Harmony, Counterpoint, Partimento", "ref": "3.1"})}), ({"id": "half", "family": "cadence", "holes": cadence_holes, "when": ({"type": "half"}), "why": "Half cadence: the phrase left open on the V.", "source": ({"book": "IJzerman, Harmony, Counterpoint, Partimento", "ref": "3.1"})}), ({"id": "phrygian", "family": "cadence", "holes": cadence_holes, "when": ({"type": "phrygian"}), "why": "Phrygian: iv6–V in minor, the bass falling le–sol.", "source": ({"book": "IJzerman, Harmony, Counterpoint, Partimento", "ref": "3.1"})}), ({"id": "deceptive", "family": "cadence", "holes": cadence_holes, "when": ({"type": "deceptive"}), "why": "Deceptive: sol–la (in minor sol–le) in the bass.", "source": ({"book": "IJzerman, Harmony, Counterpoint, Partimento", "ref": "3.1"}), "asks": [({"step": "inner-voices", "why": "over V–vi the leading tone rises, the other voices fall (no 5ths), and vi doubles its 3rd"})]})];
var by_id = squint_core.into(({}), squint_core.map((function (tp) {
return [squint_core.get(tp, "id"), tp];

}), topoi));
var cadence_facts = function (ty, fig, bass, ach, sev) {
return ({"type": ty, "figure": fig, "ante-bass": squint_core.nth(bass, 0), "penult-bass": squint_core.nth(bass, 1), "ante-chord": ach, "ante-seventh": squint_core.boolean$(sev)});

};
var topos_of = function (family, facts) {
return squint_core.some((function (tp) {
if (squint_core.truth_((((squint_core.get(tp, "family") === family)) && (choose.holds(squint_core.get(tp, "when"), facts))))) {
return squint_core.get(tp, "id");
};

}), topoi);

};

export { cadence_holes, topoi, by_id, cadence_facts, topos_of }
