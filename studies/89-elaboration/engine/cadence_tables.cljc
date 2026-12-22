;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · the cadence step's tables, counted by tools/count.mjs (do not edit by hand): from 1652 of the
;; 1832 phrases of the 297 chorales of Bach's whose number is not a multiple of 5 (the corpus of
;; studies/_shared/chorales, after Craig Sapp's edition, CC BY-NC-SA 4.0; these counts are MPL-2.0, see THIRD_PARTY.md).
;; {table {row {outcome weight}}}: each phrase weighs 1, shared among the readings that fit his notes.

(ns cadence_tables)

(def tables
  {"after-previous" {"major" {"dominant" 115.5
                              "far" 45.5
                              "relative" 125.5
                              "relative-dominant" 46.5
                              "relative-subdominant" 50.5
                              "subdominant" 112.5
                              "tonic" 216}
                     "minor" {"dominant" 47.5
                              "far" 15
                              "relative" 166
                              "relative-dominant" 47
                              "relative-subdominant" 53
                              "subdominant" 48.5
                              "tonic" 172}}
   "approach" {"major|authentic-6|11" {"0" 3
                                       "10" 3
                                       "11" 21
                                       "2" 6.5
                                       "4" 1
                                       "7" 4
                                       "9" 20}
               "major|authentic-6|2" {"2" 8
                                      "4" 6
                                      "5" 18
                                      "9" 1}
               "major|authentic|7" {"0" 42
                                    "11" 14
                                    "2" 37
                                    "4" 46
                                    "5" 229
                                    "6" 32
                                    "7" 182
                                    "8" 1
                                    "9" 21}
               "major|deceptive|7" {"0" 2
                                    "4" 3
                                    "5" 6
                                    "7" 3}
               "major|half|0" {"0" 11.5
                               "11" 11
                               "2" 4
                               "4" 14
                               "5" 2.5
                               "7" 5
                               "9" 12.5}
               "major|half|11" {"0" 0.5
                                "11" 1}
               "major|half|2" {"0" 12
                               "1" 1
                               "11" 6
                               "2" 13
                               "3" 0.5
                               "4" 5
                               "5" 1
                               "6" 3.5
                               "7" 15
                               "9" 7}
               "major|half|4" {"0" 7
                               "10" 1
                               "2" 9.5
                               "4" 4
                               "5" 2
                               "6" 3.5
                               "7" 1
                               "9" 3}
               "major|half|5" {"0" 3.5
                               "2" 1
                               "4" 6}
               "major|half|6" {"2" 0.5
                               "4" 2
                               "5" 3
                               "7" 0.5
                               "9" 1}
               "major|half|7" {"0" 2
                               "11" 0.5
                               "2" 1
                               "4" 1
                               "5" 0.5
                               "6" 8.5
                               "7" 5.333
                               "9" 1.333}
               "major|half|9" {"0" 1
                               "10" 1
                               "11" 5
                               "4" 3
                               "5" 1
                               "7" 1.333
                               "9" 2}
               "major|plagal|5" {"0" 3
                                 "11" 1
                                 "2" 4
                                 "4" 14
                                 "5" 12
                                 "9" 11}
               "major|plagal|9" {"0" 1
                                 "10" 1
                                 "11" 3
                                 "2" 1
                                 "5" 8
                                 "7" 11
                                 "9" 3}
               "minor|authentic-6|11" {"0" 2.5
                                       "10" 10
                                       "11" 4
                                       "2" 1
                                       "3" 5
                                       "5" 8
                                       "8" 3
                                       "9" 13}
               "minor|authentic-6|2" {"10" 1
                                      "11" 1
                                      "3" 4
                                      "5" 1}
               "minor|authentic|7" {"0" 27
                                    "10" 1
                                    "11" 2.5
                                    "2" 5
                                    "3" 15
                                    "5" 113
                                    "6" 16
                                    "7" 104
                                    "8" 15.5
                                    "9" 1}
               "minor|deceptive|7" {"0" 4
                                    "10" 0.5
                                    "3" 4
                                    "5" 4
                                    "7" 7}
               "minor|half|0" {"0" 20
                               "10" 7
                               "11" 27
                               "2" 9
                               "3" 7
                               "5" 2
                               "7" 1
                               "9" 6}
               "minor|half|2" {"0" 14
                               "1" 1
                               "10" 1
                               "2" 22
                               "7" 6
                               "9" 3}
               "minor|half|3" {"0" 19
                               "2" 2
                               "3" 1}
               "minor|half|5" {"0" 7
                               "2" 1
                               "3" 4
                               "4" 1
                               "5" 2
                               "8" 1}
               "minor|half|6" {"4" 3
                               "5" 4
                               "8" 2}
               "minor|half|7" {"2" 1
                               "5" 1
                               "7" 2
                               "8" 0.5}
               "minor|half|9" {"0" 1}
               "minor|phrygian|8" {"0" 26.5
                                   "10" 4
                                   "3" 6
                                   "5" 4
                                   "7" 6
                                   "8" 17}
               "minor|plagal|5" {"0" 10
                                 "10" 1
                                 "2" 5
                                 "3" 3
                                 "4" 6
                                 "5" 8.5
                                 "6" 1
                                 "7" 2
                                 "8" 3}
               "minor|plagal|9" {"3" 1
                                 "5" 1
                                 "7" 4}}
   "beat" {"strong" {"authentic" 883
                     "authentic-6" 144.5
                     "deceptive" 33
                     "half" 361.833
                     "phrygian" 63.5
                     "plagal" 117.5}
           "weak" {"authentic" 21
                   "authentic-6" 0.5
                   "deceptive" 0.5
                   "half" 25.667
                   "plagal" 1}}
   "figure" {"major|authentic|long" {"plain" 18
                                     "seven" 18
                                     "sixfour" 46
                                     "sus43" 100}
             "major|authentic|short" {"plain" 316
                                      "seven" 49
                                      "sus43" 57}
             "major|deceptive|long" {"plain" 1
                                     "sus43" 2}
             "major|deceptive|short" {"plain" 8
                                      "sus43" 3}
             "major|half|long" {"plain" 5.333}
             "major|half|short" {"plain" 14.833}
             "minor|authentic|long" {"plain" 16
                                     "seven" 6
                                     "sixfour" 41
                                     "sus43" 41}
             "minor|authentic|short" {"plain" 150
                                      "seven" 14
                                      "sus43" 32}
             "minor|deceptive|long" {"plain" 1
                                     "sus43" 6}
             "minor|deceptive|short" {"plain" 10.5
                                      "sus43" 2}
             "minor|half|long" {"plain" 2}
             "minor|half|short" {"plain" 2.5}}
   "hold" {"1" {"0" 19
                "1" 26}
           "2" {"0" 30.333
                "1" 1.333
                "2" 8.333}}
   "key-by-position" {"major|first" {"dominant" 20
                                     "relative" 9
                                     "relative-dominant" 2
                                     "subdominant" 24
                                     "tonic" 93}
                      "major|last" {"tonic" 155}
                      "major|middle" {"dominant" 103.5
                                      "relative" 48
                                      "relative-dominant" 3
                                      "relative-subdominant" 41.5
                                      "subdominant" 30
                                      "tonic" 246}
                      "major|penultimate" {"dominant" 35
                                           "relative" 33.5
                                           "relative-dominant" 3
                                           "relative-subdominant" 17
                                           "subdominant" 7.5
                                           "tonic" 45}
                      "minor|first" {"dominant" 13
                                     "relative" 24
                                     "relative-dominant" 3.5
                                     "relative-subdominant" 3
                                     "subdominant" 8.5
                                     "tonic" 66}
                      "minor|last" {"dominant" 1
                                    "subdominant" 20
                                    "tonic" 93}
                      "minor|middle" {"dominant" 17
                                      "relative" 98
                                      "relative-dominant" 33
                                      "relative-subdominant" 12
                                      "subdominant" 41
                                      "tonic" 186}
                      "minor|penultimate" {"dominant" 5
                                           "relative" 34
                                           "relative-dominant" 18
                                           "relative-subdominant" 7
                                           "subdominant" 12
                                           "tonic" 41}}
   "key-by-soprano" {"major" {"0" 918
                              "1" 60.5
                              "2" 10
                              "3+" 3}
                     "minor" {"0" 633
                              "1" 22
                              "2" 5.5}}
   "leading-tone" {"all" {"falls" 21.5
                          "rises" 182}}
   "type-by-soprano" {"major|0,0" {"authentic" 2
                                   "plagal" 13}
                      "major|0,11" {"half" 16.5}
                      "major|0,2" {"half" 13.333}
                      "major|0,7" {"plagal" 2}
                      "major|11,0" {"authentic" 102
                                    "authentic-6" 19
                                    "deceptive" 3}
                      "major|11,11" {"half" 3}
                      "major|11,2" {"half" 2}
                      "major|11,7" {"authentic" 19
                                    "authentic-6" 2.5
                                    "half" 13}
                      "major|2,0" {"authentic" 392
                                   "deceptive" 8
                                   "plagal" 14}
                      "major|2,11" {"half" 6}
                      "major|2,2" {"half" 8.667}
                      "major|2,4" {"authentic" 45
                                   "authentic-6" 10
                                   "plagal" 5}
                      "major|2,7" {"authentic-6" 5}
                      "major|4,11" {"half" 3}
                      "major|4,2" {"half" 57.5}
                      "major|4,4" {"plagal" 2}
                      "major|5,2" {"half" 9.5}
                      "major|5,4" {"authentic" 24
                                   "authentic-6" 30
                                   "plagal" 5}
                      "major|5,7" {"authentic-6" 5
                                   "plagal" 2}
                      "major|6,7" {"half" 13}
                      "major|7,2" {"half" 6}
                      "major|7,4" {"authentic" 17
                                   "authentic-6" 13
                                   "deceptive" 3}
                      "major|7,7" {"authentic" 3
                                   "authentic-6" 4
                                   "half" 2.5}
                      "major|9,11" {"half" 10.5}
                      "major|9,2" {"half" 2}
                      "major|9,4" {"plagal" 1}
                      "major|9,7" {"authentic-6" 3
                                   "half" 42.5
                                   "plagal" 29}
                      "minor|0,0" {"authentic" 3
                                   "plagal" 3.5}
                      "minor|0,11" {"half" 12
                                    "phrygian" 11}
                      "minor|0,2" {"half" 16
                                   "phrygian" 14}
                      "minor|11,0" {"authentic" 56
                                    "authentic-6" 1
                                    "deceptive" 1}
                      "minor|2,0" {"authentic" 219.5
                                   "deceptive" 14
                                   "plagal" 11}
                      "minor|2,11" {"half" 2}
                      "minor|2,2" {"half" 3}
                      "minor|2,3" {"authentic" 5
                                   "authentic-6" 21
                                   "plagal" 2}
                      "minor|2,7" {"authentic-6" 4
                                   "half" 2}
                      "minor|3,11" {"half" 1}
                      "minor|3,2" {"half" 81}
                      "minor|5,2" {"half" 8}
                      "minor|5,3" {"authentic" 1
                                   "authentic-6" 8
                                   "plagal" 2}
                      "minor|5,4" {"authentic-6" 0.5}
                      "minor|5,7" {"phrygian" 38.5
                                   "plagal" 1}
                      "minor|6,7" {"half" 12.5}
                      "minor|7,0" {"authentic-6" 2
                                   "deceptive" 1}
                      "minor|7,3" {"authentic" 14
                                   "authentic-6" 15
                                   "deceptive" 3.5}
                      "minor|7,4" {"authentic" 1.5}
                      "minor|7,7" {"authentic-6" 1
                                   "half" 2.5}
                      "minor|8,7" {"half" 6
                                   "plagal" 22}
                      "minor|9,0" {"authentic-6" 1}
                      "minor|9,7" {"half" 32.5
                                   "plagal" 4}}})
