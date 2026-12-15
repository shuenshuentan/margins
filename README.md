# Margins

A phone-first study app for CPA Australia, built to live on the iPhone home screen.
Module 1 of Strategic Management Accounting is loaded; more modules get added as the notes are built.

## What's in it

- **Learner check** (3 min): 5 preference questions, 4 tiny lessons (draw / say / write / do), then 4 recall questions. Recall counts double, so the result is based on what actually stuck.
- **Post-it deck**: flashcards in the same colour key as the paper post-its (yellow = definitions, pink = lists, green = exam moves, blue = section tabs).
- **Sequences**: tap the steps into order (strategy cycle, Alpha's control loop, responsibility centres, PLC, business cycle).
- **BCG sorter**: place products in the matrix, with the high-share-on-the-left trap built in.
- **Number drills**: Alpha shortfall, Basel basis points, Ferguson Plarre payback.
- **Exam index**: type the words a question uses, get the textbook page.

Progress is saved on the phone only (localStorage).

## Put it on your iPhone

1. Turn on GitHub Pages: repo **Settings → Pages → Deploy from branch → `main` / root**.
2. Open the Pages URL in **Safari** on the iPhone.
3. Tap **Share → Add to Home Screen**. It opens full-screen like an app and works offline after the first visit.

## Design notes

Inspired by Alright Studio: one grotesk typeface (Inter Tight), big grey statement headlines with the key words in black, a thin sticky bar that names what you're looking at, lots of white space, and one loud moment: the red typewriter wordmark. Handwriting (Caveat) appears only as margin notes, like notes in a textbook.

## Files

- `index.html`: the whole app (content, styles, logic)
- `manifest.webmanifest`, `icon-*.png`: home-screen app settings and icon
- `sw.js`: offline cache
