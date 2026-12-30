#!/usr/bin/env node
/**
 * OofStacle locale checker. Plain Node (18 or newer), no dependencies, no
 * network. It only reads the files in this folder.
 *
 *   node check.mjs                  check every language
 *   node check.mjs --language bn    check one language (English is still read as the reference)
 *
 * It reports every problem it finds as "file  key: message" and exits with
 * code 1 if there is at least one. What it checks:
 *
 *   - every file is valid JSON (no duplicate keys, no byte-order mark);
 *   - languages.json follows the registry format (see CONTRIBUTING.md);
 *   - every language in languages.json has ui.json, levels.json and voice.json,
 *     and every language folder is listed in languages.json;
 *   - ui.json has exactly the keys of en/ui.json; levels.json and voice.json
 *     only use keys that exist in the English files (missing ones are fine:
 *     the game shows English for them);
 *   - roast.json (Roast mode lines) is optional: a language without it, or
 *     without one of its categories, uses the normal voice lines. When it is
 *     there, it uses only the roast categories and ids that start with
 *     "roast-" and exist in en/roast.json, and a category that is there must
 *     have every line id English has in that category;
 *   - host.json (the quiz host's lines) is optional too: a language without
 *     it has a silent host. When it is there, it uses only the three host
 *     categories and ids that start with "host-" and exist in en/host.json
 *     (any subset of them, like voice.json);
 *   - every {placeholder} matches English exactly;
 *   - no empty strings, no string longer than its limit (rules.json);
 *   - no HTML tags, links, control characters or invisible direction overrides;
 *   - text in a language file is written in that language's script (except
 *     the words listed in rules.json "keepInLatin", key letters and numbers).
 *
 * The game's own test suite imports checkLocales() from this file and runs
 * the same rules, plus the checks that need the game's level files.
 */
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

/** The files every language folder has. */
export const LANGUAGE_FILES = ['ui.json', 'levels.json', 'voice.json'];
/** Roast mode lines: optional per language (see TRANSLATING.md, "roast.json"). */
export const ROAST_FILE = 'roast.json';
/**
 * The categories roast.json may use. The others always use voice.json. A category
 * nobody has written lines for yet is fine: leave it out, or leave it empty ({}).
 *   first line     the usual moments
 *   w8- to w20-    moments of one world (TRANSLATING.md, "Lines of one world")
 *   last line      special moments that exist in Roast mode only
 */
export const ROAST_CATEGORIES = [
  'death', 'falling', 'trap-surprise', 'repeated-deaths', 'level-complete',
  'w8-open', 'w8-lap', 'w8-death', 'w8-repeated-deaths', 'w8-clear',
  'w9-open', 'w9-ink-close', 'w9-ink-fast', 'w9-fall', 'w9-death', 'w9-clear',
  'w10-open', 'w10-chase', 'w10-death', 'w10-time', 'w10-clear',
  'w11-open', 'w11-swap', 'w11-swap-death', 'w11-dark', 'w11-dark-death', 'w11-clear',
  'w12-open', 'w12-lock', 'w12-key', 'w12-room', 'w12-death', 'w12-clear',
  'w14-open', 'w14-low', 'w14-fake', 'w14-empty', 'w14-death', 'w14-clear',
  'w15-open', 'w15-vote', 'w15-lost', 'w15-death', 'w15-clear',
  'w16-open', 'w16-burn', 'w16-back', 'w16-crush', 'w16-death', 'w16-clear',
  'w17-open', 'w17-boil', 'w17-freeze', 'w17-bang', 'w17-death', 'w17-clear',
  'w18-open', 'w18-loud', 'w18-wake', 'w18-caught', 'w18-death', 'w18-clear',
  'w19-open', 'w19-right', 'w19-below', 'w19-pen', 'w19-death', 'w19-clear',
  'w20-open', 'w20-back', 'w20-tea', 'w20-bus', 'w20-death', 'w20-clear',
  'again', 'cleared', 'quick', 'streak', 'grudge',
];
/** Quiz host lines: optional per language (see TRANSLATING.md, "host.json"). */
export const HOST_FILE = 'host.json';
/** The categories of host.json: when a quiz is asked, answered right, answered wrong. */
export const HOST_CATEGORIES = ['host-ask', 'host-right', 'host-wrong'];
/** Script metric fields of languages.json (all small numbers). */
export const METRIC_KEYS = ['padTop', 'padBottom', 'lineSpacing', 'labelDy', 'labelDyPx', 'statDy', 'bubblePad'];

const CODE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const SCRIPT_ID = /^[a-z][a-z0-9-]{0,31}$/;
const HEX = /^[0-9A-Fa-f]{4,6}$/;
const ITEM_ID = /^[A-Za-z0-9][A-Za-z0-9_.:-]*$/;
const FONT_FAMILY = /^[A-Za-z0-9 -]+$/;

/** A regular expression matching any code point in the given [from, to] ranges. */
const charClass = (ranges) => new RegExp(`[${ranges.map(([a, b]) => `\\u{${a.toString(16)}}-\\u{${b.toString(16)}}`).join('')}]`, 'u');

/** C0 / C1 controls (including line breaks and tabs), line / paragraph separators, BOM, annotation and tag characters. */
const CONTROL = charClass([[0x00, 0x1f], [0x7f, 0x9f], [0x2028, 0x2029], [0xfeff, 0xfeff], [0xfff9, 0xfffb], [0xe0000, 0xe007f]]);
/** Bidi embeddings, overrides and isolates (U+202A–U+202E, U+2066–U+2069). Marks such as U+200F are allowed. */
const BIDI = charClass([[0x202a, 0x202e], [0x2066, 0x2069]]);
const HTML = /<\s*\/?\s*[A-Za-z!?][^<>]*>/;
const URL_LIKE = /\b(?:https?|ftp|file|data|javascript|mailto)\s*:|\bwww\.|\b[a-z0-9-]+\.(?:com|net|org|io|dev|app|gg|ly|me|co|xyz|info|link|site|online)\b/i;
const PLACEHOLDER = /\{(\w+)\}/g;

const isObj = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const isComment = (k) => k.startsWith('$');

/** User-perceived characters (grapheme clusters); falls back to code points. */
export function textLength(s) {
  const Seg = globalThis.Intl?.Segmenter;
  if (Seg) {
    let n = 0;
    for (const _ of new Seg(undefined, { granularity: 'grapheme' }).segment(s)) n++;
    return n;
  }
  return Array.from(s).length;
}

/** Sorted placeholder names, e.g. "{a} and {b} and {a}" -> ["a", "a", "b"]. */
export function placeholdersOf(s) {
  return Array.from(s.matchAll(PLACEHOLDER), (m) => m[1]).sort();
}

function globToRegExp(pattern) {
  return new RegExp(`^${pattern.split('*').map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.+')}$`);
}

/** Limit for a key: the most specific matching pattern (most non-* characters), else the default. */
export function limitFor(rules, kind, key) {
  const section = rules?.limits?.[kind];
  if (!section) return Infinity;
  let best = null;
  for (const [pattern, n] of Object.entries(section.keys ?? {})) {
    if (!globToRegExp(pattern).test(key)) continue;
    const weight = pattern.replace(/\*/g, '').length;
    if (!best || weight > best.weight) best = { weight, n };
  }
  return best ? best.n : section.default ?? Infinity;
}

/**
 * Problems with one string, independent of the language's script:
 * returns a list of messages (empty = fine). `english` is the English
 * source string for the same key, or undefined for English itself.
 */
export function stringProblems(value, { limit = Infinity, english } = {}) {
  const out = [];
  if (typeof value !== 'string') return [`must be text in quotes, not ${Array.isArray(value) ? 'a list' : typeof value}`];
  if (value.trim() === '') out.push('is empty');
  if (CONTROL.test(value)) out.push('contains a control character (line break, tab or another invisible character); keep it on one line');
  if (BIDI.test(value)) out.push('contains an invisible text-direction override character (U+202A–U+202E or U+2066–U+2069)');
  if (HTML.test(value)) out.push('contains an HTML tag; the game shows plain text only');
  if (URL_LIKE.test(value)) out.push('contains a link or web address');
  const len = textLength(value);
  if (len > limit) out.push(`is too long: ${len} characters, the limit for this place is ${limit}`);
  const opens = (value.match(/\{/g) ?? []).length;
  const ph = placeholdersOf(value);
  if (opens !== ph.length || (value.match(/\}/g) ?? []).length !== ph.length) out.push('has a { or } that is not part of a {placeholder}');
  if (english !== undefined && typeof english === 'string') {
    const want = placeholdersOf(english);
    if (want.join(',') !== ph.join(',')) {
      const show = (l) => (l.length ? l.map((p) => `{${p}}`).join(' ') : 'none');
      out.push(`placeholders must match English exactly: English has ${show(want)}, this has ${show(ph)}`);
    }
  }
  return out;
}

/** Letters left after removing placeholders and the words that may stay in Latin. */
function lettersLeft(value, keepInLatin) {
  let s = value.replace(PLACEHOLDER, ' ');
  for (const w of [...keepInLatin].sort((a, b) => b.length - a.length)) s = s.split(w).join(' ');
  return s;
}

/**
 * True when `value` is written in `scriptChars` where it has to be: a string
 * whose letters (after removing placeholders and keepInLatin words) are only
 * single letters (key names like "F", "v{version}") or none at all is fine.
 */
export function inScript(value, scriptChars, keepInLatin = []) {
  const rest = lettersLeft(value, keepInLatin);
  if (scriptChars.test(rest)) return true;
  return !/\p{L}{2,}/u.test(rest);
}

// ------------------------------------------------------------------ JSON

/** Keys that appear twice in the same object (JSON.parse silently keeps the last one). Assumes valid JSON. */
export function duplicateKeys(text) {
  let i = 0;
  const dups = [];
  const ws = () => {
    while (i < text.length && /\s/.test(text[i])) i++;
  };
  const str = () => {
    let j = i + 1;
    while (j < text.length && text[j] !== '"') j += text[j] === '\\' ? 2 : 1;
    const raw = text.slice(i, j + 1);
    i = j + 1;
    return JSON.parse(raw);
  };
  const value = (path) => {
    ws();
    const c = text[i];
    if (c === '{') {
      i++;
      ws();
      if (text[i] === '}') return void i++;
      const seen = new Set();
      for (;;) {
        ws();
        const k = str();
        if (seen.has(k)) dups.push([...path, k].join('.'));
        seen.add(k);
        ws();
        i++; // :
        value([...path, k]);
        ws();
        if (text[i++] === ',') continue;
        return;
      }
    }
    if (c === '[') {
      i++;
      ws();
      if (text[i] === ']') return void i++;
      for (let n = 0; ; n++) {
        value([...path, n]);
        ws();
        if (text[i++] === ',') continue;
        return;
      }
    }
    if (c === '"') return void str();
    while (i < text.length && !/[\s,\]}]/.test(text[i])) i++;
  };
  value([]);
  return dups;
}

function readJson(path) {
  let text;
  try {
    text = readFileSync(path, 'utf8');
  } catch (e) {
    return { error: `cannot be read (${e.code ?? e.message})` };
  }
  const problems = [];
  if (text.charCodeAt(0) === 0xfeff) {
    problems.push('starts with an invisible byte-order mark; save the file as UTF-8 without BOM');
    text = text.slice(1);
  }
  let value;
  try {
    value = JSON.parse(text);
  } catch (e) {
    return { error: `is not valid JSON: ${e.message}`, problems };
  }
  for (const k of duplicateKeys(text)) problems.push(`key "${k}" appears twice`);
  return { value, problems };
}

// ------------------------------------------------------------------ registry

function checkRegistry(raw, add) {
  const file = 'languages.json';
  const scripts = {};
  const languages = [];
  if (!isObj(raw)) {
    add(file, '', 'must be a JSON object with "defaultLanguage", "scripts" and "languages"');
    return { scripts, languages, defaultLanguage: null };
  }
  for (const k of Object.keys(raw)) if (!isComment(k) && !['defaultLanguage', 'scripts', 'languages'].includes(k)) add(file, k, 'unknown field');
  const rawScripts = isObj(raw.scripts) ? raw.scripts : {};
  if (!isObj(raw.scripts)) add(file, 'scripts', 'must be an object of scripts');
  for (const [id, s] of Object.entries(rawScripts)) {
    const key = `scripts.${id}`;
    if (!SCRIPT_ID.test(id)) add(file, key, 'script ids are lowercase letters, digits and "-"');
    if (!isObj(s)) {
      add(file, key, 'must be an object');
      continue;
    }
    for (const k of Object.keys(s)) if (!isComment(k) && !['ranges', 'dir', 'sample', 'fonts', 'metrics'].includes(k)) add(file, `${key}.${k}`, 'unknown field');
    let chars = null;
    if (!Array.isArray(s.ranges) || s.ranges.length === 0) add(file, `${key}.ranges`, 'must be a list of ["XXXX", "YYYY"] hex code point pairs');
    else {
      let cls = '';
      s.ranges.forEach((r, i) => {
        if (!Array.isArray(r) || r.length !== 2 || !r.every((h) => typeof h === 'string' && HEX.test(h))) {
          add(file, `${key}.ranges[${i}]`, 'must be a pair of hex code points like ["0980", "09FF"]');
          return;
        }
        const [a, b] = r.map((h) => parseInt(h, 16));
        if (a > b || b > 0x10ffff) add(file, `${key}.ranges[${i}]`, 'the first code point must not be greater than the second');
        else cls += `\\u{${a.toString(16)}}-\\u{${b.toString(16)}}`;
      });
      if (cls) chars = new RegExp(`[${cls}]`, 'u');
    }
    if (s.dir !== 'ltr' && s.dir !== 'rtl') add(file, `${key}.dir`, 'must be "ltr" or "rtl"');
    if (typeof s.sample !== 'string' || !s.sample.trim() || s.sample.length > 40 || (chars && !chars.test(s.sample))) add(file, `${key}.sample`, 'must be a short word written in the script');
    const fonts = isObj(s.fonts) ? s.fonts : {};
    for (const kind of ['display', 'body']) {
      const f = fonts[kind];
      const ok = isObj(f) && typeof f.family === 'string' && FONT_FAMILY.test(f.family) && f.family.length <= 60 && Array.isArray(f.weights) && f.weights.length > 0 && f.weights.every((w) => Number.isInteger(w) && w >= 100 && w <= 900);
      if (!ok) add(file, `${key}.fonts.${kind}`, 'needs a "family" (letters, digits, spaces, "-") and a list of integer "weights" (100–900)');
    }
    const m = isObj(s.metrics) ? s.metrics : {};
    for (const k of METRIC_KEYS) {
      if (typeof m[k] !== 'number' || !Number.isFinite(m[k]) || Math.abs(m[k]) > 8) add(file, `${key}.metrics.${k}`, 'must be a small number');
    }
    if (chars) scripts[id] = { chars, dir: s.dir };
  }
  if (!scripts.latin) add(file, 'scripts.latin', 'a valid "latin" script is required (product name, key names, English)');
  const seen = new Set();
  const list = Array.isArray(raw.languages) ? raw.languages : [];
  if (!Array.isArray(raw.languages)) add(file, 'languages', 'must be a list of languages');
  list.forEach((l, i) => {
    const key = `languages[${i}]`;
    if (!isObj(l)) return add(file, key, 'must be an object');
    for (const k of Object.keys(l)) if (!isComment(k) && !['code', 'englishName', 'nativeName', 'dir', 'script', 'digits'].includes(k)) add(file, `${key}.${k}`, 'unknown field');
    const code = typeof l.code === 'string' ? l.code : '';
    if (!CODE.test(code)) return add(file, `${key}.code`, 'must be a language code like "hi" or "pt-BR"');
    if (seen.has(code)) return add(file, `${key}.code`, `"${code}" is listed twice`);
    seen.add(code);
    let ok = true;
    for (const k of ['englishName', 'nativeName']) {
      if (typeof l[k] !== 'string' || !l[k].trim() || l[k].length > 80) {
        add(file, `${key}.${k}`, 'is required (short text)');
        ok = false;
      } else for (const p of stringProblems(l[k], { limit: 40 })) add(file, `${key}.${k}`, p);
    }
    if (l.dir !== 'ltr' && l.dir !== 'rtl') {
      add(file, `${key}.dir`, 'must be "ltr" or "rtl"');
      ok = false;
    }
    if (!scripts[l.script]) {
      add(file, `${key}.script`, `unknown script "${l.script}" (add it under "scripts" first)`);
      ok = false;
    } else if (typeof l.nativeName === 'string' && !scripts[l.script].chars.test(l.nativeName)) add(file, `${key}.nativeName`, 'must be written in the language\'s own script');
    const digits = typeof l.digits === 'string' ? Array.from(l.digits) : [];
    if (digits.length !== 10 || !digits.every((d) => /^\p{Nd}$/u.test(d))) {
      add(file, `${key}.digits`, 'must be the ten digits 0–9 of the language\'s digit system, e.g. "0123456789"');
      ok = false;
    }
    if (ok) languages.push({ code, script: l.script, dir: l.dir });
  });
  const def = raw.defaultLanguage;
  if (!languages.some((l) => l.code === def)) add(file, 'defaultLanguage', `must be one of the listed languages (got ${JSON.stringify(def)})`);
  return { scripts, languages, defaultLanguage: typeof def === 'string' ? def : null };
}

// ------------------------------------------------------------------ files

/** Flat { key: value } of a ui.json, reporting structure problems. */
function flattenUi(raw, file, add) {
  const out = {};
  if (!isObj(raw)) {
    add(file, '', 'must be a JSON object of "key": "text" pairs');
    return out;
  }
  for (const [k, v] of Object.entries(raw)) {
    if (isComment(k)) continue;
    out[k] = v;
  }
  return out;
}

const LEVEL_FIELDS = { title: 'text', description: 'text', signs: 'map', shifts: 'map', questions: 'map', answers: 'map', facts: 'map' };
const WORLD_FIELDS = { name: 'text', description: 'text' };

/** Flat { "levels.<id>.title": value, … } of a levels.json, reporting structure problems. */
function flattenLevels(raw, file, add) {
  const out = {};
  if (!isObj(raw)) {
    add(file, '', 'must be a JSON object with "worlds" and "levels"');
    return out;
  }
  for (const k of Object.keys(raw)) if (!isComment(k) && k !== 'worlds' && k !== 'levels') add(file, k, 'unknown section (only "worlds" and "levels")');
  for (const [section, fields] of [
    ['worlds', WORLD_FIELDS],
    ['levels', LEVEL_FIELDS],
  ]) {
    const s = raw[section];
    if (s === undefined) continue;
    if (!isObj(s)) {
      add(file, section, 'must be an object keyed by id');
      continue;
    }
    for (const [id, entry] of Object.entries(s)) {
      if (isComment(id)) continue;
      const base = `${section}.${id}`;
      if (!ITEM_ID.test(id)) add(file, base, 'is not a valid id');
      if (!isObj(entry)) {
        add(file, base, 'must be an object');
        continue;
      }
      for (const [field, v] of Object.entries(entry)) {
        if (isComment(field)) continue;
        const kind = fields[field];
        const key = `${base}.${field}`;
        if (!kind) add(file, key, `unknown field (allowed: ${Object.keys(fields).join(', ')})`);
        else if (kind === 'text') out[key] = v;
        else if (!isObj(v)) add(file, key, 'must be an object of "id": "text" pairs');
        else for (const [sid, text] of Object.entries(v)) if (!isComment(sid)) out[`${key}.${sid}`] = text;
      }
    }
  }
  return out;
}

/** Flat { "<category>.<line id>": value } of a voice.json, reporting structure problems. */
function flattenVoice(raw, file, add) {
  const out = {};
  if (!isObj(raw)) {
    add(file, '', 'must be a JSON object of categories');
    return out;
  }
  for (const [cat, lines] of Object.entries(raw)) {
    if (isComment(cat)) continue;
    if (!isObj(lines)) {
      add(file, cat, 'must be an object of "line id": "text" pairs');
      continue;
    }
    for (const [id, text] of Object.entries(lines)) {
      if (isComment(id)) continue;
      if (!ITEM_ID.test(id)) add(file, `${cat}.${id}`, 'is not a valid line id');
      out[`${cat}.${id}`] = text;
    }
  }
  return out;
}

/** Flat { "<category>.<line id>": value } of a roast.json: roast categories only, ids that start with "roast-". */
function flattenRoast(raw, file, add) {
  const out = {};
  if (!isObj(raw)) {
    add(file, '', 'must be a JSON object of categories');
    return out;
  }
  for (const [cat, lines] of Object.entries(raw)) {
    if (isComment(cat)) continue;
    if (!ROAST_CATEGORIES.includes(cat)) {
      add(file, cat, `is not a Roast mode category (allowed: ${ROAST_CATEGORIES.join(', ')})`);
      continue;
    }
    if (!isObj(lines)) {
      add(file, cat, 'must be an object of "line id": "text" pairs');
      continue;
    }
    for (const [id, text] of Object.entries(lines)) {
      if (isComment(id)) continue;
      if (!ITEM_ID.test(id) || !id.startsWith('roast-')) add(file, `${cat}.${id}`, 'is not a valid roast line id (roast line ids start with "roast-")');
      out[`${cat}.${id}`] = text;
    }
  }
  return out;
}

/** Flat { "<category>.<line id>": value } of a host.json: host categories only, ids that start with "host-". */
function flattenHost(raw, file, add) {
  const out = {};
  if (!isObj(raw)) {
    add(file, '', 'must be a JSON object of categories');
    return out;
  }
  for (const [cat, lines] of Object.entries(raw)) {
    if (isComment(cat)) continue;
    if (!HOST_CATEGORIES.includes(cat)) {
      add(file, cat, `is not a quiz host category (allowed: ${HOST_CATEGORIES.join(', ')})`);
      continue;
    }
    if (!isObj(lines)) {
      add(file, cat, 'must be an object of "line id": "text" pairs');
      continue;
    }
    for (const [id, text] of Object.entries(lines)) {
      if (isComment(id)) continue;
      if (!ITEM_ID.test(id) || !id.startsWith('host-')) add(file, `${cat}.${id}`, 'is not a valid host line id (host line ids start with "host-")');
      out[`${cat}.${id}`] = text;
    }
  }
  return out;
}

const FLATTEN = { 'ui.json': flattenUi, 'levels.json': flattenLevels, 'voice.json': flattenVoice, 'roast.json': flattenRoast, 'host.json': flattenHost };
/** Roast and host lines share the voice limits: they appear in the same kind of speech bubble. */
const KIND = { 'ui.json': 'ui', 'levels.json': 'levels', 'voice.json': 'voice', 'roast.json': 'voice', 'host.json': 'voice' };

/**
 * Checks the locales folder `dir`. Returns every problem found (and per-file
 * counts for the summary); never throws for bad content.
 *
 * @param {{ dir?: string, language?: string | null }} [options]
 * @returns {{ problems: { file: string, key: string, message: string }[], summary: { code: string, file: string, strings: number, translated: number, total: number }[], languages: string[] }}
 */
export function checkLocales({ dir = HERE, language = null } = {}) {
  const problems = [];
  const add = (file, key, message) => problems.push({ file, key, message });
  const summary = [];

  // rules.json
  const rulesRead = readJson(join(dir, 'rules.json'));
  let rules = { limits: {}, keepInLatin: [] };
  if (rulesRead.error) add('rules.json', '', rulesRead.error);
  else {
    for (const p of rulesRead.problems) add('rules.json', '', p);
    const r = rulesRead.value;
    if (!isObj(r) || !isObj(r.limits)) add('rules.json', 'limits', 'must be an object');
    else {
      for (const kind of ['ui', 'levels', 'voice']) {
        const s = r.limits[kind];
        const valid = isObj(s) && Number.isInteger(s.default) && s.default > 0 && (s.keys === undefined || (isObj(s.keys) && Object.values(s.keys).every((n) => Number.isInteger(n) && n > 0)));
        if (!valid) add('rules.json', `limits.${kind}`, 'needs a positive whole "default" and "keys" of pattern: positive whole number');
      }
      if (!Array.isArray(r.keepInLatin) || !r.keepInLatin.every((w) => typeof w === 'string' && w.trim())) add('rules.json', 'keepInLatin', 'must be a list of words');
      rules = { limits: r.limits, keepInLatin: Array.isArray(r.keepInLatin) ? r.keepInLatin.filter((w) => typeof w === 'string' && w.trim()) : [] };
    }
  }

  // languages.json
  const regRead = readJson(join(dir, 'languages.json'));
  let registry = { scripts: {}, languages: [], defaultLanguage: null };
  if (regRead.error) add('languages.json', '', regRead.error);
  else {
    for (const p of regRead.problems) add('languages.json', '', p);
    registry = checkRegistry(regRead.value, add);
  }
  const codes = registry.languages.map((l) => l.code);
  const source = registry.defaultLanguage && codes.includes(registry.defaultLanguage) ? registry.defaultLanguage : 'en';

  // folders
  const folders = existsSync(dir)
    ? readdirSync(dir).filter((n) => !n.startsWith('.') && !n.startsWith('_') && statSync(join(dir, n)).isDirectory() && n !== 'node_modules')
    : [];
  for (const f of folders) if (!codes.includes(f)) add(`${f}/`, '', 'this folder is not a language listed in languages.json (add the language there, or rename the folder to its code)');
  if (language !== null && !codes.includes(language)) add('languages.json', '', `--language ${language}: no such language in languages.json`);

  // English (the source) first: every other language is compared against it.
  const english = {};
  const load = (code, file, optional = false) => {
    const path = join(dir, code, file);
    const rel = `${code}/${file}`;
    const report = language === null || language === code;
    const addIf = (f, k, m) => report && add(f, k, m);
    if (!existsSync(path)) {
      if (!optional) addIf(rel, '', `is missing (every language needs ${LANGUAGE_FILES.join(', ')})`);
      return null;
    }
    const r = readJson(path);
    if (r.error) {
      addIf(rel, '', r.error);
      return null;
    }
    for (const p of r.problems) addIf(rel, '', p);
    return { rel, flat: FLATTEN[file](r.value, rel, addIf), raw: r.value, addIf };
  };

  const isOptional = (file) => file === ROAST_FILE || file === HOST_FILE;
  const files = [...LANGUAGE_FILES, ROAST_FILE, HOST_FILE];
  for (const file of files) {
    const kind = KIND[file];
    const en = codes.includes(source) ? load(source, file, isOptional(file)) : null;
    english[file] = en?.flat ?? {};
    if (en) {
      for (const [k, v] of Object.entries(en.flat)) for (const p of stringProblems(v, { limit: limitFor(rules, kind, k) })) en.addIf(en.rel, k, p);
      if (file === 'levels.json' && !(typeof en.raw?.$comment === 'string' && /GENERATED/.test(en.raw.$comment))) en.addIf(en.rel, '$comment', 'must keep its "GENERATED …" note: this file is generated from the game\'s levels');
      summary.push({ code: source, file, strings: Object.keys(en.flat).length, translated: Object.keys(en.flat).length, total: Object.keys(en.flat).length });
    }
  }

  for (const l of registry.languages) {
    if (l.code === source) continue;
    if (language !== null && language !== l.code) continue;
    const script = registry.scripts[l.script];
    for (const file of files) {
      const kind = KIND[file];
      const got = load(l.code, file, isOptional(file));
      if (!got) continue;
      const ref = english[file];
      for (const [k, v] of Object.entries(got.flat)) {
        if (!(k in ref)) {
          add(got.rel, k, file === 'ui.json' ? `is not in ${source}/ui.json (check the spelling, or remove it)` : `is not in ${source}/${file} (unknown ${file === 'levels.json' ? 'world, level, sign, OOF SHIFT, quiz or answer id' : 'category or line id'})`);
          continue;
        }
        const ps = stringProblems(v, { limit: limitFor(rules, kind, k), english: ref[k] });
        for (const p of ps) add(got.rel, k, p);
        if (!ps.length && script && l.script !== 'latin' && !inScript(v, script.chars, rules.keepInLatin)) {
          add(got.rel, k, `should be written in the ${l.script} script (only ${rules.keepInLatin.join(', ')}, single key letters and numbers may stay in Latin letters)`);
        }
      }
      const missing = Object.keys(ref).filter((k) => !(k in got.flat));
      if (file === 'ui.json') for (const k of missing) add(got.rel, k, `is missing (English: ${JSON.stringify(ref[k])})`);
      // Roast: a category may be left out (the normal lines play), but one that is there must be complete.
      if (file === ROAST_FILE) {
        const started = new Set(Object.keys(got.flat).map((k) => k.slice(0, k.indexOf('.'))));
        for (const k of missing) if (started.has(k.slice(0, k.indexOf('.')))) add(got.rel, k, `is missing: this Roast mode category has some lines but not all (English: ${JSON.stringify(ref[k])})`);
      }
      summary.push({ code: l.code, file, strings: Object.keys(got.flat).length, translated: Object.keys(ref).length - missing.length, total: Object.keys(ref).length });
    }
  }
  return { problems, summary, languages: codes };
}

export function formatProblem(p) {
  return `${p.file}${p.key ? `  ${p.key}` : ''}: ${p.message}`;
}

function main(argv) {
  let language = null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') {
      console.log('Usage: node check.mjs [--language <code>]');
      return 0;
    }
    if (a === '--language' || a === '-l') language = argv[++i] ?? '';
    else if (a.startsWith('--language=')) language = a.slice('--language='.length);
    else {
      console.error(`Unknown option ${a}. Usage: node check.mjs [--language <code>]`);
      return 2;
    }
  }
  const { problems, summary } = checkLocales({ dir: HERE, language });
  console.log('OofStacle locale check');
  const byCode = new Map();
  for (const s of summary) byCode.set(s.code, [...(byCode.get(s.code) ?? []), s]);
  for (const [code, list] of byCode) {
    console.log(`  ${code.padEnd(6)} ${list.map((s) => `${s.file.replace('.json', '')} ${s.translated}/${s.total}`).join('   ')}`);
  }
  if (problems.length === 0) {
    console.log('All good: no problems found.');
    return 0;
  }
  console.log(`\n${problems.length} problem${problems.length === 1 ? '' : 's'}:`);
  for (const p of problems) console.log(`  ${formatProblem(p)}`);
  return 1;
}

/** True when this file is the script Node was started with (paths compared after resolving symlinks). */
function isMain() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMain()) process.exitCode = main(process.argv.slice(2));
