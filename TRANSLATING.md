# Translating OofStacle: string groups and context

This page tells you **where each string appears in the game** and **how long it
may be**, so you can translate a whole file without playing the game first.
Lengths are user-perceived characters (a letter with its vowel signs and marks
counts once) and come from `rules.json`. Read [CONTRIBUTING.md](CONTRIBUTING.md)
first for how to edit and submit.

The game canvas is a wide screen of 960 × 540 points. Most text is drawn in a
rounded, friendly font and shrinks a little when it is too wide, but text that
is far too long becomes tiny, so stay within the limits.

## levels.json

The English source is `en/levels.json` (generated from the levels: never edit
it). Your file has the same shape; translate any part of it, and anything you
leave out shows in English.

```json
{
  "worlds": {
    "world-1": { "name": "…", "description": "…" }
  },
  "levels": {
    "world-1-level-01": {
      "title": "…",
      "description": "…",
      "signs":  { "walk-jump": "…", "easy-right": "…" },
      "shifts": { "door-runs": "…" }
    }
  }
}
```

Copy the ids (`world-1`, `world-1-level-01`, `walk-jump`, …) exactly from
English. Only the text after the colon is translated.

| Key | Where it appears | Limit |
| --- | --- | --- |
| `worlds.<id>.name` | The world tabs at the top of the level select screen, and "<world> cleared!" on the level-complete screen. A tab is about 150 points wide. | 24 |
| `worlds.<id>.description` | One line under the level cards when a world tab is selected. | 80 |
| `levels.<id>.title` | Level cards (two short lines), the in-game title pill at the top, the intro card when a level starts, the pause screen and "Next up: …" in the main menu. Titles are puns; translate the joke, not the words. | 40 |
| `levels.<id>.description` | The intro card at the start of a level (about five short lines) and the info line on the level select screen. It hints at the level's trick without spoiling it. | 200 |
| `levels.<id>.signs.<id>` | A small wooden sign standing in the level, about 70 points wide: two very short lines. Arrows such as → and ↑ point at real things in the level; keep them. | 18 |
| `levels.<id>.shifts.<id>` | A banner across the top of the screen when an OOF SHIFT happens (the level suddenly changes). Keep "OOF SHIFT!" as it is at the start. | 60 |

## voice.json

Short exclamations Pip says when something happens. They appear in a speech
bubble above Pip (about 210 points wide, two lines at most) while a cartoon
"babble" sound plays; later they may be recorded. The categories and line ids
come from `en/voice.json`. These are **not** literal translations: write what a
speaker of your language would naturally blurt out in that moment. Any subset
of the English line ids is fine; each category should have at least two lines.

| Category | When Pip says it | Limit |
| --- | --- | --- |
| `death` | Right after dying. | 48 |
| `trap-surprise` | A trap springs out of nowhere. | 48 |
| `falling` | Falling into a pit. | 48 |
| `repeated-deaths` | Dying again and again (five or more in a row). | 48 |
| `level-complete` | Reaching the exit. | 48 |
| `oof-shift` | An OOF SHIFT just changed the level. | 48 |
| `difficult-jump` | Landing a hard jump. | 48 |

## ui.json

Every key of `en/ui.json` must be translated (same keys, same `{placeholders}`).

| Keys | Where they appear | Limit |
| --- | --- | --- |
| `game.title` | The product name. Keep **OofStacle** in Latin letters. | 80 |
| `game.tagline` | Under the logo on the main menu and in the page header. | 80 |
| `game.death`, `game.levelComplete`, `game.restart`, `game.pause` | General words kept for completeness; `game.death` is the last-resort death message. | 80 |
| `menu.play`, `menu.levelSelect`, `menu.settings`, `menu.howToPlay` | The big main-menu buttons. | 16 |
| `menu.cleared`, `menu.nextUp`, `menu.allClear` | Progress line on the main menu. | 80 |
| `menu.deathsChip` | A small badge with the total number of deaths (usually just `{count}`). | 10 |
| `menu.version` | The tiny version label, e.g. "v0.1.0". | 16 |
| `menu.quip.*` | Rotating one-line jokes at the bottom of the main menu (`{count}` = total deaths). | 60 |
| `common.*` | Small shared words: On / Off switches, Back, Loading…. | 16 |
| `levelSelect.*` | The level select screen: title, locked hints, empty-world message, progress. | 24 for the title, 80 otherwise |
| `settings.*` | Settings screen row labels and buttons (`settings.hint` is the one-line note at the bottom). | 24 (hint: 60) |
| `howto.*` | The How to Play screen: section titles, key names on keycaps (`howto.key.*`, 10), the short labels on the touch diagram (`howto.jumpShort`, 10), and four one-line rules (`howto.beat.*`, 48). | 80 unless noted |
| `hud.*` | The in-game bar: `hud.levelTag` is "world-level" (like "1-3"); `hud.touch*` are the names of the on-screen touch buttons. | 16 |
| `pause.resume`, `pause.restart`, `pause.levelSelect`, `pause.settings`, `pause.mainMenu` | Pause screen buttons. | 20 |
| `pause.title`, `pause.quip.*` | Pause screen title and its rotating one-line joke. | 80 / 60 |
| `complete.next`, `complete.replay`, `complete.levelSelect` | Level-complete buttons. | 20 |
| `complete.deathsLabel`, `complete.timeLabel` | Tiny labels under the big numbers. | 12 |
| `complete.newBest`, `complete.firstClear`, `complete.bestTime` | Badges next to the time. | 18 / 18 / 24 |
| `complete.quip.*` | One line about how many deaths it took (`{count}`). | 60 |
| `complete.worldCleared`, `complete.nextWorld`, `complete.comingSoon`, `complete.lastForNow` | The band at the bottom after the last level of a world (`{world}` = a world name). | 80 |
| `checkpoint.reached`, `oofshift.warning` | Short pop-up words in the level. Keep "OOF SHIFT!" as it is. | 20 |
| `death.*` | The message that pops up when Pip dies, grouped by cause (`spikes`, `lava`, `fell`, …), plus `first` (first death), `streak` (many in a row) and `many` (milestones; `{count}` = deaths). One line, big letters. | 60 |
| `error.*` | Shown only if a level fails to load. `error.back` is a button. | 80 (button: 20) |
| `orientation.*` | Phone held upright: "turn your device" overlay; `orientation.dismiss` is a button. | 80 (button: 20) |
| `page.*` | The web page around the game: the fullscreen button and its tooltip, and the small "Ad" label over an advert slot. | 24 |
| `debug.*` | Developer tools, hidden from players. Translate if you like; key letters (B, I, M, …) stay as they are. | 24 (`debug.help`: 160) |

## Tips

- Search the English file for a key to see the source text, then translate.
- Keep punctuation natural for your language (Arabic question mark ؟, Hindi
  full stop ।, Bangla দাঁড়ি ।).
- Numbers are put in by the game in your language's digits (from
  `languages.json`); do not write digits for placeholders yourself.
- Right-to-left languages: just write the text naturally; the game sets the
  direction from the text itself, including mixed words such as "OofStacle".
