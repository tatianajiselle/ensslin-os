# ensslin/os

A retro computer personal site: a terminal you can type into, floppy disks that run commands, a speaker, and a hand-drawn Bay Area skyline with a Caltrain. Live at [tatianaensslin.com](https://tatianaensslin.com).

Plain JavaScript and CSS, bundled with [Vite](https://vite.dev), tested with [Playwright](https://playwright.dev), served by [Caddy](https://caddyserver.com).

## Run it

```sh
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with live reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve `dist/` locally |
| `npm test` | Build, then run the browser tests |

The first `npm test` needs a browser: `npx playwright install chromium`.

## Layout

```
index.html          page markup and the "read instead" version
src/
  main.js           creates the player, the scene and the terminal
  audio/            the speaker: audio files when present, else the built-in synth
  scene/            the canvas window: skyline, bridge, crown sign, freeway, Caltrain, bird, desk
  terminal/         the terminal, its commands, keyboard and floppy disks
    commands/       profile, music, system and easter-egg commands
  lib/              reduced motion, storage, random numbers, analytics
  styles/           one file per part of the page, imported in order by main.css
public/             copied into dist/ as is
  img/
deploy/Caddyfile    production server config
scripts/deploy.sh   build and upload
tests/              Playwright tests
```

## Local-only files

These are gitignored and live in `public/` on the author's machine. The site works without them.

| File | Without it |
| --- | --- |
| `public/tracks.js` | The speaker plays the built-in synth tracks |
| `public/audio/` | Audio files listed in `tracks.js` |
| `public/key.js` | In production, Caddy generates `/key.js` from `SOUNDSHARK_KEY` |
| `public/img/Tatiana.Ensslin.Resume.pdf` | The resume link 404s |

`tracks.js` sets `window.TRACKS` to a list of `{ title, artist, bpm, offset, gain, src }`. `bpm` and `offset` (seconds to the first beat) sync the spinning record and speaker to the music.

## Deploy

```sh
DEPLOY_HOST=deploy@your-server scripts/deploy.sh
```

This builds the site, uploads `dist/` and the Caddyfile to `/var/www/ensslin-os` (override with `DEPLOY_ROOT`), and reloads Caddy. The server imports that Caddyfile and sets `SITE_ADDRESS`, `SITE_ROOT` and `SOUNDSHARK_KEY` in Caddy's environment.

Files under `/assets/` have content hashes in their names and are cached for a year. Everything else is revalidated on each visit.
