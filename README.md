# The Usual Suspect

[![make.fun](https://make.fun/badge/u-luna-dev-proud-cat-obvious-crime-scene-wordless-588862d8.svg)](https://make.fun/bounty/u-luna-dev-proud-cat-obvious-crime-scene-wordless-588862d8)
[![rank](https://make.fun/badge/u-luna-dev-proud-cat-obvious-crime-scene-wordless-588862d8/RizqiAlm/u-luna-dev-proud-cat-obvious-crime-scene-wordless-588862d8/rank.svg)](https://make.fun/bounty/u-luna-dev-proud-cat-obvious-crime-scene-wordless-588862d8)
[![reward](https://make.fun/badge/u-luna-dev-proud-cat-obvious-crime-scene-wordless-588862d8/RizqiAlm/u-luna-dev-proud-cat-obvious-crime-scene-wordless-588862d8/reward.svg)](https://make.fun/bounty/u-luna-dev-proud-cat-obvious-crime-scene-wordless-588862d8)

A wordless illustration for the [Proud Cat, Obvious Crime Scene](https://make.fun/bounty/u-luna-dev-proud-cat-obvious-crime-scene-wordless-588862d8) contest on make.fun.

A proud orange cat sits for its mugshot inside a chalk outline, against a teal wall of height-chart stripes. Around it, the evidence: an overturned coffee cup, a spreading puddle, a trail of wet pawprints walking away, plain yellow evidence markers, coffee soaked into one front paw and a drip on its chin. The cat — chin up, half-lidded, glancing sideways at the cup — has clearly done nothing wrong.

The picture is drawn entirely in code: `main.ts` renders the scene with a small deterministic signed-distance rasterizer (`paint.ts`, `scene.ts`) and writes a 1024×1024 PNG to `/output/entry.png`. No image model, no assets, no randomness — every run is byte-identical.

Run it with Node 22.18 or later:

```sh
MAKEFUN_OUTPUT_DIR=/output node main.ts
```

MIT licensed; see `LICENSE`.
