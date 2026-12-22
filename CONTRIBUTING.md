# Contributing to OofStacle translations

Thank you for helping! This guide is written for translators. You do not need
to be a programmer. The game code is not in this repository: only its words.

- [The files and how they look](#the-files-and-how-they-look)
- [Fix a string in the GitHub web editor](#fix-a-string-in-the-github-web-editor)
- [Add a new language](#add-a-new-language)
- [Tone: how OofStacle talks](#tone-how-oofstacle-talks)
- [Rules the checker enforces](#rules-the-checker-enforces)
- [How review works](#how-review-works)

## The files and how they look

Each language has a folder named after its language code (`bn` = Bangla,
`hi` = Hindi, `ar` = Arabic, `ur` = Urdu, …) with three files, plus one optional file:

| File | What it contains | Context |
| --- | --- | --- |
| `ui.json` | Menus, buttons, settings, the pause and level-complete screens, death messages, help text | Each key says where it is used: `pause.resume` is the Resume button of the pause screen. |
| `levels.json` | World names and descriptions, level titles and descriptions, signs inside levels, OOF SHIFT banners, quiz questions, answer labels and facts | Grouped by world id and level id. `signs` and `shifts` are keyed by the sign's or banner's id inside that level; `questions` and `facts` by the quiz's id, `answers` by the answer's id. |
| `voice.json` | Short exclamations Pip says (in a speech bubble) when something happens | Grouped by moment: `death`, `trap-surprise`, `falling`, `repeated-deaths`, `level-complete`, `oof-shift`, `difficult-jump`. |
| `host.json` (optional) | What the quiz host says on quiz levels (in a speech bubble above him) | Grouped by moment: `host-ask`, `host-right`, `host-wrong`. See [TRANSLATING.md](TRANSLATING.md#hostjson-the-quiz-host). |
| `roast.json` (optional) | Cheekier lines that tease the player, used instead of `voice.json` when the player switches on Roast mode in Settings | Grouped by moment: `death`, `trap-surprise`, `falling`, `repeated-deaths`, `level-complete`. It has its own tone rules: read [TRANSLATING.md](TRANSLATING.md#roastjson-roast-mode) first. |

[TRANSLATING.md](TRANSLATING.md) lists every group of strings with where it
appears on screen and how long it may be.

A file is a list of `"key": "text"` pairs:

```json
{
  "menu.play": "খেলুন",
  "menu.cleared": "{done}/{total} পার"
}
```

- **Only change the text on the right.** Never change the key on the left.
- Text goes between straight double quotes `"…"`. To use a double quote inside
  the text, write `\"`; better, use the quotation marks of your language
  (“…”, «…», „…“).
- Words in curly braces, like `{count}` or `{title}`, are **placeholders**: the
  game puts a number or a name there. Copy them exactly as they are in English
  (you can move them to wherever they belong in your sentence).
- Pairs are separated by commas; there is **no comma after the last pair**.
- A key that starts with `$` (like `"$comment"`) is a note for people; the game ignores it.
- English is the source. `en/levels.json` is generated from the game's levels:
  do not edit it.

## Fix a string in the GitHub web editor

1. Open the file on GitHub, for example `bn/ui.json`.
2. Press **Ctrl+F** (or **⌘+F** on a Mac) and search for the text you want to
   change, or for its key.
3. Click the **pencil icon** ("Edit this file") at the top right of the file.
   GitHub makes your own copy ("fork") of the repository if you need one.
4. Change only the text between the quotes on the right side.
5. Scroll down to **Commit changes…**, write a short description such as
   "bn: fix the Resume button", choose **Create a new branch … and start a pull
   request**, and confirm.
6. On the next page, click **Create pull request**. Fill in the short checklist.
7. Wait a minute for the automatic check. A green tick means it passed. A red
   cross means the checker found a problem: click **Details** to see the file,
   key and what is wrong, then edit the file again in your branch (the pull
   request updates by itself).

To change several strings, do them all in the same edit, or keep editing the
same branch: one pull request per topic is easiest to review.

## Add a new language

Open a [New language issue](../../issues/new/choose) first, so nobody does the
same work twice and the maintainers can prepare fonts if needed.

### What a language needs

1. **An entry in `languages.json`** under `"languages"`:

   ```json
   { "code": "pt-BR", "englishName": "Portuguese (Brazil)", "nativeName": "Português", "dir": "ltr", "script": "latin", "digits": "0123456789" }
   ```

   - `code`: the language code ([BCP 47](https://www.w3.org/International/articles/language-tags/)): lowercase letters, optionally a region such as `-BR`. It is also the folder name.
   - `nativeName`: the language's name **in the language itself**. It appears in the Settings language list.
   - `dir`: `"ltr"` (left to right) or `"rtl"` (right to left, like Arabic or Hebrew).
   - `script`: the writing system, one of the ids under `"scripts"` (see below).
   - `digits`: the ten digits 0 to 9 as your language writes them in the game. Most languages use `"0123456789"`; Bangla uses `"০১২৩৪৫৬৭৮৯"`.

2. **A folder named after the code** with three files:
   - `ui.json`: copy `en/ui.json` and translate every value. It must have exactly the same keys.
   - `levels.json`: start with `{ "worlds": {}, "levels": {} }` and add translations from `en/levels.json` (any part of it; untranslated parts show in English).
   - `voice.json`: start with `{}` and add lines from `en/voice.json` (same categories and line ids; you may translate freely to sound natural).
   - `host.json` is optional. Without it, the quiz host stays quiet in your language.
   - `roast.json` is optional. Without it, Roast mode simply uses the normal lines in your language. See [TRANSLATING.md](TRANSLATING.md#roastjson-roast-mode) if you want to write them.

3. Run the checker (or let the pull request run it) until it says "All good".

### What a script is, and when the maintainers must help

A **script** is a writing system: Latin (English, Portuguese), Bengali (Bangla),
Devanagari (Hindi), Arabic, Cyrillic, Tamil, and so on. Each script needs a
font that has its letters. The `"scripts"` section of `languages.json` lists,
for each script, the range of Unicode characters it uses, its text direction,
a sample word, the font names and some small spacing numbers.

- **If your language uses a script that is already listed** (for example a
  new Latin-script language), you only add the language entry and the folder.
  That is all.
- **If your language needs a new script**, add the language and the folder as
  above and say so in the pull request. The maintainers then add the script
  entry and a matching font to the game (the game only uses free fonts under the
  SIL Open Font License, bundled with the game, never loaded from the internet).
  Until then, the checker will report the unknown script; that is expected.

## Tone: how OofStacle talks

OofStacle is **playful and mischievous**. The game teases the player the way a
friend would after watching them fall into the same pit for the tenth time.

- **Short.** Most strings sit in buttons, signs and small bubbles. Shorter is
  almost always funnier and always fits better.
- **Playful, never cruel.** Laugh *with* the player. Tease the attempt, not the
  person.
- **No profanity, no slurs, no insults about anyone's identity, body or
  ability.** No references to real people, brands, politics or religion.
- **Natural over literal.** A joke that works in your language beats a perfect
  translation of an English pun. Keep the meaning of instructions (buttons,
  help text) exact; for jokes, keep the spirit.
- **Consistent words.** Use one word for "level", one for "death" and so on,
  everywhere. Keep **OofStacle** and **OOF SHIFT** as they are (the product
  name and the name of a game event); you may transliterate "Pip".
- **Kind to everyone.** Use gender-neutral wording where your language allows it.

Roast mode (`roast.json`) is the one place that teases harder. It is opt-in
and has its own, stricter list of what is and is not allowed: see
[TRANSLATING.md](TRANSLATING.md#roastjson-roast-mode).

## Rules the checker enforces

The checker (`check.mjs`) runs on every pull request. It reports each problem
with the file and the key. It checks that:

- every file is valid JSON, without duplicated keys;
- `languages.json` is complete and well formed, every language in it has its
  three files, and every language folder is listed in it;
- `ui.json` has exactly the same keys as `en/ui.json`;
- `levels.json` and `voice.json` only use keys that exist in English;
- `roast.json`, when a language has it, only uses categories and line ids that
  exist in `en/roast.json`, and a category you started has every line id that
  English has in it (a category you left out is fine);
- `host.json`, when a language has it, only uses the three host categories and
  line ids that exist in `en/host.json`;
- `{placeholders}` are exactly the same as in English;
- no string is empty, and none is longer than its limit (see below);
- there are no HTML tags, links, line breaks, tabs or invisible
  direction-override characters (normal direction marks are fine);
- the text is written in your language's script. Only the words in
  `rules.json` → `"keepInLatin"` (such as "OofStacle", "OOF SHIFT", "Esc"),
  single key letters (like "F") and numbers may stay in Latin letters.

### Length limits

Limits are counted in user-perceived characters: a letter together with its
vowel signs and marks counts as one. They live in `rules.json` and were chosen
from the real layout of each place in the game (the width of a button, a sign
board, a speech bubble) with some room to spare. [TRANSLATING.md](TRANSLATING.md)
gives the limit for each group. The game also shrinks text a little to fit, but
very long text becomes hard to read, so the limit is a hard stop.

## How review works

1. The automatic check must be green.
2. A maintainer, ideally with a fluent speaker of the language, reads the
   change: meaning, tone, consistency with the rest of the language, and that
   nothing is offensive.
3. For bigger changes, the maintainers look at the strings in the game to make
   sure they fit and read well.
4. Reviewers may suggest edits in the pull request. Once approved, it is merged
   and appears in the next release of the game.

Please be patient and kind with each other. Reviewers are volunteers too.

## Licence

**Licence: to be decided by the maintainer before this repo is made public.**
