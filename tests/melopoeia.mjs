// SPDX-License-Identifier: MPL-2.0
// @kairotic/melopoeia in Node (discussion #536): the languages' module is up to date with lang/*.edn, every language
// fits the schema and is the same as Study 77's, and read() gives the trees Study 77's engine gives — the Odyssey's
// first line as a hexameter, Bashō's haiku in Bekku's beats. German is data, not read from a text: it says so.
//   node tests/melopoeia.mjs
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { languagesModule, target } from "../packages/melopoeia/tools/languages.mjs";
import { loadLanguage, loadSchema, languageIds, check } from "../packages/melopoeia/assets/language.mjs";
import { read, languages, metersOf } from "../packages/melopoeia/assets/melopoeia.mjs";
import * as S77 from "../studies/77-haiku/kairotic/language.mjs";
import { prosodyOf } from "../studies/77-haiku/kairotic/prosody.mjs";
import { rhythmOf } from "../studies/77-haiku/kairotic/rhythm.mjs";
import { TEXTS } from "../studies/74-aoidos/kairotic/aoidos.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let bad = 0, n = 0;
const t = (what, ok, detail) => { n += 1; if (!ok) bad += 1; console.log((ok ? "✓ " : "✗ ") + what + (ok || detail === undefined ? "" : " — " + detail)); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

t("assets/languages.mjs is written from lang/*.edn as they are (node packages/melopoeia/tools/languages.mjs)",
  readFileSync(target, "utf8") === languagesModule());

const ids = languageIds();
t("the languages: de, grc and ja (grc-phonemes and schema are not languages)", same(ids, ["de", "grc", "ja"]), ids.join(" "));
const schema = loadSchema();
for (const id of ids) {
  const problems = check(loadLanguage(id), schema);
  t(`${id} fits the schema`, problems.length === 0, problems.join("; "));
  const study = await S77.loadLanguage(S77.languageUrl(id));
  // (its include named here, a path there; meter here, metre there)
  const { include: _a, ...ours } = loadLanguage(id), { include: _b, ...theirs } = study;
  t(`${id} is Study 77's language, its includes merged the same`,
    JSON.stringify(ours) === JSON.stringify(theirs).replace(/metre/g, "meter").replace(/Metre/g, "Meter"));
}
t("grc's phonemes come in through its :include", !!(loadLanguage("grc").phonemes));

const G = prosodyOf(await S77.loadLanguage(S77.languageUrl("grc")));
const J = prosodyOf(await S77.loadLanguage(S77.languageUrl("ja")));
const odyssey = TEXTS.odyssey.text, haiku = "furu ike ya / kawazu tobikomu / mizu no oto";
t("read: the Odyssey's first line as a hexameter, the tree Study 77 makes",
  read("grc", odyssey, { meter: "hexameter" }).edn === rhythmOf(G, odyssey, { metre: "hexameter" }).edn);
t("read: Greek with no meter is read free, as Study 77 does",
  read("grc", odyssey).edn === rhythmOf(G, odyssey, { metre: "free" }).edn);
t("read: the haiku in Bekku's beats (Japanese's default reading), the tree Study 77 makes",
  read("ja", haiku).edn === rhythmOf(J, haiku, { metre: "bekku" }).edn);
t("read: the haiku mora by mora", read("ja", haiku, { meter: "morae" }).edn === rhythmOf(J, haiku, { metre: "morae" }).edn);
const tree = read("ja", haiku).edn;
t("... a tree whose notes carry their lyrics (:syl :accent :lend)", /:syl "fu"/.test(tree) && /:accent :H/.test(tree) && /:lend true/.test(tree), tree.slice(0, 200));
t("... three lines", read("ja", haiku).lines.length === 3);

const throws = (f) => { try { f(); return null; } catch (e) { return e.message; } };
const de = throws(() => read("de", "Ein feste Burg"));
t("German is not read from a text, and says why", /cannot be read from a text/.test(de || ""), de);
const sonnet = throws(() => read("grc", odyssey, { meter: "sonnet" }));
t("a meter the language does not have is said, with the ones it has", /no meter sonnet.*hexameter/.test(sonnet || ""), sonnet);
t("a language there is not is said", /no language xx/.test(throws(() => read("xx", "a")) || ""));
t("languages(): each with its meters, and whether it reads a text",
  same(languages().map((l) => [l.id, l.reads]), [["de", false], ["grc", true], ["ja", true]]) && metersOf("grc").names.includes("hexameter"));

const pkg = JSON.parse(readFileSync(join(root, "packages", "melopoeia", "package.json"), "utf8"));
const box = readFileSync(join(root, "packages", "melopoeia", "src", "text.cljs"), "utf8");
t("the text box brings the module at the package's own version", box.includes(`@kairotic/melopoeia@${pkg.version}/dist/melopoeia.mjs`));

console.log(`${n - bad} of ${n}`);
process.exit(bad ? 1 : 0);
