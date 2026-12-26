;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 95 · load: Reger's examples as they are kept (reger.edn), in Node and in a page.

(ns load
  (:require ["../../75-voice/kairotic/edn.mjs" :refer [readEdn readText]]))

(defn ^:async loadExamples "The modulations of reger.edn: [{:id :page :from :to :cadence :chords}]." []
  (:examples (readEdn (js-await (readText (js/URL. "../reger.edn" js/import.meta.url))))))
