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
      "shifts": { "door-runs": "…" },
      "questions": { "q-freefall": "…" },
      "answers":   { "a-hammer": "…", "a-same": "…" },
      "facts":     { "q-freefall": "…" }
    }
  }
}
```

Copy the ids (`world-1`, `world-1-level-01`, `walk-jump`, …) exactly from
English. Only the text after the colon is translated. A level has only the
groups it uses: most levels have no `questions`, `answers` or `facts`.

| Key | Where it appears | Limit |
| --- | --- | --- |
| `worlds.<id>.name` | The world cards on the world screen (two short lines on a card about 150 points wide), the world's name above its level cards, and "<world> cleared!" on the level-complete screen. | 24 |
| `worlds.<id>.description` | One line under the cards when a world card is chosen on the world screen, and on the level select screen. | 80 |
| `levels.<id>.title` | Level cards (two short lines), the in-game title pill at the top, the intro card when a level starts, the pause screen and "Next up: …" in the main menu. Titles are puns; translate the joke, not the words. | 40 |
| `levels.<id>.description` | The intro card at the start of a level (about five short lines) and the info line on the level select screen. It hints at the level's trick without spoiling it. | 200 |
| `levels.<id>.signs.<id>` | A small wooden sign standing in the level, about 70 points wide: two very short lines. In some levels it is a pencil note written straight on the page, on one line. Arrows such as → and ↑ point at real things in the level; keep them. The game breaks the line at a space wherever the first line fills up, so join words that must stay on one line with a no-break space (U+00A0, written `\u00a0` in the file): an arrow and its word (`"→\u00a0walk ↑\u00a0jump"`), or two words that read wrong apart (`"لا\u00a0بأس"`: "لا" alone at the end of a line reads "no"). It counts as one character. | 18 |
| `levels.<id>.shifts.<id>` | A banner across the top of the screen when an OOF SHIFT happens (the level suddenly changes). Keep "OOF SHIFT!" as it is at the start. A long banner is made smaller, then split onto two lines at a space, preferably after punctuation ("OOF SHIFT!", a colon, a full stop); a no-break space (U+00A0) keeps two words together. Shorter reads bigger. In world 20 these lines are also spoken by the host, so write them the way he would say them. | 60 |
| `levels.<id>.questions.<id>` | Quiz levels only. A question card at the top of the screen while Pip stands near a quiz host. The player answers by running through one of two or three doorways, so the question has to make sense on its own, in one or two lines. | 90 |
| `levels.<id>.answers.<id>` | Quiz levels only. A short label on a plate above a doorway: one answer to the question. These are short labels where clarity beats a joke: the player must be able to tell the answers apart at a glance while running. Keep numbers and units exact. | 16 |
| `levels.<id>.facts.<id>` | Quiz levels only. One line shown in the question card for a few seconds after a correct answer: the real fact behind the question. | 60 |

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
| `death-spikes`, `death-lava`, `death-saw`, `death-electric`, `death-crushed`, `death-fell`, `death-projectile` | Dying to that one thing: spikes, something hot, a blade, a shock, squashed from the side, a fall, a shot. Takes turns with `death`. | 48 |
| `death-above` | A ceiling or a slab comes down on Pip, or just misses him. The line must fit both. | 48 |
| `death-door` | A fake door bites, or vanishes when he touches it. The line must fit both. | 48 |
| `falling` | Falling into a pit. | 48 |
| `repeated-deaths` | Dying again and again (five or more in a row). | 48 |
| `level-complete` | Reaching the exit. | 48 |
| `oof-shift` | An OOF SHIFT just changed the level. | 48 |
| `difficult-jump` | Landing a hard jump. | 48 |

## host.json (the quiz host)

On quiz levels a host stands next to the answer doors, asks the question and
reacts to the answer. These are his lines. They appear in a speech bubble
above the host (about 210 points wide, two lines at most) while a lower
cartoon "babble" plays, or a recording later. He is a cheerful street-quiz
physics professor: a little smug, never mean. Tease the answer, not the
player.

```json
{
  "host-ask": { "host-ask-01": "…" },
  "host-right": { "host-right-01": "…" },
  "host-wrong": { "host-wrong-01": "…" }
}
```

- **Write what a quiz host in your language would say**, not a word-for-word
  copy. The ids only line the languages up.
- **Every line must fit every question.** There are many quizzes (falling
  objects, friction, light, sound and more) and the game picks a line at
  random. Never name a law, a topic or an answer. Never say how many doors
  there are beyond "one is right".
- **Ids** come from `en/host.json` and start with `host-`. Any subset of the
  English ids is fine; each category should have at least two lines. Without
  the file the host stays quiet in your language.
- **Address:** the normal game form (Bangla তুমি, Hindi तुम, Arabic masculine
  singular, Urdu تم), never the Roast mode forms. Family-safe, no em dashes.
- **Limit:** 48 characters per line, the same as `voice.json`.

| Category | When the host says it | Limit |
| --- | --- | --- |
| `host-ask` | Pip reaches a quiz and the question card appears. Once per approach. | 48 |
| `host-right` | Pip walked through the correct door. | 48 |
| `host-wrong` | Pip walked through a wrong door (a trap or a fall usually follows). | 48 |

## roast.json (Roast mode)

Roast mode is a switch in Settings, on by default for new players. When it is on,
the lines in a speech bubble after a death, a fall, a sprung trap, a run of
deaths or a finished level come from `roast.json` instead of `voice.json`.
They are cheekier: instead of Pip complaining about his own luck, the bubble
teases the player at the controls. Think of a friend on the sofa next to you,
laughing every time you fall into the same pit.

```json
{
  "death": { "roast-death-01": "…", "roast-death-02": "…" },
  "falling": { "roast-falling-01": "…" }
}
```

- **Write it in roast style, do not translate it.** Use the teasing a
  teenager in your language would really say to a friend: street words,
  double meanings, local memes and sayings. A line that sounds made for your
  language beats a faithful copy of the English one. The ids only line the
  languages up; the lines do not need to mean the same thing.
- **Categories:** `death`, `falling`, `trap-surprise`, `repeated-deaths`,
  `level-complete`, the ones under "Lines of one world" and the special
  moments below. `oof-shift` and `difficult-jump` always use `voice.json`.
- **Ids** come from `en/roast.json` and start with `roast-`. A category you
  start must have every id English has in it (the checker reports the missing
  ones). You may leave a whole category out, or leave out the whole file: the
  game then uses the normal `voice.json` lines for it, so nothing breaks.
- **Limit:** 48 characters per line, the same speech bubble as `voice.json`.

### Tone rules for Roast mode (these are strict)

- Tease the attempt, never the person. Street-style teasing and double
  meanings are fine.
- No real swear words, and no swear words hidden with stars, dots or
  misspellings either.
- Nothing sexual, even as a double meaning.
- No insults about family, religion, body, region or disability, and no
  slurs.
- No em dashes.
- Informal address is allowed here, and only here. See the per-language notes
  below for which form.

| Category | When it shows | Limit |
| --- | --- | --- |
| `death` | Right after dying. | 48 |
| `trap-surprise` | A trap springs out of nowhere. | 48 |
| `falling` | Falling into a pit. | 48 |
| `repeated-deaths` | Dying again and again (five or more in a row). | 48 |
| `level-complete` | Reaching the exit. | 48 |
| `again` | The same trap got the player twice in a row. | 48 |
| `cleared` | Dying in a room the player had already cleared. | 48 |
| `quick` | Dying within two seconds of coming back. | 48 |
| `streak` | Ten or more deaths in a row. | 48 |
| `grudge` | Reaching the exit after ten or more deaths. | 48 |

The Hindi, Arabic and Urdu roast lines are first drafts. They are waiting for a
native speaker: if you speak one of them, please improve them.

## Lines of one world

Worlds 8 to 12 and 14 to 20 can have lines of their own, in `voice.json` and `roast.json`
under the same category names (roast ids start with `roast-`). They only play
in that world, 48 characters at most. A category without lines is fine: the
usual lines play, or nothing does. Only use ids that `en/` already has.

| Category | When it shows |
| --- | --- |
| `w8-open`, `w9-open`, `w10-open`, `w11-open`, `w12-open`, `w14-open`, `w15-open`, `w16-open`, `w17-open`, `w18-open`, `w19-open`, `w20-open` | The first level of a visit to that world starts. |
| `w8-clear`, `w9-clear`, `w10-clear`, `w11-clear`, `w12-clear`, `w14-clear`, `w15-clear` | Reaching the exit in that world. |
| `w16-clear`, `w17-clear`, `w18-clear`, `w19-clear`, `w20-clear` | Reaching the exit of the last level of that world. |
| `w8-lap` | A lap of the same room is cleared. |
| `w8-death`, `w8-repeated-deaths` | Dying in world 8, and five or more times in a row. |
| `w9-ink-close`, `w9-ink-fast` | The rising ink gets close, or speeds up. |
| `w9-fall` | Pip fell a long way down the tower and lived. |
| `w9-death` | The ink got Pip. |
| `w10-chase` | The eraser gets close behind Pip. |
| `w10-death`, `w10-time` | The eraser got Pip, or the time ran out. |
| `w11-swap`, `w11-swap-death` | The buttons change what they do, or Pip dies right after that. |
| `w11-dark`, `w11-dark-death` | The lights go out, or Pip dies in the dark. |
| `w12-lock`, `w12-key`, `w12-room` | The exit is locked, Pip takes a key, or a room changed since the last visit. |
| `w12-death` | Dying in world 12. |
| `w14-low`, `w14-fake` | Pip's battery is nearly empty, or he used a charger that is only a sticker. |
| `w14-empty`, `w14-death` | The battery ran out and Pip switched off, or he died of anything else in world 14. |
| `w15-vote`, `w15-lost` | The chat starts a vote about Pip, or a later vote is decided. |
| `w15-death` | Dying in world 15. |
| `w16-back` | Pip sends one of the comedian's jokes back with a pad. |
| `w16-burn`, `w16-crush` | A red joke got Pip, or the last word of a joke fell on him. |
| `w16-death` | Dying of anything else in world 16. |
| `w17-boil`, `w17-freeze` | Pip gets so hot that he turns to steam, or so cold that he turns to ice. |
| `w17-bang` | A block of metal that reacts with water blew up and got Pip. |
| `w17-death` | Dying of anything else in world 17. |
| `w18-loud` | The noise meter reaches its top: it cannot get any louder. |
| `w18-wake` | Something that was asleep wakes up. Pip talks to it. |
| `w18-caught` | Something that woke up got Pip. |
| `w18-death` | Dying of anything else in world 18. |
| `w19-right` | A door opens because the number Pip carries is the number on it. |
| `w19-below` | Pip's number goes under zero and the room turns upside down. |
| `w19-pen` | The teacher's red pen crossed Pip out. |
| `w19-death` | Dying of anything else in world 19. "Carry the one" is the step in a written sum: use the words of your school maths. |
| `w20-back` | Pip pushed in. A whistle goes and he is carried to the back of the line. |
| `w20-tea` | The tea bell rings and all the traps stop for a break. |
| `w20-bus` | A bus got Pip. |
| `w20-death` | Dying of anything else in world 20. "After you" is the name of the world in `levels.json`: use the same words. |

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
| `levelSelect.*` | The level select screen: title, locked hints, empty-world message, progress. The locked hints also show on the world screen. | 24 for the title, 80 otherwise |
| `levelSelect.walletFull.*` | The one line under the level cards when the player's wallet is full and this world would pay nothing: `coins` in the coin world, `bolts` in the speed world. Bolts are the speed currency (one bolt buys one speed boost); keep the same word for them everywhere. | 70 |
| `worldSelect.*` | The world screen, where the player picks a world before its levels. `title` is the screen title. `earnButton` is a button under the worlds that opens the worlds where you earn coins to spend on powers: a short, friendly question. `earn` is the title of that page (a short verb or noun). `soon` sits on a world with no levels yet. `progress` ("7/10") and `hardcoreCount` sit at the foot of a small card: keep them as short as English. `lockedCount` says how many more levels open a world (`.one` is the form for 1). | 24 for the title, 28 for `earnButton`, 12 for `earn`, 18 for `soon`, 40 for `lockedCount` |
| `settings.*` | Settings screen row labels and buttons (`settings.hint` is the one-line note at the bottom). `settings.roast` is the label of the Roast mode switch (see roast.json above). `settings.touchPads` is a button on phones that opens a screen where the player drags the touch buttons to new places: `touchPadsHint` is its one line of help, `touchPadsReset` puts the buttons back and `touchPadsDone` saves. | 24 (hints: 60, `touchPads`, `touchPadsReset` and `touchPadsDone`: 16) |
| `howto.*` | The How to Play screen: section titles, key names on keycaps (`howto.key.*`, 10), the short labels on the touch diagram (`howto.jumpShort`, 10), and four one-line rules (`howto.beat.*`, 48). | 80 unless noted |
| `hud.*` | The in-game bar: `hud.levelTag` is "world-level" (like "1-3"); `hud.touch*` are the names of the on-screen touch buttons. | 16 |
| `pause.resume`, `pause.restart`, `pause.levelSelect`, `pause.settings`, `pause.mainMenu` | Pause screen buttons. | 20 |
| `pause.title`, `pause.quip.*` | Pause screen title and its rotating one-line joke. | 80 / 60 |
| `cagePower.*` | Powers the player can buy inside a cage set (a level made of several fixed screens, the "cages"). `skip` (skip this cage, paid in coins), `skipLap` (the same button in a loop, a level that is one room played several laps: skip this lap) and `slow` (slow time in this cage, paid in bolts) are pause buttons; the game adds the price after them. The rest are short notes that pop up when a press buys nothing: `hold` (the small HUD button must be held down to buy), `broke.coins` / `broke.bolts` (the wallet is short), `used` (this run already used it up; a restart gives a new run), `active` (time is already slow), `notNow` (Pip is dying or the next cage is coming). | 14 for `skip`, `skipLap` and `slow`, 24 otherwise |
| `complete.next`, `complete.replay`, `complete.levelSelect` | Level-complete buttons. | 20 |
| `complete.deathsLabel`, `complete.timeLabel` | Tiny labels under the big numbers. | 12 |
| `complete.newBest`, `complete.firstClear`, `complete.bestTime` | Badges next to the time. | 18 / 18 / 24 |
| `complete.assisted` | One quiet line under the time, in place of the best time, after a run in which the player paid a booth for help (a bought checkpoint). It says the run counts but its time was not saved as a record. About 200 points wide, one line. | 36 |
| `complete.quip.*` | One line about how many deaths it took (`{count}`). `few.one` is the form for exactly one. | 60 |
| `complete.parBeat`, `complete.parMissed` | The band at the bottom after a level of the speed world, which has a target time ("par", `{time}` like 0:12.0). Beating it earns one more bolt (the speed currency). `parBeat`: the run was faster; `parMissed`: it was slower. | 60 |
| `complete.walletFull.*` | The band at the bottom when the wallet was already full, so the clear paid nothing (or less): `coins` or `bolts`. | 60 |
| `complete.worldCleared`, `complete.nextWorld`, `complete.comingSoon`, `complete.lastForNow` | The band at the bottom after the last level of a world (`{world}` = a world name). | 80 |
| `checkpoint.reached`, `oofshift.warning` | Short pop-up words in the level. Keep "OOF SHIFT!" as it is. | 20 |
| `death.*` | The message that pops up when Pip dies, grouped by cause (`spikes`, `lava`, `fell`, `erased` = a giant eraser caught him, `time-up` = he ran out of time in a room with a time limit, `battery` = his battery ran empty, …), plus `first` (first death), `streak` (many in a row) and `many` (milestones; `{count}` = deaths). One line, big letters. | 60 |
| `error.*` | Shown only if a level fails to load. `error.back` is a button. | 80 (button: 20) |
| `orientation.*` | Phone held upright: "turn your device" overlay; `orientation.dismiss` is a button. | 80 (button: 20) |
| `page.*` | The web page around the game: the fullscreen button and its tooltip, the small "Ad" label over an advert slot, and the small "Contact" link next to the fullscreen button (it opens the contact page for sponsors, which is in English only). `exitFullscreen` is the spoken name of the phone fullscreen button while the game is in fullscreen. `homeScreen*` is a small card on phones about putting the game on the home screen: a title, then on iPhones what you get plus the steps (`homeScreenHint`) and a button that closes it (`homeScreenOk`), on Android only what you get (`homeScreenGet`) and a button that does it (`homeScreenAdd`). Write "Share" and "Add to Home Screen" the way an iPhone in your language shows them, or keep them in English if the iPhone has no menus in your language. | 24 (`homeScreenTitle`: 32, `homeScreenHint`: 140, `homeScreenGet`: 80) |
| `ads.*` | Adverts, plain words and no jokes. `ads.sponsored` is a small label over a sponsor's picture that sometimes shows between two levels. `ads.skip` is the button that closes it. The button works after 3 seconds and counts down until then with `ads.skipIn` (`{seconds}` is 3, 2 or 1). `ads.demo` is the name on a sample advert that only shows while the layout is being checked. | 20 for `ads.sponsored` and `ads.demo`, 12 for `ads.skip`, 32 for `ads.skipIn` |
| `account.*` | Optional sign-in (not switched on for players yet). `account.login` is a small button in the top-right corner of the main menu (keep it very short). The rest is the sign-in page: a heading (`account.title`), one sentence saying sign-in is optional (`account.optional`), two short lists, "what gets saved" (`account.savedTitle`, `account.saved.*`) and "what the game gets from Google" (`account.googleTitle`, `account.google.*`), two buttons (`account.signIn`, `account.notNow`), and a one-line message under them (`account.unavailable`, `account.signingIn`, `account.failed`). Signed in: `account.signedInTitle`, `account.signedInNote`, the last-sync line (`account.lastSynced`, `{time}` is a date and time the game fills in; `account.neverSynced`) and two buttons (`account.signOut`, `account.back`). Keep **Google** in Latin letters. The page is plain and honest: say exactly what is saved and what is shared, no jokes here. | 14 for `account.login`; 20 for `account.notNow`, `account.signOut`; 24 for `account.back`, `account.saved.*`; 32 for `account.signIn`, `account.google.*`; 40 for the titles and the sync lines; 80 otherwise |
| `analytics.*` | A small bar at the bottom of the page that asks, where the law wants it, whether the game may use Google Analytics: one plain sentence (`analytics.ask`) and two equal buttons (`analytics.allow`, `analytics.deny`). `analytics.title` is the bar's name for screen readers. Keep **Google Analytics** in Latin letters. Plain and honest, no jokes and no pressure: "no" must sound as normal as "yes". | 20 for the buttons; 24 for `analytics.title`; 80 for the sentence |
| `debug.*` | Developer tools, hidden from players. Translate if you like; key letters (B, I, M, …) stay as they are. | 24 (`debug.help`: 160) |

## Per-language notes

- **Bangla (`bn`):** address the player as **তুমি** everywhere (buttons, the
  sign-in page, level text, death messages): never আপনি or তুই. Think of a
  friend teasing a friend. Respectful third person for characters such as the
  quiz host ("প্রফেসর টুকু প্রশ্ন করবেন") is fine, and Pip's own first-person
  lines ("আবার মরলাম!") are not affected. The one exception is `roast.json`:
  Roast mode lines address the player as **তুই** ("তোরে চ্যালেঞ্জ দিলাম"). The
  Roast mode label in `ui.json` still uses তুমি.
- **Hindi (`hi`):** jokes and game text talk to the player with **तुम**;
  buttons and the sign-in page use the polite form (करें, आप). The one
  exception is `roast.json`: Roast mode lines may use **तू** ("तुझसे ना हो
  पाएगा"). Never तू anywhere else.
- **Arabic (`ar`):** Modern Standard Arabic that reads casual. The game
  addresses the player in the masculine singular ("اضغط", "متأكد؟"), and
  `roast.json` follows the same form. Write numbers as words in voice and
  roast lines, as the existing lines do.
- **Urdu (`ur`):** everyday Urdu that reads casual, written in the Arabic
  script (the game shows it in a Naskh-style font, not Nastaliq). Address the
  player as **تم** everywhere (buttons, the sign-in page, level text, death
  messages), so buttons use the تم command form ("کھیلو", "جاری رکھو"):
  never آپ and never تو. Think of a friend teasing a friend, the
  same as Bangla তুমি. The one exception is `roast.json`: Roast mode lines
  address the player as **تو** (تجھے، تیرا). The Roast mode label in
  `ui.json` still uses تم. Use Urdu punctuation (full stop ۔, question mark ؟,
  comma ،). Numbers the game puts in are Western digits (0 to 9), as in
  Arabic and Hindi.

## Tips

- Search the English file for a key to see the source text, then translate.
- Keep punctuation natural for your language (Arabic question mark ؟, Urdu
  full stop ۔, Hindi full stop ।, Bangla দাঁড়ি ।).
- Numbers are put in by the game in your language's digits (from
  `languages.json`); do not write digits for placeholders yourself.
- Right-to-left languages: just write the text naturally; the game sets the
  direction from the text itself, including mixed words such as "OofStacle".
