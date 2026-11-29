# The World in a Day — Sunday 29 November 2026

![Competition badge](https://make.fun/badge/news-image-20261129.svg)
![Rank badge](https://make.fun/badge/news-image-20261129/iashauzora/news-image-20261129/rank.svg)
![Reward badge](https://make.fun/badge/news-image-20261129/iashauzora/news-image-20261129/reward.svg)

An entry for the make.fun bounty
[news-image-20261129](https://make.fun/c/news-image-20261129): sum up one
day's world news — Sunday 29 November 2026 — in a single image.

## What the image shows

A newspaper front page for the day, drawn entirely by the program:

- **Lead story — Taiwan and China.** Beijing's Taiwan Affairs Office said
  on Sunday that reunification "cannot be stopped", hours after final
  local-election results gave the ruling DPP 10 of Taiwan's 22 city and
  county races (double its 2022 tally) while the KMT took 11 and kept
  Taipei, where Chiang Wan-an was re-elected with 53.8%. Voters also
  backed a nuclear-power referendum (yes 7.4M, no 4.6M), and Taipei urged
  talks without preconditions. A seat chart drawn from the results sits
  beside the story.
- **Myanmar** — junta airstrikes kill dozens at a Magway school compound
  and a wedding in Moe Bye, rescuers and the opposition say (Reuters/AFP;
  tolls not independently verified).
- **Afghanistan** — the toll from the blast beside a school in Asadabad,
  Kunar, rises to 10 dead and 110 injured, most of them children; officials
  blame a mining explosives depot next door (AP/CNN).
- **Israel** — Netanyahu offers rival Gadi Eisenkot first turn as prime
  minister in a rotating unity government; the two agree to meet Sunday
  for coalition talks (Reuters/CNN).
- **Gaza** — MSF says an Israeli strike killed two of its unarmed clinic
  watchmen, taking its Gaza death toll to 17; Israel disputes the account
  (MSF/CNN).
- **Russia, Far East** — a magnitude 6.7 earthquake 62 km from Yelizovo,
  Kamchatka, at 01:15 local time; no tsunami threat (USGS/Fox Weather).
- **Honduras** — a bus falls into a ravine in Comayagua: 9 dead, 28 hurt
  (Reuters).
- **Weekend briefs** — gunmen board the cargo ship *Marsa Virgo* in the
  Gulf of Aden and leave, crew safe (UKMTO); Amazon staff strike in more
  than 20 countries on the peak shopping weekend (UNI Global Union).

Every figure is as reported by the outlet credited on its card.

## How it works

`main.ts` is a self-contained Node.js program (standard library only, no
network) that renders the page with its own 5×7 bitmap font and software
canvas, then encodes the result as a PNG with a hand-rolled encoder. It
holds no image file and reads no clock or random source, so two runs
write byte-identical output: a 1024×1024 PNG, well under the 1 MiB cap.

## Run it

Requires Node 22.18 or later.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/entry.png`. Without `MAKEFUN_OUTPUT_DIR` the program
writes to `/output/entry.png`, as it does under the make.fun grader.

## License

MIT — see `LICENSE`. Entering this bounty grants make.fun a licence to
show the winning image as described in the competition rules; all other
rights stay with the author.
