;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · the cadence step's tables, counted by tools/count.mjs (do not edit by hand): from 1677 of the
;; 1832 phrases of the 297 chorales of Bach's whose number is not a multiple of 5 (the corpus of
;; studies/_shared/chorales, after Craig Sapp's edition, CC BY-NC-SA 4.0; these counts are MPL-2.0, see THIRD_PARTY.md).
;; {table {row {outcome weight}}}: each phrase weighs 1, shared among the readings that fit his notes.

(ns cadence_tables)

(def tables
  {"after-previous" {"major" {"0" 229.833
                              "1" 330.667
                              "2" 127.167
                              "3+" 35.333}
                     "minor" {"0" 182.75
                              "1" 268.193
                              "2" 101.983
                              "3+" 23.074}}
   "ante-chord" {"major|authentic-6|do,ti" {"IV6/4" 3}
                 "major|authentic-6|fa,re" {"IV" 7.167
                                            "ii6/5" 6.667
                                            "vii4/3" 3.167
                                            "vii6/4" 0.5}
                 "major|authentic-6|la,re" {"vi" 1}
                 "major|authentic-6|la,ti" {"IV6" 5.5
                                            "IV6/5" 3
                                            "ii4/3" 7
                                            "vi" 4
                                            "vi7" 0.5}
                 "major|authentic-6|mi,re" {"I6" 2.333
                                            "iii" 1.333
                                            "vi4/3" 2.333}
                 "major|authentic-6|mi,ti" {"iii" 1}
                 "major|authentic-6|re,re" {"ii" 0.5
                                            "ii7" 3
                                            "vii6" 3.5}
                 "major|authentic-6|re,ti" {"V/V" 0.2
                                            "ii" 3.7
                                            "vii6/5" 1.7}
                 "major|authentic-6|sol,ti" {"V" 2
                                             "iii6/5" 1}
                 "major|authentic-6|te,ti" {"–" 2}
                 "major|authentic-6|ti,ti" {"V6" 13.167
                                            "V6/5" 1.5
                                            "iii4/3" 4.167
                                            "vii" 2.167}
                 "major|authentic|do,sol" {"I" 23.167
                                           "IV4/3" 3.667
                                           "vi6" 0.333
                                           "vi6/5" 14.833}
                 "major|authentic|fa,sol" {"IV" 12.167
                                           "IV7" 9.5
                                           "ii6" 12.5
                                           "ii6/5" 146.967
                                           "vii4/3" 49.167}
                 "major|authentic|fi,sol" {"V6/5/V" 27
                                           "V6/V" 5}
                 "major|authentic|la,sol" {"IV6" 7.75
                                           "IV6/5" 1.75
                                           "V4/3/V" 0.5
                                           "V6/4/V" 0.5
                                           "ii4/3" 5
                                           "ii6/4" 0.5
                                           "vi" 5}
                 "major|authentic|le,sol" {"–" 0.333}
                 "major|authentic|mi,sol" {"I6" 25.333
                                           "iii" 10
                                           "iii7" 0.333
                                           "vi4/3" 10.333}
                 "major|authentic|re,sol" {"V/V" 0.667
                                           "V4/3" 0.583
                                           "V7/V" 0.75
                                           "ii" 10
                                           "ii7" 20.25
                                           "vii6" 3.083
                                           "vii6/5" 3.667}
                 "major|authentic|sol,sol" {"V" 184}
                 "major|authentic|ti,sol" {"V6" 7.5
                                           "V6/5" 2.333
                                           "iii4/3" 2.833
                                           "vii" 2.833}
                 "major|deceptive|do,sol" {"I" 0.833
                                           "IV4/3" 0.333
                                           "vi6" 0.833}
                 "major|deceptive|fa,sol" {"IV" 1.833
                                           "ii6" 0.5
                                           "ii6/5" 1.833
                                           "vii4/3" 1.833}
                 "major|deceptive|mi,sol" {"I6" 1
                                           "iii" 0.667
                                           "iii7" 0.333
                                           "vi4/3" 1}
                 "major|deceptive|sol,sol" {"V" 3}
                 "major|half|do,do" {"I" 6.5
                                     "IV6/4" 4
                                     "vi6" 0.5
                                     "vi6/5" 1}
                 "major|half|do,fa" {"I" 2.167
                                     "IV4/3" 0.667
                                     "vi6/5" 1.167}
                 "major|half|do,la" {"I" 0.833
                                     "IV4/3" 0.333
                                     "vi6/5" 0.833}
                 "major|half|do,mi" {"I" 8
                                     "vi6/5" 1}
                 "major|half|do,re" {"I" 2.5
                                     "I7" 0.833
                                     "IV4/3" 3.5
                                     "vi6/5" 5.776}
                 "major|half|fa,do" {"IV" 3}
                 "major|half|fa,fi" {"IV" 2.333
                                     "IV7" 0.5
                                     "ii6" 0.5
                                     "ii6/5" 0.333
                                     "vii4/3" 0.333}
                 "major|half|fa,la" {"IV" 0.333
                                     "ii6" 0.333
                                     "vii4/3" 0.333}
                 "major|half|fa,mi" {"IV" 2.333
                                     "ii6/5" 0.333
                                     "vii4/3" 0.333}
                 "major|half|fa,re" {"vii6/4" 1}
                 "major|half|fa,sol" {"ii6" 2
                                      "vii6/4" 2}
                 "major|half|fi,mi" {"V6/5/V" 1}
                 "major|half|fi,re" {"V6/V" 1.333}
                 "major|half|fi,sol" {"V6/V" 9}
                 "major|half|la,do" {"IV6" 9.5
                                     "IV6/5" 2.5
                                     "V4/3/V" 0.5
                                     "ii4/3" 0.5
                                     "vi" 2
                                     "vi7" 1}
                 "major|half|la,fi" {"IV6/5" 0.5
                                     "vi" 0.5}
                 "major|half|la,la" {"IV6" 0.25
                                     "IV6/5" 0.5
                                     "V4/3/V" 0.25
                                     "ii4/3" 0.25
                                     "vi" 0.5
                                     "vi7" 0.25}
                 "major|half|la,mi" {"vi" 3}
                 "major|half|la,re" {"IV6" 0.25
                                     "IV6/5" 2
                                     "V4/3/V" 0.25
                                     "ii4/3" 0.25
                                     "vi" 1
                                     "vi7" 2.25}
                 "major|half|la,sol" {"IV6" 1.667
                                      "V4/3/V" 1.167
                                      "ii4/3" 1.667
                                      "vi" 1.167}
                 "major|half|mi,do" {"I6" 6.833
                                     "I6/5" 2.333
                                     "iii" 3.167
                                     "vi4/3" 0.333
                                     "vi6/4" 1.333}
                 "major|half|mi,fa" {"I6" 2.833
                                     "iii" 1.833
                                     "vi4/3" 0.333}
                 "major|half|mi,fi" {"I6" 2}
                 "major|half|mi,la" {"I6" 1
                                     "I6/5" 0.333
                                     "iii" 0.333
                                     "vi6/4" 1.333}
                 "major|half|mi,mi" {"I6" 1
                                     "iii" 1
                                     "iii7" 1
                                     "vi6/4" 1}
                 "major|half|mi,re" {"I6" 2
                                     "vi4/3" 2}
                 "major|half|mi,sol" {"I6" 0.333
                                      "iii" 0.333
                                      "vi4/3" 0.333}
                 "major|half|ra,re" {"–" 1}
                 "major|half|re,do" {"ii7" 3
                                     "vii6" 1}
                 "major|half|re,fa" {"ii7" 0.5
                                     "vii6/5" 0.5}
                 "major|half|re,fi" {"V/V" 1}
                 "major|half|re,mi" {"V/V" 0.75
                                     "V4/3" 1.917
                                     "ii" 7.25
                                     "ii7" 4
                                     "vii6" 1
                                     "vii6/5" 2.25}
                 "major|half|re,re" {"V/V" 1.75
                                     "V6/4" 2.75
                                     "V7/V" 1
                                     "ii" 1.75
                                     "vii6" 1
                                     "vii6/5" 0.75}
                 "major|half|re,sol" {"V/V" 0.143
                                      "V6/4" 1
                                      "ii" 0.143
                                      "vii6/5" 0.143}
                 "major|half|sol,do" {"I4/3" 0.667
                                      "V" 3.167
                                      "iii6" 0.333
                                      "iii6/5" 1.833}
                 "major|half|sol,fi" {"I6/4" 0.5}
                 "major|half|sol,la" {"I4/3" 0.333
                                      "I6/4" 0.333
                                      "V" 0.667
                                      "iii6/5" 0.667}
                 "major|half|sol,mi" {"V" 1.5
                                      "iii6/5" 0.5}
                 "major|half|sol,re" {"I4/3" 1.667
                                      "V" 5.667
                                      "iii6" 0.333
                                      "iii6/5" 4.333}
                 "major|half|sol,sol" {"V" 10}
                 "major|half|te,la" {"–" 1}
                 "major|half|te,mi" {"–" 1}
                 "major|half|ti,do" {"V6" 9
                                     "V6/5" 3.333
                                     "iii4/3" 1.833
                                     "iii6/4" 0.5
                                     "vii" 0.333}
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
                                       "I7" 1
                                       "vi6/5" 0.5}
                 "major|plagal|fa,fa" {"IV" 5.5
                                       "ii6/5" 1.5
                                       "vii4/3" 1
                                       "vii6/4" 1}
                 "major|plagal|fa,la" {"IV" 5.5
                                       "ii6/5" 0.5}
                 "major|plagal|la,fa" {"IV6" 3.25
                                       "IV6/5" 2.5
                                       "V4/3/V" 0.25
                                       "ii4/3" 1.25
                                       "vi" 3.75}
                 "major|plagal|la,la" {"vi" 2
                                       "vi7" 1}
                 "major|plagal|mi,fa" {"I6" 8.167
                                       "iii" 0.667
                                       "vi4/3" 1.167}
                 "major|plagal|re,fa" {"ii" 1
                                       "vii6/5" 1}
                 "major|plagal|re,la" {"vii6" 1}
                 "major|plagal|sol,la" {"V" 3
                                        "V7" 1}
                 "major|plagal|ti,fa" {"vii" 1}
                 "major|plagal|ti,la" {"V6" 1.5
                                       "V6/5" 0.333
                                       "iii4/3" 0.333
                                       "vii" 0.833}
                 "minor|authentic-6|do,ti" {"I" 0.5
                                            "IV6/4" 0.5
                                            "VI6" 0.5
                                            "i" 1.5
                                            "iv6/4" 0.5}
                 "minor|authentic-6|fa,re" {"IV" 0.333
                                            "ii6" 0.5
                                            "ii6/5" 0.333
                                            "iv" 0.833
                                            "vii6/4" 0.5}
                 "minor|authentic-6|fa,ti" {"IV" 1.233
                                            "VII4/3" 0.9
                                            "ii6" 1
                                            "ii6/5" 3.233
                                            "iv" 4.733
                                            "vii4/3" 0.9}
                 "minor|authentic-6|la,ti" {"IV6" 9}
                 "minor|authentic-6|le,ti" {"VI" 1.833
                                            "VI7" 0.5
                                            "ii4/3" 0.333
                                            "iv6" 0.833
                                            "iv6/5" 0.5}
                 "minor|authentic-6|me,re" {"III" 2
                                            "i6" 1}
                 "minor|authentic-6|me,ti" {"III" 4
                                            "VI6/4" 1}
                 "minor|authentic-6|re,re" {"V7/V" 0.5
                                            "ii7" 0.5}
                 "minor|authentic-6|re,ti" {"vii6" 1}
                 "minor|authentic-6|te,ti" {"III4/3" 2.5
                                            "III6/4" 2
                                            "VII" 8.5}
                 "minor|authentic-6|ti,re" {"V6" 1}
                 "minor|authentic-6|ti,ti" {"V6" 1
                                            "V6/5" 2
                                            "vii" 0.5
                                            "vii7" 0.5}
                 "minor|authentic|do,sol" {"I" 3
                                           "VI6" 0.667
                                           "VI6/5" 8.667
                                           "i" 14.333
                                           "iv4/3" 2.333}
                 "minor|authentic|fa,sol" {"IV" 0.333
                                           "VII4/3" 25.86
                                           "ii6" 7.583
                                           "ii6/5" 52.776
                                           "iv" 2.75
                                           "iv7" 3.5
                                           "vii4/3" 25.86}
                 "minor|authentic|fi,sol" {"V6/5/V" 15
                                           "V6/V" 1}
                 "minor|authentic|la,sol" {"V4/3/V" 1}
                 "minor|authentic|le,sol" {"VI" 4.667
                                           "VI7" 2.833
                                           "ii4/3" 2.833
                                           "ii6/4" 1
                                           "iv6" 2.167
                                           "iv6/5" 2.167}
                 "minor|authentic|me,sol" {"III" 3.333
                                           "III7" 1
                                           "VI4/3" 0.833
                                           "i6" 9.833}
                 "minor|authentic|re,sol" {"V4/3" 0.2
                                           "V7/V" 0.2
                                           "VII6" 0.2
                                           "ii" 1
                                           "ii7" 2.2
                                           "vii6" 1.2}
                 "minor|authentic|sol,sol" {"V" 104}
                 "minor|authentic|te,sol" {"VII" 1}
                 "minor|authentic|ti,sol" {"V6" 1.333
                                           "V6/5" 0.5
                                           "vii" 1}
                 "minor|deceptive|do,sol" {"I" 0.333
                                           "VI6/5" 1.833
                                           "i" 1.833}
                 "minor|deceptive|fa,sol" {"VII4/3" 0.667
                                           "ii6/5" 1.667
                                           "iv" 1
                                           "vii4/3" 0.667}
                 "minor|deceptive|me,sol" {"III" 2
                                           "i6" 0.5
                                           "i6/5" 1.5}
                 "minor|deceptive|sol,sol" {"V" 7}
                 "minor|deceptive|te,sol" {"III4/3" 0.2
                                           "VII" 0.2}
                 "minor|half|do,do" {"I" 0.5
                                     "VI6/5" 6
                                     "i" 6.5
                                     "iv6/4" 10}
                 "minor|half|do,fa" {"I" 1.25
                                     "VI6" 0.5
                                     "VI6/5" 2.25
                                     "i" 2.75
                                     "iv4/3" 0.25}
                 "minor|half|do,me" {"I" 1
                                     "VI6/5" 10
                                     "i" 23}
                 "minor|half|do,re" {"I7" 0.333
                                     "VI6/5" 1.833
                                     "i" 1.5
                                     "i7" 0.333}
                 "minor|half|fa,do" {"IV" 0.6
                                     "VII4/3" 0.6
                                     "ii6/5" 0.6
                                     "iv" 0.6
                                     "vii4/3" 0.6}
                 "minor|half|fa,fa" {"ii6/5" 0.5
                                     "iv" 0.5}
                 "minor|half|fa,fi" {"VII4/3" 0.833
                                     "VII6/4" 0.333
                                     "ii6" 0.833
                                     "ii6/5" 0.333
                                     "iv" 0.5
                                     "vii4/3" 0.833
                                     "vii6/4" 0.333}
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
                 "minor|half|me,me" {"VI4/3" 0.5
                                     "i6" 1.5}
                 "minor|half|me,re" {"III" 0.5
                                     "i6/5" 0.5}
                 "minor|half|mi,fa" {"I6/5" 1}
                 "minor|half|mi,fi" {"I6" 2
                                     "I6/5" 1}
                 "minor|half|ra,re" {"–" 1}
                 "minor|half|re,do" {"V4/3" 2.25
                                     "VII6" 2.25
                                     "ii" 2.25
                                     "vii6" 2.25}
                 "minor|half|re,fa" {"VII6/5" 0.333
                                     "ii" 0.333
                                     "vii6/5" 0.333}
                 "minor|half|re,me" {"V/V" 0.25
                                     "VII6" 0.25
                                     "ii" 0.25
                                     "vii6" 2.25}
                 "minor|half|re,re" {"V/V" 14.5
                                     "V6/4" 2.5
                                     "V7/V" 1
                                     "VII6" 3
                                     "ii7" 1}
                 "minor|half|re,sol" {"V/V" 1}
                 "minor|half|sol,do" {"V7" 1}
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
                 "minor|half|te,te" {"VII" 1}
                 "minor|half|ti,do" {"V6" 15
                                     "V6/5" 7
                                     "vii" 5
                                     "vii7" 3}
                 "minor|phrygian|do,le" {"I" 2.2
                                         "VI6" 0.5
                                         "VI6/5" 4.033
                                         "i" 19.533
                                         "iv4/3" 1.333}
                 "minor|phrygian|fa,le" {"VII4/3" 0.5
                                         "VII6/4" 1.333
                                         "ii6" 0.333
                                         "ii6/5" 0.5
                                         "iv" 0.5
                                         "vii4/3" 0.5
                                         "vii6/4" 0.333}
                 "minor|phrygian|le,le" {"VI" 3.5
                                         "VI7" 4.5
                                         "ii4/3" 2
                                         "iv6" 3
                                         "iv6/5" 4}
                 "minor|phrygian|me,le" {"VI4/3" 2
                                         "i6" 4}
                 "minor|phrygian|sol,le" {"I6/4" 0.75
                                          "III6/5" 1.75
                                          "V" 2.75
                                          "i6/4" 0.75}
                 "minor|phrygian|te,le" {"III4/3" 1
                                         "III6/4" 3}
                 "minor|plagal|do,fa" {"I" 0.5
                                       "VI6" 0.833
                                       "VI6/5" 3
                                       "i" 4.833
                                       "iv4/3" 0.833}
                 "minor|plagal|fa,fa" {"VII4/3" 0.333
                                       "ii6" 0.5
                                       "ii6/5" 0.833
                                       "iv" 1
                                       "vii4/3" 0.333}
                 "minor|plagal|fa,la" {"iv" 1}
                 "minor|plagal|le,fa" {"VI" 0.333
                                       "VI7" 0.5
                                       "ii4/3" 0.333
                                       "ii6/4" 1
                                       "iv6" 0.833}
                 "minor|plagal|me,fa" {"i6" 1}
                 "minor|plagal|me,la" {"III" 0.5
                                       "i6/5" 0.5}
                 "minor|plagal|mi,fa" {"I6" 3}
                 "minor|plagal|re,fa" {"V4/3" 0.25
                                       "VII6" 0.25
                                       "ii" 0.25
                                       "ii7" 2
                                       "vii6" 0.25}
                 "minor|plagal|sol,fa" {"I6/4" 0.5
                                        "III6/5" 0.5
                                        "V" 0.5
                                        "i6/4" 0.5}
                 "minor|plagal|sol,la" {"I4/3" 0.417
                                        "III6" 0.5
                                        "III6/5" 0.75
                                        "V" 0.25
                                        "i4/3" 0.417
                                        "i6/4" 0.5}}
   "ante-chord-soprano-bass" {"major|authentic-6|do,ti|fa" {"IV6/4" 3}
                              "major|authentic-6|fa,re|do" {"IV" 0.5
                                                            "vii4/3" 0.5}
                              "major|authentic-6|fa,re|la" {"IV" 6.667
                                                            "ii6/5" 6.667
                                                            "vii4/3" 2.667}
                              "major|authentic-6|fa,re|sol" {"vii6/4" 0.5}
                              "major|authentic-6|la,re|mi" {"vi" 1}
                              "major|authentic-6|la,ti|do" {"IV6" 1
                                                            "IV6/5" 0.5
                                                            "vi" 4
                                                            "vi7" 0.5}
                              "major|authentic-6|la,ti|fa" {"IV6" 4.5
                                                            "IV6/5" 2.5
                                                            "ii4/3" 7}
                              "major|authentic-6|mi,re|do" {"I6" 1.333
                                                            "iii" 0.333
                                                            "vi4/3" 1.333}
                              "major|authentic-6|mi,re|mi" {"I6" 1
                                                            "iii" 1
                                                            "vi4/3" 1}
                              "major|authentic-6|mi,ti|sol" {"iii" 1}
                              "major|authentic-6|re,re|do" {"ii7" 1}
                              "major|authentic-6|re,re|fa" {"ii" 0.5
                                                            "ii7" 2
                                                            "vii6" 3.5}
                              "major|authentic-6|re,ti|fa" {"ii" 2.5
                                                            "vii6/5" 1.5}
                              "major|authentic-6|re,ti|la" {"V/V" 0.2
                                                            "ii" 0.2
                                                            "vii6/5" 0.2}
                              "major|authentic-6|re,ti|re" {"ii" 1}
                              "major|authentic-6|sol,ti|sol" {"V" 1}
                              "major|authentic-6|sol,ti|ti" {"V" 1
                                                             "iii6/5" 1}
                              "major|authentic-6|te,ti|la" {"–" 1}
                              "major|authentic-6|te,ti|sol" {"–" 1}
                              "major|authentic-6|ti,ti|re" {"V6" 3.5
                                                            "vii" 1.5}
                              "major|authentic-6|ti,ti|sol" {"V6" 9.667
                                                             "V6/5" 1.5
                                                             "iii4/3" 4.167
                                                             "vii" 0.667}
                              "major|authentic|do,sol|do" {"I" 5.667
                                                           "IV4/3" 0.667
                                                           "vi6" 0.333
                                                           "vi6/5" 0.333}
                              "major|authentic|do,sol|mi" {"I" 17.5
                                                           "IV4/3" 3
                                                           "vi6/5" 14.5}
                              "major|authentic|fa,sol|do" {"IV" 3.333
                                                           "ii6/5" 10.333
                                                           "vii4/3" 1.333}
                              "major|authentic|fa,sol|fa" {"IV" 1.333
                                                           "IV7" 1
                                                           "ii6/5" 1.333
                                                           "vii4/3" 1.333}
                              "major|authentic|fa,sol|la" {"IV" 7.5
                                                           "IV7" 1
                                                           "ii6" 1
                                                           "ii6/5" 1.5}
                              "major|authentic|fa,sol|mi" {"IV7" 7.5
                                                           "ii6/5" 2.5}
                              "major|authentic|fa,sol|re" {"ii6" 11.5
                                                           "ii6/5" 131.3
                                                           "vii4/3" 46.5}
                              "major|authentic|fi,sol|do" {"V6/5/V" 12}
                              "major|authentic|fi,sol|la" {"V6/5/V" 1
                                                           "V6/V" 5}
                              "major|authentic|fi,sol|re" {"V6/5/V" 14}
                              "major|authentic|la,sol|do" {"IV6/5" 1.75
                                                           "V4/3/V" 0.25
                                                           "ii4/3" 0.25
                                                           "vi" 4.75}
                              "major|authentic|la,sol|fa" {"IV6" 7.5
                                                           "ii4/3" 4.5}
                              "major|authentic|la,sol|la" {"IV6" 0.25
                                                           "V4/3/V" 0.25
                                                           "ii4/3" 0.25
                                                           "vi" 0.25}
                              "major|authentic|la,sol|re" {"V6/4/V" 0.5
                                                           "ii6/4" 0.5}
                              "major|authentic|le,sol|re" {"–" 0.333}
                              "major|authentic|mi,sol|do" {"I6" 14
                                                           "iii" 3
                                                           "vi4/3" 5}
                              "major|authentic|mi,sol|mi" {"I6" 10.333
                                                           "iii" 5
                                                           "iii7" 0.333
                                                           "vi4/3" 5.333}
                              "major|authentic|mi,sol|sol" {"I6" 1
                                                            "iii" 1}
                              "major|authentic|mi,sol|ti" {"iii" 1}
                              "major|authentic|re,sol|do" {"ii7" 2}
                              "major|authentic|re,sol|fa" {"ii" 3
                                                           "ii7" 16.5
                                                           "vii6" 2.5
                                                           "vii6/5" 3}
                              "major|authentic|re,sol|la" {"V/V" 0.667
                                                           "V7/V" 0.5
                                                           "ii" 5.667
                                                           "ii7" 1.5
                                                           "vii6/5" 0.667}
                              "major|authentic|re,sol|re" {"V4/3" 0.583
                                                           "V7/V" 0.25
                                                           "ii" 1.333
                                                           "ii7" 0.25
                                                           "vii6" 0.583}
                              "major|authentic|sol,sol|do" {"V" 29}
                              "major|authentic|sol,sol|la" {"V" 1}
                              "major|authentic|sol,sol|mi" {"V" 34}
                              "major|authentic|sol,sol|re" {"V" 95}
                              "major|authentic|sol,sol|sol" {"V" 11}
                              "major|authentic|sol,sol|ti" {"V" 14}
                              "major|authentic|ti,sol|fa" {"vii" 1.5}
                              "major|authentic|ti,sol|re" {"V6" 1
                                                           "vii" 1}
                              "major|authentic|ti,sol|sol" {"V6" 5.5
                                                            "V6/5" 2.333
                                                            "iii4/3" 2.833
                                                            "vii" 0.333}
                              "major|authentic|ti,sol|ti" {"V6" 1}
                              "major|deceptive|do,sol|mi" {"I" 0.833
                                                           "IV4/3" 0.333
                                                           "vi6" 0.833}
                              "major|deceptive|fa,sol|do" {"IV" 0.667
                                                           "ii6/5" 0.667
                                                           "vii4/3" 0.667}
                              "major|deceptive|fa,sol|fa" {"IV" 0.333
                                                           "ii6/5" 0.333
                                                           "vii4/3" 0.333}
                              "major|deceptive|fa,sol|la" {"IV" 0.833
                                                           "ii6" 0.5
                                                           "ii6/5" 0.333
                                                           "vii4/3" 0.333}
                              "major|deceptive|fa,sol|re" {"ii6/5" 0.5
                                                           "vii4/3" 0.5}
                              "major|deceptive|mi,sol|mi" {"I6" 1
                                                           "iii" 0.667
                                                           "iii7" 0.333
                                                           "vi4/3" 1}
                              "major|deceptive|sol,sol|re" {"V" 1}
                              "major|deceptive|sol,sol|sol" {"V" 2}
                              "major|half|do,do|fa" {"IV6/4" 2}
                              "major|half|do,do|mi" {"I" 6.5
                                                     "vi6" 0.5
                                                     "vi6/5" 1}
                              "major|half|do,do|re" {"IV6/4" 2}
                              "major|half|do,fa|mi" {"I" 2.167
                                                     "IV4/3" 0.667
                                                     "vi6/5" 1.167}
                              "major|half|do,la|mi" {"I" 0.833
                                                     "IV4/3" 0.333
                                                     "vi6/5" 0.833}
                              "major|half|do,mi|mi" {"I" 8
                                                     "vi6/5" 1}
                              "major|half|do,re|do" {"I" 1.333
                                                     "IV4/3" 1.333
                                                     "vi6/5" 1.333}
                              "major|half|do,re|la" {"I" 0.667
                                                     "IV4/3" 2.167
                                                     "vi6/5" 3.11}
                              "major|half|do,re|mi" {"I" 0.5
                                                     "vi6/5" 0.5}
                              "major|half|do,re|ti" {"I7" 0.833
                                                     "vi6/5" 0.833}
                              "major|half|fa,do|do" {"IV" 2}
                              "major|half|fa,do|fa" {"IV" 1}
                              "major|half|fa,fi|fa" {"IV" 0.333
                                                     "ii6/5" 0.333
                                                     "vii4/3" 0.333}
                              "major|half|fa,fi|la" {"IV" 2
                                                     "IV7" 0.5
                                                     "ii6" 0.5}
                              "major|half|fa,la|re" {"IV" 0.333
                                                     "ii6" 0.333
                                                     "vii4/3" 0.333}
                              "major|half|fa,mi|do" {"IV" 2}
                              "major|half|fa,mi|re" {"IV" 0.333
                                                     "ii6/5" 0.333
                                                     "vii4/3" 0.333}
                              "major|half|fa,re|ti" {"vii6/4" 1}
                              "major|half|fa,sol|re" {"ii6" 2
                                                      "vii6/4" 2}
                              "major|half|fi,mi|re" {"V6/5/V" 1}
                              "major|half|fi,re|re" {"V6/V" 1.333}
                              "major|half|fi,sol|re" {"V6/V" 9}
                              "major|half|la,do|do" {"IV6/5" 0.5
                                                     "vi" 1.5
                                                     "vi7" 1}
                              "major|half|la,do|fa" {"IV6" 9.5
                                                     "IV6/5" 2
                                                     "V4/3/V" 0.5
                                                     "ii4/3" 0.5
                                                     "vi" 0.5}
                              "major|half|la,fi|do" {"IV6/5" 0.5
                                                     "vi" 0.5}
                              "major|half|la,la|do" {"IV6/5" 0.5
                                                     "vi" 0.5}
                              "major|half|la,la|sol" {"IV6" 0.25
                                                      "V4/3/V" 0.25
                                                      "ii4/3" 0.25
                                                      "vi7" 0.25}
                              "major|half|la,mi|mi" {"vi" 3}
                              "major|half|la,re|do" {"IV6/5" 1.5
                                                     "vi" 1
                                                     "vi7" 1.5}
                              "major|half|la,re|la" {"IV6" 0.25
                                                     "V4/3/V" 0.25
                                                     "ii4/3" 0.25
                                                     "vi7" 0.25}
                              "major|half|la,re|sol" {"IV6/5" 0.5
                                                      "vi7" 0.5}
                              "major|half|la,sol|fa" {"IV6" 0.5
                                                      "ii4/3" 0.5}
                              "major|half|la,sol|fi" {"IV6" 1.167
                                                      "V4/3/V" 1.167
                                                      "ii4/3" 1.167
                                                      "vi" 1.167}
                              "major|half|mi,do|do" {"I6" 2
                                                     "vi6/4" 1}
                              "major|half|mi,do|mi" {"I6" 3}
                              "major|half|mi,do|sol" {"I6" 1.833
                                                      "I6/5" 1.5
                                                      "iii" 2.333
                                                      "vi4/3" 0.333}
                              "major|half|mi,do|ti" {"I6/5" 0.833
                                                     "iii" 0.833
                                                     "vi6/4" 0.333}
                              "major|half|mi,fa|mi" {"I6" 0.333
                                                     "iii" 0.333
                                                     "vi4/3" 0.333}
                              "major|half|mi,fa|sol" {"I6" 2.5
                                                      "iii" 1.5}
                              "major|half|mi,fi|do" {"I6" 2}
                              "major|half|mi,la|do" {"I6" 1
                                                     "vi6/4" 1}
                              "major|half|mi,la|ti" {"I6/5" 0.333
                                                     "iii" 0.333
                                                     "vi6/4" 0.333}
                              "major|half|mi,mi|do" {"I6" 1}
                              "major|half|mi,mi|fa" {"vi6/4" 1}
                              "major|half|mi,mi|sol" {"iii" 1
                                                      "iii7" 1}
                              "major|half|mi,re|do" {"I6" 2
                                                     "vi4/3" 2}
                              "major|half|mi,sol|mi" {"I6" 0.333
                                                      "iii" 0.333
                                                      "vi4/3" 0.333}
                              "major|half|ra,re|sol" {"–" 1}
                              "major|half|re,do|fa" {"ii7" 2}
                              "major|half|re,do|re" {"ii7" 1}
                              "major|half|re,do|ti" {"vii6" 1}
                              "major|half|re,fa|fa" {"ii7" 0.5
                                                     "vii6/5" 0.5}
                              "major|half|re,fi|la" {"V/V" 1}
                              "major|half|re,mi|fa" {"V/V" 0.75
                                                     "V4/3" 1.917
                                                     "ii" 7.25
                                                     "ii7" 4
                                                     "vii6" 1
                                                     "vii6/5" 2.25}
                              "major|half|re,re|fi" {"V7/V" 1}
                              "major|half|re,re|la" {"V/V" 1
                                                     "ii" 1}
                              "major|half|re,re|re" {"V6/4" 1
                                                     "vii6" 1}
                              "major|half|re,re|sol" {"V/V" 0.75
                                                      "V6/4" 1.75
                                                      "ii" 0.75
                                                      "vii6/5" 0.75}
                              "major|half|re,sol|la" {"V/V" 0.143
                                                      "ii" 0.143
                                                      "vii6/5" 0.143}
                              "major|half|re,sol|sol" {"V6/4" 1}
                              "major|half|sol,do|sol" {"I4/3" 0.333
                                                       "V" 0.333
                                                       "iii6" 0.333}
                              "major|half|sol,do|te" {"V" 0.5
                                                      "iii6/5" 0.5}
                              "major|half|sol,do|ti" {"I4/3" 0.333
                                                      "V" 2.333
                                                      "iii6/5" 1.333}
                              "major|half|sol,fi|do" {"I6/4" 0.5}
                              "major|half|sol,la|re" {"I4/3" 0.333
                                                      "I6/4" 0.333
                                                      "V" 0.667
                                                      "iii6/5" 0.667}
                              "major|half|sol,mi|ti" {"V" 1.5
                                                      "iii6/5" 0.5}
                              "major|half|sol,re|re" {"V" 1}
                              "major|half|sol,re|sol" {"I4/3" 0.333
                                                       "V" 0.333
                                                       "iii6" 0.333}
                              "major|half|sol,re|te" {"V" 1
                                                      "iii6/5" 1}
                              "major|half|sol,re|ti" {"I4/3" 1.333
                                                      "V" 3.333
                                                      "iii6/5" 3.333}
                              "major|half|sol,sol|la" {"V" 1}
                              "major|half|sol,sol|sol" {"V" 1}
                              "major|half|sol,sol|ti" {"V" 8}
                              "major|half|te,la|mi" {"–" 1}
                              "major|half|te,mi|mi" {"–" 1}
                              "major|half|ti,do|fa" {"V6/5" 2.333
                                                     "iii4/3" 0.333
                                                     "vii" 0.333}
                              "major|half|ti,do|re" {"V6" 1}
                              "major|half|ti,do|sol" {"V6" 8
                                                      "V6/5" 1
                                                      "iii4/3" 1.5
                                                      "iii6/4" 0.5}
                              "major|half|ti,la|mi" {"iii6/4" 2}
                              "major|half|ti,la|re" {"V6" 0.333
                                                     "iii4/3" 0.333
                                                     "vii" 0.333}
                              "major|half|ti,la|sol" {"V6" 0.667
                                                      "iii4/3" 0.667
                                                      "vii" 0.667}
                              "major|half|ti,re|re" {"V6" 1
                                                     "vii7" 2}
                              "major|half|ti,re|sol" {"V6" 1
                                                      "iii4/3" 1}
                              "major|half|ti,re|ti" {"V6" 0.333
                                                     "iii4/3" 0.333
                                                     "vii" 0.333}
                              "major|half|ti,sol|re" {"V6" 0.5
                                                      "vii" 0.5}
                              "major|half|ti,ti|sol" {"V6" 0.333
                                                      "iii4/3" 0.333
                                                      "vii" 0.333}
                              "major|plagal|do,fa|mi" {"I" 0.5
                                                       "vi6/5" 0.5}
                              "major|plagal|do,fa|ti" {"I7" 1}
                              "major|plagal|fa,fa|do" {"IV" 3}
                              "major|plagal|fa,fa|la" {"IV" 2.5
                                                       "ii6/5" 0.5}
                              "major|plagal|fa,fa|re" {"ii6/5" 1
                                                       "vii4/3" 1
                                                       "vii6/4" 1}
                              "major|plagal|fa,la|la" {"IV" 5.5
                                                       "ii6/5" 0.5}
                              "major|plagal|la,fa|do" {"IV6" 1
                                                       "IV6/5" 2.5
                                                       "vi" 3.5}
                              "major|plagal|la,fa|fa" {"IV6" 1
                                                       "ii4/3" 1}
                              "major|plagal|la,fa|la" {"IV6" 1.25
                                                       "V4/3/V" 0.25
                                                       "ii4/3" 0.25
                                                       "vi" 0.25}
                              "major|plagal|la,la|do" {"vi" 2
                                                       "vi7" 1}
                              "major|plagal|mi,fa|do" {"I6" 7.167
                                                       "iii" 0.667
                                                       "vi4/3" 1.167}
                              "major|plagal|mi,fa|sol" {"I6" 1}
                              "major|plagal|re,fa|fa" {"ii" 1
                                                       "vii6/5" 1}
                              "major|plagal|re,la|ti" {"vii6" 1}
                              "major|plagal|sol,la|re" {"V" 1
                                                        "V7" 1}
                              "major|plagal|sol,la|sol" {"V" 1}
                              "major|plagal|sol,la|te" {"V" 1}
                              "major|plagal|ti,fa|fa" {"vii" 1}
                              "major|plagal|ti,la|re" {"V6" 0.5
                                                       "vii" 0.5}
                              "major|plagal|ti,la|sol" {"V6" 1
                                                        "V6/5" 0.333
                                                        "iii4/3" 0.333
                                                        "vii" 0.333}
                              "minor|authentic-6|do,ti|do" {"i" 1}
                              "minor|authentic-6|do,ti|fa" {"IV6/4" 0.5}
                              "minor|authentic-6|do,ti|le" {"VI6" 0.5
                                                            "iv6/4" 0.5}
                              "minor|authentic-6|do,ti|sol" {"I" 0.5
                                                             "i" 0.5}
                              "minor|authentic-6|fa,re|la" {"IV" 0.333
                                                            "ii6/5" 0.333
                                                            "iv" 0.333}
                              "minor|authentic-6|fa,re|le" {"ii6" 0.5
                                                            "iv" 0.5}
                              "minor|authentic-6|fa,re|sol" {"vii6/4" 0.5}
                              "minor|authentic-6|fa,ti|do" {"IV" 0.7
                                                            "VII4/3" 0.7
                                                            "ii6/5" 0.2
                                                            "iv" 0.7
                                                            "vii4/3" 0.7}
                              "minor|authentic-6|fa,ti|fa" {"IV" 0.533
                                                            "VII4/3" 0.2
                                                            "ii6" 1
                                                            "ii6/5" 0.533
                                                            "iv" 1.533
                                                            "vii4/3" 0.2}
                              "minor|authentic-6|fa,ti|le" {"ii6/5" 2.5
                                                            "iv" 2.5}
                              "minor|authentic-6|la,ti|do" {"IV6" 2}
                              "minor|authentic-6|la,ti|fa" {"IV6" 6}
                              "minor|authentic-6|la,ti|me" {"IV6" 1}
                              "minor|authentic-6|le,ti|do" {"VI" 1.5
                                                            "VI7" 0.5
                                                            "iv6" 0.5
                                                            "iv6/5" 0.5}
                              "minor|authentic-6|le,ti|le" {"VI" 0.333
                                                            "ii4/3" 0.333
                                                            "iv6" 0.333}
                              "minor|authentic-6|me,re|sol" {"i6" 1}
                              "minor|authentic-6|me,re|te" {"III" 2}
                              "minor|authentic-6|me,ti|fa" {"VI6/4" 1}
                              "minor|authentic-6|me,ti|sol" {"III" 4}
                              "minor|authentic-6|re,re|do" {"V7/V" 0.5
                                                            "ii7" 0.5}
                              "minor|authentic-6|re,ti|re" {"vii6" 1}
                              "minor|authentic-6|te,ti|fa" {"VII" 5}
                              "minor|authentic-6|te,ti|me" {"III6/4" 1}
                              "minor|authentic-6|te,ti|re" {"VII" 1}
                              "minor|authentic-6|te,ti|sol" {"III4/3" 2
                                                             "III6/4" 1}
                              "minor|authentic-6|te,ti|te" {"III4/3" 0.5
                                                            "VII" 2.5}
                              "minor|authentic-6|ti,re|sol" {"V6" 1}
                              "minor|authentic-6|ti,ti|re" {"V6/5" 2
                                                            "vii" 0.5
                                                            "vii7" 0.5}
                              "minor|authentic-6|ti,ti|sol" {"V6" 1}
                              "minor|authentic|do,sol|do" {"I" 0.75
                                                           "VI6/5" 0.75
                                                           "i" 1.75
                                                           "iv4/3" 0.75}
                              "minor|authentic|do,sol|me" {"I" 2.25
                                                           "VI6" 0.667
                                                           "VI6/5" 7.917
                                                           "i" 12.583
                                                           "iv4/3" 1.583}
                              "minor|authentic|fa,sol|do" {"VII4/3" 1.5
                                                           "ii6/5" 5.5
                                                           "iv" 2.5
                                                           "vii4/3" 1.5}
                              "minor|authentic|fa,sol|fa" {"VII4/3" 0.25
                                                           "ii6" 5.25
                                                           "iv" 0.25
                                                           "vii4/3" 0.25}
                              "minor|authentic|fa,sol|me" {"ii6/5" 3.5
                                                           "iv7" 3.5}
                              "minor|authentic|fa,sol|mi" {"IV" 0.333}
                              "minor|authentic|fa,sol|re" {"VII4/3" 24.11
                                                           "ii6" 2.333
                                                           "ii6/5" 43.776
                                                           "vii4/3" 24.11}
                              "minor|authentic|fi,sol|do" {"V6/5/V" 3}
                              "minor|authentic|fi,sol|me" {"V6/5/V" 4}
                              "minor|authentic|fi,sol|re" {"V6/5/V" 8
                                                           "V6/V" 1}
                              "minor|authentic|la,sol|me" {"V4/3/V" 1}
                              "minor|authentic|le,sol|do" {"VI" 4.667
                                                           "VI7" 2.333
                                                           "ii4/3" 1
                                                           "iv6" 0.333
                                                           "iv6/5" 1.667}
                              "minor|authentic|le,sol|fa" {"ii4/3" 1.5
                                                           "ii6/4" 1
                                                           "iv6" 1.5}
                              "minor|authentic|le,sol|me" {"VI7" 0.5
                                                           "iv6/5" 0.5}
                              "minor|authentic|le,sol|re" {"ii4/3" 0.333
                                                           "iv6" 0.333}
                              "minor|authentic|me,sol|do" {"VI4/3" 0.5
                                                           "i6" 4.5}
                              "minor|authentic|me,sol|me" {"III" 0.333
                                                           "VI4/3" 0.333
                                                           "i6" 2.333}
                              "minor|authentic|me,sol|sol" {"III" 3
                                                            "III7" 1
                                                            "i6" 3}
                              "minor|authentic|re,sol|do" {"ii7" 1}
                              "minor|authentic|re,sol|fa" {"ii" 1
                                                           "ii7" 1}
                              "minor|authentic|re,sol|re" {"V4/3" 0.2
                                                           "V7/V" 0.2
                                                           "VII6" 0.2
                                                           "ii7" 0.2
                                                           "vii6" 0.2}
                              "minor|authentic|re,sol|ti" {"vii6" 1}
                              "minor|authentic|sol,sol|do" {"V" 18}
                              "minor|authentic|sol,sol|me" {"V" 31}
                              "minor|authentic|sol,sol|re" {"V" 43}
                              "minor|authentic|sol,sol|sol" {"V" 7}
                              "minor|authentic|sol,sol|ti" {"V" 5}
                              "minor|authentic|te,sol|fa" {"VII" 1}
                              "minor|authentic|ti,sol|fa" {"vii" 0.5}
                              "minor|authentic|ti,sol|re" {"V6/5" 0.5
                                                           "vii" 0.5}
                              "minor|authentic|ti,sol|sol" {"V6" 1.333}
                              "minor|deceptive|do,sol|me" {"I" 0.333
                                                           "VI6/5" 1.833
                                                           "i" 1.833}
                              "minor|deceptive|fa,sol|fa" {"iv" 1}
                              "minor|deceptive|fa,sol|re" {"VII4/3" 0.667
                                                           "ii6/5" 1.667
                                                           "vii4/3" 0.667}
                              "minor|deceptive|me,sol|sol" {"III" 2
                                                            "i6" 0.5
                                                            "i6/5" 1.5}
                              "minor|deceptive|sol,sol|do" {"V" 1}
                              "minor|deceptive|sol,sol|me" {"V" 1}
                              "minor|deceptive|sol,sol|re" {"V" 5}
                              "minor|deceptive|te,sol|fa" {"III4/3" 0.2
                                                           "VII" 0.2}
                              "minor|half|do,do|fa" {"iv6/4" 8}
                              "minor|half|do,do|me" {"VI6/5" 6
                                                     "i" 6}
                              "minor|half|do,do|re" {"iv6/4" 2}
                              "minor|half|do,do|sol" {"I" 0.5
                                                      "i" 0.5}
                              "minor|half|do,fa|me" {"I" 1.25
                                                     "VI6" 0.5
                                                     "VI6/5" 2.25
                                                     "i" 2.75
                                                     "iv4/3" 0.25}
                              "minor|half|do,me|do" {"i" 1}
                              "minor|half|do,me|me" {"VI6/5" 10
                                                     "i" 21}
                              "minor|half|do,me|sol" {"I" 1
                                                      "i" 1}
                              "minor|half|do,re|sol" {"VI6/5" 1.5
                                                      "i" 1.5}
                              "minor|half|do,re|te" {"I7" 0.333
                                                     "VI6/5" 0.333
                                                     "i7" 0.333}
                              "minor|half|fa,do|fa" {"IV" 0.6
                                                     "VII4/3" 0.6
                                                     "ii6/5" 0.6
                                                     "iv" 0.6
                                                     "vii4/3" 0.6}
                              "minor|half|fa,fa|le" {"ii6/5" 0.5
                                                     "iv" 0.5}
                              "minor|half|fa,fi|re" {"VII4/3" 0.833
                                                     "VII6/4" 0.333
                                                     "ii6" 0.833
                                                     "ii6/5" 0.333
                                                     "iv" 0.5
                                                     "vii4/3" 0.833
                                                     "vii6/4" 0.333}
                              "minor|half|fa,sol|re" {"VII4/3" 0.25
                                                      "ii6/5" 0.25
                                                      "iv" 0.25
                                                      "vii4/3" 0.25}
                              "minor|half|fi,re|re" {"V6/V" 0.333}
                              "minor|half|la,do|fa" {"IV6" 7.5
                                                     "V4/3/V" 0.5}
                              "minor|half|la,re|la" {"IV6" 1
                                                     "V4/3/V" 1}
                              "minor|half|la,sol|fi" {"IV6" 0.167
                                                      "V4/3/V" 0.167}
                              "minor|half|le,fa|do" {"VI" 0.5
                                                     "iv6/5" 0.5}
                              "minor|half|le,fi|do" {"VI" 1
                                                     "iv6/5" 1}
                              "minor|half|le,sol|do" {"VI7" 0.5
                                                      "iv6" 0.5}
                              "minor|half|le,sol|fa" {"VI" 0.667
                                                      "ii4/3" 2.867
                                                      "iv6" 2.867}
                              "minor|half|me,do|do" {"VI4/3" 1.5
                                                     "i6" 1.5}
                              "minor|half|me,do|me" {"III" 0.667
                                                     "VI4/3" 0.667
                                                     "i6" 0.667}
                              "minor|half|me,do|sol" {"III" 1
                                                      "i6" 0.5
                                                      "i6/5" 0.5}
                              "minor|half|me,fa|do" {"III" 0.333
                                                     "VI4/3" 0.333
                                                     "i6" 0.333}
                              "minor|half|me,fa|te" {"III" 1.333
                                                     "VI6/4" 0.333
                                                     "i6/5" 0.333}
                              "minor|half|me,me|do" {"VI4/3" 0.5
                                                     "i6" 1.5}
                              "minor|half|me,re|sol" {"III" 0.5
                                                      "i6/5" 0.5}
                              "minor|half|mi,fa|te" {"I6/5" 1}
                              "minor|half|mi,fi|do" {"I6" 2
                                                     "I6/5" 1}
                              "minor|half|ra,re|sol" {"–" 1}
                              "minor|half|re,do|fa" {"V4/3" 1.5
                                                     "VII6" 1.5
                                                     "ii" 1.5
                                                     "vii6" 1.5}
                              "minor|half|re,do|ti" {"V4/3" 0.75
                                                     "VII6" 0.75
                                                     "ii" 0.75
                                                     "vii6" 0.75}
                              "minor|half|re,fa|te" {"VII6/5" 0.333
                                                     "ii" 0.333
                                                     "vii6/5" 0.333}
                              "minor|half|re,me|fa" {"V/V" 0.25
                                                     "VII6" 0.25
                                                     "ii" 0.25
                                                     "vii6" 0.25}
                              "minor|half|re,me|ti" {"vii6" 2}
                              "minor|half|re,re|fi" {"V/V" 4.5}
                              "minor|half|re,re|la" {"V/V" 9.5}
                              "minor|half|re,re|re" {"V7/V" 1
                                                     "ii7" 1}
                              "minor|half|re,re|sol" {"V6/4" 0.5
                                                      "VII6" 0.5}
                              "minor|half|re,re|te" {"V/V" 0.5
                                                     "V6/4" 2
                                                     "VII6" 2.5}
                              "minor|half|re,sol|fi" {"V/V" 0.5}
                              "minor|half|re,sol|la" {"V/V" 0.5}
                              "minor|half|sol,do|fa" {"V7" 1}
                              "minor|half|sol,re|sol" {"I4/3" 0.5
                                                       "I6/4" 0.25
                                                       "III6/5" 0.75
                                                       "V" 0.75
                                                       "i4/3" 0.5
                                                       "i6/4" 0.25}
                              "minor|half|sol,re|te" {"I4/3" 0.5
                                                      "III6/5" 2
                                                      "V" 1
                                                      "i4/3" 0.5}
                              "minor|half|sol,sol|sol" {"V" 1}
                              "minor|half|te,do|fa" {"III4/3" 2
                                                     "VII" 4}
                              "minor|half|te,do|re" {"III4/3" 1.5
                                                     "VII" 1.5}
                              "minor|half|te,re|te" {"III4/3" 0.5
                                                     "VII" 0.5}
                              "minor|half|te,te|fa" {"VII" 1}
                              "minor|half|ti,do|fa" {"V6/5" 5
                                                     "vii" 3
                                                     "vii7" 2}
                              "minor|half|ti,do|re" {"V6" 0.5
                                                     "V6/5" 2
                                                     "vii" 1.5
                                                     "vii7" 1}
                              "minor|half|ti,do|sol" {"V6" 14.5
                                                      "vii" 0.5}
                              "minor|phrygian|do,le|do" {"I" 0.25
                                                         "VI6/5" 0.25
                                                         "i" 1.25
                                                         "iv4/3" 0.25}
                              "minor|phrygian|do,le|me" {"I" 0.867
                                                         "VI6" 0.5
                                                         "VI6/5" 2.7
                                                         "i" 14.2
                                                         "iv4/3" 0.333}
                              "minor|phrygian|do,le|sol" {"I" 1.083
                                                          "VI6/5" 1.083
                                                          "i" 4.083
                                                          "iv4/3" 0.75}
                              "minor|phrygian|fa,le|fa" {"VII6/4" 0.333
                                                         "ii6" 0.333
                                                         "vii6/4" 0.333}
                              "minor|phrygian|fa,le|re" {"VII4/3" 0.5
                                                         "VII6/4" 1
                                                         "ii6/5" 0.5
                                                         "iv" 0.5
                                                         "vii4/3" 0.5}
                              "minor|phrygian|le,le|do" {"VI" 1.5
                                                         "VI7" 3.5
                                                         "iv6" 2
                                                         "iv6/5" 2}
                              "minor|phrygian|le,le|fa" {"ii4/3" 2
                                                         "iv6" 1
                                                         "iv6/5" 1}
                              "minor|phrygian|le,le|me" {"VI" 2}
                              "minor|phrygian|le,le|sol" {"VI7" 1
                                                          "iv6/5" 1}
                              "minor|phrygian|me,le|do" {"VI4/3" 2
                                                         "i6" 4}
                              "minor|phrygian|sol,le|re" {"I6/4" 0.75
                                                          "III6/5" 1.75
                                                          "V" 1.75
                                                          "i6/4" 0.75}
                              "minor|phrygian|sol,le|sol" {"V" 1}
                              "minor|phrygian|te,le|me" {"III6/4" 3}
                              "minor|phrygian|te,le|sol" {"III4/3" 1}
                              "minor|plagal|do,fa|me" {"I" 0.5
                                                       "VI6" 0.833
                                                       "VI6/5" 3
                                                       "i" 4.833
                                                       "iv4/3" 0.833}
                              "minor|plagal|fa,fa|le" {"ii6" 0.5
                                                       "ii6/5" 0.5
                                                       "iv" 1}
                              "minor|plagal|fa,fa|re" {"VII4/3" 0.333
                                                       "ii6/5" 0.333
                                                       "vii4/3" 0.333}
                              "minor|plagal|fa,la|fa" {"iv" 1}
                              "minor|plagal|le,fa|do" {"VI7" 0.5
                                                       "iv6" 0.5}
                              "minor|plagal|le,fa|le" {"VI" 0.333
                                                       "ii4/3" 0.333
                                                       "iv6" 0.333}
                              "minor|plagal|le,fa|te" {"ii6/4" 1}
                              "minor|plagal|me,fa|do" {"i6" 1}
                              "minor|plagal|me,la|sol" {"III" 0.5
                                                        "i6/5" 0.5}
                              "minor|plagal|mi,fa|do" {"I6" 3}
                              "minor|plagal|re,fa|fa" {"ii7" 2}
                              "minor|plagal|re,fa|te" {"V4/3" 0.25
                                                       "VII6" 0.25
                                                       "ii" 0.25
                                                       "vii6" 0.25}
                              "minor|plagal|sol,fa|do" {"I6/4" 0.5
                                                        "i6/4" 0.5}
                              "minor|plagal|sol,fa|me" {"III6/5" 0.5
                                                        "V" 0.5}
                              "minor|plagal|sol,la|me" {"III6" 0.5
                                                        "i6/4" 0.5}
                              "minor|plagal|sol,la|te" {"I4/3" 0.417
                                                        "III6/5" 0.75
                                                        "V" 0.25
                                                        "i4/3" 0.417}}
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
                                              "re" 1
                                              "sol" 1
                                              "ti" 7}
               "major|authentic-6|ti|sol,sol" {"la" 1
                                               "ti" 3}
               "major|authentic-6|ti|ti,sol" {"re" 0.6
                                              "sol" 2}
               "major|authentic|sol|do,do" {"le" 0.333}
               "major|authentic|sol|fa,mi" {"fa" 1
                                            "re" 20
                                            "sol" 5
                                            "ti" 4}
               "major|authentic|sol|re,do" {"do" 32
                                            "fa" 177.3
                                            "fi" 12
                                            "la" 15
                                            "mi" 25
                                            "re" 7
                                            "sol" 125
                                            "ti" 0.5}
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
                                      "re" 1}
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
                                      "re" 17.167}
               "major|half|mi|sol,re" {"la" 3
                                       "mi" 1
                                       "te" 1}
               "major|half|re|do,re" {"fa" 1}
               "major|half|re|do,ti" {"la" 3
                                      "ti" 1}
               "major|half|re|fi,sol" {"do" 1
                                       "la" 1
                                       "ra" 1
                                       "re" 5}
               "major|half|re|la,sol" {"do" 9.61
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
                                         "re" 1.429
                                         "sol" 1}
               "major|half|sol|ti,re" {"sol" 2}
               "major|half|sol|ti,sol" {"fa" 4
                                        "fi" 9
                                        "sol" 7}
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
               "minor|authentic|sol|do,do" {"le" 2.667}
               "minor|authentic|sol|fa,me" {"re" 1}
               "minor|authentic|sol|re,do" {"do" 26
                                            "fa" 102.662
                                            "fi" 12
                                            "la" 1
                                            "le" 5
                                            "me" 4
                                            "re" 1
                                            "sol" 75
                                            "ti" 1.5}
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
               "minor|half|me|sol,re" {"re" 1}
               "minor|half|re|fi,sol" {"do" 3
                                       "ra" 1
                                       "re" 5.5
                                       "sol" 3}
               "minor|half|re|la,sol" {"do" 1
                                       "la" 2
                                       "me" 1
                                       "re" 14.5
                                       "sol" 4
                                       "te" 1}
               "minor|half|re|re,re" {"re" 2}
               "minor|half|re|re,ti" {"fi" 0.333}
               "minor|half|sol|do,ti" {"le" 1}
               "minor|half|sol|me,re" {"le" 6}
               "minor|half|sol|me,ti" {"fa" 1}
               "minor|half|sol|sol,re" {"la" 0.333}
               "minor|half|sol|sol,sol" {"le" 0.4
                                         "re" 1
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
               "minor|plagal|la|la,sol" {"sol" 1.833}}
   "approach-pair" {"major|authentic-6|do,re,mi" {"fa,re" 1
                                                  "la,ti" 4
                                                  "mi,re" 3}
                    "major|authentic-6|do,sol,mi" {"la,ti" 1}
                    "major|authentic-6|do,sol,sol" {"la,ti" 1}
                    "major|authentic-6|do,ti,do" {"re,re" 1}
                    "major|authentic-6|fa,fa,mi" {"do,ti" 2
                                                  "la,ti" 14
                                                  "re,re" 4
                                                  "re,ti" 2}
                    "major|authentic-6|fa,fa,sol" {"re,re" 2}
                    "major|authentic-6|fa,la,sol" {"re,ti" 1}
                    "major|authentic-6|fa,sol,mi" {"do,ti" 1
                                                   "re,ti" 1}
                    "major|authentic-6|la,la,sol" {"te,ti" 1}
                    "major|authentic-6|la,ti,do" {"fa,re" 16}
                    "major|authentic-6|la,ti,sol" {"re,ti" 0.6}
                    "major|authentic-6|mi,fa,mi" {"mi,re" 1}
                    "major|authentic-6|mi,fa,sol" {"la,re" 1
                                                   "mi,re" 2}
                    "major|authentic-6|re,re,mi" {"re,ti" 1
                                                  "ti,ti" 1}
                    "major|authentic-6|re,re,sol" {"ti,ti" 4}
                    "major|authentic-6|sol,fa,mi" {"ti,ti" 6}
                    "major|authentic-6|sol,fa,sol" {"fa,re" 0.5}
                    "major|authentic-6|sol,la,sol" {"te,ti" 1}
                    "major|authentic-6|sol,sol,mi" {"mi,ti" 1
                                                    "sol,ti" 1
                                                    "ti,ti" 7}
                    "major|authentic-6|sol,sol,sol" {"ti,ti" 3}
                    "major|authentic-6|ti,ti,sol" {"sol,ti" 2}
                    "major|authentic|do,re,do" {"do,sol" 1
                                                "la,sol" 3
                                                "mi,sol" 9}
                    "major|authentic|do,re,mi" {"do,sol" 1
                                                "la,sol" 4
                                                "mi,sol" 1}
                    "major|authentic|do,ti,do" {"do,sol" 5
                                                "fa,sol" 15
                                                "fi,sol" 12
                                                "mi,sol" 12
                                                "re,sol" 2
                                                "sol,sol" 29}
                    "major|authentic|fa,fa,mi" {"fa,sol" 1
                                                "re,sol" 20
                                                "ti,sol" 1}
                    "major|authentic|fa,re,do" {"fa,sol" 4
                                                "la,sol" 12
                                                "re,sol" 4
                                                "ti,sol" 0.5}
                    "major|authentic|fa,re,mi" {"re,sol" 1}
                    "major|authentic|la,sol,mi" {"fa,sol" 3}
                    "major|authentic|la,ti,do" {"fa,sol" 8
                                                "fi,sol" 3
                                                "re,sol" 6}
                    "major|authentic|la,ti,sol" {"fi,sol" 3
                                                 "la,sol" 1
                                                 "re,sol" 3
                                                 "sol,sol" 1}
                    "major|authentic|mi,re,do" {"do,sol" 31
                                                "fa,sol" 10
                                                "mi,sol" 16
                                                "sol,sol" 33}
                    "major|authentic|mi,re,mi" {"do,sol" 4
                                                "mi,sol" 5
                                                "sol,sol" 1}
                    "major|authentic|re,do,do" {"le,sol" 0.333}
                    "major|authentic|re,re,do" {"fa,sol" 163.3
                                                "fi,sol" 12
                                                "re,sol" 3
                                                "sol,sol" 92}
                    "major|authentic|re,re,mi" {"fa,sol" 23
                                                "fi,sol" 2
                                                "sol,sol" 1
                                                "ti,sol" 1}
                    "major|authentic|re,sol,mi" {"fa,sol" 1
                                                 "sol,sol" 2}
                    "major|authentic|re,ti,do" {"fa,sol" 2}
                    "major|authentic|re,ti,sol" {"la,sol" 1
                                                 "ti,sol" 1}
                    "major|authentic|sol,fa,mi" {"sol,sol" 5
                                                 "ti,sol" 3}
                    "major|authentic|sol,re,mi" {"ti,sol" 1}
                    "major|authentic|sol,sol,mi" {"mi,sol" 2
                                                  "sol,sol" 5
                                                  "ti,sol" 4}
                    "major|authentic|sol,sol,sol" {"ti,sol" 3}
                    "major|authentic|sol,ti,do" {"sol,sol" 1}
                    "major|authentic|ti,ti,do" {"mi,sol" 1
                                                "sol,sol" 6}
                    "major|authentic|ti,ti,sol" {"sol,sol" 8
                                                 "ti,sol" 1}
                    "major|deceptive|do,ti,do" {"fa,sol" 2}
                    "major|deceptive|fa,re,do" {"fa,sol" 1}
                    "major|deceptive|la,sol,mi" {"fa,sol" 1}
                    "major|deceptive|la,ti,do" {"fa,sol" 1}
                    "major|deceptive|mi,re,do" {"do,sol" 2
                                                "mi,sol" 3}
                    "major|deceptive|re,re,do" {"fa,sol" 1
                                                "sol,sol" 1}
                    "major|deceptive|sol,sol,mi" {"sol,sol" 2}
                    "major|half|do,do,re" {"la,la" 1
                                           "mi,do" 1
                                           "mi,la" 2
                                           "mi,mi" 1}
                    "major|half|do,do,ti" {"la,fi" 1
                                           "la,re" 3
                                           "sol,fi" 0.5}
                    "major|half|do,la,sol" {"do,re" 4
                                            "la,do" 1
                                            "mi,re" 3}
                    "major|half|do,la,ti" {"mi,fi" 1
                                           "mi,re" 1}
                    "major|half|do,mi,re" {"fa,do" 2
                                           "fa,mi" 2
                                           "la,do" 2
                                           "mi,do" 2}
                    "major|half|do,re,ti" {"mi,fi" 1}
                    "major|half|do,ti,ti" {"la,re" 1}
                    "major|half|fa,fa,re" {"re,fa" 1}
                    "major|half|fa,mi,re" {"do,do" 2
                                           "fa,do" 1
                                           "la,do" 13
                                           "la,sol" 1
                                           "mi,mi" 1
                                           "re,do" 2
                                           "re,mi" 17.167
                                           "ti,do" 3}
                    "major|half|fa,re,re" {"fa,fi" 1}
                    "major|half|fi,fi,sol" {"re,re" 1}
                    "major|half|fi,sol,re" {"la,sol" 1.667}
                    "major|half|fi,sol,sol" {"la,sol" 3}
                    "major|half|la,la,re" {"fa,fi" 3}
                    "major|half|la,la,sol" {"do,re" 3.943
                                            "la,re" 1
                                            "re,re" 2}
                    "major|half|la,la,ti" {"re,fi" 1}
                    "major|half|la,sol,sol" {"re,sol" 0.429}
                    "major|half|la,ti,sol" {"do,re" 2
                                            "sol,sol" 1}
                    "major|half|mi,do,re" {"do,mi" 2}
                    "major|half|mi,fa,re" {"do,fa" 4}
                    "major|half|mi,fi,sol" {"do,la" 2
                                            "do,re" 1
                                            "te,la" 1
                                            "ti,la" 2}
                    "major|half|mi,mi,re" {"do,do" 8
                                           "do,mi" 7
                                           "mi,do" 1
                                           "mi,fa" 1
                                           "mi,sol" 1}
                    "major|half|mi,mi,ti" {"mi,do" 2}
                    "major|half|mi,sol,re" {"la,mi" 3
                                            "te,mi" 1}
                    "major|half|re,do,re" {"fa,mi" 1
                                           "sol,la" 2}
                    "major|half|re,do,ti" {"do,do" 2
                                           "fa,la" 1
                                           "fi,mi" 1
                                           "ti,la" 1
                                           "ti,re" 1
                                           "ti,sol" 1}
                    "major|half|re,mi,re" {"re,do" 1}
                    "major|half|re,mi,ti" {"ti,do" 1}
                    "major|half|re,re,re" {"re,re" 2
                                           "sol,re" 1}
                    "major|half|re,re,ti" {"fi,re" 0.333
                                           "ti,re" 2}
                    "major|half|re,ti,sol" {"fa,sol" 4
                                            "fi,sol" 9}
                    "major|half|re,ti,ti" {"fi,re" 1}
                    "major|half|sol,fa,re" {"mi,fa" 4
                                            "ti,do" 1}
                    "major|half|sol,fi,sol" {"la,la" 1
                                             "la,re" 1
                                             "ra,re" 1
                                             "re,re" 4}
                    "major|half|sol,la,sol" {"mi,do" 2
                                             "sol,re" 1
                                             "ti,re" 2}
                    "major|half|sol,la,ti" {"mi,do" 3
                                            "ti,do" 1
                                            "ti,la" 2
                                            "ti,ti" 1}
                    "major|half|sol,mi,re" {"mi,do" 1
                                            "mi,mi" 1
                                            "sol,do" 1
                                            "ti,do" 6}
                    "major|half|sol,sol,re" {"mi,mi" 1}
                    "major|half|sol,sol,sol" {"re,sol" 1
                                              "sol,sol" 1
                                              "ti,do" 3}
                    "major|half|te,la,sol" {"sol,do" 1
                                            "sol,re" 2}
                    "major|half|ti,do,re" {"fa,re" 1
                                           "re,do" 1
                                           "sol,do" 1
                                           "sol,mi" 2}
                    "major|half|ti,la,sol" {"do,re" 1.667
                                            "mi,do" 2
                                            "sol,do" 3
                                            "sol,re" 8
                                            "ti,re" 1}
                    "major|half|ti,la,ti" {"mi,la" 1}
                    "major|half|ti,ti,re" {"sol,sol" 2}
                    "major|half|ti,ti,sol" {"sol,sol" 6}
                    "major|plagal|do,do,do" {"fa,fa" 3
                                             "mi,fa" 5}
                    "major|plagal|do,do,sol" {"la,la" 1}
                    "major|plagal|do,la,sol" {"la,la" 2
                                              "mi,fa" 1}
                    "major|plagal|do,re,do" {"la,fa" 5
                                             "mi,fa" 2}
                    "major|plagal|do,re,mi" {"la,fa" 2
                                             "mi,fa" 1}
                    "major|plagal|fa,re,do" {"la,fa" 2
                                             "re,fa" 1
                                             "ti,fa" 1}
                    "major|plagal|fa,re,mi" {"re,fa" 1}
                    "major|plagal|la,do,do" {"fa,la" 1
                                             "la,fa" 1}
                    "major|plagal|la,la,sol" {"fa,fa" 3
                                              "fa,la" 5
                                              "la,fa" 1}
                    "major|plagal|mi,re,do" {"do,fa" 1}
                    "major|plagal|re,do,sol" {"sol,la" 1}
                    "major|plagal|re,fa,mi" {"sol,la" 1
                                             "ti,la" 1}
                    "major|plagal|re,re,do" {"fa,fa" 2}
                    "major|plagal|re,re,mi" {"fa,fa" 1}
                    "major|plagal|sol,fa,mi" {"sol,la" 1
                                              "ti,la" 2}
                    "major|plagal|sol,la,mi" {"mi,fa" 1}
                    "major|plagal|te,la,sol" {"sol,la" 1}
                    "major|plagal|ti,do,do" {"re,la" 1}
                    "major|plagal|ti,la,sol" {"do,fa" 1}
                    "minor|authentic-6|do,re,me" {"do,ti" 1
                                                  "fa,ti" 3
                                                  "la,ti" 2
                                                  "le,ti" 3}
                    "minor|authentic-6|do,ti,do" {"re,re" 1}
                    "minor|authentic-6|fa,fa,me" {"la,ti" 3
                                                  "te,ti" 1}
                    "minor|authentic-6|fa,fa,mi" {"do,ti" 0.5}
                    "minor|authentic-6|fa,re,me" {"fa,ti" 2
                                                  "te,ti" 2}
                    "minor|authentic-6|fa,sol,do" {"fa,ti" 1
                                                   "la,ti" 1}
                    "minor|authentic-6|fa,sol,me" {"fa,ti" 1
                                                   "la,ti" 2
                                                   "me,ti" 1
                                                   "te,ti" 2}
                    "minor|authentic-6|la,ti,do" {"fa,re" 1}
                    "minor|authentic-6|le,fa,me" {"fa,re" 1
                                                  "fa,ti" 1}
                    "minor|authentic-6|le,le,sol" {"do,ti" 1
                                                   "fa,ti" 4
                                                   "le,ti" 1}
                    "minor|authentic-6|me,re,me" {"la,ti" 1
                                                  "te,ti" 1}
                    "minor|authentic-6|re,re,me" {"re,ti" 1}
                    "minor|authentic-6|re,re,sol" {"te,ti" 1
                                                   "ti,ti" 3}
                    "minor|authentic-6|sol,fa,me" {"te,ti" 1}
                    "minor|authentic-6|sol,fa,sol" {"fa,re" 0.5}
                    "minor|authentic-6|sol,sol,me" {"do,ti" 1
                                                    "me,re" 1
                                                    "me,ti" 3
                                                    "te,ti" 2
                                                    "ti,re" 1
                                                    "ti,ti" 1}
                    "minor|authentic-6|sol,sol,sol" {"me,ti" 1}
                    "minor|authentic-6|te,le,sol" {"te,ti" 3}
                    "minor|authentic-6|te,re,me" {"me,re" 1}
                    "minor|authentic-6|te,ti,do" {"me,re" 1}
                    "minor|authentic|do,do,do" {"le,sol" 2}
                    "minor|authentic|do,re,do" {"do,sol" 1
                                                "le,sol" 1
                                                "sol,sol" 1}
                    "minor|authentic|do,ti,do" {"do,sol" 3
                                                "fa,sol" 11
                                                "fi,sol" 3
                                                "le,sol" 7
                                                "me,sol" 5
                                                "re,sol" 1
                                                "sol,sol" 17}
                    "minor|authentic|fa,fa,me" {"re,sol" 1}
                    "minor|authentic|fa,re,do" {"fa,sol" 6
                                                "le,sol" 3
                                                "ti,sol" 0.5}
                    "minor|authentic|fa,re,me" {"le,sol" 1}
                    "minor|authentic|fa,sol,me" {"re,sol" 1
                                                 "te,sol" 1}
                    "minor|authentic|me,re,do" {"do,sol" 25
                                                "fa,sol" 7
                                                "fi,sol" 4
                                                "la,sol" 1
                                                "le,sol" 1
                                                "me,sol" 3
                                                "sol,sol" 31}
                    "minor|authentic|mi,re,do" {"fa,sol" 0.333}
                    "minor|authentic|re,do,do" {"le,sol" 0.667}
                    "minor|authentic|re,re,do" {"fa,sol" 89.329
                                                "fi,sol" 8
                                                "re,sol" 1
                                                "sol,sol" 43
                                                "ti,sol" 1}
                    "minor|authentic|re,re,me" {"fa,sol" 4}
                    "minor|authentic|re,ti,do" {"fa,sol" 1
                                                "fi,sol" 1}
                    "minor|authentic|sol,re,do" {"me,sol" 1}
                    "minor|authentic|sol,sol,me" {"me,sol" 5
                                                  "sol,sol" 6
                                                  "ti,sol" 1}
                    "minor|authentic|sol,sol,mi" {"sol,sol" 1
                                                  "ti,sol" 0.333}
                    "minor|authentic|sol,ti,do" {"me,sol" 1}
                    "minor|authentic|ti,ti,do" {"re,sol" 1
                                                "sol,sol" 5}
                    "minor|deceptive|do,ti,do" {"sol,sol" 1}
                    "minor|deceptive|fa,re,do" {"fa,sol" 1}
                    "minor|deceptive|fa,sol,me" {"te,sol" 0.4}
                    "minor|deceptive|me,re,do" {"do,sol" 3
                                                "sol,sol" 1}
                    "minor|deceptive|me,sol,do" {"do,sol" 1}
                    "minor|deceptive|re,re,do" {"fa,sol" 3
                                                "sol,sol" 5}
                    "minor|deceptive|sol,re,do" {"me,sol" 1}
                    "minor|deceptive|sol,sol,me" {"me,sol" 3}
                    "minor|half|do,do,re" {"me,do" 3
                                           "me,me" 1}
                    "minor|half|do,do,ti" {"do,me" 1
                                           "le,fa" 1
                                           "le,fi" 2
                                           "le,sol" 1
                                           "me,me" 1
                                           "mi,fi" 2}
                    "minor|half|do,re,ti" {"me,fa" 1
                                           "mi,fi" 1}
                    "minor|half|fa,fa,sol" {"te,te" 1}
                    "minor|half|fa,me,re" {"do,do" 8
                                           "fa,do" 3
                                           "la,do" 8
                                           "le,sol" 6
                                           "re,do" 6
                                           "sol,do" 1
                                           "te,do" 6
                                           "ti,do" 10}
                    "minor|half|fa,sol,re" {"re,me" 1}
                    "minor|half|fa,sol,sol" {"le,sol" 0.4}
                    "minor|half|fi,fi,sol" {"re,re" 4.5}
                    "minor|half|fi,sol,re" {"la,sol" 0.333}
                    "minor|half|fi,sol,sol" {"re,sol" 0.5}
                    "minor|half|la,la,sol" {"la,re" 2
                                            "re,re" 9.5}
                    "minor|half|la,sol,sol" {"re,sol" 0.5}
                    "minor|half|le,le,sol" {"fa,fa" 1}
                    "minor|half|me,fa,re" {"do,fa" 7}
                    "minor|half|me,me,re" {"do,do" 12
                                           "do,me" 31
                                           "me,do" 2}
                    "minor|half|re,do,re" {"do,do" 2
                                           "te,do" 1
                                           "ti,do" 4}
                    "minor|half|re,do,ti" {"fa,fi" 2
                                           "te,do" 1}
                    "minor|half|re,me,re" {"te,do" 1
                                           "ti,do" 1}
                    "minor|half|re,me,ti" {"fa,sol" 1}
                    "minor|half|re,re,re" {"fa,fi" 1
                                           "re,re" 2}
                    "minor|half|re,re,sol" {"fa,fi" 1}
                    "minor|half|re,re,ti" {"fi,re" 0.333}
                    "minor|half|sol,do,ti" {"me,do" 1}
                    "minor|half|sol,fa,re" {"ti,do" 1}
                    "minor|half|sol,fi,sol" {"do,re" 3
                                             "ra,re" 1
                                             "re,re" 1
                                             "sol,re" 3}
                    "minor|half|sol,la,sol" {"me,do" 1
                                             "me,re" 1}
                    "minor|half|sol,me,re" {"do,me" 2
                                            "ti,do" 13}
                    "minor|half|sol,sol,sol" {"do,do" 1
                                              "sol,sol" 1
                                              "ti,do" 1}
                    "minor|half|te,la,sol" {"do,re" 1
                                            "re,re" 5
                                            "sol,re" 4
                                            "te,re" 1}
                    "minor|half|te,le,sol" {"me,fa" 2
                                            "mi,fa" 1
                                            "re,fa" 1}
                    "minor|half|ti,do,re" {"re,do" 3
                                           "re,me" 2}
                    "minor|phrygian|do,do,re" {"do,le" 1
                                               "le,le" 5
                                               "me,le" 2}
                    "minor|phrygian|do,do,ti" {"do,le" 1
                                               "le,le" 3
                                               "me,le" 4}
                    "minor|phrygian|do,fa,sol" {"le,le" 1}
                    "minor|phrygian|fa,fa,sol" {"fa,le" 1
                                                "le,le" 4}
                    "minor|phrygian|me,do,ti" {"te,le" 2}
                    "minor|phrygian|me,fa,re" {"do,le" 1}
                    "minor|phrygian|me,fa,sol" {"do,le" 17.6
                                                "le,le" 2
                                                "te,le" 1}
                    "minor|phrygian|re,do,re" {"fa,le" 2
                                               "sol,le" 4}
                    "minor|phrygian|re,do,ti" {"sol,le" 1}
                    "minor|phrygian|re,fa,sol" {"fa,le" 1}
                    "minor|phrygian|sol,fa,sol" {"do,le" 7
                                                 "le,le" 2
                                                 "sol,le" 1
                                                 "te,le" 1}
                    "minor|plagal|do,do,do" {"me,fa" 1
                                             "sol,fa" 1}
                    "minor|plagal|do,le,sol" {"mi,fa" 3}
                    "minor|plagal|do,re,do" {"le,fa" 1}
                    "minor|plagal|fa,fa,me" {"fa,la" 1}
                    "minor|plagal|fa,le,sol" {"re,fa" 2}
                    "minor|plagal|le,le,sol" {"fa,fa" 2
                                              "le,fa" 1}
                    "minor|plagal|me,do,me" {"sol,la" 1}
                    "minor|plagal|me,fa,sol" {"do,fa" 1}
                    "minor|plagal|me,re,do" {"do,fa" 8
                                             "sol,fa" 1}
                    "minor|plagal|me,re,me" {"do,fa" 1}
                    "minor|plagal|re,re,do" {"fa,fa" 1}
                    "minor|plagal|sol,fa,me" {"me,la" 1}
                    "minor|plagal|te,la,sol" {"sol,la" 1.833}
                    "minor|plagal|te,le,sol" {"le,fa" 1
                                              "re,fa" 1}}
   "beat" {"strong" {"authentic" 897.295
                     "authentic-6" 145.5
                     "deceptive" 33
                     "half" 401.943
                     "phrygian" 64.6
                     "plagal" 80.833}
           "weak" {"authentic" 21
                   "authentic-6" 0.6
                   "deceptive" 0.4
                   "half" 30.829
                   "plagal" 1}}
   "figure" {"major|authentic|long|fa,mi" {"seven" 2
                                           "sixfour" 3}
             "major|authentic|long|re,do" {"plain" 9
                                           "seven" 7
                                           "sixfour" 30
                                           "sus43" 79}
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
             "major|authentic|short|do,do" {"sus43" 0.333}
             "major|authentic|short|fa,mi" {"seven" 22
                                            "sus43" 3}
             "major|authentic|short|re,do" {"plain" 209.05
                                            "seven" 14.25
                                            "sus43" 45.5}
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
             "major|half|final|do,ti" {"plain" 10.5}
             "major|half|final|fa,re" {"plain" 10}
             "major|half|final|fi,sol" {"plain" 13
                                        "sus43" 1}
             "major|half|final|la,re" {"plain" 2
                                       "sus43" 1}
             "major|half|final|la,sol" {"plain" 38.467
                                        "sus43" 0.143}
             "major|half|final|la,ti" {"plain" 11}
             "major|half|final|mi,re" {"plain" 58
                                       "sus43" 16.167}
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
                                         "sus43" 3.429}
             "major|half|short|ti,sol" {"plain" 13}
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
             "minor|authentic|short|do,do" {"sus43" 2.667}
             "minor|authentic|short|fa,me" {"seven" 1}
             "minor|authentic|short|re,do" {"plain" 118.912
                                            "seven" 6.75
                                            "sus43" 27.5}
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
             "minor|half|final|la,sol" {"plain" 24.5}
             "minor|half|final|le,sol" {"plain" 5}
             "minor|half|final|me,re" {"plain" 79
                                       "sus43" 25}
             "minor|half|final|re,re" {"plain" 3}
             "minor|half|final|re,sol" {"plain" 1}
             "minor|half|final|re,ti" {"plain" 2.333}
             "minor|half|final|sol,re" {"sus43" 1}
             "minor|half|final|sol,sol" {"plain" 1
                                         "sus43" 1}
             "minor|half|long|sol,sol" {"plain" 1}
             "minor|half|short|do,ti" {"sus43" 1}
             "minor|half|short|me,re" {"sus43" 6}
             "minor|half|short|me,ti" {"plain" 1}
             "minor|half|short|sol,re" {"plain" 0.333}
             "minor|half|short|sol,sol" {"plain" 1.4}}
   "hold" {"1" {"0" 10.829
                "1" 32.171}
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
   "key-by-soprano" {"major" {"0" 921.6
                              "1" 56.717
                              "2" 11.871
                              "3+" 3.75}
                     "minor" {"0" 654.629
                              "1" 20.767
                              "2" 5.333
                              "3+" 2.333}}
   "leading-tone" {"all" {"falls" 21.6
                          "rises" 182}}
   "type-by-soprano" {"major|do,do" {"authentic" 0.333
                                     "plagal" 11}
                      "major|do,re" {"half" 15}
                      "major|do,sol" {"plagal" 2}
                      "major|do,ti" {"half" 11.5}
                      "major|fa,mi" {"authentic" 30
                                     "authentic-6" 29
                                     "plagal" 5}
                      "major|fa,re" {"half" 10}
                      "major|fa,sol" {"authentic-6" 5.5}
                      "major|fi,sol" {"half" 14}
                      "major|la,mi" {"plagal" 1}
                      "major|la,re" {"half" 3}
                      "major|la,sol" {"authentic-6" 3
                                      "half" 38.61
                                      "plagal" 14}
                      "major|la,ti" {"half" 11}
                      "major|mi,re" {"half" 76.167}
                      "major|mi,ti" {"half" 3}
                      "major|re,do" {"authentic" 393.8
                                     "deceptive" 8
                                     "plagal" 14}
                      "major|re,mi" {"authentic" 45
                                     "authentic-6" 10
                                     "plagal" 5}
                      "major|re,re" {"half" 4}
                      "major|re,sol" {"authentic-6" 4}
                      "major|re,ti" {"half" 3.333}
                      "major|sol,mi" {"authentic" 17
                                      "authentic-6" 12
                                      "deceptive" 3}
                      "major|sol,re" {"half" 6.667}
                      "major|sol,sol" {"authentic" 3
                                       "authentic-6" 4
                                       "half" 8.429}
                      "major|ti,do" {"authentic" 102
                                     "authentic-6" 17
                                     "deceptive" 3}
                      "major|ti,re" {"half" 2}
                      "major|ti,sol" {"authentic" 19
                                      "authentic-6" 2.6
                                      "half" 22}
                      "major|ti,ti" {"half" 2}
                      "minor|do,do" {"authentic" 2.667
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
                      "minor|la,sol" {"half" 24.5
                                      "plagal" 1.833}
                      "minor|le,sol" {"authentic-6" 9
                                      "half" 5
                                      "plagal" 10}
                      "minor|me,re" {"half" 110}
                      "minor|me,ti" {"half" 1}
                      "minor|re,do" {"authentic" 228.162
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
                      "minor|sol,re" {"half" 1.333}
                      "minor|sol,sol" {"authentic-6" 1
                                       "half" 4.4}
                      "minor|ti,do" {"authentic" 56
                                     "authentic-6" 3
                                     "deceptive" 1}}})
