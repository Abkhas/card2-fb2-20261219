# STEAM & CHILLI — a night-market dumpling-stall duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card2-fb2-20261219/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card2-fb2-20261219/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**STEAM & CHILLI** is an original browser card duel on a bright night-market table. Every card has two
ends: your steam end and her chilli end. Lay a card on the shared lazy Susan and it counts for you —
then spin the plate and every end flips, so the same card now counts for Auntie Bao. Three lanes each
print their own counter pair (CHILLI BEATS STEAM, SESAME BEATS PLUM, PLUM BEATS LANTERN), lanterns fall
each dawn to pay broth, and the peddler's order prices three options: **STEAL**, **PAY** or **REFUSE**.

**EVERY CARD HAS TWO ENDS: YOUR STEAM END AND HER CHILLI END. SPIN THE LAZY SUSAN AND THEY SWAP.**

- 144 cards (12 recipes × 12 folds), 5 suits drawn as colour **and** shape (steam, chilli, sesame, plum, lantern),
  12 stallholders, 36 orders, 24 condiments.
- One duel: 3 lanes, a two-ended plate, printed chain arithmetic (`6 + 3 + 1 + CHAIN +6 = 16`), broth costs,
  lanternfall, GUARD, SPIN once a turn, and a rival who shows her NEXT and THEN card face-up.
- A 12-stall campaign with a 1-of-3 condiment draft after every win. The bot wins **12/12 stalls on seeds 1–5**.
- Static files only: `game/index.html` opens in desktop Chrome with no build step and no network request.

## Play locally

```bash
node serve.ts --port 8137
# open http://localhost:8137
```

Click a card, then a lane (or the plate) to play it. **S** spins the plate, **G** guards a lane,
**1–3** pick an order, **Space** ends the turn, **H** hints, **U** undoes, **P** pauses.

## Verify

```bash
node tools/verify.mjs          # real counts, rule checks, seed-1 campaign
node tools/verify.mjs --seeds  # the bot's 12/12 campaign on seeds 1-5
node tools/playtest.mjs        # click-through of a whole duel in Chromium
node tools/shoot.mjs           # the four screenshots from shots.json
```

## Screenshots

`shots.json` lists the four 1024x640 states rendered by the game itself: the cover (a live table
mid-decision with a lifted card and a snap ghost), the title, a victory with its condiment draft, and
a defeat with the damage that ended it.
