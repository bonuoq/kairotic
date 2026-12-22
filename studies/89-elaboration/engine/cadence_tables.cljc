;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · the cadence step's tables, counted by tools/count.mjs (do not edit by hand): from 1647 of the
;; 1832 phrases of the 297 chorales of Bach's whose number is not a multiple of 5 (the corpus of
;; studies/_shared/chorales, after Craig Sapp's edition, CC BY-NC-SA 4.0; these counts are MPL-2.0, see THIRD_PARTY.md).
;; {table {row {outcome weight}}}: each phrase weighs 1, shared among the readings that fit his notes.

(ns cadence_tables)

(def tables
  {"after-previous" {"major" {"0" 214
                              "1" 353.5
                              "2" 122
                              "3+" 20.5}
                     "minor" {"0" 172
                              "1" 266
                              "2" 103.5
                              "3+" 8.5}}
   "approach" {"major|authentic-6|re" {"fa" 18
                                       "la" 1
                                       "mi" 6
                                       "re" 8}
               "major|authentic-6|ti" {"do" 3
                                       "la" 20
                                       "mi" 1
                                       "re" 5.5
                                       "sol" 4
                                       "te" 3
                                       "ti" 21}
               "major|authentic|sol" {"do" 42
                                      "fa" 228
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
               "major|half|do" {"do" 11.5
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
                                "re" 0.5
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
               "major|half|re" {"do" 12
                                "fa" 1
                                "fi" 2.5
                                "la" 7
                                "me" 0.5
                                "mi" 4
                                "ra" 1
                                "re" 12
                                "sol" 15
                                "ti" 6}
               "major|half|sol" {"fi" 8.5
                                 "la" 1
                                 "re" 1
                                 "sol" 5}
               "major|half|ti" {"do" 1
                                "ti" 1}
               "major|plagal|fa" {"do" 3
                                  "fa" 12
                                  "la" 11
                                  "mi" 14
                                  "re" 4
                                  "ti" 1}
               "major|plagal|la" {"do" 1
                                  "fa" 8
                                  "la" 3
                                  "re" 1
                                  "sol" 9
                                  "te" 1
                                  "ti" 3}
               "minor|authentic-6|re" {"fa" 1
                                       "me" 4
                                       "ti" 1}
               "minor|authentic-6|ti" {"do" 3.5
                                       "fa" 12
                                       "la" 13
                                       "le" 4
                                       "me" 5
                                       "re" 1
                                       "te" 13
                                       "ti" 4}
               "minor|authentic|sol" {"do" 27
                                      "fa" 110
                                      "fi" 16
                                      "la" 1
                                      "le" 15.5
                                      "me" 15
                                      "re" 5
                                      "sol" 104
                                      "te" 1
                                      "ti" 2.5}
               "minor|deceptive|sol" {"do" 4
                                      "fa" 4
                                      "me" 4
                                      "sol" 7
                                      "te" 0.5}
               "minor|half|do" {"do" 20
                                "fa" 2
                                "la" 6
                                "me" 7
                                "re" 9
                                "sol" 1
                                "te" 7
                                "ti" 27}
               "minor|half|fa" {"do" 7
                                "fa" 2
                                "le" 1
                                "me" 4
                                "mi" 1
                                "re" 1}
               "minor|half|fi" {"fa" 4
                                "le" 2
                                "mi" 3}
               "minor|half|la" {"do" 1}
               "minor|half|me" {"do" 19
                                "me" 1
                                "re" 2}
               "minor|half|re" {"do" 14
                                "la" 3
                                "ra" 1
                                "re" 22
                                "sol" 6
                                "te" 1}
               "minor|half|sol" {"fa" 1
                                 "le" 0.5
                                 "re" 1
                                 "sol" 1}
               "minor|half|te" {"te" 1}
               "minor|phrygian|le" {"do" 26.5
                                    "fa" 4
                                    "le" 17
                                    "me" 6
                                    "sol" 6
                                    "te" 4}
               "minor|plagal|fa" {"do" 10
                                  "fa" 8.5
                                  "fi" 1
                                  "le" 3
                                  "me" 3
                                  "mi" 6
                                  "re" 5
                                  "sol" 2
                                  "te" 1}
               "minor|plagal|la" {"fa" 1
                                  "me" 1
                                  "sol" 4}}
   "beat" {"strong" {"authentic" 880
                     "authentic-6" 151.5
                     "deceptive" 33
                     "half" 358.5
                     "phrygian" 63.5
                     "plagal" 115.5}
           "weak" {"authentic" 21
                   "authentic-6" 0.5
                   "deceptive" 0.5
                   "half" 22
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
             "major|half|long" {"plain" 5}
             "major|half|short" {"plain" 10.5}
             "minor|authentic|long" {"plain" 16
                                     "seven" 6
                                     "sixfour" 41
                                     "sus43" 41}
             "minor|authentic|short" {"plain" 149
                                      "seven" 13
                                      "sus43" 31}
             "minor|deceptive|long" {"plain" 1
                                     "sus43" 6}
             "minor|deceptive|short" {"plain" 10.5
                                      "sus43" 2}
             "minor|half|long" {"plain" 1}
             "minor|half|short" {"plain" 2.5}}
   "hold" {"1" {"0" 11
                "1" 29}
           "2" {"0" 30
                "1" 1
                "2" 9}}
   "key-by-position" {"major|first" {"0" 93
                                     "1" 52
                                     "2" 2}
                      "major|last" {"0" 154}
                      "major|middle" {"0" 244
                                      "1" 184.5
                                      "2" 44.5}
                      "major|penultimate" {"0" 45
                                           "1" 76
                                           "2" 18}
                      "minor|first" {"0" 65
                                     "1" 44.5
                                     "2" 6.5}
                      "minor|last" {"0" 93
                                    "1" 22}
                      "minor|middle" {"0" 188
                                      "1" 157
                                      "2" 43}
                      "minor|penultimate" {"0" 40
                                           "1" 52
                                           "2" 23}}
   "key-by-soprano" {"major" {"0" 908
                              "1" 60.5
                              "2" 10
                              "3+" 3}
                     "minor" {"0" 638
                              "1" 22
                              "2" 5.5}}
   "leading-tone" {"all" {"falls" 21.5
                          "rises" 182}}
   "type-by-soprano" {"major|do,do" {"authentic" 1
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
                                      "half" 41.5
                                      "plagal" 29}
                      "major|la,ti" {"half" 10.5}
                      "major|mi,re" {"half" 59}
                      "major|mi,ti" {"half" 3}
                      "major|re,do" {"authentic" 393
                                     "deceptive" 8
                                     "plagal" 14}
                      "major|re,mi" {"authentic" 45
                                     "authentic-6" 10
                                     "plagal" 5}
                      "major|re,re" {"half" 5}
                      "major|re,sol" {"authentic-6" 5}
                      "major|re,ti" {"half" 3.5}
                      "major|sol,mi" {"authentic" 17
                                      "authentic-6" 12
                                      "deceptive" 3}
                      "major|sol,re" {"half" 6}
                      "major|sol,sol" {"authentic" 3
                                       "authentic-6" 4
                                       "half" 2.5}
                      "major|ti,do" {"authentic" 102
                                     "authentic-6" 19
                                     "deceptive" 3}
                      "major|ti,re" {"half" 2}
                      "major|ti,sol" {"authentic" 19
                                      "authentic-6" 2.5
                                      "half" 13}
                      "major|ti,ti" {"half" 2.5}
                      "minor|do,do" {"authentic" 2
                                     "plagal" 3.5}
                      "minor|do,re" {"half" 16
                                     "phrygian" 14}
                      "minor|do,ti" {"half" 12
                                     "phrygian" 11}
                      "minor|fa,me" {"authentic" 1
                                     "authentic-6" 8
                                     "plagal" 2}
                      "minor|fa,mi" {"authentic-6" 0.5}
                      "minor|fa,re" {"half" 8}
                      "minor|fa,sol" {"half" 1
                                      "phrygian" 38.5
                                      "plagal" 1}
                      "minor|fi,sol" {"half" 12.5}
                      "minor|la,sol" {"half" 32.5
                                      "plagal" 4}
                      "minor|le,sol" {"authentic-6" 9
                                      "half" 6
                                      "plagal" 22}
                      "minor|me,re" {"half" 81}
                      "minor|me,ti" {"half" 1}
                      "minor|re,do" {"authentic" 217.5
                                     "deceptive" 14
                                     "plagal" 11}
                      "minor|re,me" {"authentic" 5
                                     "authentic-6" 21
                                     "plagal" 2}
                      "minor|re,re" {"half" 3}
                      "minor|re,sol" {"authentic-6" 4
                                      "half" 1}
                      "minor|re,ti" {"half" 2}
                      "minor|sol,do" {"authentic-6" 2
                                      "deceptive" 1}
                      "minor|sol,me" {"authentic" 14
                                      "authentic-6" 15
                                      "deceptive" 3.5}
                      "minor|sol,mi" {"authentic" 1.5}
                      "minor|sol,sol" {"authentic-6" 1
                                       "half" 2.5}
                      "minor|ti,do" {"authentic" 56
                                     "authentic-6" 1
                                     "deceptive" 1}}})
