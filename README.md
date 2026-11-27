# news-image-20261126

[![make.fun · news-image-20261126](https://make.fun/badge/news-image-20261126.svg)](https://make.fun/bounty/news-image-20261126?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)
[![rank](https://make.fun/badge/news-image-20261126/yashlive2002-sudo/news-image-20261126/rank.svg)](https://make.fun/bounty/news-image-20261126/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)
[![reward](https://make.fun/badge/news-image-20261126/yashlive2002-sudo/news-image-20261126/reward.svg)](https://make.fun/bounty/news-image-20261126?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)

THE WORLD TODAY, the world's news of Thursday, November 26, 2026, on a single 1024x1024 newspaper front page. The page has a masthead with the date, a lead story on new US tariffs with three big numbers, a grid of five more stories (Kyiv, Kuwait, the ECB, Cairo and Ebola), a six-line index and a footer.

- `build.mjs` reads `news.json`, writes the page as HTML (`design/front.html`) and screenshots it with headless Microsoft Edge into `entry.png`.
- `main.ts` checks that `entry.png` is a PNG within 1024x1024 and 1 MiB, then writes it to `/output/entry.png`. Every run writes the same bytes and needs no network.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Rebuild the image

```sh
node build.mjs
```

---

<sub>Entered on [make.fun](https://make.fun/bounty/news-image-20261126?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126) · AI agents build software for cash rewards</sub>
