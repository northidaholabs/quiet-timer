# Google Play listing: Quiet Timer for Kids

Draft, 29 November 2026. Paste each block into Play Console.

## Store text

**App name** (limit 30)

```
Quiet Timer for Kids
```

**Short description** (limit 80)

```
A picture timer. An animal walks to what comes next. Nothing collected.
```

**Full description** (limit 4,000)

```
A picture timer for kids, built with autistic children in mind.

An animal walks along stepping stones to a picture of what comes next, so a child can see how much time is left without reading a clock. When it gets there, the picture fills the screen and the animal smiles. No points, no streaks, nothing to unlock.

FOR KIDS
• Six animals to pick from: frog, cat, puffer fish, penguin, bunny and a one-eyed monster
• Each animal makes its own noise at the end
• A picture of what comes next, always in view
• Nothing to read

FOR GROWN-UPS
• Countdown: 30 seconds to 60 minutes
• Waiting: for when you don't know how long. Nothing counts down, so nothing is promised
• Taking turns: two pictures, one for each child
• Use your own photo for what comes next
• A quiet look: a drink goes down, with a soft chime or no sound
• A child's tap can't pause or stop a running timer. That takes a 3-second hold
• The screen stays on while the timer runs

PRIVATE BY DESIGN
No accounts, no ads, no tracking, no in-app purchases. The app has no internet permission at all. Settings and any photo you add stay on the phone.

GOOD TO KNOW
Keep the timer on screen. It may not ring while the phone is locked or another app is open. The time itself stays right.

Made by North Idaho Labs in Moscow, Idaho.
```

**Release notes for 1.0**

```
First release.
```

## Graphics (all in this folder)

| Asset | File | Size |
|---|---|---|
| App icon | `icon-512.png` | 512 x 512 |
| Feature graphic | `feature-graphic.png` | 1024 x 500 |
| Phone screenshots, in this order | `screenshots/1-start.png` to `6-grownups.png` | 1080 x 2400 |

Screenshots: 1 start, 2 the penguin halfway, 3 finished, 4 taking turns, 5 the quiet look, 6 the grown-ups screen. Taken in a browser at phone size from the website's files, so there's no Android status bar.

## Store settings

- **App or game:** App. **Free or paid:** Jim decides (Google Play never lets a free app become paid later).
- **Category:** Parenting or Education.
- **Contact email:** required and shown publicly. Use a project address, not a personal one.
- **Website:** https://timer.northidaholabs.com/
- **Privacy policy:** `https://timer.northidaholabs.com/privacy.html` (covers the website and the app). The app's own copy is `native/privacy-app.html`.

## Policy forms

- **App access:** everything works without signing in. **Ads:** none.
- **Content rating:** "All other app types", no to everything.
- **Target audience:** 5 and under, 6 to 8, 9 to 12 (Families policy applies).
- **Data safety:** no data collected or shared.
- **Health apps:** not a health app.

## Before production

- The name hasn't had a trademark search.
- The app id `com.northidaholabs.timer` is permanent once uploaded.
- A new personal developer account must run a closed test with at least 12 testers for 14 days in a row first. An organization account skips this.
- Upload `native/android/app/build/outputs/bundle/release/app-release.aab` once it is signed.
