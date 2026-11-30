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
- `native/`: the Android app (Capacitor), its store draft and graphics

## Choices worth knowing

- Nothing a child taps can pause or stop a running timer; that takes a 3-second hold. Screen readers and switches, which can't hold, press twice instead.
- The warning is off by default. Numbers are off while it runs.
- The ending always comes to the front, even if the gate was left open. A chime that would be late is dropped.
- Setup links carry choices, never photos, and never turn sound on or off.

## Android app

`native/` wraps these same files. In the app only: the screen stays on while a timer runs, the back button can't leave a running timer, setup links point at the website, and there is no internet permission and no cloud backup. `native/scripts/build-www.mjs` swaps the few sentences that are only true of the website and stops if one has changed.

Needs Java 21 and the Android SDK (path in `native/android/local.properties`):

```bash
cd native && npm install && npm run sync
cd android && JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home ./gradlew assembleDebug bundleRelease
```

The bundle is signed only when `~/.android-keys/quiet-timer.properties` exists; keys and passwords stay outside the repo. Bump `versionCode` in `native/android/app/build.gradle` for each upload. App id: `com.northidaholabs.timer` (permanent once published). Checking by debugger holds the screen on, so check that part without one.

## Not done yet

- Not tried with children, or on a real phone, iPad, Chromebook or smartboard. Sounds checked by timing, not by ear.
- Two tabs open on the same running timer can both chime.
- The Android app has run only on an emulator (Android 16, WebView 133). Newer WebViews draw to the screen edges; check there. It may not ring in the background.
- The gate, palettes and animals are copied from the breathing pacer rather than shared.
- "Quiet timer" is a working name; no trademark search has been done.
