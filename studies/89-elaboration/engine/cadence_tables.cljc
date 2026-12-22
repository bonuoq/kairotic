;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · the cadence step's tables, counted by tools/count.mjs (do not edit by hand): from 1627 of the
;; 1832 phrases of the 297 chorales of Bach's whose number is not a multiple of 5 (the corpus of
;; studies/_shared/chorales, after Craig Sapp's edition, CC BY-NC-SA 4.0; these counts are MPL-2.0, see THIRD_PARTY.md).
;; {table {row {outcome weight}}}: each phrase weighs 1, shared among the readings that fit his notes.

(ns cadence_tables)

(def tables
  {"after-previous" {"major" {"0" 210
                              "1" 331.5
                              "2" 123
                              "3+" 20.5}
                     "minor" {"0" 164.5
                              "1" 261.333
                              "2" 103.167
                              "3+" 9}}
   "ante-chord" {"major|authentic-6|do,ti" {"IV6/4" 3}
                 "major|authentic-6|fa,re" {"IV" 7.667
                                            "ii6/5" 7.167
                                            "vii4/3" 3.167}
                 "major|authentic-6|la,re" {"vi" 1}
                 "major|authentic-6|la,ti" {"IV6" 4
                                            "IV6/5" 3.667
                                            "V4/3/V" 1.5
                                            "ii4/3" 4.667
                                            "vi" 5.667
                                            "vi7" 0.5}
                 "major|authentic-6|mi,re" {"I6" 2.333
                                            "iii" 1.333
                                            "vi4/3" 2.333}
                 "major|authentic-6|mi,ti" {"I6/5" 0.5
                                            "iii" 0.5}
                 "major|authentic-6|re,re" {"V6/4" 1
                                            "V7/V" 1
                                            "ii" 0.5
                                            "ii7" 2
                                            "vii6" 2.833
                                            "vii6/5" 0.667}
                 "major|authentic-6|re,ti" {"V/V" 1.2
                                            "ii" 2.2
                                            "vii6/5" 3.2}
                 "major|authentic-6|sol,ti" {"I4/3" 0.667
                                             "V" 1.667
                                             "iii6" 0.333
                                             "iii6/5" 1.333}
                 "major|authentic-6|te,ti" {"–" 3}
                 "major|authentic-6|ti,ti" {"V6" 10
                                            "iii4/3" 7
                                            "vii" 4}
                 "major|authentic|do,sol" {"I" 18.167
                                           "IV4/3" 5
                                           "IV6/4" 0.667
                                           "vi6" 0.333
                                           "vi6/5" 17.833}
                 "major|authentic|fa,sol" {"IV" 70.833
                                           "IV7" 5.833
                                           "ii6" 6
                                           "ii6/5" 74.667
                                           "vii4/3" 69.833
                                           "vii6/4" 1.833}
                 "major|authentic|fi,sol" {"V6/5/V" 27
                                           "V6/V" 5}
                 "major|authentic|la,sol" {"IV6" 4
                                           "IV6/5" 3.25
                                           "V4/3/V" 2.75
                                           "V6/4/V" 0.5
                                           "ii4/3" 4.25
                                           "ii6/4" 0.5
                                           "vi" 5.75}
                 "major|authentic|le,sol" {"–" 1}
                 "major|authentic|mi,sol" {"I6" 16.667
                                           "iii" 12.833
                                           "iii7" 0.333
                                           "vi4/3" 16.167}
                 "major|authentic|re,sol" {"V/V" 3.167
                                           "V6/4" 0.667
                                           "V7/V" 5.833
                                           "ii" 7
                                           "ii7" 8.833
                                           "vii6" 3.667
                                           "vii6/5" 7.833}
                 "major|authentic|sol,sol" {"V" 182}
                 "major|authentic|ti,sol" {"V6" 5.667
                                           "iii4/3" 4.667
                                           "vii" 4.667}
                 "major|deceptive|do,sol" {"I" 0.833
                                           "IV4/3" 0.333
                                           "vi6" 0.833}
                 "major|deceptive|fa,sol" {"IV" 2.167
                                           "ii6" 0.5
                                           "ii6/5" 1.667
                                           "vii4/3" 1.667}
                 "major|deceptive|mi,sol" {"I6" 1
                                           "iii" 0.667
                                           "iii7" 0.333
                                           "vi4/3" 1}
                 "major|deceptive|sol,sol" {"V" 3}
                 "major|half|do,do" {"I" 3.833
                                     "IV6/4" 3
                                     "vi6" 1
                                     "vi6/5" 2.5}
                 "major|half|do,fa" {"I" 1.5
                                     "IV4/3" 1
                                     "vi6/5" 1.5}
                 "major|half|do,la" {"I" 0.333
                                     "IV4/3" 0.333
                                     "vi6/5" 0.333}
                 "major|half|do,mi" {"I" 3.5
                                     "vi6" 0.5
                                     "vi6/5" 3}
                 "major|half|do,re" {"I" 3.5
                                     "I7" 0.833
                                     "IV4/3" 3
                                     "vi6/5" 4.333}
                 "major|half|fa,do" {"IV" 1.833
                                     "ii6/5" 0.333
                                     "vii4/3" 0.833}
                 "major|half|fa,fi" {"IV" 1.333
                                     "ii6/5" 1.333
                                     "vii4/3" 0.333}
                 "major|half|fa,la" {"IV" 0.333
                                     "ii6" 0.333
                                     "vii4/3" 0.333}
                 "major|half|fa,mi" {"IV" 1
                                     "vii4/3" 1}
                 "major|half|fa,re" {"vii6/4" 1}
                 "major|half|fi,mi" {"V6/5/V" 1}
                 "major|half|fi,re" {"V6/5/V" 1
                                     "V6/V" 1.5}
                 "major|half|fi,sol" {"V6/V" 8.333}
                 "major|half|la,do" {"IV6" 2.75
                                     "IV6/5" 1.667
                                     "V4/3/V" 2.25
                                     "ii4/3" 2.917
                                     "vi" 3.917
                                     "vi7" 0.5}
                 "major|half|la,fi" {"IV6/5" 0.5
                                     "vi" 0.5}
                 "major|half|la,la" {"IV6" 0.25
                                     "IV6/5" 0.5
                                     "V4/3/V" 0.25
                                     "ii4/3" 0.25
                                     "vi" 0.5
                                     "vi7" 0.25}
                 "major|half|la,mi" {"V4/3/V" 1
                                     "ii4/3" 1
                                     "vi" 1}
                 "major|half|la,re" {"IV6" 0.25
                                     "IV6/5" 3
                                     "V4/3/V" 0.25
                                     "ii4/3" 0.25
                                     "vi" 2
                                     "vi7" 1.25}
                 "major|half|la,sol" {"IV6" 0.25
                                      "V4/3/V" 0.25
                                      "ii4/3" 0.25
                                      "vi" 0.25}
                 "major|half|me,re" {"–" 0.333}
                 "major|half|mi,do" {"I6" 3.167
                                     "I6/5" 2.333
                                     "iii" 5
                                     "vi4/3" 2.167
                                     "vi6/4" 1.333}
                 "major|half|mi,fa" {"I6" 2.333
                                     "iii" 2.333
                                     "vi4/3" 0.333}
                 "major|half|mi,fi" {"I6" 0.833
                                     "iii" 0.333
                                     "vi4/3" 0.833}
                 "major|half|mi,la" {"I6" 1
                                     "I6/5" 0.333
                                     "iii" 0.333
                                     "vi6/4" 1.333}
                 "major|half|mi,mi" {"I6" 1
                                     "I6/5" 0.5
                                     "iii" 0.5
                                     "iii7" 0.5
                                     "vi4/3" 0.5
                                     "vi6/4" 1}
                 "major|half|mi,re" {"I6" 1.667
                                     "iii" 0.667
                                     "vi4/3" 1.667}
                 "major|half|ra,re" {"–" 1}
                 "major|half|re,do" {"V6/4" 0.333
                                     "V7/V" 0.667
                                     "ii" 0.333
                                     "ii7" 1.167
                                     "vii6" 1.167
                                     "vii6/5" 0.333}
                 "major|half|re,fa" {"V7/V" 0.333
                                     "ii7" 0.333
                                     "vii6/5" 0.333}
                 "major|half|re,fi" {"V/V" 0.333
                                     "ii" 0.333}
                 "major|half|re,mi" {"V/V" 1.333
                                     "ii" 2.833
                                     "ii7" 1.5
                                     "vii6" 1.5
                                     "vii6/5" 2.833}
                 "major|half|re,re" {"V/V" 1.417
                                     "V6/4" 4.917
                                     "V7/V" 0.5
                                     "ii" 1.417
                                     "ii7" 0.5
                                     "vii6" 2.5
                                     "vii6/5" 0.75}
                 "major|half|re,sol" {"V/V" 0.25
                                      "V6/4" 0.25
                                      "ii" 0.25
                                      "vii6/5" 0.25}
                 "major|half|sol,do" {"I4/3" 0.333
                                      "V" 2.333
                                      "iii6/5" 2.333}
                 "major|half|sol,fi" {"I6/4" 0.5}
                 "major|half|sol,la" {"I4/3" 0.333
                                      "I6/4" 0.333
                                      "V" 0.667
                                      "iii6/5" 0.667}
                 "major|half|sol,mi" {"V" 0.5
                                      "iii6/5" 0.5}
                 "major|half|sol,re" {"I4/3" 1.667
                                      "I6/4" 0.5
                                      "V" 5.167
                                      "iii6" 0.333
                                      "iii6/5" 4.333}
                 "major|half|sol,sol" {"V" 5}
                 "major|half|te,la" {"–" 1}
                 "major|half|te,mi" {"–" 1}
                 "major|half|ti,do" {"V6" 5.167
                                     "iii4/3" 4.167
                                     "iii6/4" 0.5
                                     "vii" 1.167}
                 "major|half|ti,la" {"V6" 1
                                     "iii4/3" 1
                                     "iii6/4" 2
                                     "vii" 1}
                 "major|half|ti,re" {"V6" 2.333
                                     "iii4/3" 1.333
                                     "vii" 0.333
                                     "vii7" 2}
                 "major|half|ti,ti" {"V6" 0.333
                                     "iii4/3" 0.333
                                     "vii" 0.333}
                 "major|plagal|do,fa" {"I" 0.833
                                       "I7" 0.5
                                       "IV4/3" 0.333
                                       "vi6" 0.333
                                       "vi6/5" 1}
                 "major|plagal|do,la" {"I" 0.5
                                       "vi6/5" 0.5}
                 "major|plagal|fa,fa" {"IV" 5.167
                                       "ii6/5" 2.667
                                       "vii4/3" 1.167
                                       "vii6/4" 1}
                 "major|plagal|fa,la" {"IV" 4
                                       "ii6/5" 4}
                 "major|plagal|la,fa" {"IV6" 2.25
                                       "IV6/5" 2.5
                                       "V4/3/V" 0.75
                                       "ii4/3" 1.25
                                       "vi" 4.25}
                 "major|plagal|la,la" {"IV6" 0.5
                                       "IV6/5" 1
                                       "vi" 1
                                       "vi7" 0.5}
                 "major|plagal|mi,fa" {"I6" 6.333
                                       "iii" 1.833
                                       "vi4/3" 5.833}
                 "major|plagal|re,fa" {"V/V" 0.667
                                       "ii" 1.667
                                       "vii6" 1
                                       "vii6/5" 0.667}
                 "major|plagal|re,la" {"ii" 0.5
                                       "vii6" 0.5}
                 "major|plagal|sol,la" {"I4/3" 0.833
                                        "V" 3.333
                                        "iii6/5" 1.833}
                 "major|plagal|te,la" {"–" 1}
                 "major|plagal|ti,fa" {"V6" 0.333
                                       "iii4/3" 0.333
                                       "vii" 0.333}
                 "major|plagal|ti,la" {"V6" 1.333
                                       "iii4/3" 0.833
                                       "vii" 0.833}
                 "minor|authentic-6|do,ti" {"I" 0.75
                                            "IV6/4" 0.833
                                            "VI6" 0.333
                                            "VI6/5" 0.25
                                            "i" 0.75
                                            "iv4/3" 0.25
                                            "iv6/4" 0.333}
                 "minor|authentic-6|fa,re" {"IV" 0.333
                                            "ii6" 0.333
                                            "iv" 0.333
                                            "vii6/4" 1}
                 "minor|authentic-6|fa,ti" {"IV" 1.767
                                            "VII4/3" 1.35
                                            "ii6" 0.25
                                            "ii6/5" 3.267
                                            "iv" 4.017
                                            "vii4/3" 1.35}
                 "minor|authentic-6|la,ti" {"IV6" 9}
                 "minor|authentic-6|le,ti" {"VI" 1.167
                                            "VI7" 0.5
                                            "ii4/3" 0.667
                                            "iv6" 0.833
                                            "iv6/5" 0.833}
                 "minor|authentic-6|me,re" {"III" 1.5
                                            "VI4/3" 0.5
                                            "i6" 1}
                 "minor|authentic-6|me,ti" {"III" 2
                                            "VI6/4" 1
                                            "i6/5" 2}
                 "minor|authentic-6|re,ti" {"V6/4" 0.25
                                            "VII6" 0.25
                                            "ii" 0.25
                                            "vii6" 0.25}
                 "minor|authentic-6|te,ti" {"III4/3" 3
                                            "III6/4" 3
                                            "VII" 7}
                 "minor|authentic-6|ti,re" {"V6" 1}
                 "minor|authentic-6|ti,ti" {"V6" 2
                                            "vii" 1
                                            "vii7" 1}
                 "minor|authentic|do,sol" {"I" 4.117
                                           "IV6/4" 0.2
                                           "VI6" 0.667
                                           "VI6/5" 9.283
                                           "i" 9.95
                                           "iv4/3" 2.583
                                           "iv6/4" 0.2}
                 "minor|authentic|fa,sol" {"IV" 0.867
                                           "VII4/3" 26.617
                                           "ii6" 2.667
                                           "ii6/5" 28.283
                                           "iv" 25.95
                                           "iv7" 2.333
                                           "vii4/3" 26.617}
                 "minor|authentic|fi,sol" {"V6/5/V" 15
                                           "V6/V" 1}
                 "minor|authentic|la,sol" {"V4/3/V" 1}
                 "minor|authentic|le,sol" {"VI" 4.167
                                           "VI7" 1.667
                                           "ii4/3" 3
                                           "ii6/4" 1
                                           "iv6" 2.167
                                           "iv6/5" 3.667}
                 "minor|authentic|me,sol" {"III" 4.333
                                           "III7" 1
                                           "VI4/3" 3.333
                                           "i6" 6.333}
                 "minor|authentic|re,sol" {"V6/4" 0.25
                                           "V7/V" 0.5
                                           "VII6" 1.417
                                           "ii" 0.583
                                           "ii7" 0.833
                                           "vii6" 1.417}
                 "minor|authentic|sol,sol" {"V" 104}
                 "minor|authentic|te,sol" {"III4/3" 0.5
                                           "VII" 0.5}
                 "minor|authentic|ti,sol" {"V6" 1.5
                                           "vii" 1}
                 "minor|deceptive|do,sol" {"I" 0.667
                                           "VI6/5" 1.667
                                           "i" 1.667}
                 "minor|deceptive|fa,sol" {"IV" 0.2
                                           "VII4/3" 0.95
                                           "ii6/5" 0.95
                                           "iv" 0.95
                                           "vii4/3" 0.95}
                 "minor|deceptive|me,sol" {"III" 2
                                           "i6" 0.5
                                           "i6/5" 1.5}
                 "minor|deceptive|sol,sol" {"V" 7}
                 "minor|deceptive|te,sol" {"III4/3" 0.2
                                           "VII" 0.2}
                 "minor|half|do,do" {"I" 2
                                     "VI6/5" 5
                                     "i" 5
                                     "iv6/4" 7}
                 "minor|half|do,fa" {"I" 1.25
                                     "VI6" 0.5
                                     "VI6/5" 2.25
                                     "i" 2.75
                                     "iv4/3" 0.25}
                 "minor|half|do,me" {"I" 0.917
                                     "VI6" 2
                                     "VI6/5" 6.917
                                     "i" 8.917
                                     "iv4/3" 0.25}
                 "minor|half|do,re" {"I7" 0.333
                                     "VI6/5" 6.833
                                     "i" 6.5
                                     "i7" 0.333}
                 "minor|half|fa,do" {"IV" 0.4
                                     "VII4/3" 0.4
                                     "ii6/5" 0.4
                                     "iv" 0.4
                                     "vii4/3" 0.4}
                 "minor|half|fa,fa" {"ii6/5" 0.5
                                     "iv" 0.5}
                 "minor|half|fa,fi" {"IV" 0.25
                                     "VII4/3" 0.75
                                     "VII6/4" 0.25
                                     "ii6" 0.75
                                     "ii6/5" 0.25
                                     "iv" 0.75
                                     "vii4/3" 0.75
                                     "vii6/4" 0.25}
                 "minor|half|fa,sol" {"VII4/3" 0.25
                                      "ii6/5" 0.25
                                      "iv" 0.25
                                      "vii4/3" 0.25}
                 "minor|half|la,do" {"IV6" 5.5
                                     "V4/3/V" 0.5}
                 "minor|half|la,re" {"IV6" 1
                                     "V4/3/V" 1}
                 "minor|half|le,fa" {"VI" 0.5
                                     "iv6/5" 0.5}
                 "minor|half|le,fi" {"VI" 1
                                     "iv6/5" 1}
                 "minor|half|le,sol" {"ii4/3" 0.2
                                      "iv6" 0.2}
                 "minor|half|me,do" {"III" 1.333
                                     "VI4/3" 1.833
                                     "i6" 2.333
                                     "i6/5" 0.5}
                 "minor|half|me,fa" {"III" 1.667
                                     "VI4/3" 0.333
                                     "VI6/4" 0.333
                                     "i6" 0.333
                                     "i6/5" 0.333}
                 "minor|half|me,me" {"VI4/3" 0.5
                                     "i6" 0.5}
                 "minor|half|mi,fa" {"I6/5" 1}
                 "minor|half|mi,fi" {"I6" 2
                                     "I6/5" 1}
                 "minor|half|ra,re" {"–" 1}
                 "minor|half|re,do" {"V6/4" 1.25
                                     "VII6" 2.583
                                     "ii" 2.583
                                     "vii6" 2.583}
                 "minor|half|re,fa" {"VII6/5" 0.333
                                     "ii" 0.333
                                     "vii6/5" 0.333}
                 "minor|half|re,me" {"V6/4" 0.5
                                     "VII6" 0.5
                                     "ii" 0.5
                                     "vii6" 0.5}
                 "minor|half|re,re" {"V/V" 11.833
                                     "V6/4" 5.333
                                     "V7/V" 1
                                     "VII6" 3
                                     "ii7" 1}
                 "minor|half|re,sol" {"V/V" 0.833}
                 "minor|half|sol,do" {"V" 1}
                 "minor|half|sol,re" {"I4/3" 1
                                      "I6/4" 0.25
                                      "III6/5" 1.75
                                      "V" 1.75
                                      "i4/3" 1
                                      "i6/4" 0.25}
                 "minor|half|sol,sol" {"V" 1}
                 "minor|half|te,do" {"III4/3" 2.5
                                     "VII" 4.5}
                 "minor|half|te,re" {"III4/3" 0.5
                                     "VII" 0.5}
                 "minor|half|te,te" {"III4/3" 0.5
                                     "VII" 0.5}
                 "minor|half|ti,do" {"V6" 15.5
                                     "vii" 5.5
                                     "vii7" 6}
                 "minor|phrygian|do,le" {"I" 5.2
                                         "VI6/5" 8.7
                                         "i" 8.7
                                         "iv4/3" 4}
                 "minor|phrygian|fa,le" {"VII4/3" 0.5
                                         "VII6/4" 0.667
                                         "ii6" 0.667
                                         "ii6/5" 0.5
                                         "iv" 0.5
                                         "vii4/3" 0.5
                                         "vii6/4" 0.667}
                 "minor|phrygian|le,le" {"VI" 4.333
                                         "VI7" 4.5
                                         "ii4/3" 1.833
                                         "iv6" 2.667
                                         "iv6/5" 3.667}
                 "minor|phrygian|me,le" {"III" 1
                                         "VI4/3" 2.5
                                         "i6" 2.5}
                 "minor|phrygian|sol,le" {"I6/4" 0.75
                                          "III6" 0.333
                                          "III6/5" 1.75
                                          "V" 2.083
                                          "i6/4" 1.083}
                 "minor|phrygian|te,le" {"III4/3" 1
                                         "III6/4" 3}
                 "minor|plagal|do,fa" {"I" 0.833
                                       "VI6" 0.833
                                       "VI6/5" 3.333
                                       "i" 4.167
                                       "iv4/3" 0.833}
                 "minor|plagal|fa,fa" {"IV" 0.667
                                       "VII4/3" 0.25
                                       "ii6" 0.5
                                       "ii6/5" 0.583
                                       "iv" 1.417
                                       "vii4/3" 0.25}
                 "minor|plagal|fa,la" {"IV" 0.2
                                       "VII4/3" 0.2
                                       "ii6/5" 0.2
                                       "iv" 0.2
                                       "vii4/3" 0.2}
                 "minor|plagal|le,fa" {"VI" 0.667
                                       "VI7" 0.5
                                       "ii4/3" 0.667
                                       "ii6/4" 1
                                       "iv6" 1.167}
                 "minor|plagal|me,fa" {"III" 0.667
                                       "VI4/3" 1.167
                                       "i6" 0.5
                                       "i6/5" 0.667}
                 "minor|plagal|me,la" {"III" 0.5
                                       "i6/5" 0.5}
                 "minor|plagal|mi,fa" {"I6" 6}
                 "minor|plagal|re,fa" {"VII6" 0.333
                                       "VII6/5" 1.333
                                       "ii" 1
                                       "ii7" 0.667
                                       "vii6" 0.333
                                       "vii6/5" 1.333}
                 "minor|plagal|sol,fa" {"I6/4" 0.5
                                        "III6/5" 0.5
                                        "V" 0.5
                                        "i6/4" 0.5}
                 "minor|plagal|sol,la" {"I4/3" 0.833
                                        "III6/5" 1.833
                                        "V" 0.5
                                        "i4/3" 0.833}
                 "minor|plagal|te,fa" {"VII" 1}}
   "approach" {"major|authentic-6|re" {"fa" 18
                                       "la" 1
                                       "mi" 6
                                       "re" 8}
               "major|authentic-6|ti" {"do" 3
                                       "la" 20
                                       "mi" 1
                                       "re" 6.6
                                       "sol" 4
                                       "te" 3
                                       "ti" 21}
               "major|authentic|sol" {"do" 42
                                      "fa" 229
                                      "fi" 32
                                      "la" 21
                                      "le" 1
                                      "mi" 46
                                      "re" 37
                                      "sol" 182
                                      "ti" 15}
               "major|deceptive|sol" {"do" 2
                                      "fa" 6
                                      "mi" 3
                                      "sol" 3}
               "major|half|do" {"do" 10.333
                                "fa" 3
                                "la" 14
                                "mi" 14
                                "re" 4
                                "sol" 5
                                "ti" 11}
               "major|half|fa" {"do" 4
                                "mi" 5
                                "re" 1}
               "major|half|fi" {"fa" 3
                                "la" 1
                                "mi" 2
                                "re" 0.667
                                "sol" 0.5}
               "major|half|la" {"do" 1
                                "fa" 1
                                "la" 2
                                "mi" 3
                                "sol" 2
                                "te" 1
                                "ti" 5}
               "major|half|mi" {"do" 7
                                "fa" 2
                                "fi" 1
                                "la" 3
                                "mi" 4
                                "re" 10
                                "sol" 1
                                "te" 1}
               "major|half|re" {"do" 11.667
                                "fa" 1
                                "fi" 2.5
                                "la" 7
                                "me" 0.333
                                "mi" 4
                                "ra" 1
                                "re" 12
                                "sol" 12
                                "ti" 6}
               "major|half|sol" {"fi" 8.333
                                 "la" 1
                                 "re" 1
                                 "sol" 5}
               "major|half|ti" {"ti" 1}
               "major|plagal|fa" {"do" 3
                                  "fa" 10
                                  "la" 11
                                  "mi" 14
                                  "re" 4
                                  "ti" 1}
               "major|plagal|la" {"do" 1
                                  "fa" 8
                                  "la" 3
                                  "re" 1
                                  "sol" 6
                                  "te" 1
                                  "ti" 3}
               "minor|authentic-6|re" {"fa" 2
                                       "me" 3
                                       "ti" 1}
               "minor|authentic-6|ti" {"do" 3.5
                                       "fa" 12
                                       "la" 9
                                       "le" 4
                                       "me" 5
                                       "re" 1
                                       "te" 13
                                       "ti" 4}
               "minor|authentic|sol" {"do" 27
                                      "fa" 113.333
                                      "fi" 16
                                      "la" 1
                                      "le" 15.667
                                      "me" 15
                                      "re" 5
                                      "sol" 104
                                      "te" 1
                                      "ti" 2.5}
               "minor|deceptive|sol" {"do" 4
                                      "fa" 4
                                      "me" 4
                                      "sol" 7
                                      "te" 0.4}
               "minor|half|do" {"do" 19
                                "fa" 2
                                "la" 6
                                "me" 6
                                "re" 9
                                "sol" 1
                                "te" 7
                                "ti" 27}
               "minor|half|fa" {"do" 7
                                "fa" 1
                                "le" 1
                                "me" 3
                                "mi" 1
                                "re" 1}
               "minor|half|fi" {"fa" 4
                                "le" 2
                                "mi" 3}
               "minor|half|me" {"do" 19
                                "me" 1
                                "re" 2}
               "minor|half|re" {"do" 14
                                "la" 2
                                "ra" 1
                                "re" 22.167
                                "sol" 6
                                "te" 1}
               "minor|half|sol" {"fa" 1
                                 "le" 0.4
                                 "re" 0.833
                                 "sol" 1}
               "minor|half|te" {"te" 1}
               "minor|phrygian|le" {"do" 26.6
                                    "fa" 4
                                    "le" 17
                                    "me" 6
                                    "sol" 6
                                    "te" 4}
               "minor|plagal|fa" {"do" 10
                                  "fa" 3.667
                                  "le" 4
                                  "me" 3
                                  "mi" 6
                                  "re" 5
                                  "sol" 2
                                  "te" 1}
               "minor|plagal|la" {"fa" 1
                                  "me" 1
                                  "sol" 4}}
   "beat" {"strong" {"authentic" 884.5
                     "authentic-6" 148.5
                     "deceptive" 33
                     "half" 348.167
                     "phrygian" 63.6
                     "plagal" 105.667}
           "weak" {"authentic" 21
                   "authentic-6" 0.6
                   "deceptive" 0.4
                   "half" 20.567
                   "plagal" 1}}
   "figure" {"major|authentic|long|fa,mi" {"seven" 2}
             "major|authentic|long|re,do" {"plain" 9
                                           "seven" 7
                                           "sixfour" 30
                                           "sus43" 80}
             "major|authentic|long|re,mi" {"sixfour" 1
                                           "sus43" 1}
             "major|authentic|long|sol,mi" {"plain" 2
                                            "sixfour" 1
                                            "sus43" 4}
             "major|authentic|long|ti,do" {"plain" 4
                                           "seven" 3
                                           "sixfour" 14
                                           "sus43" 15}
             "major|authentic|long|ti,sol" {"plain" 3
                                            "seven" 6}
             "major|authentic|short|do,do" {"sus43" 2}
             "major|authentic|short|fa,mi" {"seven" 22}
             "major|authentic|short|re,do" {"plain" 207
                                            "seven" 14
                                            "sus43" 46}
             "major|authentic|short|re,mi" {"plain" 37
                                            "sus43" 6}
             "major|authentic|short|sol,mi" {"plain" 8
                                             "sus43" 2}
             "major|authentic|short|sol,sol" {"seven" 1
                                              "sus43" 2}
             "major|authentic|short|ti,do" {"plain" 55
                                            "seven" 11}
             "major|authentic|short|ti,sol" {"plain" 9
                                             "seven" 1}
             "major|deceptive|long|re,do" {"sus43" 1}
             "major|deceptive|long|sol,mi" {"plain" 1
                                            "sus43" 1}
             "major|deceptive|short|re,do" {"plain" 4
                                            "sus43" 3}
             "major|deceptive|short|sol,mi" {"plain" 1}
             "major|deceptive|short|ti,do" {"plain" 3}
             "major|half|long|ti,re" {"plain" 2}
             "major|half|long|ti,sol" {"plain" 3}
             "major|half|short|sol,re" {"plain" 1}
             "major|half|short|sol,sol" {"plain" 1}
             "major|half|short|ti,sol" {"plain" 8}
             "major|half|short|ti,ti" {"plain" 0.333}
             "minor|authentic|long|re,do" {"plain" 10
                                           "seven" 4
                                           "sixfour" 25
                                           "sus43" 36}
             "minor|authentic|long|sol,me" {"plain" 2
                                            "sixfour" 4}
             "minor|authentic|long|sol,mi" {"plain" 1}
             "minor|authentic|long|ti,do" {"plain" 3
                                           "seven" 2
                                           "sixfour" 12
                                           "sus43" 5}
             "minor|authentic|short|do,do" {"sus43" 3}
             "minor|authentic|short|fa,me" {"seven" 1}
             "minor|authentic|short|re,do" {"plain" 113.333
                                            "seven" 6
                                            "sus43" 25.667}
             "minor|authentic|short|re,me" {"plain" 2
                                            "seven" 1
                                            "sus43" 2}
             "minor|authentic|short|sol,me" {"plain" 6
                                             "sus43" 2}
             "minor|authentic|short|sol,mi" {"plain" 0.5}
             "minor|authentic|short|ti,do" {"plain" 28
                                            "seven" 6}
             "minor|deceptive|long|re,do" {"plain" 1
                                           "sus43" 5}
             "minor|deceptive|long|ti,do" {"sus43" 1}
             "minor|deceptive|short|re,do" {"plain" 6
                                            "sus43" 2}
             "minor|deceptive|short|sol,do" {"plain" 1}
             "minor|deceptive|short|sol,me" {"plain" 3.4}
             "minor|half|long|sol,sol" {"plain" 1}
             "minor|half|short|me,ti" {"plain" 1}
             "minor|half|short|sol,sol" {"plain" 1.233}}
   "hold" {"1" {"0" 12.567
                "1" 28.433}
           "2" {"0" 30
                "1" 1
                "2" 9}}
   "key-by-position" {"major|first" {"dominant" 19
                                     "far" 6
                                     "relative" 8
                                     "relative-dominant" 3
                                     "subdominant" 9
                                     "tonic" 113}
                      "major|last" {"dominant" 1
                                    "subdominant" 3
                                    "tonic" 154}
                      "major|middle" {"dominant" 100
                                      "far" 12
                                      "relative" 49
                                      "relative-dominant" 4
                                      "relative-subdominant" 46
                                      "subdominant" 21
                                      "tonic" 279}
                      "major|penultimate" {"dominant" 30
                                           "far" 6
                                           "relative" 31
                                           "relative-dominant" 4
                                           "relative-subdominant" 16
                                           "subdominant" 6
                                           "tonic" 65}
                      "minor|first" {"dominant" 8
                                     "far" 1
                                     "relative" 26
                                     "relative-dominant" 4
                                     "relative-subdominant" 1
                                     "subdominant" 9
                                     "tonic" 90}
                      "minor|last" {"dominant" 2
                                    "relative" 4
                                    "relative-subdominant" 1
                                    "subdominant" 105
                                    "tonic" 27}
                      "minor|middle" {"dominant" 16
                                      "far" 9
                                      "relative" 107
                                      "relative-dominant" 32
                                      "relative-subdominant" 15
                                      "subdominant" 42
                                      "tonic" 210}
                      "minor|penultimate" {"dominant" 5
                                           "far" 7
                                           "relative" 38
                                           "relative-dominant" 19
                                           "relative-subdominant" 4
                                           "subdominant" 12
                                           "tonic" 53}}
   "key-by-soprano" {"major" {"0" 907.267
                              "1" 53
                              "2" 10
                              "3+" 2.667}
                     "minor" {"0" 628.733
                              "1" 20
                              "2" 5.333}}
   "leading-tone" {"all" {"falls" 21.6
                          "rises" 182}}
   "type-by-soprano" {"major|do,do" {"authentic" 2
                                     "plagal" 13}
                      "major|do,re" {"half" 13}
                      "major|do,sol" {"plagal" 2}
                      "major|do,ti" {"half" 15.5}
                      "major|fa,mi" {"authentic" 24
                                     "authentic-6" 30
                                     "plagal" 5}
                      "major|fa,re" {"half" 10}
                      "major|fa,sol" {"authentic-6" 5
                                      "plagal" 2}
                      "major|fi,sol" {"half" 13}
                      "major|la,mi" {"plagal" 1}
                      "major|la,re" {"half" 2}
                      "major|la,sol" {"authentic-6" 3
                                      "half" 38
                                      "plagal" 24}
                      "major|la,ti" {"half" 10.667}
                      "major|mi,re" {"half" 58}
                      "major|mi,ti" {"half" 3}
                      "major|re,do" {"authentic" 393
                                     "deceptive" 8
                                     "plagal" 14}
                      "major|re,mi" {"authentic" 45
                                     "authentic-6" 10
                                     "plagal" 5}
                      "major|re,re" {"half" 4}
                      "major|re,sol" {"authentic-6" 5}
                      "major|re,ti" {"half" 3.5}
                      "major|sol,mi" {"authentic" 17
                                      "authentic-6" 13
                                      "deceptive" 3}
                      "major|sol,re" {"half" 6}
                      "major|sol,sol" {"authentic" 3
                                       "authentic-6" 4
                                       "half" 2.333}
                      "major|ti,do" {"authentic" 102
                                     "authentic-6" 19
                                     "deceptive" 3}
                      "major|ti,re" {"half" 2}
                      "major|ti,sol" {"authentic" 19
                                      "authentic-6" 2.6
                                      "half" 13}
                      "major|ti,ti" {"half" 2.333}
                      "minor|do,do" {"authentic" 3
                                     "plagal" 3.667}
                      "minor|do,re" {"half" 15
                                     "phrygian" 14}
                      "minor|do,ti" {"half" 11
                                     "phrygian" 11}
                      "minor|fa,me" {"authentic" 1
                                     "authentic-6" 7
                                     "plagal" 2}
                      "minor|fa,mi" {"authentic-6" 0.5}
                      "minor|fa,re" {"half" 8}
                      "minor|fa,sol" {"authentic-6" 1
                                      "half" 1
                                      "phrygian" 38.6
                                      "plagal" 1}
                      "minor|fi,sol" {"half" 12.5}
                      "minor|la,sol" {"half" 32.667
                                      "plagal" 4}
                      "minor|le,sol" {"authentic-6" 9
                                      "half" 5
                                      "plagal" 18}
                      "minor|me,re" {"half" 78}
                      "minor|me,ti" {"half" 1}
                      "minor|re,do" {"authentic" 220
                                     "deceptive" 14
                                     "plagal" 11}
                      "minor|re,me" {"authentic" 5
                                     "authentic-6" 17
                                     "plagal" 1}
                      "minor|re,re" {"half" 3}
                      "minor|re,sol" {"authentic-6" 4
                                      "half" 1}
                      "minor|re,ti" {"half" 2}
                      "minor|sol,do" {"authentic-6" 2
                                      "deceptive" 1}
                      "minor|sol,me" {"authentic" 14
                                      "authentic-6" 15
                                      "deceptive" 3.4}
                      "minor|sol,mi" {"authentic" 1.5}
                      "minor|sol,sol" {"authentic-6" 1
                                       "half" 2.233}
                      "minor|ti,do" {"authentic" 56
                                     "authentic-6" 1
                                     "deceptive" 1}}})
