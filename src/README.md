# Behind the tapes

The [profile](../README.md) uses five self-contained SVGs. The cassettes spin, the sky twinkles, and small screens get larger lettering. The animations respect reduced motion. The red panda skyline in [bhaktapur.png](../docs/art/bhaktapur.png) came from OpenAI image generation. The pixel lettering, tape shells, controls and animation live in this folder.

## How Side B works

[Rooftops of Bhaktapur](https://sagarchaulagai.github.io/sagarchaulagai/) uses a snapshot of [my public contribution calendar](https://github.com/sagarchaulagai) from December 21, 2025 through December 19, 2026. Each string in [score.json](../docs/score.json) holds one week of daily counts, Sunday first. Those 52 weeks contain 107 contributions. There are no account tokens, API calls to GitHub or scheduled updates.

Each week takes two beats at 84 BPM. Sunday through Saturday each get a sixteenth note, with one more sixteenth left open. A zero leaves space. Counts of one through seven pick successively higher notes on a D major pentatonic scale. The bell plays those notes over a separate electric piano, bass, lead and drum arrangement. The player reads the same score to move the playhead.

## Rebuild

Run these commands from the repository root with Node.js and FFmpeg installed. The music script replaces the MP3 and the art scripts regenerate the SVGs.

```sh
node src/cover.mjs
node src/tapes.mjs
node src/music.mjs
node src/track.mjs
```

GitHub Pages serves the player directly from `docs/`. To preview it locally, serve that folder over HTTP so the browser can load the score.
