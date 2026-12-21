;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · the cadence step's tables, counted by tools/count.mjs (do not edit by hand): from 1652 of the
;; 1832 phrases of the 297 chorales of Bach's whose number is not a multiple of 5 (the corpus of
;; studies/_shared/chorales, after Craig Sapp's edition, CC BY-NC-SA 4.0; these counts are MPL-2.0, see THIRD_PARTY.md).
;; {table {row {outcome weight}}}: each phrase weighs 1, shared among the readings that fit his notes.

(ns cadence_tables)

(def tables
  {"after-previous" {"major" {"dominant" 126.208
                              "far" 74.75
                              "relative" 118.167
                              "relative-dominant" 55.083
                              "relative-subdominant" 54
                              "subdominant" 114.375
                              "tonic" 169.417}
                     "minor" {"dominant" 58.542
                              "far" 33.306
                              "relative" 117.694
                              "relative-dominant" 69.722
                              "relative-subdominant" 66.361
                              "subdominant" 64.792
                              "tonic" 138.583}}
   "approach" {"major|authentic-6|11" {"0" 1.5
                                       "10" 4.5
                                       "11" 13.5
                                       "2" 4.333
                                       "4" 1
                                       "7" 3.333
                                       "9" 11}
               "major|authentic-6|2" {"0" 0.75
                                      "10" 0.5
                                      "2" 5.5
                                      "3" 0.5
                                      "4" 5.5
                                      "5" 11.5
                                      "9" 1}
               "major|authentic|7" {"0" 31.5
                                    "11" 9.5
                                    "2" 22.75
                                    "4" 34.25
                                    "5" 147.833
                                    "6" 23
                                    "7" 131.5
                                    "8" 1
                                    "9" 15.333}
               "major|deceptive|7" {"0" 2
                                    "4" 3
                                    "5" 6
                                    "7" 3}
               "major|half|0" {"0" 9
                               "11" 9.5
                               "2" 2
                               "4" 10.5
                               "5" 1.333
                               "6" 0.5
                               "7" 3.5
                               "9" 7.5}
               "major|half|11" {"0" 0.5
                                "11" 1}
               "major|half|2" {"0" 93.333
                               "1" 10
                               "11" 17.25
                               "2" 62.5
                               "3" 0.5
                               "4" 10.333
                               "5" 1
                               "6" 8
                               "7" 25
                               "9" 20.75}
               "major|half|4" {"0" 6.5
                               "10" 0.5
                               "2" 6.333
                               "4" 2.5
                               "5" 1
                               "6" 4.5
                               "7" 0.5
                               "9" 1.833}
               "major|half|5" {"0" 3.5
                               "2" 1
                               "4" 6}
               "major|half|6" {"11" 0.5
                               "2" 1.333
                               "4" 11
                               "5" 1.5
                               "6" 7.5
                               "7" 2
                               "9" 2.833}
               "major|half|7" {"0" 1.333
                               "11" 0.5
                               "2" 2.667
                               "4" 1.167
                               "5" 0.5
                               "6" 8.667
                               "7" 5.75
                               "9" 1.25}
               "major|half|9" {"0" 7.5
                               "10" 0.5
                               "11" 5.5
                               "4" 2
                               "5" 0.5
                               "7" 0.75
                               "9" 4.5}
               "major|plagal|5" {"0" 4.5
                                 "10" 1.333
                                 "11" 0.5
                                 "2" 9.5
                                 "4" 12.5
                                 "5" 14
                                 "7" 2
                                 "9" 14.5}
               "major|plagal|9" {"0" 1.5
                                 "10" 2
                                 "11" 2
                                 "2" 1.833
                                 "3" 0.5
                                 "5" 8.5
                                 "7" 13.333
                                 "9" 4.5}
               "minor|authentic-6|11" {"0" 2.5
                                       "1" 1
                                       "10" 12
                                       "11" 4
                                       "2" 1
                                       "3" 5
                                       "5" 8
                                       "8" 3
                                       "9" 14.5}
               "minor|authentic-6|2" {"10" 1
                                      "11" 1
                                      "3" 4
                                      "5" 1.5
                                      "9" 1}
               "minor|authentic|7" {"0" 30.5
                                    "10" 1
                                    "11" 2.5
                                    "2" 6
                                    "3" 15.5
                                    "5" 120
                                    "6" 16.5
                                    "7" 115.167
                                    "8" 15.5
                                    "9" 1}
               "minor|deceptive|7" {"0" 3.5
                                    "10" 0.5
                                    "3" 4
                                    "5" 4
                                    "7" 7}
               "minor|half|0" {"0" 10
                               "10" 3.5
                               "11" 14
                               "2" 4.5
                               "3" 3.5
                               "5" 1
                               "7" 0.5
                               "9" 3}
               "minor|half|2" {"0" 7
                               "1" 0.5
                               "10" 0.5
                               "2" 11.167
                               "7" 3
                               "9" 2}
               "minor|half|3" {"0" 19
                               "2" 2
                               "3" 1}
               "minor|half|5" {"0" 7
                               "2" 1
                               "3" 4
                               "4" 1
                               "5" 2
                               "8" 1}
               "minor|half|6" {"4" 1.5
                               "5" 2
                               "8" 1}
               "minor|half|7" {"2" 0.667
                               "5" 1
                               "7" 2
                               "8" 0.5}
               "minor|half|9" {"0" 0.5}
               "minor|phrygian|8" {"0" 26.5
                                   "10" 4
                                   "3" 6
                                   "5" 4
                                   "7" 6
                                   "8" 17}
               "minor|plagal|5" {"0" 10.5
                                 "10" 2
                                 "2" 8
                                 "3" 6.5
                                 "4" 22
                                 "5" 19
                                 "6" 1
                                 "7" 6.5
                                 "8" 6.5}
               "minor|plagal|9" {"3" 1
                                 "5" 1
                                 "7" 5}}
   "beat" {"strong" {"authentic" 721.833
                     "authentic-6" 123.417
                     "deceptive" 32.5
                     "half" 480.5
                     "phrygian" 63.5
                     "plagal" 181.167}
           "weak" {"authentic" 18.5
                   "authentic-6" 0.5
                   "deceptive" 0.5
                   "half" 28.75
                   "plagal" 0.833}}
   "figure" {"major|authentic|long" {"plain" 13
                                     "seven" 14.5
                                     "sixfour" 32.333
                                     "sus43" 71.667}
             "major|authentic|short" {"plain" 207.917
                                      "seven" 30.25
                                      "sus43" 47}
             "major|deceptive|long" {"plain" 1
                                     "sus43" 2}
             "major|deceptive|short" {"plain" 8
                                      "sus43" 3}
             "major|half|long" {"plain" 5.75}
             "major|half|short" {"plain" 16.083}
             "minor|authentic|long" {"plain" 19.333
                                     "seven" 6.5
                                     "sixfour" 43.5
                                     "sus43" 45.833}
             "minor|authentic|short" {"plain" 159
                                      "seven" 15.5
                                      "sus43" 34}
             "minor|deceptive|long" {"plain" 1
                                     "sus43" 6}
             "minor|deceptive|short" {"plain" 10
                                      "sus43" 2}
             "minor|half|long" {"plain" 2}
             "minor|half|short" {"plain" 2.167}}
   "hold" {"1" {"0" 19.667
                "1" 25.333}
           "2" {"0" 30.583
                "1" 1.917
                "2" 7.5}}
   "key-by-position" {"major|first" {"dominant" 22.917
                                     "relative" 9
                                     "relative-dominant" 2
                                     "relative-subdominant" 1.5
                                     "subdominant" 55.833
                                     "tonic" 56.75}
                      "major|last" {"subdominant" 2.5
                                    "tonic" 152.5}
                      "major|middle" {"dominant" 90.333
                                      "relative" 51
                                      "relative-dominant" 6
                                      "relative-subdominant" 36.5
                                      "subdominant" 109.75
                                      "tonic" 178.417}
                      "major|penultimate" {"dominant" 34.167
                                           "relative" 36.5
                                           "relative-dominant" 3.5
                                           "relative-subdominant" 13.5
                                           "subdominant" 11.5
                                           "tonic" 41.833}
                      "minor|first" {"dominant" 21.5
                                     "relative" 14.333
                                     "relative-dominant" 3
                                     "relative-subdominant" 12.167
                                     "subdominant" 8.5
                                     "tonic" 58.5}
                      "minor|last" {"dominant" 2
                                    "subdominant" 11.167
                                    "tonic" 100.833}
                      "minor|middle" {"dominant" 35.333
                                      "relative" 69.5
                                      "relative-dominant" 24
                                      "relative-subdominant" 48
                                      "subdominant" 34.5
                                      "tonic" 175.667}
                      "minor|penultimate" {"dominant" 12.5
                                           "relative" 25.917
                                           "relative-dominant" 13
                                           "relative-subdominant" 19.583
                                           "subdominant" 12
                                           "tonic" 34}}
   "leading-tone" {"all" {"falls" 22
                          "rises" 152.083}}
   "type-by-soprano" {"major|0,0" {"authentic" 2.5
                                   "plagal" 10.333}
                      "major|0,11" {"half" 42}
                      "major|0,2" {"half" 10.25}
                      "major|0,7" {"plagal" 4}
                      "major|11,0" {"authentic" 70.25
                                    "authentic-6" 14.5
                                    "deceptive" 3}
                      "major|11,11" {"half" 4.667}
                      "major|11,2" {"half" 2}
                      "major|11,4" {"authentic-6" 0.5}
                      "major|11,7" {"authentic" 19
                                    "authentic-6" 2.5
                                    "half" 13}
                      "major|2,0" {"authentic" 276.667
                                   "deceptive" 8
                                   "plagal" 13}
                      "major|2,11" {"half" 18.333}
                      "major|2,2" {"half" 9.167}
                      "major|2,4" {"authentic" 22.917
                                   "authentic-6" 7.667
                                   "plagal" 4.5}
                      "major|2,7" {"authentic-6" 6}
                      "major|4,11" {"half" 2}
                      "major|4,2" {"half" 35.167}
                      "major|4,4" {"plagal" 2}
                      "major|5,2" {"half" 9.5}
                      "major|5,4" {"authentic" 12.5
                                   "authentic-6" 17
                                   "plagal" 4}
                      "major|5,7" {"authentic-6" 3.75
                                   "plagal" 5.5}
                      "major|6,7" {"half" 48.75}
                      "major|7,2" {"half" 4}
                      "major|7,4" {"authentic" 10.333
                                   "authentic-6" 7
                                   "deceptive" 3}
                      "major|7,7" {"authentic" 2.5
                                   "authentic-6" 2.5
                                   "half" 5.833}
                      "major|9,11" {"half" 34.083}
                      "major|9,2" {"half" 1}
                      "major|9,4" {"plagal" 2}
                      "major|9,7" {"authentic-6" 3
                                   "half" 158.167
                                   "plagal" 47.667}
                      "minor|0,0" {"authentic" 3
                                   "plagal" 3.5}
                      "minor|0,11" {"half" 8
                                    "phrygian" 11}
                      "minor|0,2" {"half" 9
                                   "phrygian" 14}
                      "minor|11,0" {"authentic" 62.333
                                    "authentic-6" 1
                                    "deceptive" 1}
                      "minor|2,0" {"authentic" 235.333
                                   "deceptive" 14
                                   "plagal" 11.5}
                      "minor|2,11" {"half" 1.5}
                      "minor|2,2" {"half" 1.5}
                      "minor|2,3" {"authentic" 5
                                   "authentic-6" 21
                                   "plagal" 2}
                      "minor|2,7" {"authentic-6" 4
                                   "half" 1.5}
                      "minor|3,11" {"half" 1}
                      "minor|3,2" {"half" 50}
                      "minor|5,2" {"half" 8}
                      "minor|5,3" {"authentic" 1
                                   "authentic-6" 8
                                   "plagal" 2}
                      "minor|5,4" {"authentic-6" 3.5
                                   "plagal" 1}
                      "minor|5,7" {"authentic-6" 1.5
                                   "phrygian" 38.5
                                   "plagal" 7.5}
                      "minor|6,7" {"half" 6.333}
                      "minor|7,0" {"authentic-6" 2.5
                                   "deceptive" 0.5}
                      "minor|7,3" {"authentic" 14
                                   "authentic-6" 15
                                   "deceptive" 3.5}
                      "minor|7,4" {"authentic" 1.5
                                   "authentic-6" 0.5}
                      "minor|7,7" {"authentic" 1.5
                                   "authentic-6" 1.5
                                   "half" 2.167}
                      "minor|8,7" {"half" 6
                                   "plagal" 53}
                      "minor|9,0" {"authentic-6" 1}
                      "minor|9,7" {"half" 16.333
                                   "plagal" 8.5}}})
