# Quiet timer

A picture timer for young kids, built with autistic children in mind. It shows how much time is left and what comes next. Static files, no build step, no accounts, nothing collected.

Live at https://timer.northidaholabs.com. Pushing to `main` publishes it (GitHub Pages).

Two looks: **Fun**, the default (an animal walks along stepping stones to what comes next, with its noise and stars at the end) and **Quiet** (a drink goes down, soft chime). Three kinds: countdown, waiting (no known length, so nothing counts down) and taking turns.

## Run and test

```bash
python3 -m http.server 5193
```

```bash
node --test
```

With the server running, the full browser test (needs Google Chrome on a Mac, about two minutes):

```bash
node tools/e2e.mjs
```

## Files

- `clock.js`: the timing core. Works from an end time, so it stays right through sleep, reloads and hidden tabs. Tested in `test/`.
- `pictures.js`: built-in pictures, the animals, and the family's own photos (kept in this device's IndexedDB)
- `sound.js`: chime, animal noises and the fun ending, made on the device
- `app.js`, `index.html`, `styles.css`: the screens, the press-and-hold gate and settings
- `sw.js`: offline copy. On each release bump `CACHE` and every `?v=` (in `sw.js`, `index.html` and `app.js`) together.
- `guide.html`, `privacy.html`: for parents, teachers and schools

## Choices worth knowing

- Nothing a child taps can pause or stop a running timer; that takes a 3-second hold. Screen readers and switches, which can't hold, press twice instead.
- The warning is off by default. Numbers are off while it runs.
- The ending always comes to the front, even if the gate was left open. A chime that would be late is dropped.
- Setup links carry choices, never photos, and never turn sound on or off.

## Not done yet

- Not tried with children, or on a real phone, iPad, Chromebook or smartboard. Sounds checked by timing, not by ear.
- Two tabs open on the same running timer can both chime.
- No Android app yet. The gate, palettes and animals are copied from the breathing pacer rather than shared.
- "Quiet timer" is a working name; no trademark search has been done.
