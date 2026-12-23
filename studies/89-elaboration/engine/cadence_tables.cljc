;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · the cadence step's tables, counted by tools/count.mjs (do not edit by hand): from 1683 of the
;; 1832 phrases of the 297 chorales of Bach's whose number is not a multiple of 5 (the corpus of
;; studies/_shared/chorales, after Craig Sapp's edition, CC BY-NC-SA 4.0; these counts are MPL-2.0, see THIRD_PARTY.md).
;; {table {row {outcome weight}}}: each phrase weighs 1, shared among the readings that fit his notes.

(ns cadence_tables)

(def tables
  {"after-previous" {"major" {"0" 224.833
                              "1" 336.867
                              "2" 131.167
                              "3+" 35.133}
                     "minor" {"0" 183
                              "1" 272.69
                              "2" 102.81
                              "3+" 20.5}}
   "ante-chord" {"major|authentic-6|do,ti" {"IV6/4" 3}
                 "major|authentic-6|fa,re" {"IV" 7.167
                                            "ii6/5" 6.667
                                            "vii4/3" 3.167
                                            "vii6/4" 0.5}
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
                                            "V7/V" 0.667
                                            "ii" 0.5
                                            "ii7" 1.667
                                            "vii6" 2.833
                                            "vii6/5" 0.333}
                 "major|authentic-6|re,ti" {"V/V" 1.2
                                            "ii" 2.2
                                            "vii6/5" 3.2}
                 "major|authentic-6|sol,ti" {"I4/3" 0.667
                                             "V" 1.667
                                             "iii6" 0.333
                                             "iii6/5" 1.333}
                 "major|authentic-6|te,ti" {"–" 2}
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
                 "major|authentic|le,sol" {"–" 0.333}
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
                 "major|authentic|ti,sol" {"V6" 5.533
                                           "iii4/3" 4.533
                                           "vii" 4.533}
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
                 "major|half|do,do" {"I" 4
                                     "IV6/4" 4
                                     "vi6" 1
                                     "vi6/5" 3}
                 "major|half|do,fa" {"I" 1.5
                                     "IV4/3" 1
                                     "vi6/5" 1.5}
                 "major|half|do,la" {"I" 0.833
                                     "IV4/3" 0.333
                                     "vi6/5" 0.833}
                 "major|half|do,mi" {"I" 4.5
                                     "vi6" 0.5
                                     "vi6/5" 4}
                 "major|half|do,re" {"I" 3.5
                                     "I7" 0.833
                                     "IV4/3" 3
                                     "vi6/5" 4.458}
                 "major|half|fa,do" {"IV" 1.833
                                     "ii6/5" 0.333
                                     "vii4/3" 0.833}
                 "major|half|fa,fi" {"IV" 1.333
                                     "IV7" 0.5
                                     "ii6" 0.5
                                     "ii6/5" 1.333
                                     "vii4/3" 0.333}
                 "major|half|fa,la" {"IV" 0.333
                                     "ii6" 0.333
                                     "vii4/3" 0.333}
                 "major|half|fa,mi" {"IV" 1.333
                                     "ii6/5" 0.333
                                     "vii4/3" 1.333}
                 "major|half|fa,re" {"vii6/4" 1}
                 "major|half|fa,sol" {"ii6" 2
                                      "vii6/4" 2}
                 "major|half|fi,mi" {"V6/5/V" 1}
                 "major|half|fi,re" {"V6/5/V" 1
                                     "V6/V" 1.333}
                 "major|half|fi,sol" {"V6/V" 9.333}
                 "major|half|la,do" {"IV6" 3.25
                                     "IV6/5" 1.667
                                     "V4/3/V" 2.75
                                     "ii4/3" 3.417
                                     "vi" 4.417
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
                                     "vi7" 2.25}
                 "major|half|la,sol" {"IV6" 1.667
                                      "V4/3/V" 1.167
                                      "ii4/3" 1.667
                                      "vi" 1.167}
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
                 "major|half|mi,sol" {"I6" 0.333
                                      "iii" 0.333
                                      "vi4/3" 0.333}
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
                 "major|half|re,mi" {"V/V" 2.286
                                     "ii" 4.319
                                     "ii7" 3
                                     "vii6" 3
                                     "vii6/5" 4.319}
                 "major|half|re,re" {"V/V" 1.417
                                     "V6/4" 4.917
                                     "V7/V" 0.5
                                     "ii" 1.417
                                     "ii7" 0.5
                                     "vii6" 2.5
                                     "vii6/5" 0.75}
                 "major|half|re,sol" {"V/V" 0.375
                                      "V6/4" 0.25
                                      "ii" 0.375
                                      "vii6/5" 0.375}
                 "major|half|sol,do" {"I4/3" 0.667
                                      "V" 2.667
                                      "iii6" 0.333
                                      "iii6/5" 2.333}
                 "major|half|sol,fi" {"I6/4" 0.5}
                 "major|half|sol,la" {"I4/3" 0.333
                                      "I6/4" 0.333
                                      "V" 0.667
                                      "iii6/5" 0.667}
                 "major|half|sol,mi" {"V" 1
                                      "iii6/5" 1}
                 "major|half|sol,re" {"I4/3" 1.667
                                      "I6/4" 0.5
                                      "V" 5.167
                                      "iii6" 0.333
                                      "iii6/5" 4.333}
                 "major|half|sol,sol" {"V" 10}
                 "major|half|te,la" {"–" 1}
                 "major|half|te,mi" {"–" 1}
                 "major|half|ti,do" {"V6" 6.667
                                     "iii4/3" 5.667
                                     "iii6/4" 0.5
                                     "vii" 2.167}
                 "major|half|ti,la" {"V6" 1
                                     "iii4/3" 1
                                     "iii6/4" 2
                                     "vii" 1}
                 "major|half|ti,re" {"V6" 2.333
                                     "iii4/3" 1.333
                                     "vii" 0.333
                                     "vii7" 2}
                 "major|half|ti,sol" {"V6" 0.5
                                      "vii" 0.5}
                 "major|half|ti,ti" {"V6" 0.333
                                     "iii4/3" 0.333
                                     "vii" 0.333}
                 "major|plagal|do,fa" {"I" 0.5
                                       "I7" 0.5
                                       "vi6/5" 1}
                 "major|plagal|fa,fa" {"IV" 4.667
                                       "ii6/5" 2.167
                                       "vii4/3" 1.167
                                       "vii6/4" 1}
                 "major|plagal|fa,la" {"IV" 3
                                       "ii6/5" 3}
                 "major|plagal|la,fa" {"IV6" 2.25
                                       "IV6/5" 2.5
                                       "V4/3/V" 0.75
                                       "ii4/3" 1.25
                                       "vi" 4.25}
                 "major|plagal|la,la" {"IV6" 0.5
                                       "IV6/5" 1
                                       "vi" 1
                                       "vi7" 0.5}
                 "major|plagal|mi,fa" {"I6" 4.5
                                       "iii" 1.5
                                       "vi4/3" 4}
                 "major|plagal|re,fa" {"V/V" 0.667
                                       "ii" 0.667
                                       "vii6/5" 0.667}
                 "major|plagal|re,la" {"ii" 0.5
                                       "vii6" 0.5}
                 "major|plagal|sol,la" {"I4/3" 0.833
                                        "V" 2.333
                                        "iii6/5" 0.833}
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
                 "minor|authentic-6|fa,re" {"IV" 0.667
                                            "ii6" 0.333
                                            "ii6/5" 0.333
                                            "iv" 0.667
                                            "vii6/4" 0.5}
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
                 "minor|authentic-6|re,re" {"V7/V" 0.5
                                            "ii7" 0.5}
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
                                           "VI6/5" 10.283
                                           "i" 10.95
                                           "iv4/3" 2.583
                                           "iv6/4" 0.2}
                 "minor|authentic|fa,sol" {"IV" 0.867
                                           "VII4/3" 26.492
                                           "ii6" 2.667
                                           "ii6/5" 28.158
                                           "iv" 25.825
                                           "iv7" 2.333
                                           "vii4/3" 26.492}
                 "minor|authentic|fi,sol" {"V6/5/V" 15
                                           "V6/V" 1}
                 "minor|authentic|la,sol" {"V4/3/V" 1}
                 "minor|authentic|le,sol" {"VI" 3.833
                                           "VI7" 1.667
                                           "ii4/3" 3.333
                                           "ii6/4" 1
                                           "iv6" 2.5
                                           "iv6/5" 3.333}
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
                 "minor|authentic|ti,sol" {"V6" 1.533
                                           "vii" 1.2}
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
                 "minor|half|do,do" {"I" 2.5
                                     "VI6/5" 5
                                     "i" 5.5
                                     "iv6/4" 10}
                 "minor|half|do,fa" {"I" 1.25
                                     "VI6" 0.5
                                     "VI6/5" 2.25
                                     "i" 2.75
                                     "iv4/3" 0.25}
                 "minor|half|do,me" {"I" 3.917
                                     "VI6" 2
                                     "VI6/5" 12.25
                                     "i" 14.917
                                     "iv4/3" 0.917}
                 "minor|half|do,re" {"I7" 0.333
                                     "VI6/5" 6.833
                                     "i" 6.5
                                     "i7" 0.333}
                 "minor|half|fa,do" {"IV" 0.6
                                     "VII4/3" 0.6
                                     "ii6/5" 0.6
                                     "iv" 0.6
                                     "vii4/3" 0.6}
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
                 "minor|half|fa,me" {"IV" 0.333
                                     "ii6/5" 0.333
                                     "iv" 0.333}
                 "minor|half|fa,sol" {"VII4/3" 0.25
                                      "ii6/5" 0.25
                                      "iv" 0.25
                                      "vii4/3" 0.25}
                 "minor|half|fi,re" {"V6/V" 0.333}
                 "minor|half|la,do" {"IV6" 7.5
                                     "V4/3/V" 0.5}
                 "minor|half|la,re" {"IV6" 1
                                     "V4/3/V" 1}
                 "minor|half|la,sol" {"IV6" 0.167
                                      "V4/3/V" 0.167}
                 "minor|half|le,fa" {"VI" 0.5
                                     "iv6/5" 0.5}
                 "minor|half|le,fi" {"VI" 1
                                     "iv6/5" 1}
                 "minor|half|le,sol" {"VI" 0.667
                                      "VI7" 0.5
                                      "ii4/3" 2.867
                                      "iv6" 3.367}
                 "minor|half|me,do" {"III" 1.667
                                     "VI4/3" 2.167
                                     "i6" 2.667
                                     "i6/5" 0.5}
                 "minor|half|me,fa" {"III" 1.667
                                     "VI4/3" 0.333
                                     "VI6/4" 0.333
                                     "i6" 0.333
                                     "i6/5" 0.333}
                 "minor|half|me,me" {"VI4/3" 1
                                     "i6" 1}
                 "minor|half|me,re" {"III" 0.5
                                     "i6/5" 0.5}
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
                 "minor|half|re,me" {"V/V" 0.25
                                     "V6/4" 0.5
                                     "VII6" 0.75
                                     "ii" 0.75
                                     "vii6" 0.75}
                 "minor|half|re,re" {"V/V" 11.833
                                     "V6/4" 5.333
                                     "V7/V" 1
                                     "VII6" 3
                                     "ii7" 1}
                 "minor|half|re,sol" {"V/V" 0.833}
                 "minor|half|sol,do" {"V" 1}
                 "minor|half|sol,re" {"I4/3" 1
                                      "I6/4" 0.25
                                      "III6/5" 2.75
                                      "V" 1.75
                                      "i4/3" 1
                                      "i6/4" 0.25}
                 "minor|half|sol,sol" {"V" 1}
                 "minor|half|te,do" {"III4/3" 3.5
                                     "VII" 5.5}
                 "minor|half|te,re" {"III4/3" 0.5
                                     "VII" 0.5}
                 "minor|half|te,te" {"III4/3" 0.5
                                     "VII" 0.5}
                 "minor|half|ti,do" {"V6" 18
                                     "vii" 6
                                     "vii7" 6}
                 "minor|phrygian|do,le" {"I" 5.2
                                         "VI6" 0.5
                                         "VI6/5" 8.7
                                         "i" 9.2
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
                 "minor|plagal|fa,fa" {"IV" 0.333
                                       "VII4/3" 0.25
                                       "ii6" 0.5
                                       "ii6/5" 0.583
                                       "iv" 1.083
                                       "vii4/3" 0.25}
                 "minor|plagal|fa,la" {"IV" 0.2
                                       "VII4/3" 0.2
                                       "ii6/5" 0.2
                                       "iv" 0.2
                                       "vii4/3" 0.2}
                 "minor|plagal|le,fa" {"VI" 0.333
                                       "VI7" 0.5
                                       "ii4/3" 0.333
                                       "ii6/4" 1
                                       "iv6" 0.833}
                 "minor|plagal|me,fa" {"VI4/3" 0.5
                                       "i6" 0.5}
                 "minor|plagal|me,la" {"III" 0.5
                                       "i6/5" 0.5}
                 "minor|plagal|mi,fa" {"I6" 3}
                 "minor|plagal|re,fa" {"VII6" 0.333
                                       "VII6/5" 0.667
                                       "ii" 0.333
                                       "ii7" 0.667
                                       "vii6" 0.333
                                       "vii6/5" 0.667}
                 "minor|plagal|sol,fa" {"I6/4" 0.5
                                        "III6/5" 0.5
                                        "V" 0.5
                                        "i6/4" 0.5}
                 "minor|plagal|sol,la" {"I4/3" 0.486
                                        "III6" 0.333
                                        "III6/5" 0.819
                                        "V" 0.619
                                        "i4/3" 0.486
                                        "i6/4" 0.333}}
   "approach" {"major|authentic-6|re|fa,mi" {"mi" 1
                                             "re" 4}
               "major|authentic-6|re|fa,sol" {"fa" 0.5
                                              "la" 1
                                              "mi" 2
                                              "re" 2}
               "major|authentic-6|re|re,mi" {"fa" 1
                                             "mi" 3}
               "major|authentic-6|re|ti,do" {"fa" 16
                                             "re" 1}
               "major|authentic-6|ti|fa,mi" {"do" 2
                                             "la" 14
                                             "re" 2
                                             "sol" 1
                                             "ti" 6}
               "major|authentic-6|ti|la,sol" {"re" 1
                                              "te" 2}
               "major|authentic-6|ti|re,mi" {"la" 4
                                             "re" 1
                                             "ti" 1}
               "major|authentic-6|ti|re,sol" {"ti" 4}
               "major|authentic-6|ti|sol,mi" {"do" 1
                                              "la" 1
                                              "mi" 1
                                              "re" 2
                                              "sol" 1
                                              "ti" 7}
               "major|authentic-6|ti|sol,sol" {"la" 1
                                               "ti" 3}
               "major|authentic-6|ti|ti,sol" {"re" 0.6
                                              "sol" 2}
               "major|authentic|sol|do,do" {"fa" 1
                                            "le" 0.333}
               "major|authentic|sol|fa,mi" {"fa" 1
                                            "re" 18
                                            "sol" 2
                                            "ti" 3}
               "major|authentic|sol|re,do" {"do" 32
                                            "fa" 175
                                            "fi" 12
                                            "la" 15
                                            "mi" 25
                                            "re" 7
                                            "sol" 126
                                            "ti" 0.6}
               "major|authentic|sol|re,mi" {"do" 5
                                            "fa" 23
                                            "fi" 2
                                            "la" 4
                                            "mi" 6
                                            "re" 1
                                            "sol" 2
                                            "ti" 2}
               "major|authentic|sol|sol,mi" {"fa" 4
                                             "mi" 2
                                             "sol" 7
                                             "ti" 4}
               "major|authentic|sol|sol,sol" {"ti" 3}
               "major|authentic|sol|ti,do" {"do" 5
                                            "fa" 25
                                            "fi" 15
                                            "mi" 13
                                            "re" 8
                                            "sol" 36}
               "major|authentic|sol|ti,sol" {"fi" 3
                                             "la" 2
                                             "re" 3
                                             "sol" 9
                                             "ti" 2}
               "major|deceptive|sol|re,do" {"do" 2
                                            "fa" 2
                                            "mi" 3
                                            "sol" 1}
               "major|deceptive|sol|sol,mi" {"fa" 1
                                             "sol" 2}
               "major|deceptive|sol|ti,do" {"fa" 3}
               "major|half|do|do,re" {"mi" 1
                                      "re" 1
                                      "sol" 1}
               "major|half|do|do,ti" {"do" 2}
               "major|half|do|fa,re" {"ti" 1}
               "major|half|do|la,sol" {"la" 1
                                       "mi" 4
                                       "sol" 4}
               "major|half|do|la,ti" {"mi" 3
                                      "ti" 1}
               "major|half|do|mi,re" {"do" 10
                                      "fa" 3
                                      "la" 15
                                      "mi" 4
                                      "re" 3
                                      "sol" 1
                                      "ti" 9}
               "major|half|do|mi,ti" {"mi" 2
                                      "ti" 1}
               "major|half|do|sol,sol" {"ti" 3}
               "major|half|fa|fa,re" {"do" 4
                                      "mi" 4
                                      "re" 1}
               "major|half|fa|mi,re" {"mi" 1}
               "major|half|fi|do,ti" {"la" 1
                                      "sol" 0.5}
               "major|half|fi|la,re" {"fa" 3}
               "major|half|fi|la,ti" {"mi" 1
                                      "re" 0.667}
               "major|half|fi|re,re" {"fa" 1}
               "major|half|fi|re,ti" {"mi" 1}
               "major|half|la|do,re" {"la" 1
                                      "mi" 2
                                      "sol" 2}
               "major|half|la|do,ti" {"fa" 1
                                      "ti" 1}
               "major|half|la|fi,sol" {"do" 2
                                       "la" 1
                                       "te" 1
                                       "ti" 2}
               "major|half|la|la,ti" {"mi" 1
                                      "ti" 2}
               "major|half|mi|do,re" {"do" 2
                                      "fa" 1
                                      "mi" 1
                                      "sol" 2}
               "major|half|mi|do,ti" {"fi" 1}
               "major|half|mi|mi,re" {"do" 7
                                      "fa" 2
                                      "mi" 2
                                      "re" 16.924}
               "major|half|mi|sol,re" {"la" 3
                                       "mi" 1
                                       "te" 1}
               "major|half|re|do,re" {"fa" 1}
               "major|half|re|do,ti" {"fi" 1
                                      "la" 5
                                      "re" 3
                                      "ti" 1}
               "major|half|re|fi,sol" {"do" 1
                                       "la" 1
                                       "ra" 1
                                       "re" 5}
               "major|half|re|la,sol" {"do" 8.792
                                       "la" 1
                                       "mi" 3
                                       "re" 2
                                       "sol" 11
                                       "ti" 3}
               "major|half|re|la,ti" {"mi" 1}
               "major|half|re|re,re" {"re" 2
                                      "sol" 1}
               "major|half|re|re,ti" {"fi" 0.333
                                      "ti" 2}
               "major|half|re|ti,sol" {"do" 2}
               "major|half|re|ti,ti" {"fi" 1
                                      "la" 1}
               "major|half|sol|do,ti" {"ti" 1}
               "major|half|sol|mi,re" {"la" 1
                                       "mi" 1}
               "major|half|sol|sol,re" {"la" 1.667}
               "major|half|sol|sol,sol" {"la" 3
                                         "re" 1.375
                                         "sol" 1}
               "major|half|sol|ti,re" {"sol" 2}
               "major|half|sol|ti,sol" {"fa" 4
                                        "fi" 9
                                        "sol" 7}
               "major|half|sol|ti,ti" {"fi" 0.333}
               "major|half|ti|la,ti" {"ti" 1}
               "major|plagal|fa|do,do" {"fa" 3
                                        "la" 1
                                        "mi" 5}
               "major|plagal|fa|la,mi" {"mi" 1}
               "major|plagal|fa|la,sol" {"do" 1
                                         "fa" 3
                                         "la" 1
                                         "mi" 1}
               "major|plagal|fa|re,do" {"do" 1
                                        "fa" 2
                                        "la" 7
                                        "mi" 2
                                        "re" 1
                                        "ti" 1}
               "major|plagal|fa|re,mi" {"fa" 1
                                        "la" 2
                                        "mi" 1
                                        "re" 1}
               "major|plagal|la|do,do" {"fa" 1
                                        "re" 1}
               "major|plagal|la|do,sol" {"la" 1
                                         "sol" 1}
               "major|plagal|la|fa,mi" {"sol" 2
                                        "ti" 3}
               "major|plagal|la|la,sol" {"fa" 5
                                         "la" 2
                                         "sol" 1}
               "minor|authentic-6|re|fa,me" {"fa" 1}
               "minor|authentic-6|re|fa,sol" {"fa" 0.5}
               "minor|authentic-6|re|re,me" {"me" 1}
               "minor|authentic-6|re|sol,me" {"me" 1
                                              "ti" 1}
               "minor|authentic-6|re|ti,do" {"fa" 1
                                             "me" 1
                                             "re" 1}
               "minor|authentic-6|ti|fa,me" {"fa" 1
                                             "la" 3
                                             "te" 2}
               "minor|authentic-6|ti|fa,mi" {"do" 0.5}
               "minor|authentic-6|ti|le,sol" {"do" 1
                                              "fa" 4
                                              "le" 1
                                              "te" 3}
               "minor|authentic-6|ti|re,me" {"do" 1
                                             "fa" 5
                                             "la" 3
                                             "le" 3
                                             "re" 1
                                             "te" 3}
               "minor|authentic-6|ti|re,sol" {"te" 1
                                              "ti" 3}
               "minor|authentic-6|ti|sol,do" {"fa" 1
                                              "la" 1}
               "minor|authentic-6|ti|sol,me" {"do" 1
                                              "fa" 1
                                              "la" 2
                                              "me" 4
                                              "te" 4
                                              "ti" 1}
               "minor|authentic-6|ti|sol,sol" {"me" 1}
               "minor|authentic|sol|do,do" {"fa" 1
                                            "le" 2.667}
               "minor|authentic|sol|fa,me" {"re" 1}
               "minor|authentic|sol|re,do" {"do" 26
                                            "fa" 95.833
                                            "fi" 12
                                            "la" 1
                                            "le" 5
                                            "me" 4
                                            "re" 1
                                            "sol" 75
                                            "ti" 1.4}
               "minor|authentic|sol|re,me" {"fa" 4
                                            "le" 1}
               "minor|authentic|sol|sol,me" {"me" 5
                                             "re" 1
                                             "sol" 6
                                             "te" 1
                                             "ti" 1}
               "minor|authentic|sol|sol,mi" {"sol" 1
                                             "ti" 0.333}
               "minor|authentic|sol|ti,do" {"do" 3
                                            "fa" 12
                                            "fi" 4
                                            "le" 7
                                            "me" 6
                                            "re" 2
                                            "sol" 22}
               "minor|deceptive|sol|re,do" {"do" 3
                                            "fa" 4
                                            "me" 1
                                            "sol" 6}
               "minor|deceptive|sol|sol,do" {"do" 1}
               "minor|deceptive|sol|sol,me" {"me" 3
                                             "te" 0.4}
               "minor|deceptive|sol|ti,do" {"sol" 1}
               "minor|half|do|do,re" {"do" 2
                                      "me" 3
                                      "re" 3
                                      "te" 1
                                      "ti" 4}
               "minor|half|do|do,ti" {"me" 1
                                      "te" 1}
               "minor|half|do|fa,re" {"ti" 1}
               "minor|half|do|la,sol" {"me" 1}
               "minor|half|do|me,re" {"do" 20
                                      "fa" 3
                                      "la" 8
                                      "me" 2
                                      "re" 6
                                      "sol" 1
                                      "te" 7
                                      "ti" 24}
               "minor|half|do|sol,sol" {"do" 1
                                        "ti" 1}
               "minor|half|fa|do,ti" {"le" 1}
               "minor|half|fa|fa,re" {"do" 7}
               "minor|half|fa|le,sol" {"fa" 1
                                       "me" 2
                                       "mi" 1
                                       "re" 1}
               "minor|half|fa|re,ti" {"me" 1}
               "minor|half|fi|do,ti" {"fa" 2
                                      "le" 2
                                      "mi" 2}
               "minor|half|fi|re,re" {"fa" 1}
               "minor|half|fi|re,sol" {"fa" 1}
               "minor|half|fi|re,ti" {"mi" 1}
               "minor|half|me|do,re" {"me" 1
                                      "re" 2}
               "minor|half|me|do,ti" {"do" 1
                                      "me" 1}
               "minor|half|me|me,re" {"do" 33}
               "minor|half|me|sol,re" {"fa" 1
                                       "re" 1}
               "minor|half|re|fi,sol" {"do" 3
                                       "ra" 1
                                       "re" 5.5
                                       "sol" 3}
               "minor|half|re|la,sol" {"do" 11
                                       "la" 2
                                       "me" 1
                                       "re" 14.667
                                       "sol" 4
                                       "te" 1}
               "minor|half|re|re,re" {"re" 2}
               "minor|half|re|re,ti" {"fi" 0.333}
               "minor|half|sol|do,ti" {"le" 1}
               "minor|half|sol|me,re" {"le" 6}
               "minor|half|sol|me,ti" {"fa" 1}
               "minor|half|sol|sol,re" {"la" 0.333}
               "minor|half|sol|sol,sol" {"le" 0.4
                                         "re" 0.833
                                         "sol" 1}
               "minor|half|te|fa,sol" {"te" 1}
               "minor|phrygian|le|do,re" {"do" 1
                                          "fa" 2
                                          "le" 5
                                          "me" 2
                                          "sol" 4}
               "minor|phrygian|le|do,ti" {"do" 1
                                          "le" 3
                                          "me" 4
                                          "sol" 1
                                          "te" 2}
               "minor|phrygian|le|fa,re" {"do" 1}
               "minor|phrygian|le|fa,sol" {"do" 24.6
                                           "fa" 2
                                           "le" 9
                                           "sol" 1
                                           "te" 2}
               "minor|plagal|fa|do,do" {"me" 1
                                        "sol" 1}
               "minor|plagal|fa|fa,sol" {"do" 1}
               "minor|plagal|fa|le,sol" {"fa" 2
                                         "le" 2
                                         "mi" 3
                                         "re" 3}
               "minor|plagal|fa|re,do" {"do" 8
                                        "fa" 1
                                        "le" 1
                                        "sol" 1}
               "minor|plagal|fa|re,me" {"do" 1}
               "minor|plagal|la|do,me" {"sol" 1}
               "minor|plagal|la|fa,me" {"fa" 1
                                        "me" 1}
               "minor|plagal|la|la,sol" {"sol" 2.076}}
   "beat" {"strong" {"authentic" 885.167
                     "authentic-6" 147.5
                     "deceptive" 33
                     "half" 417.715
                     "phrygian" 64.6
                     "plagal" 81.076}
           "weak" {"authentic" 21
                   "authentic-6" 0.6
                   "deceptive" 0.4
                   "half" 30.942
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
             "major|authentic|short|do,do" {"sus43" 1.333}
             "major|authentic|short|fa,mi" {"seven" 22}
             "major|authentic|short|re,do" {"plain" 207
                                            "seven" 14
                                            "sus43" 45.6}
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
             "major|half|final|do,re" {"plain" 13
                                       "sus43" 2}
             "major|half|final|do,ti" {"plain" 16.5}
             "major|half|final|fa,re" {"plain" 10}
             "major|half|final|fi,sol" {"plain" 13
                                        "sus43" 1}
             "major|half|final|la,re" {"plain" 2
                                       "sus43" 1}
             "major|half|final|la,sol" {"plain" 37.667
                                        "sus43" 0.125}
             "major|half|final|la,ti" {"plain" 10.667}
             "major|half|final|mi,re" {"plain" 58
                                       "sus43" 15.924}
             "major|half|final|mi,ti" {"plain" 3}
             "major|half|final|re,re" {"plain" 4}
             "major|half|final|re,ti" {"plain" 3.333}
             "major|half|final|sol,re" {"plain" 5}
             "major|half|final|sol,sol" {"plain" 1
                                         "sus43" 2}
             "major|half|final|ti,sol" {"plain" 2}
             "major|half|final|ti,ti" {"plain" 2}
             "major|half|long|sol,sol" {"sus43" 1}
             "major|half|long|ti,re" {"plain" 2}
             "major|half|long|ti,sol" {"plain" 7}
             "major|half|short|do,ti" {"sus43" 1}
             "major|half|short|mi,re" {"sus43" 2}
             "major|half|short|sol,re" {"plain" 0.667
                                        "sus43" 1}
             "major|half|short|sol,sol" {"plain" 1
                                         "sus43" 3.375}
             "major|half|short|ti,sol" {"plain" 13}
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
             "minor|authentic|short|do,do" {"sus43" 3.667}
             "minor|authentic|short|fa,me" {"seven" 1}
             "minor|authentic|short|re,do" {"plain" 112.833
                                            "seven" 6
                                            "sus43" 27.4}
             "minor|authentic|short|re,me" {"plain" 2
                                            "seven" 1
                                            "sus43" 2}
             "minor|authentic|short|sol,me" {"plain" 6
                                             "sus43" 2}
             "minor|authentic|short|sol,mi" {"plain" 0.333}
             "minor|authentic|short|ti,do" {"plain" 28
                                            "seven" 6}
             "minor|deceptive|long|re,do" {"plain" 1
                                           "sus43" 5}
             "minor|deceptive|long|ti,do" {"sus43" 1}
             "minor|deceptive|short|re,do" {"plain" 6
                                            "sus43" 2}
             "minor|deceptive|short|sol,do" {"plain" 1}
             "minor|deceptive|short|sol,me" {"plain" 3.4}
             "minor|half|final|do,re" {"plain" 15
                                       "sus43" 1}
             "minor|half|final|do,ti" {"plain" 11}
             "minor|half|final|fa,re" {"plain" 8}
             "minor|half|final|fa,sol" {"plain" 1}
             "minor|half|final|fi,sol" {"plain" 12.5}
             "minor|half|final|la,sol" {"plain" 34.667}
             "minor|half|final|le,sol" {"plain" 5}
             "minor|half|final|me,re" {"plain" 79
                                       "sus43" 25}
             "minor|half|final|re,re" {"plain" 3}
             "minor|half|final|re,sol" {"plain" 1}
             "minor|half|final|re,ti" {"plain" 2.333}
             "minor|half|final|sol,re" {"sus43" 2}
             "minor|half|final|sol,sol" {"plain" 1
                                         "sus43" 1}
             "minor|half|long|sol,sol" {"plain" 1}
             "minor|half|short|do,ti" {"sus43" 1}
             "minor|half|short|me,re" {"sus43" 6}
             "minor|half|short|me,ti" {"plain" 1}
             "minor|half|short|sol,re" {"plain" 0.333}
             "minor|half|short|sol,sol" {"plain" 1.233}}
   "hold" {"1" {"0" 12.942
                "1" 32.058}
           "2" {"0" 31
                "1" 4
                "2" 9}}
   "key-by-position" {"major|first" {"dominant" 19
                                     "dominant-parallel" 4
                                     "far" 6
                                     "relative" 8
                                     "relative-dominant" 3
                                     "subdominant" 9
                                     "tonic" 109}
                      "major|last" {"dominant" 1
                                    "subdominant" 3
                                    "tonic" 154}
                      "major|middle" {"dominant" 100
                                      "dominant-parallel" 11
                                      "far" 8
                                      "relative" 49
                                      "relative-dominant" 4
                                      "relative-subdominant" 46
                                      "subdominant" 21
                                      "tonic" 272}
                      "major|penultimate" {"dominant" 30
                                           "dominant-parallel" 4
                                           "far" 3
                                           "relative" 31
                                           "relative-dominant" 4
                                           "relative-subdominant" 16
                                           "subdominant" 6
                                           "tonic" 64}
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
   "key-by-soprano" {"major" {"0" 922.357
                              "1" 58.267
                              "2" 10.5
                              "3+" 3.5}
                     "minor" {"0" 660.543
                              "1" 20.167
                              "2" 5.333
                              "3+" 2.333}}
   "leading-tone" {"all" {"falls" 21.6
                          "rises" 182}}
   "type-by-soprano" {"major|do,do" {"authentic" 1.333
                                     "plagal" 11}
                      "major|do,re" {"half" 15}
                      "major|do,sol" {"plagal" 2}
                      "major|do,ti" {"half" 17.5}
                      "major|fa,mi" {"authentic" 24
                                     "authentic-6" 30
                                     "plagal" 5}
                      "major|fa,re" {"half" 10}
                      "major|fa,sol" {"authentic-6" 5.5}
                      "major|fi,sol" {"half" 14}
                      "major|la,mi" {"plagal" 1}
                      "major|la,re" {"half" 3}
                      "major|la,sol" {"authentic-6" 3
                                      "half" 37.792
                                      "plagal" 14}
                      "major|la,ti" {"half" 10.667}
                      "major|mi,re" {"half" 75.924}
                      "major|mi,ti" {"half" 3}
                      "major|re,do" {"authentic" 392.6
                                     "deceptive" 8
                                     "plagal" 14}
                      "major|re,mi" {"authentic" 45
                                     "authentic-6" 10
                                     "plagal" 5}
                      "major|re,re" {"half" 4}
                      "major|re,sol" {"authentic-6" 4}
                      "major|re,ti" {"half" 3.333}
                      "major|sol,mi" {"authentic" 17
                                      "authentic-6" 13
                                      "deceptive" 3}
                      "major|sol,re" {"half" 6.667}
                      "major|sol,sol" {"authentic" 3
                                       "authentic-6" 4
                                       "half" 8.375}
                      "major|ti,do" {"authentic" 102
                                     "authentic-6" 17
                                     "deceptive" 3}
                      "major|ti,re" {"half" 2}
                      "major|ti,sol" {"authentic" 19
                                      "authentic-6" 2.6
                                      "half" 22}
                      "major|ti,ti" {"half" 2.333}
                      "minor|do,do" {"authentic" 3.667
                                     "plagal" 2}
                      "minor|do,me" {"plagal" 1}
                      "minor|do,re" {"half" 16
                                     "phrygian" 14}
                      "minor|do,ti" {"half" 12
                                     "phrygian" 11}
                      "minor|fa,me" {"authentic" 1
                                     "authentic-6" 7
                                     "plagal" 2}
                      "minor|fa,mi" {"authentic-6" 0.5}
                      "minor|fa,re" {"half" 8
                                     "phrygian" 1}
                      "minor|fa,sol" {"authentic-6" 0.5
                                      "half" 1
                                      "phrygian" 38.6
                                      "plagal" 1}
                      "minor|fi,sol" {"half" 12.5}
                      "minor|la,sol" {"half" 34.667
                                      "plagal" 2.076}
                      "minor|le,sol" {"authentic-6" 9
                                      "half" 5
                                      "plagal" 10}
                      "minor|me,re" {"half" 110}
                      "minor|me,ti" {"half" 1}
                      "minor|re,do" {"authentic" 221.233
                                     "deceptive" 14
                                     "plagal" 11}
                      "minor|re,me" {"authentic" 5
                                     "authentic-6" 17
                                     "plagal" 1}
                      "minor|re,re" {"half" 3}
                      "minor|re,sol" {"authentic-6" 4
                                      "half" 1}
                      "minor|re,ti" {"half" 2.333}
                      "minor|sol,do" {"authentic-6" 2
                                      "deceptive" 1}
                      "minor|sol,me" {"authentic" 14
                                      "authentic-6" 15
                                      "deceptive" 3.4}
                      "minor|sol,mi" {"authentic" 1.333}
                      "minor|sol,re" {"half" 2.333}
                      "minor|sol,sol" {"authentic-6" 1
                                       "half" 4.233}
                      "minor|ti,do" {"authentic" 56
                                     "authentic-6" 3
                                     "deceptive" 1}}})
