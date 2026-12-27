<h1 align="center">
  <img src=".github/logo.png" width="96" height="96" alt="OofStacle icon: Pip, the game's character, smiling"><br>
  OofStacle
</h1>

<p align="center">
  Jump. Die. Laugh. Repeat.<br>
  The translations of a rage platformer that runs in the web browser.
</p>

<p align="center">
  <a href="https://oofstacle.com">Play</a> ·
  <a href="CONTRIBUTING.md">Contribute</a> ·
  <a href="TRANSLATING.md">Translating guide</a> ·
  <a href="#sponsorship-and-contact">Sponsor</a>
</p>

**OofStacle** is a small rage platformer that runs in the web browser: you guide
Pip through levels where the floor lies, doors bite and nothing is what it seems.
You die a lot, the game makes fun of you a little, and you try again.

This repository holds **all the words in the game**, in every language: menus
and buttons, level names and descriptions, the little signs inside levels, the
banners that pop up, and the lines Pip says out loud. It contains **text only**.
The game code is **not** in this repository.

You can help by fixing a translation, improving a funny line, or adding a whole
new language. No programming is needed: everything here is plain text in
[JSON](https://www.json.org) files, and you can edit it in your browser.

- **Want to help?** Read [CONTRIBUTING.md](CONTRIBUTING.md) (step by step, with the GitHub web editor).
- **Translating a whole file?** [TRANSLATING.md](TRANSLATING.md) explains where every group of strings appears in the game and how long it may be.
- **Found a problem in the game?** [Open an issue](../../issues/new/choose).

## What is in here

```
languages.json     the list of languages and writing systems (scripts)
rules.json         length limits for each kind of string, and the few words that stay in Latin letters
check.mjs          a checker that finds mistakes (runs automatically on every pull request)
package.json       lets you run the checker with `npm run check` (installs nothing)
en/                English, the source language
  ui.json          menus, buttons, messages
  levels.json      world names, level titles and descriptions, signs, OOF SHIFT banners, quizzes (generated, see below)
  voice.json       what Pip says (shown in a speech bubble)
  roast.json       cheekier lines for Roast mode, on by default for new players (optional)
  host.json        what the quiz host says on quiz levels (optional)
bn/  hi/  ar/  ur/  Bangla, Hindi, Arabic, Urdu: the same files
```

## How the game uses these files

- The game includes this repository as it is, at build time. Nothing is
  downloaded from anywhere while you play.
- **English is the source.** Every other language translates the English files.
  If a string is missing in a language, the game shows the English one instead,
  so a partial translation is fine and safe.
- `en/levels.json` is **generated** from the game's levels by the maintainers.
  Please do not edit it; if the English text of a level should change, open an
  issue. Translate *from* it into `<your language>/levels.json`.
- Every string is shown as **plain text**. Formatting, HTML and links are not
  possible, and the checker rejects them.
- The game checks every file again when it loads it. A broken file can never
  crash the game: it simply falls back to English.

## Checking your changes

Every pull request runs the checker automatically and shows a green tick or a
red cross with a list of problems (file, key and what is wrong).

If you have [Node.js](https://nodejs.org) 18 or newer on your computer, you can
run it yourself from this folder:

```
node check.mjs                  # all languages
node check.mjs --language bn    # only Bangla
```

## Sponsorship and contact

OofStacle is free to play. If you would like to sponsor the game (an advert beside the
game, a sponsored world or level, or something we have not thought of), get in touch:

- **X (fastest):** [@obydulx](https://x.com/obydulx)
- **Email:** [b2b@oofstacle.com](mailto:b2b@oofstacle.com)
- **More:** [oofstacle.com/contact](https://oofstacle.com/contact)

For a problem in the game or in a translation, please [open an issue](../../issues/new/choose) instead.

## Licence

**Licence: to be decided by the maintainer before this repo is made public.**
