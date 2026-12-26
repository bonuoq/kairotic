;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · step 2's moulds of dissonance (discussion #731): the prepared 7ths Bach writes most, each as a
;; chord the bass and the bridge must take on one quarter, its 7th held from the quarter before and falling a step on
;; the quarter after. Step 2 places them under the soprano; the voice that holds the 7th is written with the line
;; (:tie), and step 4 keeps it.
;;
;; The counts are Bach's (tools/moulds.mjs), from 1 832 phrases of the 297 chorales whose number is not a multiple of 5 (the corpus of
;; studies/_shared/chorales, after Craig Sapp's edition, CC BY-NC-SA 4.0; these counts are MPL-2.0, see THIRD_PARTY.md):
;; the chord on a quarter, read from his four voices (its 5th may be left out), the bass on the mould's tone of it, its
;; 7th held in the same voice from the quarter before and falling a step (or a semitone) on the quarter after: 463 in
;; 406 phrases. :cadence is the share of them in a phrase's last three quarters, :strong on a strong quarter, :voices
;; which voice holds the 7th. Where the 7th goes is the bridge's (after the ii6/5, Bach's chord is often the cadential
;; 6/4, which holds it: those 43 are not counted here). :ijzerman names the cadence of J. IJzerman's *Harmony, Counterpoint, Partimento* (2018), appendix II,
;; that has the same 7th, where there is one (his book is not quoted here).
;;
;; Each mould, in a key's own semitones above its tonic: :root, the chord's root; :kinds, the 7th chords it may be, by
;; mode; :bass, which tone of the chord the bass takes (0 root, 1 3rd, 2 5th, 3 the 7th: then the bass holds it).

(ns moulds)

(def moulds
  [{:id "ii6/5" :name "ii6/5 to V" :root 2 :kinds {"major" ["m7"] "minor" ["ø7"]} :bass 1
    :bach 218 :cadence 0.89 :strong 0.84 :voices {"A" 118 "T" 76 "S" 24} :ijzerman "④–⑤–① with 6/5 on ④ (three parts)"
    :why "the 6/5 over ④ before the dominant, its 5th (the tonic) held from the chord before: Bach's commonest prepared dissonance, most of it at the cadence"}
   {:id "V6/5" :name "V6/5 to I" :root 7 :kinds {"major" ["7"] "minor" ["7"]} :bass 1
    :bach 79 :cadence 0.37 :strong 0.38 :voices {"S" 42 "A" 19 "T" 18}
    :why "the dominant's 6/5 over the leading tone, its 7th (④) held from the chord before and falling to ③"}
   {:id "IV6/5" :name "IV6/5 to V" :root 5 :kinds {"major" ["maj7"] "minor" ["m7"]} :bass 1
    :bach 17 :cadence 0.35 :strong 0.82 :voices {"A" 13 "T" 3 "S" 1}
    :why "the 6/5 over ⑥ rising to the dominant, its 5th (③) held from the chord before and falling to ②"}
   {:id "V4/2" :name "V4/2 to I6" :root 7 :kinds {"major" ["7"] "minor" ["7"]} :bass 3
    :bach 30 :cadence 0 :strong 0.67 :voices {"B" 30} :ijzerman "the 2–3 in the lower voice (two parts, and the discant cadence)"
    :why "the bass holds ④ while the dominant comes over it, and falls to ③: the suspension in the bass"}
   {:id "V7" :name "V7 to I" :root 7 :kinds {"major" ["7"] "minor" ["7"]} :bass 0
    :bach 44 :cadence 0.68 :strong 0.25 :voices {"S" 26 "A" 10 "T" 8}
    :why "the dominant's 7th prepared, the bass leaping a 4th up (or a 5th down) to the tonic"}
   {:id "ii7" :name "ii7 to V" :root 2 :kinds {"major" ["m7"] "minor" ["ø7"]} :bass 0
    :bach 34 :cadence 0.47 :strong 0.74 :voices {"A" 22 "T" 8 "S" 4}
    :why "the 7th over ②, the tonic held from the chord before, the bass leaping to the dominant"}
   {:id "ii4/2" :name "ii4/2 to V6/5" :root 2 :kinds {"major" ["m7"] "minor" ["ø7"]} :bass 3
    :bach 19 :cadence 0.26 :strong 0.89 :voices {"B" 18 "T" 1} :ijzerman "the 2–3 in the lower voice"
    :why "the bass holds the tonic under ②'s 7th chord, and falls to the leading tone"}
   {:id "IV7" :name "IV7 to V" :root 5 :kinds {"major" ["maj7"] "minor" ["m7"]} :bass 0
    :bach 22 :cadence 0.36 :strong 0.68 :voices {"S" 11 "T" 6 "A" 5}
    :why "the 7th over ④, held from the chord before, falling to ② as the bass rises a step to the dominant (7–5)"}])
