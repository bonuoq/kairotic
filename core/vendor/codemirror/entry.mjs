// SPDX-License-Identifier: MPL-2.0
// Kairotic · the code editor: CodeMirror 6 set up for the languages of the code boxes. build.mjs bundles this
// file into core/vendor/codemirror.mjs; the page imports it once, when an editor first opens (05-gestures.cljs).
//
//   createEditor({ parent, doc, language, words, onApply, onCancel, onChange, onLine, onUnfold, gutter, keys, placeholder, readOnly }) → editor
//     language  "clojurescript" · "component" · "edn" · "pbind" · "pattern" (Clojure, with structural editing) · "faust" · other: plain
//     words     names offered while typing, besides the words already in the text
//     onApply   Ctrl/⌘+Enter          onCancel  Esc          onChange(text) after every edit by the person
//     gutter    false: no line numbers nor folding (a REPL line)        placeholder  text shown while empty
//     keys      [{key: "Enter", run: () => true|false}, …] before every other key (true: handled)
//     readOnly  true: a view to read, select, fold and search, not to edit (setValue still replaces it)
//     onLine(n, text)    the person moved the cursor to another line (a click, the arrows)
//     onUnfold(text)     the person unfolded a line (the text of that line)
//     onNumber(phase, pos)  numbers can be dragged (#650): each number of the code is marked (class cm-num, which
//                        the page shows while ⌥ is held), and ⌥+drag on one changes it by its last decimal every 4
//                        pixels (⇧: one more decimal), as edits of the person; phase is "move" after each change
//                        and "end" when it is let go, pos where the number is. ⌥+drag elsewhere still selects a
//                        rectangle.
//     onName({hover(name) → text or null, open(name) → true if handled})  names are links (#650): hovering a name
//                        (a symbol, a keyword, a string: :osc-, box, "osc~") shows what hover gives for it (its
//                        docstring, its usage); ⌘/Ctrl+click on it calls open (its help) instead of adding a cursor.
//   editor: getValue() · setValue(text) (not an edit: no onChange, no undo step) · focus() · destroy()
//           cursorLine() · lineCount() · completing() · newline() · cursorToEnd()
//           foldLong(min, keep, skip) folds what is long in lines longer than min characters (keeping the first
//                     `keep` characters of their first string, or of the line); skip(text) → true leaves a line be
//           highlight([n …]) marks those lines (class cm-mark-line), none with [] · showLine(n) scrolls to it
//           view (the CodeMirror EditorView, to grow on)
//
// Line numbers, automatic indentation, matching and closing brackets, undo history, search (Ctrl/⌘+F) and
// completion come for every language. Formatting, linting or a language server can be added here later as
// more CodeMirror extensions, without touching the page.

import { EditorView, ViewPlugin, hoverTooltip, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection,
         dropCursor, rectangularSelection, crosshairCursor, highlightSpecialChars, placeholder as placeholderText } from "@codemirror/view";
import { EditorState, Prec, Compartment, Transaction, StateField, StateEffect, RangeSetBuilder } from "@codemirror/state";
import { Decoration } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab, insertNewlineAndIndent } from "@codemirror/commands";
import { bracketMatching, indentOnInput, syntaxHighlighting, HighlightStyle, StreamLanguage, foldGutter,
         foldKeymap, indentUnit, codeFolding, foldEffect, unfoldEffect, foldedRanges, syntaxTree } from "@codemirror/language";
import { autocompletion, completionKeymap, closeBrackets, closeBracketsKeymap, completionStatus, currentCompletions } from "@codemirror/autocomplete";
import { searchKeymap, highlightSelectionMatches } from "@codemirror/search";
import { tags as t } from "@lezer/highlight";
import { default_extensions as clojureExtensions, complete_keymap as clojureKeymap } from "@nextjournal/clojure-mode";

// ───────── Faust: a small stream language (comments, strings, numbers, keywords, primitives, libraries) ─────────

const faustKeywords = new Set(["process", "import", "declare", "with", "letrec", "where", "environment", "library",
  "component", "case", "seq", "par", "sum", "prod", "inputs", "outputs", "route", "waveform", "soundfile", "ffunction",
  "fconstant", "fvariable"]);
const faustPrimitives = new Set(["hslider", "vslider", "nentry", "button", "checkbox", "hgroup", "vgroup", "tgroup",
  "hbargraph", "vbargraph", "attach", "mem", "prefix", "int", "float", "rdtable", "rwtable", "select2", "select3",
  "min", "max", "abs", "sin", "cos", "tan", "exp", "log", "pow", "sqrt", "floor", "ceil", "fmod", "remainder", "_", "!"]);
const openers = "([{", closers = ")]}";

const faust = StreamLanguage.define({
  name: "faust",
  startState: () => ({ depth: 0, comment: false }),
  copyState: (s) => ({ depth: s.depth, comment: s.comment }),
  token(stream, state) {
    if (state.comment) {
      if (stream.skipTo("*/")) { stream.match("*/"); state.comment = false; } else stream.skipToEnd();
      return "comment";
    }
    if (stream.eatSpace()) return null;
    if (stream.match("//")) { stream.skipToEnd(); return "comment"; }
    if (stream.match("/*")) { state.comment = true; return "comment"; }
    if (stream.match(/^"(?:[^"\\]|\\.)*"?/)) return "string";
    if (stream.match(/^\d+(\.\d*)?([eE][-+]?\d+)?|^\.\d+/)) return "number";
    const ch = stream.peek();
    if (openers.includes(ch)) { stream.next(); state.depth++; return "bracket"; }
    if (closers.includes(ch)) { stream.next(); state.depth = Math.max(0, state.depth - 1); return "bracket"; }
    if (stream.match(/^[a-zA-Z_][\w]*(\.[a-zA-Z_][\w]*)+/)) return "variableName.special";   // os.osc, fi.lowpass
    if (stream.match(/^[a-zA-Z_][\w]*/)) {
      const w = stream.current();
      if (faustKeywords.has(w)) return "keyword";
      if (faustPrimitives.has(w)) return "variableName.standard";
      return "variableName";
    }
    if (stream.match(/^(<:|:>|:|,|~|\+|-|\*|\/|%|\^|'|@|<=|>=|==|!=|<|>|&|\||=|;)/)) return "operator";
    stream.next();
    return null;
  },
  indent(state, textAfter, cx) {
    const back = textAfter && closers.includes(textAfter[0]) ? 1 : 0;
    return Math.max(0, state.depth - back) * cx.unit;
  },
  languageData: { commentTokens: { line: "//", block: { open: "/*", close: "*/" } }, closeBrackets: { brackets: ["(", "[", "{", '"'] } },
});

// ───────── the look: the colours of the page (its CSS variables), light and dark alike ─────────

const look = EditorView.theme({
  "&": { color: "var(--ink)", backgroundColor: "var(--box)", fontSize: "12.5px", height: "100%" },
  ".cm-scroller": { fontFamily: "var(--f-code)", lineHeight: "1.5" },
  ".cm-content": { caretColor: "var(--accent)", padding: "6px 0" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--accent)", borderLeftWidth: "2px" },
  "&.cm-focused": { outline: "none" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "var(--accent-soft) !important" },
  ".cm-gutters": { backgroundColor: "var(--sheet)", color: "var(--ink-soft)", border: "none", borderRight: "1px solid var(--rule)" },
  ".cm-activeLineGutter": { backgroundColor: "var(--accent-soft)", color: "var(--ink)" },
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--accent-soft) 45%, transparent)" },
  "&.cm-focused .cm-matchingBracket": { backgroundColor: "var(--accent-soft)", outline: "1px solid var(--accent)" },
  "&.cm-focused .cm-nonmatchingBracket": { backgroundColor: "transparent", outline: "1px solid var(--error)" },
  ".cm-tooltip": { backgroundColor: "var(--sheet)", color: "var(--ink)", border: "1px solid var(--rule)", borderRadius: "4px" },
  ".cm-tooltip-autocomplete > ul > li[aria-selected]": { backgroundColor: "var(--accent)", color: "#fff" },
  ".cm-panels": { backgroundColor: "var(--sheet)", color: "var(--ink)" },
  ".cm-searchMatch": { backgroundColor: "var(--accent-soft)" },
  ".cm-foldPlaceholder": { backgroundColor: "var(--accent-soft)", border: "none", color: "var(--ink)" },
  ".cm-fold-long": { fontFamily: "var(--f-ui)", fontSize: "11px", color: "var(--accent)", padding: "0 6px", borderRadius: "3px", cursor: "pointer" },
  // the lines of the boxes selected in the patch
  ".cm-mark-line": { backgroundColor: "color-mix(in srgb, var(--kairos) 14%, transparent)", boxShadow: "inset 3px 0 0 var(--kairos)" },
});

const colours = HighlightStyle.define([
  { tag: [t.comment, t.lineComment, t.blockComment], color: "var(--ink-soft)", fontStyle: "italic" },
  { tag: [t.keyword, t.definitionKeyword, t.controlKeyword, t.modifier], color: "var(--kairos)", fontWeight: "500" },
  { tag: [t.string, t.special(t.string), t.regexp], color: "var(--ok)" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "var(--accent)" },
  { tag: [t.special(t.variableName), t.standard(t.variableName), t.function(t.variableName)], color: "var(--accent)" },
  { tag: [t.definition(t.variableName)], color: "var(--ink)", fontWeight: "600" },
  { tag: [t.operator, t.punctuation, t.bracket], color: "var(--ink-soft)" },
  { tag: t.meta, color: "var(--ink-soft)" },
  { tag: t.invalid, color: "var(--error)" },
]);

// ───────── completion: the words given (classes, functions, Faust libraries) and those in the text ─────────

const wordAt = /[\w.\-~!?*+<>=/$:]+$/;

function wordsSource(words) {
  const given = Array.from(new Set(words || [])).map((w) => (typeof w === "string" ? { label: w } : w));
  return (cx) => {
    const m = cx.matchBefore(wordAt);
    if (!m || (m.from === m.to && !cx.explicit)) return null;
    const typed = cx.state.sliceDoc(m.from, m.to);
    if (/^[\d.+-]/.test(typed) && !cx.explicit) return null;   // a number being written: nothing to offer
    const inText = new Set();
    const re = /[A-Za-z_][\w.\-~!?*+<>=/$]*/g;
    const text = cx.state.doc.toString();
    let x;
    while ((x = re.exec(text))) if (x[0] !== typed && x[0].length > 2) inText.add(x[0]);
    const options = given.concat(Array.from(inText).filter((w) => !given.some((g) => g.label === w)).map((w) => ({ label: w, type: "text" })));
    return { from: m.from, options, validFor: /^[\w.\-~!?*+<>=/$:]*$/ };
  };
}

// ───────── languages ─────────

const clojureLike = new Set(["clojurescript", "clojure", "component", "edn", "cljs", "pbind", "pattern"]);

function languageExtensions(language) {
  if (clojureLike.has(language)) return [clojureExtensions, keymap.of(clojureKeymap)];
  if (language === "faust") return [faust, indentUnit.of("    ")];
  return [];
}

// ───────── long lines folded, lines marked ─────────

// a folded part of a long line says how much it hides
const folding = codeFolding({
  preparePlaceholder: (state, range) => range.to - range.from,
  placeholderDOM: (view, onclick, n) => {
    const s = document.createElement("span");
    s.className = "cm-foldPlaceholder cm-fold-long";
    s.textContent = `⋯ ${Number(n).toLocaleString("en").replace(/,/g, " ")} characters`;
    s.title = "Click to show it all";
    s.onclick = onclick;
    return s;
  },
});

const setMarks = StateEffect.define();
const markLine = Decoration.line({ class: "cm-mark-line" });
const marks = StateField.define({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes);
    for (const e of tr.effects) if (e.is(setMarks)) {
      const b = new RangeSetBuilder();
      for (const n of [...new Set(e.value)].sort((x, y) => x - y)) {
        if (n >= 1 && n <= tr.state.doc.lines) { const l = tr.state.doc.line(n); b.add(l.from, l.from, markLine); }
      }
      deco = b.finish();
    }
    return deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

// what to fold in a long line: its first string from `keep` characters in to its closing quote, or else the
// line from `keep` characters in to its end
function longPart(line, keep) {
  const t = line.text, q = t.indexOf('"'), last = t.lastIndexOf('"');
  if (q >= 0 && last > q + keep + 20) return { from: line.from + q + 1 + keep, to: line.from + last };
  if (t.length > keep + 20) return { from: line.from + keep, to: line.to };
  return null;
}

// ───────── numbers that can be dragged (#650) ─────────

const numberMark = Decoration.mark({ class: "cm-num" });
const isNumberNode = (name) => name === "Number" || name === "number";
const numberMarks = ViewPlugin.fromClass(class {
  constructor(view) { this.decorations = this.build(view); }
  update(u) { if (u.docChanged || u.viewportChanged || syntaxTree(u.startState) !== syntaxTree(u.state)) this.decorations = this.build(u.view); }
  build(view) {
    const b = new RangeSetBuilder();
    for (const { from, to } of view.visibleRanges)
      syntaxTree(view.state).iterate({ from, to, enter: (n) => { if (isNumberNode(n.name)) b.add(n.from, n.to, numberMark); } });
    return b.finish();
  }
}, { decorations: (v) => v.decorations });

/** The number written at pos (a node of the syntax tree, so never in a string or a comment) → {from, to} or null. */
function numberNodeAt(state, pos) {
  for (const side of [1, -1]) {
    const n = syntaxTree(state).resolveInner(pos, side);
    if (n && isNumberNode(n.name)) return { from: n.from, to: n.to };
  }
  return null;
}

function draggedNumber(text, dx, fine) {
  const i = text.indexOf("."), d = (i < 0 ? 0 : text.length - i - 1) + (fine ? 1 : 0);
  return (Number(text) + Math.round(dx / 4) * Math.pow(10, -d)).toFixed(d);
}

function numberDragging(onNumber) {
  return EditorView.domEventHandlers({
    mousedown(e, view) {
      if (!e.altKey || e.button !== 0) return false;
      const pos = view.posAtCoords({ x: e.clientX, y: e.clientY });
      const n = pos == null ? null : numberNodeAt(view.state, pos);
      if (!n) return false;     // ⌥ elsewhere: the rectangular selection
      e.preventDefault();
      const text0 = view.state.sliceDoc(n.from, n.to), x0 = e.clientX, from = n.from;
      let to = n.to, now = text0;
      const move = (m) => {
        const s = draggedNumber(text0, m.clientX - x0, m.shiftKey);
        if (s === now) return;
        view.dispatch({ changes: { from, to, insert: s }, userEvent: "input.drag" });
        to = from + s.length; now = s;
        onNumber("move", from);
      };
      const up = () => {
        window.removeEventListener("mousemove", move);
        window.removeEventListener("mouseup", up);
        onNumber("end", from);
      };
      window.addEventListener("mousemove", move);
      window.addEventListener("mouseup", up);
      return true;
    },
  });
}

// ───────── names as links (#650) ─────────

const isNameNode = (name) => name === "Symbol" || name === "Keyword" || name === "String" || name === "VarName";
/** The name written at pos → {from, to, name} or null: a node of the syntax tree when the language has one (a symbol,
    a keyword, a short string), else the word under it. */
function nameAt(state, pos) {
  for (const side of [1, -1]) {
    const n = syntaxTree(state).resolveInner(pos, side);
    if (n && isNameNode(n.name) && n.to - n.from < 80) return { from: n.from, to: n.to, name: state.sliceDoc(n.from, n.to) };
  }
  const w = state.wordAt(pos);
  return w ? { from: w.from, to: w.to, name: state.sliceDoc(w.from, w.to) } : null;
}

function nameLinks(onName) {
  return [
    hoverTooltip((view, pos) => {
      const n = nameAt(view.state, pos);
      const text = n && onName.hover ? onName.hover(n.name) : null;
      if (!text) return null;
      return { pos: n.from, end: n.to, above: true, create: () => {
        const dom = document.createElement("div");
        dom.className = "cm-doc-tip";
        dom.textContent = String(text);
        return { dom };
      } };
    }, { hoverTime: 450 }),
    EditorView.domEventHandlers({
      mousedown(e, view) {
        if (!(e.metaKey || e.ctrlKey) || e.button !== 0 || !onName.open) return false;
        const pos = view.posAtCoords({ x: e.clientX, y: e.clientY });
        const n = pos == null ? null : nameAt(view.state, pos);
        if (!n || !onName.open(n.name)) return false;   // not a name it knows: ⌘+click adds a cursor, as always
        e.preventDefault();
        return true;
      },
    }),
  ];
}

// ───────── the editor ─────────

export function createEditor({ parent, doc = "", language = "", words = [], onApply, onCancel, onChange, onLine, onUnfold, onNumber, onName,
                               gutter = true, keys = [], placeholder = "", readOnly = false } = {}) {
  const lang = new Compartment(), completion = new Compartment();
  let quiet = false;
  const own = Prec.highest(keymap.of([
    ...Array.from(keys || []).map((k) => ({ key: k.key, run: () => !!k.run(), preventDefault: !!k.preventDefault })),
    { key: "Mod-Enter", run: () => { if (onApply) onApply(view.state.doc.toString()); return true; } },
    { key: "Mod-s", run: () => { if (onApply) onApply(view.state.doc.toString()); return true; }, preventDefault: true },
  ]));
  const escape = keymap.of([{ key: "Escape", run: () => { if (onCancel) onCancel(); return !!onCancel; } }]);
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: [
        own,
        onNumber && !readOnly ? [numberMarks, numberDragging(onNumber)] : [],
        onName ? nameLinks(onName) : [],
        readOnly ? [EditorState.readOnly.of(true)] : [],
        gutter ? [folding, lineNumbers(), highlightActiveLineGutter(), foldGutter(), highlightActiveLine()] : [],
        marks,
        placeholder ? placeholderText(placeholder) : [],
        highlightSpecialChars(), history(),
        drawSelection(), dropCursor(), EditorState.allowMultipleSelections.of(true), indentOnInput(),
        bracketMatching(), closeBrackets(), rectangularSelection(), crosshairCursor(),
        highlightSelectionMatches(), syntaxHighlighting(colours), look, EditorView.lineWrapping,
        completion.of(readOnly ? [] : autocompletion({ override: [wordsSource(words)], activateOnTyping: true })),
        lang.of(languageExtensions(language)),
        keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...foldKeymap,
                   ...completionKeymap, indentWithTab]),
        escape,
        EditorView.updateListener.of((u) => {
          if (u.docChanged && onChange && !quiet) onChange(u.state.doc.toString());
          // the person moved the cursor to another line
          if (onLine && u.selectionSet && u.transactions.some((tr) => tr.isUserEvent("select"))) {
            const a = u.startState.doc.lineAt(u.startState.selection.main.head).number;
            const l = u.state.doc.lineAt(u.state.selection.main.head);
            if (l.number !== a || u.transactions.some((tr) => tr.isUserEvent("select.pointer"))) onLine(l.number, l.text);
          }
          // the person unfolded a line
          if (onUnfold && !quiet) for (const tr of u.transactions) for (const e of tr.effects) {
            if (e.is(unfoldEffect)) onUnfold(u.state.doc.lineAt(e.value.from).text);
          }
        }),
      ],
    }),
  });
  return {
    view,
    getValue: () => view.state.doc.toString(),
    setValue: (text) => {
      quiet = true;
      try {
        view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: String(text) },
                        annotations: Transaction.addToHistory.of(false) });
      } finally { quiet = false; }
    },
    cursorLine: () => view.state.doc.lineAt(view.state.selection.main.head).number,
    lineCount: () => view.state.doc.lines,
    // a list of completions is showing (one that is still being computed, or empty, does not count)
    completing: () => completionStatus(view.state) === "active" && currentCompletions(view.state).length > 0,
    newline: () => insertNewlineAndIndent(view),
    cursorToEnd: () => view.dispatch({ selection: { anchor: view.state.doc.length }, scrollIntoView: true }),
    setWords: (ws) => view.dispatch({ effects: completion.reconfigure(autocompletion({ override: [wordsSource(ws)] })) }),
    setLanguage: (l) => view.dispatch({ effects: lang.reconfigure(languageExtensions(l)) }),
    foldLong: (min = 160, keep = 48, skip = null) => {
      const doc = view.state.doc, effects = [], folded = [];
      foldedRanges(view.state).between(0, doc.length, (from, to) => { folded.push([from, to]); });
      for (let n = 1; n <= doc.lines; n++) {
        const line = doc.line(n);
        if (line.length <= min || (skip && skip(line.text))) continue;
        const r = longPart(line, keep);
        if (r && !folded.some(([f, t]) => f === r.from && t === r.to)) effects.push(foldEffect.of(r));
      }
      if (effects.length) { quiet = true; try { view.dispatch({ effects }); } finally { quiet = false; } }
      return effects.length;
    },
    highlight: (lines) => view.dispatch({ effects: setMarks.of(Array.from(lines || [])) }),
    showLine: (n) => {
      if (n >= 1 && n <= view.state.doc.lines)
        view.dispatch({ effects: EditorView.scrollIntoView(view.state.doc.line(n).from, { y: "center" }) });
    },
    focus: () => view.focus(),
    destroy: () => view.destroy(),
  };
}

export default { createEditor };
