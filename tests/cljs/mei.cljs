;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · tests · a tree in MEI and back (kairotic.mei, Study 55, discussion #217), and what quantize keeps of
;; where the notes really sounded
(ns kairotic.test.mei
  (:require [clojure.string :as str]
            [kairotic.mei :as mei]
            [kairotic.mt :as mt]
            [kairotic.quantize :as qz]
            [kairotic.treecanvas :as tc]
            [kairotic.test :as t]))

(defn- hz [m] (/ (js/Math.round (* 100 (* 440 (js/Math.pow 2 (/ (- m 69) 12))))) 100))
(defn- ev ([tt dur m amp] {:t tt :dur dur :hz (hz m) :amp amp}) ([tt dur m amp m2] (assoc (ev tt dur m amp) :hz2 (hz m2))))

(def phrase [(ev 0 0.5 62 0.5) (ev 0.5 0.5 64 0.55) (ev 1 1 66 0.7) (ev 2 0.5 69 0.6) (ev 2.55 0.45 67.8 0.4)
             (ev 3.05 1.4 71 0.75 74) (ev 4.55 0.4 73.3 0.5) (ev 5 1 74 0.9) (ev 6.1 0.35 76.4 0.3) (ev 6.5 1.6 69 0.55 61.5)])
(def gesture [(ev 0 1.2 55 0.3 67.4) (ev 1.3 0.2 70.6 0.8) (ev 1.55 0.2 69.1 0.7) (ev 1.8 0.9 66.5 0.4 72.2)
              (ev 2.9 0.15 80 0.9) (ev 3.2 2 60.3 0.25 58) (ev 5.4 0.3 75 0.6) (ev 5.8 1.4 77 0.8 64)])
(def continuum {:res {:time [1 0.5 0] :pitch [1 1 0] :glyph [1 0.5 0]}
                :wires [{:id "w1" :note 2 :kind "rigid"}] :electronics [{:wire "w1" :kind "drone" :hz 73.42 :dur 3.2}]})

(def foreign
  (str "<?xml version=\"1.0\" encoding=\"UTF-8\"?><mei xmlns=\"http://www.music-encoding.org/ns/mei\" meiversion=\"5.0\"><meiHead/>"
       "<music><body><mdiv><score><scoreDef><staffGrp><staffDef n=\"1\" lines=\"5\"><clef shape=\"G\" line=\"2\"/><keySig sig=\"1s\"/><meterSig count=\"3\" unit=\"4\"/></staffDef></staffGrp></scoreDef>"
       "<section><measure n=\"1\"><staff n=\"1\"><layer n=\"1\"><note xml:id=\"n1\" pname=\"g\" oct=\"4\" dur=\"4\"/>"
       "<beam><note xml:id=\"n2\" pname=\"f\" oct=\"4\" dur=\"8\"/><note xml:id=\"n3\" pname=\"e\" oct=\"4\" dur=\"8\"/></beam>"
       "<note xml:id=\"n4\" pname=\"d\" oct=\"4\" dur=\"4\"/></layer></staff><tie startid=\"#n4\" endid=\"#n5\"/></measure>"
       "<measure n=\"2\"><staff n=\"1\"><layer n=\"1\"><note xml:id=\"n5\" pname=\"d\" oct=\"4\" dur=\"4\"/><rest xml:id=\"r1\" dur=\"4\"/>"
       "<note xml:id=\"n6\" pname=\"f\" oct=\"4\" dur=\"4\"><accid accid=\"n\"/></note></layer></staff></measure>"
       "<measure n=\"3\"><staff n=\"1\"><layer n=\"1\"><note xml:id=\"n7\" pname=\"b\" oct=\"4\" dur=\"4\" dots=\"1\" accid=\"f\"/>"
       "<note xml:id=\"n8\" pname=\"f\" oct=\"4\" dur=\"8\"/><rest xml:id=\"r2\" dur=\"4\"/></layer></staff></measure></section></score></mdiv></body></music></mei>"))

(t/run! "mei"
  (fn []
    ;; a line (Study 52) through the tree and the MEI, for several keys, meters and tempi
    (doseq [[nm line opts] [["the phrase in D, 4/4 at 60" phrase {:bpm 60 :key 2 :continuum continuum}]
                            ["the gesture in C, 4/4 at 72" gesture {:bpm 72 :key 0}]
                            ["the phrase in F, 3/4 at 90" phrase {:bpm 90 :key -1 :meter [3 4]}]
                            ["the gesture in A, 2/4 at 50, on eighths" gesture {:bpm 50 :key 3 :meter [2 4] :div 2}]]]
      (doseq [[what ok] (:checks (mei/round-trip line opts))] (t/is (str nm ": " what) ok)))

    (let [tr (mei/line->tree [{:t 0 :dur 3 :hz 440 :amp 0.5} {:t 3.1 :dur 0.9 :hz 220 :amp 0.25 :hz2 330}] {:bpm 60 :meter [2 4]})
          m (mei/->mei tr)]
      (t/is "a note across a barline: two pieces, the first tied, the MEI ties them" (and (re-find #"<tie startid=" m) (= tr (mei/<-mei m))))
      (t/is "MEI's gestural attributes: @tstamp.real, @dur.real, @vel" (and (re-find #"tstamp\.real=\"00:00:03\.100\"" m) (re-find #"dur\.real=\"0\.9\"" m) (re-find #"vel=\"64\"" m)))
      (t/is "… and <extMeta type=\"kairotic\"> for the rest" (re-find #"<extMeta type=\"kairotic\">" m))
      (t/eq "the line back: the tied note one event, with the names the MEI gave" (mapv (juxt :t :dur :name) (mei/tree->line (mei/<-mei m))) [[0 3 "a4"] [3.1 0.9 "a3"]]))

    ;; two voices
    (let [v1 (mei/line->tree (take 5 phrase) {:bpm 60 :key 2 :name "upper"})
          v2 (mei/line->tree (map #(update % :hz / 2) (take 5 gesture)) {:bpm 60 :key 2 :name "lower"})
          tr [:par {:tempo 60} v1 v2]
          m (mei/->mei tr)]
      (t/is "two voices: two staves" (= 2 (count (re-seq #"<staffDef " m))))
      (t/is "… read back, the same tree" (= tr (mei/<-mei m)))
      (t/is "… and the same MEI" (= m (mei/->mei (mei/<-mei m)))))

    ;; a MEI written elsewhere (key and meter as elements, an accidental as an element)
    (let [tr (mei/<-mei foreign)]
      (t/eq "a MEI from elsewhere reads as its notation"
            tr [:voice {:name "voice 1" :key 1}
                [:measure {:meter [3 4]} [:note {:pitch "g4" :dur 1}] [:note {:pitch "f#4" :dur 0.5}] [:note {:pitch "e4" :dur 0.5}] [:note {:pitch "d4" :dur 1 :tie true}]]
                [:measure {:meter [3 4]} [:note {:pitch "d4" :dur 1}] [:rest {:dur 1}] [:note {:pitch "f4" :dur 1}]]
                [:measure {:meter [3 4]} [:note {:pitch "bb4" :dur 1.5}] [:note {:pitch "f#4" :dur 0.5}] [:rest {:dur 1}]]])
      (t/is "… and is a fixpoint once written here" (let [m (mei/->mei tr)] (and (= tr (mei/<-mei m)) (= m (mei/->mei (mei/<-mei m)))))))
    (t/is "not MEI says so" (try (mei/<-mei "<html>") false (catch :default _ true)))
    (t/is "MusicXML is told from MEI" (and (mei/musicxml? "<?xml version=\"1.0\"?><score-partwise version=\"4.0\">") (not (mei/musicxml? foreign))))

    ;; the lyrics layer (#192): a tree's syllables in MEI's notation and back
    (let [tr [:voice {:name "s" :key 0}
              [:measure {:meter [3 4]} [:note {:pitch "e4" :dur 1 :syl "Ἄν" :wordpos :i}] [:note {:pitch "f4" :dur 1}]
               [:note {:pitch "g4" :dur 1 :syl "δρα" :wordpos :t :tie true}]]
              [:measure {:meter [3 4]} [:note {:pitch "g4" :dur 1}] [:note {:pitch "a4" :dur 1 :syl "μοι" :verses [{:syl "τί" :wordpos :i}]}]
               [:note {:pitch "b4" :dur 1 :syl "ς" :con :u}]]]
          m (mei/->mei tr)]
      (t/is "lyrics: each syllable as <verse><syl> on the note that begins it, the hyphen derived (con=\"d\")"
            (and (re-find #"<verse n=\"1\"><syl wordpos=\"i\" con=\"d\">Ἄν</syl></verse>" m) (re-find #"<syl wordpos=\"t\">δρα</syl>" m)))
      (t/eq "… the melisma's note, and the piece a tie goes on into, sing it on: four syllables in verse 1" (count (re-seq #"<verse n=\"1\">" m)) 4)
      (t/is "… a second verse on the same note (n=\"2\"), its hyphen derived; a :con that is not the derived one written as it is"
            (and (re-find #"<syl>μοι</syl></verse><verse n=\"2\"><syl wordpos=\"i\" con=\"d\">τί</syl>" m) (re-find #"<syl con=\"u\">ς</syl>" m)))
      (t/is "… nothing of them in the extMeta: they are in the notation" (not (re-find #":syl|:verses|:wordpos" m)))
      (t/is "… read back, the same tree (the derived :con left out again), and the same MEI" (and (= tr (mei/<-mei m)) (= m (mei/->mei (mei/<-mei m)))))
      (t/eq "… hidden (the lyrics layer), the tree has no text and its MEI no <verse>" (count (re-seq #"<verse" (mei/->mei (mt/without-layers tr #{:lyrics})))) 0))
    (let [doc (str "<?xml version=\"1.0\" encoding=\"UTF-8\"?><mei xmlns=\"http://www.music-encoding.org/ns/mei\" meiversion=\"5.0\"><meiHead/>"
                   "<music><body><mdiv><score><scoreDef key.sig=\"0\" meter.count=\"4\" meter.unit=\"4\"><staffGrp><staffDef n=\"1\" lines=\"5\" clef.shape=\"G\" clef.line=\"2\"/></staffGrp></scoreDef>"
                   "<section><measure n=\"1\"><staff n=\"1\"><layer n=\"1\">"
                   "<note xml:id=\"a\" pname=\"c\" oct=\"5\" dur=\"4\"><verse n=\"1\"><syl wordpos=\"i\" con=\"d\">Μοῦ</syl></verse></note>"
                   "<note xml:id=\"b\" pname=\"d\" oct=\"5\" dur=\"4\"><verse n=\"1\"><syl wordpos=\"t\" con=\"u\">σα</syl></verse><verse n=\"2\" type=\"cents\"><syl>+14</syl></verse></note>"
                   "<note xml:id=\"c\" pname=\"e\" oct=\"5\" dur=\"2\"/></layer></staff></measure></section></score></mdiv></body></music></mei>")]
      (t/eq "a MEI from elsewhere (as the studies export it): its syllables read into the lyrics layer, the derived :con left out, a line of cents read as the note's :cents, not as a verse"
            (mei/<-mei doc)
            [:voice {:name "voice 1" :key 0}
             [:measure {:meter [4 4]} [:note {:pitch "c5" :dur 1 :syl "Μοῦ" :wordpos :i}] [:note {:pitch "d5" :dur 1 :cents 14 :syl "σα" :wordpos :t}] [:note {:pitch "e5" :dur 2}]]]))

    ;; nothing of a tree is lost on the way to MEI and back
    (let [c [:note {:pitch "c4" :dur 2}] d [:note {:pitch "d4" :dur 2}]
          bar (fn [& ks] [:voice {:name "v" :key 0} (into [:measure {:meter [4 4]}] ks)])
          back (fn [t] (let [m (mei/->mei t) b (mei/<-mei m)] [(= t b) (= m (mei/->mei b)) (boolean (re-find #":tree " m))]))]
      ;; what the notation says, or the EDN beside it: the tree is not kept whole
      (doseq [[nm t] [["a hairpin" (bar [:dyn {:mark "<" :dur 2}] c d)]
                      ["a hairpin over the bar line" [:voice {:name "v" :key 0} [:measure {:meter [2 4]} [:dyn {:mark ">" :dur 3}] c] [:measure {:meter [2 4]} d]]]
                      ["dynamics between the notes" (bar [:dyn {:mark "mf"}] c [:dyn {:mark "p"}] d)]
                      ["a text, and one in the middle of a note (:at)" (bar [:text {:text "x" :at 1.5}] c [:text {:text "dolce"}] d)]
                      ["a curve of a parameter, and a change :at" (bar [:param {:name :cutoff :value 300 :to 3000 :dur 4}] c [:param {:name :q :value 1 :at 3}] d)]
                      ["30 cents, 3, and 33.3" (bar [:note {:pitch "c4" :dur 1 :cents 30}] [:note {:pitch "c4" :dur 1 :cents 3}] [:note {:pitch "f#4" :dur 2 :cents -33.3}])]
                      ["cents in a chord" (bar [:chord {:dur 2} [:note {:pitch "c4"}] [:note {:pitch "e4" :cents 30}]] d)]
                      ["a chord's dynamic, text and articulation" (bar [:chord {:dur 2 :dyn "f" :text "arco" :art [:accent]} [:note {:pitch "c4"}] [:note {:pitch "e4"}]] d)]
                      ["a note's own keys" (bar [:note {:pitch "c4" :dur 2 :dyn "p" :text "sul pont." :art [:staccato :snap] :gliss [[0 0] [1 -150]] :tech {:slap true}}] d)]
                      ["a mark of the second voice of a staff" [:par {} [:voice {:name "a" :staff "s" :key 0} [:measure {:meter [4 4]} c d]]
                                                               [:voice {:name "b" :staff "s" :key 0} [:measure {:meter [4 4]} [:dyn {:mark "p"}] c d]]]]]]
        (t/eq (str "MEI and back: " nm) (back t) [true true false]))
      ;; what neither can say: the tree is kept whole
      (doseq [[nm t] [["melody strings" [:voice [:measure "c4/2 d4"]]]
                      ["a pitch by its number" (bar [:note {:pitch 60.3 :dur 2}] d)]
                      ["a fragment, varied" [:voice {:defs {:cell "c4 d4"}} [:measure {:meter [4 4]} [:use {:ref :cell}] [:use {:ref :cell :transpose 5}]]]]
                      ["sections" [:piece {:tempo 80} [:section {:name "A"} [:voice {:name "a"} [:measure "c4/4"]]] [:section {:name "B"} [:voice {:name "a"} [:measure "d4/4"]]]]]
                      ["an :rtm" [:voice [:measure {:meter [4 4]} [:rtm {:shares [1 [1 [1 1 1]] -1 2] :pitches "c4 d4 e4"}]]]]
                      ["parameters beside the voices" [:piece [:param {:name :x :value 1}] [:voice {:name "a"} [:measure "c4/4"]]]]
                      ["a mark in a tuplet, a grace note with its duration" (bar [:tuplet {:ratio [3 2]} [:note {:pitch "c4" :dur 1}] [:dyn {:mark "p"}] [:note {:pitch "d4" :dur 1}] [:note {:pitch "e4" :dur 1}]]
                                                                                [:note {:pitch "b3" :grace true :dur 0.25}] d)]
                      ["free time" [:voice {:tempo 60} [:par [:note {:pitch "c4" :at 0 :dur 1.1}] [:note {:pitch "e4" :at 1.05 :dur 0.9}]]]]
                      ["a text that would end the CDATA" [:voice [:measure [:note {:pitch "c4" :dur 4 :text "a]]>b"}]]]]]]
        (t/eq (str "MEI and back, kept whole: " nm) (back t) [true true true]))
      (let [t [:voice {:name "v"} [:measure {:meter [4 4]} "c4/2 d4"]] m (mei/->mei t)]
        (t/eq "… and when another program changed the notation, the notation is what is read"
              (mei/<-mei (str/replace m "pname=\"d\"" "pname=\"e\"")) [:voice {:name "v"} [:measure {:meter [4 4]} c [:note {:pitch "e4" :dur 2}]]])
        (t/eq "… but new xml:ids are no change" (mei/<-mei (str/replace m "m-k-" "z-")) t))
      (t/eq "two voices written here open without a lens of their own, and no :id is added"
            (let [t [:par {} [:voice {:name "a" :key 0} [:measure {:meter [4 4]} c d]] [:voice {:name "b" :key 0} [:measure {:meter [4 4]} d c]]]]
              (= [t nil] (mei/<-mei+lens (mei/->mei t :open)))) true))
    ;; the marks of a MEI from elsewhere
    (let [doc (str "<?xml version=\"1.0\" encoding=\"UTF-8\"?><mei xmlns=\"http://www.music-encoding.org/ns/mei\" meiversion=\"5.0\"><meiHead/>"
                   "<music><body><mdiv><score><scoreDef key.sig=\"0\" meter.count=\"2\" meter.unit=\"4\"><staffGrp><staffDef n=\"1\" lines=\"5\" clef.shape=\"G\" clef.line=\"2\"/></staffGrp></scoreDef>"
                   "<section><measure n=\"1\"><staff n=\"1\"><layer n=\"1\"><note xml:id=\"a\" pname=\"c\" oct=\"5\" dur=\"4\" artic=\"stacc acc\"/>"
                   "<note xml:id=\"b\" pname=\"d\" oct=\"5\" dur=\"4\"><artic artic=\"ten\"/></note></layer></staff>"
                   "<dynam staff=\"1\" startid=\"#a\">pp</dynam><hairpin staff=\"1\" form=\"cres\" startid=\"#b\" endid=\"#c\"/><dir staff=\"1\" tstamp=\"1.5\">col  legno</dir></measure>"
                   "<measure n=\"2\"><staff n=\"1\"><layer n=\"1\"><rest xml:id=\"r\" dur=\"4\"/><note xml:id=\"c\" pname=\"e\" oct=\"5\" dur=\"4\"/></layer></staff>"
                   "<dynam staff=\"1\" tstamp=\"2\">ff</dynam></measure></section></score></mdiv></body></music></mei>")]
      (t/eq "a MEI from elsewhere: its articulations and dynamics on their notes, a hairpin to the note it ends at, a text inside a note"
            (mei/<-mei doc)
            [:voice {:name "voice 1" :key 0}
             [:measure {:meter [2 4]} [:text {:text "col legno" :at 0.5}] [:note {:pitch "c5" :dur 1 :dyn "pp" :art [:staccato :accent]}]
              [:dyn {:mark "<" :dur 2}] [:note {:pitch "d5" :dur 1 :art [:tenuto]}]]
             [:measure {:meter [2 4]} [:rest {:dur 1}] [:dyn {:mark "ff"}] [:note {:pitch "e5" :dur 1}]]]))

    ;; what prosody knows of a syllable (#536): its accent, quantity, line end and language, in <syl>'s @type and @xml:lang
    (let [tr [:voice {:name "s" :key 0 :lang "de"}
              [:measure {:meter [3 4]} [:note {:pitch "g4" :dur 1 :syl "Lo" :wordpos :i :accent :S :qty :long :verses [{:syl "Wie" :accent :F}]}]
               [:note {:pitch "a4" :dur 1 :syl "be" :wordpos :t :accent :Ue}] [:note {:pitch "b4" :dur 1 :syl "Gott" :accent :C :lend true}]]
              [:measure {:meter [3 4]} [:chord {:dur 2 :syl "ka" :accent :H :qty 2 :lang "ja"} [:note {:pitch "e4"}] [:note {:pitch "c5"}]]
               [:note {:pitch "d5" :dur 1 :syl "ώ" :accent :circumflex :lang "grc"}]]]
          m (mei/->mei tr)]
      (t/is "prosody in <syl>: type=\"accent:… qty:… lend:…\" in that order"
            (and (re-find #"<syl wordpos=\"i\" con=\"d\" type=\"accent:S qty:long\">Lo</syl>" m)
                 (re-find #"<verse n=\"2\"><syl con=\"u\" type=\"accent:F\">Wie</syl>" m)
                 (re-find #"<syl type=\"accent:C lend:true\">Gott</syl>" m)))
      (t/is "… a count of morae, and a language of its own (xml:lang), on a chord's syllable too"
            (and (re-find #"<syl type=\"accent:H qty:2\" xml:lang=\"ja\">ka</syl>" m) (re-find #"xml:lang=\"grc\">ώ</syl>" m)))
      (t/is "… nothing of them in the extMeta but the voice's own :lang" (not (re-find #":accent|:qty|:lend" m)))
      (t/is "… read back, the same tree, and the same MEI" (and (= tr (mei/<-mei m)) (= m (mei/->mei (mei/<-mei m))))))
    (let [doc (str "<?xml version=\"1.0\" encoding=\"UTF-8\"?><mei xmlns=\"http://www.music-encoding.org/ns/mei\" meiversion=\"5.0\"><meiHead/>"
                   "<music><body><mdiv><score><scoreDef key.sig=\"0\" meter.count=\"2\" meter.unit=\"4\"><staffGrp><staffDef n=\"1\" lines=\"5\" clef.shape=\"G\" clef.line=\"2\"/></staffGrp></scoreDef>"
                   "<section><measure n=\"1\"><staff n=\"1\"><layer n=\"1\">"
                   "<note xml:id=\"a\" pname=\"c\" oct=\"5\" dur=\"4\"><verse n=\"1\"><syl type=\"refrain accent:S\">la</syl></verse></note>"
                   "<note xml:id=\"b\" pname=\"d\" oct=\"5\" dur=\"4\"/></layer></staff></measure></section></score></mdiv></body></music></mei>")]
      (t/eq "a MEI from elsewhere: a token of @type that is not prosody is left alone"
            (mei/<-mei doc)
            [:voice {:name "voice 1" :key 0} [:measure {:meter [2 4]} [:note {:pitch "c5" :dur 1 :syl "la" :accent :S}] [:note {:pitch "d5" :dur 1}]]]))

    ;; chords through the MEI and back: without text, and singing a syllable (the chord's, #192)
    (let [ch [:voice {:name "c" :key 0}
              [:measure {:meter [3 4]} [:note {:pitch "c4" :dur 1}] [:chord {:dur 1} [:note {:pitch "e4"}] [:note {:pitch "g4"}]]
               [:chord {:dur 1} [:note {:pitch "f4" :tie true}] [:note {:pitch "a4" :tie true}]]]
              [:measure {:meter [3 4]} [:chord {:dur 1} [:note {:pitch "f4"}] [:note {:pitch "a4"}]] [:note {:pitch "g4" :dur 2}]]]
          m (mei/->mei ch)]
      (t/is "chords: written as <chord>, one tied across the bar line" (and (= 3 (count (re-seq #"<chord " m))) (re-find #"<tie " m)))
      (t/is "… read back, the same tree, and the same MEI" (and (= ch (mei/<-mei m)) (= m (mei/->mei (mei/<-mei m))))))
    (let [ch [:voice {:name "c" :key 0}
              [:measure {:meter [3 4]} [:note {:pitch "c4" :dur 1 :syl "Ἄν" :wordpos :i}]
               [:chord {:dur 1 :syl "δρα" :wordpos :t} [:note {:pitch "e4"}] [:note {:pitch "g4"}]]
               [:chord {:dur 1} [:note {:pitch "f4" :tie true}] [:note {:pitch "a4" :tie true}]]]
              [:measure {:meter [3 4]} [:chord {:dur 1} [:note {:pitch "f4"}] [:note {:pitch "a4"}]]
               [:chord {:dur 2 :syl "μοι" :verses [{:syl "τί"}]} [:note {:pitch "e4"}] [:note {:pitch "c5"}]]]]
          m (mei/->mei ch)]
      (t/is "a chord that sings a syllable: <verse> in the <chord>, not in its notes; the hyphen before it"
            (and (re-find #"<syl wordpos=\"i\" con=\"d\">Ἄν</syl>" m)
                 (re-find #"<chord [^>]*>(<note [^>]*/>)+<verse n=\"1\"><syl wordpos=\"t\" con=\"u\">δρα</syl></verse></chord>" m)))
      (t/is "… a melisma onto chords (the next chord, then its tied piece, sing it on): the extender derived (con=\"u\")"
            (= 3 (count (re-seq #"<verse n=\"1\">" m))))
      (t/is "… two verses on a chord" (re-find #"<syl>μοι</syl></verse><verse n=\"2\"><syl>τί</syl></verse></chord>" m))
      (t/is "… read back, the same tree (the derived :con left out), and the same MEI" (and (= ch (mei/<-mei m)) (= m (mei/->mei (mei/<-mei m))))))
    (let [doc (str "<?xml version=\"1.0\" encoding=\"UTF-8\"?><mei xmlns=\"http://www.music-encoding.org/ns/mei\" meiversion=\"5.0\"><meiHead/>"
                   "<music><body><mdiv><score><scoreDef key.sig=\"0\" meter.count=\"2\" meter.unit=\"4\"><staffGrp><staffDef n=\"1\" lines=\"5\" clef.shape=\"G\" clef.line=\"2\"/></staffGrp></scoreDef>"
                   "<section><measure n=\"1\"><staff n=\"1\"><layer n=\"1\">"
                   "<chord xml:id=\"k\" dur=\"4\"><note xml:id=\"k1\" pname=\"c\" oct=\"4\"><verse n=\"1\"><syl>la</syl></verse></note><note xml:id=\"k2\" pname=\"e\" oct=\"4\"/></chord>"
                   "<note xml:id=\"z\" pname=\"d\" oct=\"4\" dur=\"4\"/></layer></staff></measure></section></score></mdiv></body></music></mei>")]
      (t/eq "a MEI from elsewhere with the syllable on a note of a chord: the chord sings it"
            (mei/<-mei doc)
            [:voice {:name "voice 1" :key 0}
             [:measure {:meter [2 4]} [:chord {:dur 1 :syl "la"} [:note {:pitch "c4"}] [:note {:pitch "e4"}]] [:note {:pitch "d4" :dur 1}]]]))

    ;; quantize keeps where the notes really sounded
    (let [free [:voice {:tempo 120} [:par [:note {:pitch "c4" :at 0 :dur 1.1}] [:note {:pitch "e4" :at 1.05 :dur 0.9}] [:note {:pitch "g4" :at 3 :dur 2}]]]
          q (qz/quantize-tree free {:meter [4 4]})
          ns (filter #(= :note (mt/tag %)) (tree-seq mt/node? mt/kids q))
          real (mapv (comp (juxt :tstamp.real :dur.real) mt/attrs) ns)]
      (t/eq "quantized, each note keeps where it really sounded (seconds at the tree's tempo: 120)" (take 3 real) [[0 0.55] [0.525 0.45] [1.5 1]])
      (t/is "… on its first piece only (the g4 over the barline: its second piece has none)" (= [nil nil] (last real)))
      (t/is "… unless asked not to (:real false)" (every? nil? (map (comp :tstamp.real mt/attrs) (filter #(= :note (mt/tag %)) (tree-seq mt/node? mt/kids (qz/quantize-tree free {:meter [4 4] :real false}))))))
      (let [f (tc/free-form q {:real true}) ats (mapv (comp (juxt :at :dur) mt/attrs) (mt/kids (first (mt/kids f))))]
        (t/eq "made free again (unquantize!), the notes go back where they sounded" ats [[0 1.1] [1.05 0.9] [3 2]]))
      (t/is "the roll's free form keeps the written times" (= [0 1 3] (take 3 (mapv (comp :at mt/attrs) (mt/kids (first (mt/kids (tc/free-form q))))))))
      (let [m (mei/->mei q)]
        (t/is "a quantized tree as MEI: its real times as @tstamp.real" (re-find #"tstamp\.real=\"00:00:00\.525\"" m))
        (t/is "… MEI → tree → MEI holds" (= m (mei/->mei (mei/<-mei m))))))

    ;; takes (discussion #289): several performances of one tree, on its root
    (let [tr (mei/line->tree (take 4 phrase) {:bpm 60 :key 2})
          tk {:id "t1" :name "Tuesday" :audio "a1b2c3" :when {"e0" [0.02 0.48] "e2" [1.03 0.95] "e3" [2.1 0.4]}}
          t2 (mei/add-take tr tk)
          m (mei/->mei t2)]
      (t/is "a take goes to MEI's performance module: a <when> per note played, pointing at it"
            (and (re-find #"<performance[^>]*xml:id=\"perf-t1\"" m) (re-find #"<performance[^>]*label=\"Tuesday\"" m)
                 (re-find #"<recording[^>]*betype=\"time\"" m) (re-find #"<avFile[^>]*target=\"a1b2c3\"" m)
                 (= 3 (count (re-seq #"<when " m))) (re-find #"absolute=\"00:00:01\.030\" data=\"#m-k-\d+\"" m)))
      (t/is "… before <body>" (< (.indexOf m "<performance") (.indexOf m "<body>")))
      (t/is "… and comes back exactly: tree → MEI → tree, MEI → tree → MEI" (and (= t2 (mei/<-mei m)) (= m (mei/->mei (mei/<-mei m)))))
      (t/eq "the line of a take: where it played each note it played" (mapv (juxt :id :t :dur) (mei/tree->line t2 {:take "t1"}))
            [["e0" 0.02 0.48] ["e2" 1.03 0.95] ["e3" 2.1 0.4]])
      (t/eq "… the line's own time is untouched" (mapv :t (mei/tree->line t2)) [0 0.5 1 2])
      (t/eq "promoted, the take is the line's time" (mapv (juxt :t :dur) (take 3 (mei/tree->line (mei/promote-take t2 "t1"))))
            [[0.02 0.48] [0.5 0.5] [1.03 0.95]])
      (t/eq "a take from a line played" (mei/take-of-line [{:id "e0" :t 0.1 :dur 0.4} {:t 9 :dur 1}] {:id "t2" :audio "x"})
            {:id "t2" :when {"e0" [0.1 0.4]} :audio "x"})
      (t/is "takes added and removed" (and (= ["t1" "t2"] (mapv :id (mei/takes (mei/add-take t2 {:id "t2" :when {}}))))
                                           (= [] (mei/takes (mei/remove-take t2 "t1"))))))
    (let [fm (str/replace foreign "<music><body>"
                          "<music><performance label=\"concert\"><recording betype=\"time\"><avFile target=\"take.wav\"/><when absolute=\"00:00:01.500\" data=\"#n2\"/><when absolute=\"00:00:02.250\" data=\"#n3\"/></recording></performance><body>")
          tr (mei/<-mei fm)]
      (t/eq "a MEI from elsewhere with a performance: its take, the notes it points at get their xml:id"
            [(:takes (second tr)) (keep (comp :id second) (filter #(and (vector? %) (= :note (first %))) (tree-seq vector? seq tr)))]
            [[{:id "take1" :when {"n2" [1.5 nil] "n3" [2.25 nil]} :name "concert" :audio "take.wav"}] ["n2" "n3"]])
      (t/eq "… and its line: where the take played them, for as long as they are written" (mapv (juxt :id :t :dur) (mei/tree->line tr {:take "take1"}))
            [["n2" 1.5 0.5] ["n3" 2.25 0.5]]))
    (let [q [:voice [:measure {:meter [4 4]} [:note {:pitch "c4" :dur 2}] [:note {:pitch "d4" :dur 2 :tie true}]]
             [:measure {:meter [4 4]} [:note {:pitch "d4" :dur 1}] [:rest {:dur 1}] [:note {:pitch "e4" :dur 2 :id "n1"}]]]]
      (t/eq "ensure-ids: an :id for every note that begins a sound, none for a tied piece, the ones used skipped"
            (keep (comp :id second) (filter #(and (vector? %) (= :note (first %))) (tree-seq vector? seq (mei/ensure-ids q)))) ["n0" "n2" "n1"]))))
