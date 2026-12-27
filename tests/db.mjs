// SPDX-License-Identifier: MPL-2.0
// The history as a database (discussion #382): each event's transaction (when, where from), and with /
// transact! / as-of / tx-at / tx-log, in the app already loaded by tests/browser.mjs, with a local work open
// (tests/gestures.mjs opens it). check(label, ok, detail) records one result.
import { cljs } from "./gestures.mjs";

export async function db(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the db tests", false); return; }

  // a gesture: its transaction says when and where from, and what it changes
  await cljs(page, '(gesture! "(box :b9301 \\"mtof\\" 1500 300)")');
  const t1 = await cljs(page, "(select-keys (tx-at) [:via :kind :event])");
  check("a gesture's transaction says it came from a gesture", t1.includes(":via :gesture"), t1);
  check("... and that it changes the work", t1.includes(":kind :work"), t1);
  check("... with the event it is", t1.includes('[:box :b9301 "mtof" 1500 300]'), t1);
  check("... when it was made", (await cljs(page, "(number? (:t (tx-at)))")) === "true");
  check("... and who made it (its segment's)", (await cljs(page, "(string? (:author (tx-at)))")) === "true");
  check("the segment keeps one transaction per event",
    (await cljs(page, "(let [n (node (first (norm (:pos @world))))] (= (count (:meta n)) (count (:events n))))")) === "true");

  await cljs(page, '(gesture! "(move :b9301 1510 300)")');
  check("moving a box is a change of layout", (await cljs(page, "(:kind (tx-at))")) === ":layout");
  await cljs(page, '(box :b9302 "mtof" 1500 360)');
  check("a call made outside the REPL and the patch says nothing of where from", (await cljs(page, "(contains? (tx-at) :via)")) === "false");

  // with: a change tried, nothing kept
  const before = await cljs(page, "(norm (:pos @world))");
  await cljs(page, '(def db-try (with "(box :b9303 \\"mtof\\" 1500 420)"))');
  check("with gives the work as it would be", (await cljs(page, "(contains? (:boxes (:db-after db-try)) :b9303)")) === "true");
  check("... from the work as it is", (await cljs(page, "(= (:db-before db-try) (as-of))")) === "true");
  check("... and the events it would make", (await cljs(page, "(:tx-data db-try)")) === '[[:box :b9303 "mtof" 1500 420]]');
  check("... without making them", (await cljs(page, "(contains? (:boxes (as-of)) :b9303)")) === "false");
  check("... nor moving in the history", (await cljs(page, "(norm (:pos @world))")) === before);
  check("... and the scratch patch is left as it was", (await cljs(page, "(nil? @scratch)")) === "true");
  const bad = await cljs(page, '(try (with "(connect :b1 0 :nowhere 0)") :tried (catch :default e :failed))');
  check("a try that fails leaves nothing behind", bad === ":failed" && (await cljs(page, "(nil? @scratch)")) === "true", bad);

  // transact!: what was tried, made, as one change
  check("transact! makes what was tried", (await cljs(page, "(transact! db-try)")) === "1");
  check("... into the history", (await cljs(page, "(contains? (:boxes (as-of)) :b9303)")) === "true");
  check("... saying it was tried first", (await cljs(page, "(:via (tx-at))")) === ":with");
  const again = await cljs(page, "(try (transact! db-try) :made (catch :default e (.-message e)))");
  check("... and only from where it was tried", again.includes("moved"), again);

  // events can be tried too, and a point of the past
  check("with tries events", (await cljs(page, "(get-in (:db-after (with [[:move :b9303 1520 440]])) [:boxes :b9303 :x])")) === "1520");
  check("with at a point of the past starts from the work as it was",
    (await cljs(page, `(= (:db-before (with ${before} "(box :b9304 \\"mtof\\" 1500 480)")) (as-of ${before}))`)) === "true");
  const past = await cljs(page, `(try (transact! (with ${before} "(box :b9304 \\"mtof\\" 1500 480)")) :made (catch :default e (.-message e)))`);
  check("... and is not made from elsewhere", past.includes("moved"), past);
  check("with on a patch value", (await cljs(page, '(count (:boxes (:db-after (with empty-patch "(box \\"mtof\\" 10 10)"))))')) === "1");
  check("build still makes a patch from nothing", (await cljs(page, '(count (:boxes (build "(box \\"mtof\\" 10 10)")))')) === "1");

  // tx-log: the transactions to here, as data
  check("tx-log reads the transactions to here, in order", (await cljs(page, "(= (tx-at) (last (tx-log)))")) === "true");
  check("... to filter as any seq", (await cljs(page, "(count (filter #(= :with (:via %)) (tx-log)))")) === "1");
  check("... and they say what they changed", (await cljs(page, "(some? (some #(= :layout (:kind %)) (tx-log)))")) === "true");

  // what each change is (its :type, read from its facts), and where it came from (#382)
  const typed = async (src) => cljs(page, `(do ${src} (let [t (tx-at)] [(:type t) (count (:types t))]))`);
  const kinds = [
    ["a box made is structure, whatever it is born with", '(box :b9320 "osc~ 220" 1500 700)', "[:structure 1]"],
    ["... a line", '(do (box :b9321 "gain~ 0.2" 1500 760) (connect :b9320 0 :b9321 0))', "[:structure 1]"],
    ["... its arguments are a parameter", '(text! :b9320 "osc~ 330")', "[:parameter 1]"],
    ["... another class is structure", '(text! :b9320 "tri~ 330")', "[:structure 1]"],
    ["moving it is interface", "(move :b9320 1510 700)", "[:interface 1]"],
    ["a tree's notes are material", '(do (box :b9322 "tree" 1700 700) (tree! :b9322 [:voice "c4 e4 g4"]))', "[:material 1]"],
    ["its lens is interface", "(lens :b9322 :closed)", "[:interface 1]"],
    ["... and its layers", "(dispatch! [:shows :b9322 [:analysis]])", "[:interface 1]"],
    ["muting is a parameter", '(do (box :b9323 "lab~ @typed" 1900 700) (dispatch! [:mute :b9323 true]))', "[:parameter 1]"],
    ["... and a box's name", "(dispatch! [:name :b9321 :typed-amp])", "[:parameter 1]"],
    ["a layer of marks is annotation", "(layer :typed {:z :over})", "[:annotation 1]"],
    ["a snapshot is a mark", '(snapshot "typed")', "[:mark 1]"],
    ["several at once are all told, the most telling first", '(dispatch! [:batch [[:text :b9320 "tri~ 440"] [:move :b9320 1520 700]]])', "[:parameter 2]"],
    ["the first box inside a new sub-patch is structure", '(do (box :b9324 "patch" 2100 700) (dispatch! [:in :b9324 [:box :b1 "osc~ 3" 1 1]]))', "[:structure 1]"],
    ["... and its text there, a parameter", '(dispatch! [:in :b9324 [:text :b1 "osc~ 4"]])', "[:parameter 1]"],
    ["deleting a box is structure", "(delete :b9324)", "[:structure 1]"],
  ];
  for (const [label, src, want] of kinds) { const got = await typed(src); check(label, got === want, got); }
  check("the types are told by the log as by each point", (await cljs(page, "(= (map (juxt :type :types) (tx-log)) (map (juxt :type :types) (map #(tx-at (:pos %)) (tx-log))))")) === "true");
  check("a mute is a fact of its box", (await cljs(page, "(mapv (juxt :v :added) (filter #(= :mute (:a %)) (history-of :b9323)))")) === "[[true true]]");
  check("a lens and the layers shown count as layout", (await cljs(page, "(mapv ev-op-kind [:lens :shows])")) === "[:layout :layout]");

  // a ghost kept says why it was shown, and who proposed it
  const from = () => cljs(page, "(select-keys (tx-at) [:via :why :proposed-by])");
  await cljs(page, '(do (preview! {:texts {:b9320 "tri~ 450"} :why "a number of :b9320, dragged"}) (gesture! "(keep! :b9320)"))');
  const dragged = await from();
  check("a number dragged keeps its why, and nobody proposed it", dragged.includes(":via :gesture") && dragged.includes("dragged") && !dragged.includes(":proposed-by"), dragged);
  const were = await cljs(page, "(set (keys (:boxes (current))))");
  await cljs(page, '(gesture! (str "(keep! " (first (offer-futures! :b9320 0)) ")"))');
  const future = await from();
  check("a futurible kept says who proposed it, and that a gesture kept it", future.includes(":proposed-by :futures") && future.includes(":via :gesture") && future.includes(":why"), future);
  await cljs(page, "(discard!)");
  await cljs(page, '(do (box :b9325 "fn #(mt/transpose 2 %)" 1700 640) (connect :b9325 0 :b9322 0) (ghost-tree! :b9322 [:voice "d4 f4 a4"]) (gesture! "(keep! :b9322)"))');
  const proposed = await from();
  check("a tree that came by a wire: the box that sent it", proposed.includes(":proposed-by :b9325"), proposed);
  await cljs(page, '(do (preview! {:texts {:b9320 "tri~ 460"} :why "dragged"}) (with-tx {:via :agent :box :b3 :why "higher"} (fn [] (keep! :b9320))))');
  const asked = await from();
  check("what an agent was asked stays as its why", asked.includes(':why "higher"') && asked.includes(":via :agent"), asked);
  check("the tooltip tells who proposed it", (await cljs(page, "(tx-label {:via :gesture :proposed-by :futures})")).includes("proposed by futures"));

  // code says it is code; a take keeps where each change came from
  await cljs(page, '(eval-calls! "(text! :b9320 \\"tri~ 470\\")")');
  check("a change from the Code tab says so", (await cljs(page, "(:via (tx-at))")) === ":code", await cljs(page, "(tx-at)"));
  await cljs(page, '(do (perform) (gesture! "(text! :b9320 \\"tri~ 480\\")") (with-tx {:via :agent :box :b3 :why "a take"} (fn [] (text! :b9320 "tri~ 490"))) (compose :keep))');
  const take = await cljs(page, "(mapv #(select-keys % [:via :made-via :box :why]) (filter #(= :text (first (:event %))) (take-last 3 (tx-log))))");
  check("a take keeps where each change came from", take === '[{:via :take, :made-via :gesture} {:via :take, :made-via :agent, :box :b3, :why "a take"}]', take);
  await cljs(page, "(do (layer :typed nil) (delete :b9320) (delete :b9321) (delete :b9322) (delete :b9323) (delete :b9325))");
  // ... and the box the futurible made, whatever it was
  await cljs(page, `(doseq [id (remove ${were} (keys (:boxes (current))))] (delete id))`);
  check("nothing of these tests is left in the work", (await cljs(page, "(keys (select-keys (:boxes (current)) (remove " + were + " (keys (:boxes (current))))))")) === "nil");

  // the schema (#382, idea 5): attributes and events as data
  check("the schema says a tree's attributes' layers", (await cljs(page, "(get-in (schema :tree) [:tstamp.real :layer])")) === ":performance");
  check("... a note's :id is performative, a measure's is not",
    (await cljs(page, "[(mt/layer-of :note :id) (mt/layer-of :measure :id)]")) === "[:performance nil]");
  check("... the layers' keys come from it", (await cljs(page, "(= mt/analysis-keys #{:fig :deg :local :figure :why :cost :harmony :motif :motif.rel :compression})")) === "true");
  check("... and what each event changes", (await cljs(page, "(mapv ev-op-kind [:move :box :mark :something-new])")) === "[:layout :work :mark :work]");

  // a transaction as the history's tooltips tell it
  check("the history tells where an event came from", (await cljs(page, "(tx-label {:t 0 :via :agent :box :b3 :why \"a bass\"})")).includes("agent b3 «a bass»"));

  // the history as a value (#382, idea 2): it does not change when the history grows
  await cljs(page, "(def db0 (db))");
  check("(db) is a value of the history", (await cljs(page, "(db? db0)")) === "true");
  await cljs(page, '(gesture! "(box :b9305 \\"mtof\\" 1500 540)")');
  check("... the history goes on, the value does not", (await cljs(page, "[(contains? (:boxes (as-of db0)) :b9305) (contains? (:boxes (as-of)) :b9305)]")) === "[false true]");
  check("... nor its transactions", (await cljs(page, "(= (inc (count (tx-log db0))) (count (tx-log)))")) === "true");
  check("with in a value of the history starts from it", (await cljs(page, '(contains? (:boxes (:db-before (with db0 "(box \\"mtof\\" 9 9)"))) :b9305)')) === "false");

  // facts (#382, idea 3): what each event changed, as datoms
  await cljs(page, '(gesture! "(text! :b9305 \\"mtof 2\\")")');
  await cljs(page, '(gesture! "(move :b9305 1520 540)")');
  await cljs(page, '(gesture! "(connect :b9301 0 :b9305 0)")');
  const facts = await cljs(page, "(mapv (juxt :a :v :added) (filter #(= :text (:a %)) (history-of :b9305)))");
  check("history-of tells a box's text asserted, retracted, asserted again", facts === '[[:text "mtof" true] [:text "mtof" false] [:text "mtof 2" true]]', facts);
  check("... its position", (await cljs(page, "(some? (some #(and (= :x (:a %)) (= 1520 (:v %)) (:added %)) (history-of :b9305)))")) === "true");
  check("... with each fact's transaction", (await cljs(page, "(:via (last (filter #(= :x (:a %)) (history-of :b9305))))")) === ":gesture");
  check("a line is a fact of its patch", (await cljs(page, "(some? (some #(and (= :line (:a %)) (= [:b9301 0 :b9305 0] (:v %)) (:added %)) (datoms)))")) === "true");
  check("a move is a fact of layout", (await cljs(page, "(:kind (last (filter #(= :x (:a %)) (datoms))))")) === ":layout");
  check("facts of a sub-patch's boxes are entities of their own",
    (await cljs(page, '(mapv :e (patch-datoms {:boxes {:b1 {:text "patch" :x 0 :y 0 :data {:boxes {} :lines []}}}} {:boxes {:b1 {:text "patch" :x 0 :y 0 :data {:boxes {:b2 {:text "mtof" :x 1 :y 1}} :lines []}}}}))')).includes("[:b1 :b2]"));

  // Claude reads the history as a value too
  check("work_history gives Claude the last transactions", (await cljs(page, "(let [r (work-history (db) nil 3)] [(:ok r) (count (:transactions r))])")) === "[true 3]");
  check("... or a box's facts", (await cljs(page, "(pos? (count (:facts (work-history (db) :b9305 10))))")) === "true");
  check("... as a tool for the Claude tab and agents", (await cljs(page, '(some? (some #(= "work_history" (.-name %)) (patch-tools nil)))')) === "true");

  // what claude.ai takes from a page's tools: a description of 1 KB, a schema of 4 KB, an answer of 32 KB
  const limits = await page.evaluate(() => {
    const ev = (s) => scittle.core.eval_string("(in-ns 'user) " + s), bytes = (x) => new TextEncoder().encode(x).length;
    return [...ev("(patch-tools nil)"), ...ev("(ask-tools nil)")].map((t) => [t.name, bytes(t.description), bytes(JSON.stringify(t.inputSchema || {}))])
      .filter(([n, d, i]) => !/^[\w-]{1,128}$/.test(n) || d === 0 || d > 1024 || i > 4096);
  });
  check("every tool the Claude tab offers fits what claude.ai takes", limits.length === 0, JSON.stringify(limits));
  const long = await cljs(page, '(let [r (last-that-fit (map #(str % " " (apply str (repeat 300 "«"))) (range 200)))] [(< 10 (count r) 200) (str/starts-with? (last r) "199") (< (.-length (.encode (js/TextEncoder.) (js/JSON.stringify (clj->js r)))) 32768)])');
  check("... and a long history answers with its last events, as many as fit", long === "[true true true]", long);

  // trying never touches what the work's boxes hold in the engine: not when the try rewrites a box's text, nor
  // when the tree boxes send again afterwards (emit-trees! compares the texts of the engine's patch, never the try's)
  await cljs(page, '(gesture! "(box :b9310 \\"mtof\\" 1500 600)")');
  const held = "(get-in @eng/rt [:states (fid :b9310)])";
  await cljs(page, `(swap! eng/rt assoc-in [:states (fid :b9310)] {:held 1})`);
  await cljs(page, '(with "(text! :b9310 \\"mtof 3\\")")');
  await cljs(page, '(build "(box :b9310 \\"mtof 4\\" 0 0)")');
  await cljs(page, '(with [[:text :b9310 "mtof 5"]])');
  await cljs(page, "(render-all!)");
  await page.waitForTimeout(200);
  check("a try that rewrites a box's text leaves the work's box as it was in the engine", (await cljs(page, held)) === "{:held 1}", await cljs(page, held));
  await cljs(page, '(gesture! "(text! :b9310 \\"mtof 6\\")")');
  await page.waitForTimeout(200);
  check("... while rewriting it in the work does forget it", (await cljs(page, held)) === "nil", await cljs(page, held));

  await cljs(page, "(delete :b9301) (delete :b9302) (delete :b9303) (delete :b9305) (delete :b9310)");

  // ───── Datalog over the history, answered by DataScript (#382, idea 7) ─────
  // opening the REPL brings DataScript, before any query asks for it
  // (the REPL is a code editor once the page has started; before, its plain input)
  await cljs(page, "(dock :repl)");
  if (await page.$(".repl-host .cm-content")) await page.click(".repl-host .cm-content"); else await page.focus("#repl-in");
  const early = await page.waitForFunction(() => !!window.datascript, null, { timeout: 20000 }).then(() => true, () => false);
  check("opening the REPL loads DataScript before the first query", early);
  const loaded = await page.evaluate(() => scittle.core.eval_string("(in-ns 'user) (load-datascript!)").then(() => true, (e) => "ERR " + e.message));
  check("DataScript loads from the CDN", loaded === true, String(loaded));
  if (loaded !== true) return;
  check("the history's schema for Datalog comes from (schema)", (await cljs(page, "[(get-in (schema :history) [:fact/tx :ref]) (get-in (schema :history) [:box/path :unique])]")) === "[true :identity]");

  // where you are
  await cljs(page, '(gesture! "(box :b9401 \\"mtof\\" 1600 300)")');
  const pre = await cljs(page, "(norm (:pos @world))");
  check("q finds the boxes of the work where you are",
    (await cljs(page, `(contains? (set (q '[:find [?id ...] :where [?b :box/class "mtof"] [?b :box/id ?id]])) :b9401)`)) === "true");
  check("... and a box's attributes with pull", (await cljs(page, "(= {:box/text \"mtof\" :box/id :b9401} (pull '[:box/text :box/id] [:box/path [:b9401]]))")) === "true", await cljs(page, "(pull '[:box/text :box/id] [:box/path [:b9401]])"));

  // what Claude changed (a transaction's metadata as an entity)
  await cljs(page, '(with-tx {:via :claude :why "a bass"} (fn [] (box :b9402 "mtof" 1600 340)))');
  const byClaude = "'[:find [?id ...] :where [?t :tx/via :claude] [?f :fact/tx ?t] [?f :fact/e ?p] [?b :box/path ?p] [?b :box/id ?id]]";
  check("q: the boxes Claude changed on this branch", (await cljs(page, `(q ${byClaude})`)) === "[:b9402]", await cljs(page, `(q ${byClaude})`));
  check("... with inputs, as :in binds them",
    (await cljs(page, "(q '[:find ?why . :in $ ?via :where [?t :tx/via ?via] [?t :tx/why ?why]] (db) :claude)")) === '"a bass"');
  const claudePos = await cljs(page, "(norm (:pos @world))");
  check("q: the types of a change", (await cljs(page, "(contains? (set (q '[:find [?k ...] :where [?t :tx/via :claude] [?t :tx/type ?k]])) :structure)")) === "true");

  // in the past (as-of)
  check("q at a point of the past: what the work was then", (await cljs(page, `(q ${byClaude} (db) ${pre})`)) === "[]");
  check("... the boxes it had then", (await cljs(page, `(contains? (set (q '[:find [?id ...] :where [?b :box/id ?id]] (db) ${pre})) :b9402)`)) === "false");

  // over a try (with), which does not enter the history
  await cljs(page, '(def try1 (with "(box :b9404 \\"mtof\\" 1600 380)"))');
  const tried = "'[:find [?id ...] :where [?t :tx/via :with] [?f :fact/tx ?t] [?f :fact/e ?p] [?b :box/path ?p] [?b :box/id ?id]]";
  check("q over what (with …) tried", (await cljs(page, `(q ${tried} try1)`)) === "[:b9404]", await cljs(page, `(q ${tried} try1)`));
  check("... which is not in the history", (await cljs(page, `(q ${tried})`)) === "[]");

  // after an excision, what was excised is not there
  await cljs(page, '(gesture! "(text! :b9401 \\"mtof 7\\")")');
  const p7 = await cljs(page, "(norm (:pos @world))");
  await cljs(page, '(gesture! "(text! :b9401 \\"mtof 8\\")")');
  await cljs(page, '(gesture! "(move :b9401 1610 300)")');
  const textsQ = "(set (q '[:find [?v ...] :in $ ?e :where [?f :fact/e ?e] [?f :fact/a :text] [?f :fact/v ?v]] (db) [:b9401]))";
  check("q reads the facts of a box", (await cljs(page, `(contains? ${textsQ} "mtof 7")`)) === "true", await cljs(page, textsQ));
  const blocked = await cljs(page, `(forget-blocker ${p7})`);
  if (blocked !== "nil") check("a point can be excised for the test", false, blocked);
  else {
    await cljs(page, `(excise! [${p7}])`);
    check("after excise!, what was excised is not in the index", (await cljs(page, `(contains? ${textsQ} "mtof 7")`)) === "false", await cljs(page, textsQ));
    check("... what came after still is", (await cljs(page, `(contains? ${textsQ} "mtof 8")`)) === "true");
    check("... and the excision's own transaction", (await cljs(page, "(pos? (count (q '[:find [?t ...] :where [?t :tx/via :excise]])))")) === "true");
  }

  // on another branch
  const claudeTip = await cljs(page, "(norm (:pos @world))");
  await cljs(page, `(goto ${JSON.stringify(pre.match(/"([^"]+)"/)[1])} ${pre.match(/ (\d+)\]$/)[1]})`);
  await cljs(page, '(gesture! "(box :b9403 \\"mtof\\" 1600 420)")');
  const ids = "(set (q '[:find [?id ...] :where [?b :box/id ?id]]))";
  check("q on another branch: its boxes", (await cljs(page, `[(contains? ${ids} :b9403) (contains? ${ids} :b9402)]`)) === "[true false]", await cljs(page, ids));
  check("... and the other branch's, at its point", (await cljs(page, `(let [s (set (q '[:find [?id ...] :where [?b :box/id ?id]] (db) ${claudeTip}))] [(contains? s :b9402) (contains? s :b9403)])`)) === "[true false]");

  // Claude's work_history takes a query too
  const tool = await page.evaluate((qs) => scittle.core.eval_string(`(in-ns 'user) (.execute (history-tool (db)) #js {:query ${JSON.stringify(qs)}} nil)`).then((r) => r.result || ("ERR " + r.error)), "[:find [?id ...] :where [?b :box/class \"mtof\"] [?b :box/id ?id]]");
  check("work_history answers a Datalog query", String(tool).includes(":b9403"), String(tool));

  // the facts of an event read where it acts are those of the whole work before and after it
  check("ev-datoms gives the same facts as patch-datoms, for every event to here",
    (await cljs(page, "(let [d (db)] (every? (fn [tx] (let [[nid k] (:pos tx) p0 (db-patch d [nid (dec k)]) p1 (db-patch d [nid k])] (= (set (ev-datoms p0 p1 (:event tx))) (set (patch-datoms p0 p1))))) (tx-log d)))")) === "true");

  // the cost, with a long history (a value of the history made here: one segment of n events over 100 boxes). In
  // the tests, 300 events: enough to see the index made once, kept and grown, without loading the machine while the
  // audio suites run beside it; KAIROTIC_BENCH=1 measures 2000 and 5000 and prints the times.
  const bench = !!process.env.KAIROTIC_BENCH;
  const n = bench ? 2000 : 300;
  const cost = await cljs(page, `(let [mk (fn [n] (let [evs (vec (concat (for [i (range 100)] [:box (keyword (str "b" (+ 5000 i))) "mtof" i 0])
                                                                         (for [i (range (- n 100))] (if (even? i) [:move (keyword (str "b" (+ 5000 (mod i 100)))) i 1]
                                                                                                        [:text (keyword (str "b" (+ 5000 (mod i 100)))) (str "mtof " i)]))))]
                                                    {:kairotic/db true :line "bench" :nodes {"bench" {:id "bench" :parent nil :at 0 :author "p" :events evs :meta (vec (repeat n {:t 0 :via :repl}))}}
                                                     :pos ["bench" n]}))
                                      cnt '[:find (count ?f) . :where [?f :fact/a :text]]
                                      t (fn [f] (let [t0 (js/performance.now) r (f)] [(js/Math.round (- (js/performance.now) t0)) r]))
                                      big (mk ${n})
                                      [t1 r1] (t #(q cnt big))
                                      [t2 r2] (t #(q cnt big))
                                      big2 (-> big (update-in [:nodes "bench" :events] conj [:text :b5000 "mtof last"])
                                                   (update-in [:nodes "bench" :meta] conj {:t 0 :via :repl}) (assoc :pos ["bench" ${n + 1}]))
                                      [t3 r3] (t #(q cnt big2))
                                      grown (:grown @ds-stats)
                                      [t4 _] (if ${bench} (t #(q cnt (mk 5000))) [nil nil])]
                                  {:first t1 :again t2 :grown-by-one t3 :grown grown :n5000 t4 :counts [r1 r2 r3]})`);
  console.log(`Datalog index cost, ${n} events (ms):`, cost);
  check("the index is built once and kept", /:again (\d+)/.test(cost) && Number(cost.match(/:again (\d+)/)[1]) < Number(cost.match(/:first (\d+)/)[1]), cost);
  check("... and grown by what is new", /:grown 1\b/.test(cost) && cost.includes(`:counts [${n} ${n} ${n + 2}]`), cost);

  // back where the other suites expect: the branch with the boxes, which are taken away
  await cljs(page, `(goto ${JSON.stringify(claudeTip.match(/"([^"]+)"/)[1])} ${claudeTip.match(/ (\d+)\]$/)[1]})`);
  await cljs(page, "(delete :b9401) (delete :b9402)");

  // the work's time (#382, idea 8, phase 1): the room's shared time when there is one, this machine's otherwise
  check("outside a room the work's time is this machine's", (await cljs(page, "[(:source (work-clock)) (< (js/Math.abs (- (work-now) (js/Date.now))) 1000)]")) === "[:local true]");
  await cljs(page, "(def clock-was @clock-source) (reset! clock-source (fn [] (- (js/Date.now) 777000)))");
  await cljs(page, '(gesture! "(box :b9501 \\"mtof\\" 1600 460)")');
  const skew = await cljs(page, "(let [n (node (first (norm (:pos @world))))] [(< (js/Math.abs (- (:t (tx-at)) (- (js/Date.now) 777000))) 1000) (< (js/Math.abs (- (:t n) (- (js/Date.now) 777000))) 1000)])");
  await cljs(page, "(reset! clock-source clock-was)");
  check("with a shared clock, a transaction and its segment take their time from it", skew === "[true true]", skew);
  await cljs(page, "(delete :b9501)");

  // the reset (#382): the works of version 2 at paths of their own, those from before kept apart, read only
  check("a room of version 2 has its own collection", (await cljs(page, '(v2-path "rooms/r1/history/s1")')) === '"rooms-v2/r1/history/s1"');
  check("... and the rooms' list too", (await cljs(page, '(v2-path "rooms")')) === '"rooms-v2"');
  check("a solo work stays private, under its person",
    (await cljs(page, '(v2-path "data/users/u1/w1/history")')) === '"data/users/u1/v2/works/w1/history"');
  check("... and the list of solo works", (await cljs(page, '(v2-path "data/users/u1")')) === '"data/users/u1/v2/works"');
  check("the shared library is the same in both", (await cljs(page, '(v2-path "library/x")')) === '"library/x"');
  check("a path of the archive is its whole path there", (await cljs(page, '(base-of :archive "rooms/r1")')) === '"rooms/r1"');
  check("each segment carries the shape of its data", (await cljs(page, "(.-schema (node->js {:events []}))")) === "2");

  // sharing the history (#172): off until you say yes, kept in the work as data
  await cljs(page, "(def share-was @share-pref) (reset! share-pref false)");
  check("a new work does not share its history unless you said yes",
    (await cljs(page, '(js->clj (.-share (new-meta "w" {})))')) === "{}");
  check("... and says the shape of its data", (await cljs(page, '(.-schema (new-meta "w" {}))')) === "2");
  await cljs(page, "(reset! share-pref true)");
  const sh = await cljs(page, '(let [s (js->clj (.-share (new-meta "w" {})))] [(count s) (get (first (vals s)) "license")])');
  check("once you said yes, it does, under CC0, with who and when", sh === '[1 "CC0-1.0"]', sh);
  await cljs(page, "(reset! share-pref share-was)");
}
