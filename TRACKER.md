## 29 December 2026 · Codex · Task 3936 · Keep keyboard focus on the front photo

The published phone layout lost focus after one arrow press. Replaced v3.2 with the approved v3.3 from dimau-platform-standard (blob 10d30a5), changed the script URL for cached browsers and added repeated keyboard checks at 390 and 1440. In the guide layout the desktop deck shrank to zero width. Reserve both columns while loading, use the same section order as the live guide and fill the photo column. Existing photo links and header stay intact. Chrome at 390, 1024 and 1440 passed keyboard, photos and touch or drag. Hosted verification is pending.

## 2026-12-29 - Claude - The top bar stays low, also on a phone held sideways
- The bar stays in place while the page scrolls. In the studio it was 205px high at every size (a phone held sideways is 320 to 390px), and the helper sat on Menu there so it could not be pressed. On Films and Practise it was 105 to 153px. Volau's shared script gives Menu a row of its own.
- Now it is one row, 61px, on phones held sideways, tablets and computers, and two rows, 109px, on an upright phone, on all four pages. Every link, the music badge and Menu are still there. Where the links do not all fit they slide sideways and fade at the edge.
- Also mended: on the front page 641 to 720px wide Menu lay over the last links; at 320px wide Menu's list started off the screen; in the studio on a computer the video preview went under the bar.
- `sere-still.css` holds the new heights. **`?v=20261229-bar`** is the studio's one version now.
- Tried on the real address with these files put in, in Chrome from 320 to 1440 wide; the heights also in Safari's engine. Not tried on a real phone. Risk: low.

## 2026-12-29 - Claude - Lyric videos can have a moving sea behind the words
- In the studio, right under the preview: **Behind the words**, with Plain colour (as before, still the starting choice), Moving sea by day and Moving sea by night. The waves rise where the song is loud, light glints as sounds begin, and the sun or moon crosses the sky from the first second to the last. It shows in the preview and is in the saved video, in all three shapes. A project file keeps the choice; an older one opens with the plain colour.
- `moving-sea.js` is Music Studio's drawing (its pull request 80) with one mend: on a device without a usable graphics chip the sun at the start and end is no longer grey. `sea-scene.js` joins it to this studio and listens to the song on the device. Both are fetched only when a sea is chosen; nothing is sent. If they do not come, the plain colour stays and the page says so.
- **One version for all of it:** `?v=20261229-sea` in `studio.html`, `studio.js` and `sea-scene.js` must change together (`tests/sea-scene.test.mjs` fails otherwise).
- With a sea, every word has a dark edge and a soft shadow. Without one, the video is drawn as before.
- Tried in Chrome from 320 to 1440 wide, with two finished videos; in Safari's engine the sea was drawn, but songs cannot play there in our test machine. Not tried on a real phone. Risk: medium.

## 2026-12-28 - Claude - The helper is always the headphones
Donovan said yes. The cartoon turtle, bird, lantern, dove, robot, ray and seed are gone from the helper, with the setting that chose them. Anyone who had picked one gets the headphones; where the helper sits, its side and calm motion are kept. Only Sere's copy of `dimau-companion.js` changed.

## 2026-12-28 - Claude - The helper button shows real-looking headphones
Donovan said yes. The purple cartoon face with headphones is replaced by a picture of headphones made in Blender: `sere-headphones-20261228.webp`, how it is made in `docs/HEADPHONES.md`. It sits on a pale disc so that it shows on dark photos. Same place, size, dragging, chat and settings, on all four pages. If the picture cannot be fetched, plain drawn headphones show. The other characters a visitor can choose in the helper's settings are still drawings. `dimau-companion.js` now differs from the shared copy in this one place. Test: `tests/companion-headphones.test.mjs`. Not tried on a real phone. Risk: low.

## 28 December 2026 · Codex · Open Sere Music Studio from the library and lyric editor

Connect the existing Sere library and transcription editor to the music workspace in a separate tab. Preserve private drafts, music rights and the existing frame policy. All 64 local tests passed with local asset assembly and navigation checks on both pages at 320, 390, 768 and 1440 pixels.

## 2026-12-27 - Claude - Sere opens when addresses outside it do not answer
- One bar of signal: an address is neither answered nor refused. Google's letters (a style file) stood in the way of everything, so Sere stayed empty for as long as it took. After 3 seconds the page now goes on in the device's own letters, and Google's are put in when they come.
- Scripts from other addresses held back our own when written with `defer` before them, as those run in order. They are `async` now, or stand after every script of ours. **Keep it so for any new one**; `tests/weak-signal.test.mjs` fails otherwise.
- On the front page the drawn guide starts with our own scripts, not at DOMContentLoaded: that also waits for the visit counter Cloudflare adds to the live page. If Volau's guide does not come, its room goes after 8 seconds once nothing arrives any more (`sere-still.js`).
- All four pages. Tried in Chrome with every outside address silent, at 320, 390 and 1440: drawn after about 3 seconds; before, still empty after 9. With signal the pages look the same as before.
- Sere keeps no copy on the phone, so when Sere's own address does not answer it still cannot open.
- **iPhones (same day, after the Red Team):** Safari's engine draws nothing while any style file for the screen is on its way, also one put in later. So the copy put back after 3 seconds goes in as a style file for print, and is switched to the screen once it has come. Tried in Safari's engine (WebKitGTK 2.52) and Chrome with every outside address silent, and with Google's letters 5 seconds late: drawn after about 3 seconds, and the letters still come. Not tried on a real iPhone. Keep `media='print'` in `fontWait`; the test fails without it.

## 2026-12-27 - Claude - No code runs from public library sites
Owner approved on 27 Dec 2026 (Dimau Bati follow-up). `cdn.jsdelivr.net` is off the list in `cloudflare/_headers`. The speech listener in `transcribe-worker.js` is ours now. It comes from Volau's shared copy (`volau.dimau-fintech.com/shared-code/`, made by `scripts/build-shared-code.mjs` in the volau repo). The speech model itself (data, not code) still comes from Hugging Face. To add an outside library, keep an exact version on a Dimau site; do not add a public library site back to the list. Tried in a real browser at 1440 and 390 wide with the new rules on: nothing refused.

## 2026-12-27 - Claude - Only named places may run code on the page
Owner approved on 27 Dec 2026, after the Dimau Bati check. The page rules in `cloudflare/_headers` now list where scripts may come from; the browser refuses any other. Who may frame the page is unchanged. Tried on the live site at 390 and 1440 wide before merging: nothing refused. **A script from a new address must be added to that list or it will not run.**

## 2026-12-26 - Claude - Easier to find on Google
- Owner approved. The front page now tells search engines the app's name, what it does and who runs it (a small block in the page head). Nothing on the screen changed.
- The block names the company as Dimau Group (Dimau Group Pte Limited, dimaugroup.com), the same as the foot of the page. It first said Dimau Fintech. A test holds it there.
- Films, Practise and the studio gave search engines an address ending in `.html`, which only forwards. They now give the address that opens, the same one as in `sitemap.xml`.
- `tests/search-details.test.mjs` keeps the block, the page heads and the sitemap in step.

## 2026-12-22 - Codex - Browser icon (Ops 3852)
- Added /favicon.ico from the existing icon-192.png after Chrome returned 404 at desktop and phone widths.
- Red team (Claude, 23 Dec): cached for a day like the other pictures; `tests/favicon.test.mjs` checks the file and the published copy.

## 2026-12-24 - Claude - Home page holds still while it loads (Ops 4138)
- Owner: "fix the jumps on the other apps too". The page jumped as it loaded: the photo deck, its dots and Volau's guide were added above the songbook after the first paint, the header changed height (music badge 48px to 44px, and a new row for the app switcher on phones), and the choir photo and featured song only appeared when `app.js` ran. Layout shift on the live site before: 0.38 at 390x844, 0.77 at 1440x900.
- New `sere-still.css` (in the head, home page only) holds the room: the empty deck takes the height `dimau-deck.js` will give it (the same sum in CSS), with room under it for the dots and the guide (the guide's height measured at each width where its words wrap differently: MEASURE AGAIN if the guide changes). New `sere-still.js` lets the room go once the page has loaded if the deck or guide cannot come; the stylesheet lets go by itself after 20 seconds; with scripts off the block is left out.
- `style.css` and `app.js`: the songbook is laid out as it will be until `app.js` has decided (`data-ready` on the featured song button), so the photo no longer pops in. Cache tags `style.css?v=20261224-still`, `app.js?v=20261224-still`. No words, pictures, links or song words changed.
- `tests/still.test.mjs` runs the deck script's own `sizeDeck` against the CSS sum at 216 window sizes, and checks 32 heights measured in Chrome.

## 2026-12-22 - Claude - Top deck: the big size
- Shared `dimau-deck.js` v3.2 from the master (dimau-platform-standard). The front photo fills most of the first screen on phones and computers, and its title grows with it. Swiping, tapping a photo and everything below are unchanged. Cache tag `?v=20261222-deck32`.

## 2026-12-21 - Claude - Top deck: tap any photo to open its own page
- Shared `dimau-deck.js` refreshed from the master (dimau-platform-standard #70): side photos open their own link; swipes never open; one 4:3 size. Cache tag `?v=20261221-deck31-open3`.

## 2026-12-21 - Claude - Top deck: one size and one slower swipe speed in every app (owner: "Slow down the swipability of all the top deck images... same speed, same size")
- Shared `dimau-deck.js` v3.1 (master: dimau-platform-standard/shell/dimau-deck.js), byte copy here, `?v=20261221-deck31`. Swipe glide about twice as slow; one swipe moves one photo. Size fixed by the deck (4:3, 420px desktop / 296px phone) and set inline, so local CSS and `ratio` no longer change it.

## 2026-12-20 — Home page goes full width, looks only (Claude)

Ops task 3513 (owner: the sites "look like an amateur built this"; same recipe as the batch 1 front pages). New `sere-front.css`, loaded only by index.html after style.css and scoped to `body.sere-home`, so Films, Practise and the studio do not change.
- Full width with one gutter (`--g`), so every section shares the same edges; bigger Discover deck (still first, `dimau-deck.js` untouched, sized via `--w`); the choir photo is larger and whole (2:1, no crop) with the search, filters and counts beside it on screens 900px and wider; larger section headings with a rule under them; card grids fill the row; support box on the same edges. Page scaled with `zoom` 1.2 at 1800px+ and 1.45 at 2300px+.
- No words, pictures, links, buttons or order changed. No song words added.
- **Checks.** `node --test tests/*.test.mjs` 31 pass; Chrome at 375, 1440 and 2555px with no sideways scroll or page errors; deck swipes; search hides the photo and fills the width as before.

## 2026-12-15 — Discover deck v3.0: Google Arts & Culture smooth physics (Antigravity)

- Updated shared `dimau-deck.js` to byte-identical v3.0 (blob `0ecbda0`): 60/120fps critically-damped spring swipe engine, GPU-only rendering (zero `filter: brightness()` repaints), Google Arts & Culture scale curve and `#202124` depth veil, 5-card symmetric fan, desktop hover-to-front and 1s active zoom.

## 2026-12-15 — Top pictures (Claude)

- 2026-12-15 — Claude — **All-apps picture row removed** (owner: "I only want the apps own main swipable images at the top, not of all apps"). Only this app's own pictures stay at the top. Do not bring the row back.

## 2026-12-15 — All-apps picture row first; words on the choir photo

Claude, Ops task 3258 (owner 15 Dec 2026: "the first row of swipable cards should be all about what and how all my products help Fijians", "All text should be on images", "do the same on all my other app sites" -> "Yes, all 29"). Home now starts with the shared all-Dimau-apps picture row (`<div data-dimau-apps-row data-current="sere">` + `https://dimaugroup.com/apps-row.js`, generated in dimau-group; 31 photo cards starting at Sere's own, "Waiting for Reserve Bank authorisation" on the four money apps), directly above Sere's own Discover deck (kept). "Fijian songbook" and the featured song now sit on the choir photo (dark fade along the bottom, photo at its own 2:1 shape, object-fit contain); on phones the words sit on a dark panel right under the photo; while searching the photo hides and the title stays. No CSP on this site, so nothing to loosen. Test: tests/apps-row.test.mjs.

## 2026-12-08 — Shared Dimau Group footer

Claude, Ops task 2410 (owner standard 8 Dec 2026: the same Dimau Group footer on every site). Home, Practise and Studio load `https://volau.dimau-fintech.com/dimau-consistency.js`, which draws the standard footer (36 px logo + "Dimau Group", centred, linking to dimau-fintech.com). The home-made 20 px endorsement spans ("Dimau Group" / "Part of Dimau") are gone; each footer keeps its Sere line as plain text. Practise and Studio do not load Pulse, so their tag has `data-no-pulse` (no floating pill). Test added to tests/menu-connect-pulse.test.mjs.

## 2026-12-06 — Connect and Pulse alerts in the header nav

Claude, Ops task 2274 (owner ask 6 Dec 2026, fleet sweep: "move all connect and pulse alert buttons into the app menu"). Sere has no menu, so both went into the existing header nav, styled like its links (44px tall). Home: "Connect" and "Pulse alerts"; Practise: "Connect" (it does not load Pulse). Connect script tags have `data-trigger-only="true"` (no round launcher), the Pulse tag `data-menu="true"` (no floating pill); the Pulse item shows a red count while alerts are live. style.css `?v=20261206-menu`. Test: tests/menu-connect-pulse.test.mjs.

## 2026-12-01 — Search by meaning ("Close in meaning")

Claude, Ops task 1738 (Donovan: "set up embeddings for sere too"; same design as the museum, PR 994, and Lawa, PR 13). Under the word results the song library now shows **Close in meaning**: up to 8 songs whose title, labels or words are close to what was typed, even without the same words (e.g. "a sad goodbye song" → Isa Lei, "war dance" → Rara Ni Valu beside the Cibi word matches). Songs already in the word results are left out; filters still apply; any error just hides the section.
- All 499 songs (4 full-lyric songs + 495 catalogue entries) are embedded **on the PC with Ollama** `qwen3-embedding:0.6b`: `node scripts/embed-songs.mjs` (about 2 minutes; only new or changed songs on later runs). Text per song: title, artist, the categories.js labels, and for full songs the English translation and first Fijian lines (`worker/semantic.js`, `songDoc`). Vectors: `worker/meaning/vectors.bin` (int8, 512 dims, 250 KB) + `meta.json`, committed.
- `worker/index.js` answers only `GET /api/meaning?q=` (3–160 characters): it embeds the search with the same model on **Workers AI** (`ai` binding) and returns song ids and scores, never text; scores under 0.47 are dropped (0.5 until the fix below); cached at the edge for a day; nothing logged. Every other path is a static file as before (`run_worker_first: /api/*`). `cloudflare/publish-ignore` keeps `worker/` out of the published files.
- **After adding or editing songs, run the embedding script**, or `tests/meaning.test.mjs` fails and the new song is found only by words.
- Junk fixed the same day (Ops task 1746, Donovan: "Yes, fix Sere"): random letters used to bring up songs because the instruction said "a Fijian song" ("ok", "123", "asdf qwer" scored 0.59–0.62, above many real searches). The instruction no longer names Fiji and the cut-off is 0.47: on 25 real and 25 off-topic searches, 15 real keep results and no off-topic one shows any. The real searches now left out mostly found wrong songs before ("rotuman song", "hindi song", "song about the sea"); the word search still runs for them. The edge cache key includes the instruction and cut-off.

## 2026-11-22 — Up Next

Codex claimed Dimau Ops task 1455. Show the upcoming songs, add any song with Play Next, and reorder with Up and Down on phone and desktop while the track keeps playing. Preserve the existing playlist revision and music motion.

## 2026-11-22 — Shared music: My mixes sync to the Dimau account

Updated shared-music/player.mjs and player.css to the museum's shared music player (effe708): the playlist rail and phone picker (#957) and My mixes sync (#960): listeners sign in with the 6-digit email code inside My mixes and their mixes follow them to every Dimau app and device (table public.dimau_music_mixes, own rows only). No app code changed. Tests: no shared-music tests.

## 2026-11-22 — Roll out the responsive shared playlist menu

- Codex, Ops task 1416. Deploy the verified Museum playlist sidebar and phone picker, song search, My mixes and Go to song. Browsing keeps the playing queue intact. Only the flag spins at 33 1/3 RPM during playback.

## 2026-11-22 — Music icon at vinyl LP speed

- Codex, Ops task 1377. The Fiji flag turns once every 1.8 seconds (33⅓ RPM) during playback. The centred music note stays still, and reduced-motion settings disable the spin.

## 2026-11-22 — Shared music: playlists, My mixes, shuffle and repeat

Updated shared-music/ to the museum's shared music player (0567407): 433 songs with playlist buttons, My mixes (listeners' own mixes, saved on the device), Shuffle and Repeat off/all/one, songs move on by themselves, and the music note stays still while only the flag turns. Same five files as Fiji-History-Virtual-Museum public/shared-music; no app code changed. Tests: no shared-music tests.

## 2026-11-14 — TRACKER merge prevention

Added TRACKER.md merge=union while preserving other Git attributes. Git attribute resolution and a real concurrent-log merge pass. Application behavior is unchanged. Publication is tracked in this PR and Ops.

# TRACKER — Sere (Fijian song lyrics)

> **Every AI: read this whole file before you start any work on this project, and update it before you finish — in the same commit as your work.**
> Newest entries go at the TOP of each section. If something is listed under *In progress* or *Done*, do not redo it: carry it on, or check with Donovan.
> Work that applies to **every** project (shared rules, rollouts, new-project checklist) lives on the main board: `donovandimau/dimau-ops` → `ALL-PROJECTS.md`. Check it too, and tick this project off there when you apply a rollout here.

## Project
- 2026-12-02 (Claude, Ops task 1826): Midjourney photo (`sere-photo-20261202-1536.webp` / `-800.webp`) right under the home-page hero (search and filters), full 2:1 picture, 20px card radius; style.css tag `?v=20261202-photo`; PR open, not merged.
- Ops Room card: `culture-fijian-lyrics`
- Code: https://github.com/donovandimau/sere
- Live: https://fijian-lyrics-site.vercel.app
- Scope: canonical repository and existing public tool only; preserve all songs, local media, transcription and export behavior.

## Current state
- 2026-11-26 Claude: Dimau Pulse button added (pulse.dimau-fintech.com/embed.js: alerts, weather, GBP converter, economy signals). Security policy allows pulse.dimau-fintech.com where one is set. Donovan: "Integrate features into all my sites".
- Status: Ready to Test — live four-song Sere catalogue
- Blocker: full catalogue conversion incomplete (see Ops Room card)


## In progress — claim a task here BEFORE you start it
| Started | AI | Task | Branch / PR |
|---|---|---|---|

## Ideas carried over from fijian-lyrics (not started)
- More traditional and public-domain sere
- User song submissions with moderation
- Links to Fiji Culture Corner and FijiLearn

## Do not change
- Song records, lyrics, local media, transcription and export behavior

## Done — newest first
- 16 December 2026 · Claude · **Support box wording "Bula … Vinaka"** (Donovan, 16 Dec 2026: "use the Viti Market wording style for the other apps too. Put Bula as first word. And Vinaka as last word."). `dimau-support.js` is now a byte copy of Viti Market's newer copy (blob 8a4c228), which adds two optional plain-text settings on the script tag, `data-text` and `data-thanks` (without them the old wording shows). The one support tag in index.html now carries data-text "Bula! Sere is free to watch, for family, choir and church. If it has helped you, you can chip in to help us keep improving it. Entirely optional. Vinaka!" and data-thanks "Bula! If you have just chipped in, it helps us keep improving Sere. Vinaka!"; cache tag `?v=20261216-bula`; link and `data-show="on"` unchanged. No service worker here. `tests/support-harness.mjs` passes data-text/data-thanks to the real script; `tests/support-box.test.mjs` checks the exact tag and that the box draws the new sentence, the new thank-you on `?support=1`, and the old wording without data-text. Checks: `node --test tests/*.test.mjs` 31 pass, 0 fail (main: 30 pass); `scripts/cf-static-assets.mjs --copy` build carries the file and tag into the output. Not checked: no browser check, not live.
- 2026-12-13 — Claude — **Support box switched ON** (Donovan, 13 Dec 2026: "switch on the support box for the other apps too"). `data-show="on"` added to the one `dimau-support.js` script tag in index.html, so the "Support Sere" box now shows at the end of the home page, above the footer, with one button to the Stripe Payment Link https://buy.stripe.com/cNi14nb6e3Lb2Ki5H87kc08 (checked live and active on 13 Dec 2026). `dimau-support.js` itself is unchanged (byte copy). No service worker here, so no version bump. The "no page switches it on" test is now a "switched on" test: every support script tag in the served pages has `data-show="on"` and this exact link; all other support tests kept. Checks: `node --test tests/*.test.mjs` 29 pass, 0 fail (main: 29 pass); `scripts/cf-static-assets.mjs --copy` build carries the tag into the output index.html; browser run at 390px and 1280px with outside requests blocked: box draws once, teal button with white text, exact link, no sideways scroll, no page errors. To hide it again: remove `data-show="on"` from the tag in index.html, or set the payment link inactive in Stripe.
- 2026-12-13 — Claude — **Films page** (Ops task 2799; Donovan asked for the Bible films in his faith and learning apps, 13 Dec 2026). New `films.html` / `films.js` / `films.css`, linked as "Films" in the header menu of every page (Song library, Practise, Studio). It reads the shared Dimau films list (Supabase `public.shared_films`, publishable read-only key, the same list as fijianbible.com/films): the JESUS film in Fijian first, then BibleProject's 73 English book overviews (parts shown as "part 1/2"). Search by film or book, a sticky in-page player with Close (and Escape), `?film=<id>` links, and links to https://fijianbible.com/films. Every row is checked before use (YouTube id `^[A-Za-z0-9_-]{11}$`, Mux id `^[A-Za-z0-9]{20,80}$`, other sources ignored, max 500 rows); players only youtube-nocookie.com and player.mux.com, posters only i.ytimg.com and image.mux.com, shown whole (object-fit: contain). Films stream from their makers; nothing re-hosted. DOM built with textContent only. If the list cannot load: a message, Try again, and the fijianbible.com link. No CSP or service worker on this site, so nothing to change there. sitemap.xml lists /films. Tests: `tests/films.test.mjs` (row checks, 500 cap, allowed hosts, JESUS first, menu link, no HTML-writing calls); films.html added to tests/menu-connect-pulse.test.mjs. Checks: `node --test tests/*.test.mjs` 29 pass, 0 fail (main: 24); built `dist/` and ran it in headless Chrome at 1280px and 375px with the live list: 74 films, no sideways scroll, tap targets 44px+, search "john" finds 3, no-match message, play/close, ?film= deep link opens the Mux JESUS player, failed fetch shows the retry box, a hostile title renders as text. Not checked: the films actually playing (headless Chrome shows the player frame black) and a real phone.
- 2026-12-13 — Claude — **Support box, set up but HIDDEN** (Donovan, 13 Dec 2026: "add the support box to the other apps too", then "set it up but keep it all hidden, for now"). Nobody sees it yet: `dimau-support.js` draws nothing unless its script tag has `data-show="on"`, and the tag does not have it. To turn it on (only with Donovan's ok): add `data-show="on"` to the `dimau-support.js` script tag in index.html and flip the check in the support-box test. When on: a "Support Sere" box sits at the end of the home page, under the song collections and above the footer, with one button that opens a Stripe Payment Link where the visitor picks any amount (from £2). Nothing is locked or withheld; Sere stays free (owner rule "All apps free until 7 Nov 2027"). It is not a product in the money engine and does not use dimau-pay.js. Stripe link: https://buy.stripe.com/cNi14nb6e3Lb2Ki5H87kc08 (link id `plink_1Um4ywFmhQrNVFmepxJLMdXQ`); Stripe shows its own thank-you page. Songs, lyrics, media, transcription and exports untouched. Files: `dimau-support.js` (byte copy of the one in mydebtcalculator; no network calls, only accepts buy.stripe.com links), index.html (`<div id="dimauSupport">` + script tag), `tests/support-box.test.mjs` (runs the real script in node:vm through `tests/support-harness.mjs`: hidden without `data-show`, exact link when on, nothing drawn for non-Stripe, `javascript:`, lookalike-host or extra-query links, no network calls, no HTML written as markup). Also: `?support=1` shows the thank-you only when switched on, the rendered text has the wording, a recursive scan finds no page or component with `data-show="on"`, and a static check finds no network or HTML-writing calls in the script. No service worker on this site; no CSP script-src rule, so nothing to change there. Checks: `node --test tests/*.test.mjs` 24 pass, 0 fail (main: 17 pass, 0 fail); built `dist/` with `scripts/cf-static-assets.mjs` and ran it in Chromium at 390px and 1280px with outside requests blocked: as shipped no box is drawn; with `data-show="on"` added in the browser only, the box draws once with the right link, no sideways scroll, no page errors. To remove it: delete the `dimau-support.js` script tag in index.html (and the div), or deactivate the link in Stripe.
- 2026-11-19 — Claude — **Practise page** (Donovan chose "Practice tools on Sere" after a Gemini songbook paste was checked: its sample hymns were invented, its chords generic, and the Methodist and Catholic hymnbook words need the owners' permission, so no hymnbook words were added). New `practice.html` / `practice.js` / `practice.css`, linked from the top bar and as "Practise this song" on every song (practice.html?song=<id>, optional &title=). Pick a key (C G D A E F Bb Eb, remembered per song on the device); Get the starting note (home chord, then doh); tap-to-hear sol-fa d r m f s l t d' with note names; the key's main chords I IV V vi V7; guitar and ukulele open-shape diagrams with a capo guide (e.g. key A: capo 2, G shapes); a 2-octave keyboard that lights chord notes; a steady click with an optional chord loop (I–IV–V–I and three others), 40–200 bpm, 2/3/4 beats. The page says plainly these are the key's main chords, not the song's own. Words show only for Sere's own songs; catalogue songs link to their source. All sound is made in the browser. tests/practice.test.mjs checks every shape with its capo sounds the chord it names in all 8 keys. Checked in local Chrome at 375px and desktop: no sideways scroll, key change, capo text, loop runs and stops. Not checked: sound on a real phone.
- 2026-11-18 — Claude — Sweep fixes (Donovan: "fix them all", 18 Nov). **Tests workflow added** (`.github/workflows/tests.yml`, 6 tests, every pull request and main). GitHub Actions cannot start while the account billing lock stands, so none of this has run on GitHub yet; it was run by hand on 18 Nov and passed.
- 2026-11-18 — Claude — **Automatic Cloudflare builds** (Donovan approved "auto-builds", 18 Nov). Since 17 Nov sere.dimau-fintech.com runs on the Cloudflare Worker `sere`, uploaded once by hand, so merges stopped going live. Added `wrangler.jsonc` (assets from `dist/`, auto-trailing-slash, no main, no routes) and `scripts/cf-static-assets.mjs`, which copies only the public files into `dist/` (no dotfiles, `*.md`, tests, docs, scripts) and writes `dist/_headers` (nosniff, Referrer-Policy) from vercel.json. Workers Builds is connected: build `node scripts/cf-static-assets.mjs --copy --out dist`, deploy `npx wrangler deploy`, branch main; first automatic deploy on merge. Checks: `/`, `/studio` and `/app.js` are byte-identical to live (CRLF aside); `wrangler deploy --dry-run` reads 30 files. Nothing on this site needs `/api`. Ops room not reachable (no DIMAU_OPS_KEY).
- 2026-11-15 — Claude — Donovan: the catalogue entries "are collection of songs from others, not ours". Library now separates them: "Sere songs" (our own) at the top, and "From other song collections" below, each card saying which site it is from (SingPraises.net, LyricsTranslate) and a note that they are not Sere songs. Nothing deleted.
- 2026-11-15 — Claude — Song categories (Donovan: "categorise them in genre or whatever they do in the music industry"). New `categories.js` gives every song music-industry style labels from its existing data only: genre (Church & sacred, Traditional & folk, Sigidrigi, Fijian pop & dance, Indo-Fijian, Rotuman & other islands, National & community, Children's, Not yet labelled), style, language and occasion. Library gets genre chips with counts plus occasion and language pickers; catalogue cards show their style. Song records, lyrics, studio, transcription, exports and the pictures panel untouched. New songs from collectors should carry genre/style/languages/occasions fields.
- 2026-11-09 — Claude — Premium redesign of the song library (Donovan: "engaging premium layout", "none of the boxes opens up"). Sky-blue glass look, Manrope/Lexend, hero search, song cards with artwork tiles. Every song and catalogue card now opens a full view (lyrics Fijian + English side by side, YouTube, source, Create a lyric video); links like #meda-dau-doka open the song directly. Song data, studio, transcription and exports untouched. 6/6 tests pass; checked at 1280px and 390px, no sideways scroll, no page errors.
- 2026-11-08 — Claude — Tracker catch-up from git history: corrected the Ops Room card id to `culture-fijian-lyrics`, checked against the Ops Room project list.
- 2026-11-07 — Claude — Folded in the old `fijian-lyrics` repo (Donovan's decision). Its four songs were already here with identical Fijian lyrics and English translations, and its Connect files were identical. Brought over the only missing parts: a song type (Anthem, Farewell, Welcome, Folk) and a YouTube link per song, shown on each song card; type is also searchable. 6/6 tests pass; checked at 375px and 1280px with no sideways scroll. `fijian-lyrics` is no longer worked on.
- 2026-11-07 — Claude — Added AGENTS.md / CLAUDE.md pointing every AI to this tracker; added the standard tracker header, links and current state. Existing entries kept unchanged.
- 2026-11-06 — Codex — Added safe response headers (nosniff and strict-origin-when-cross-origin), preserving existing routing, caching and embedding. JSON and baseline JavaScript/CSS MIME checks pass; hosted checks and live readback belong to the scoped security PR.
- 2026-11-06 — Codex — Aligned existing music at the right of the song-library and studio headers and gave navigation links at least 44px tap height. All six lyric/media regression tests and whitespace checks pass. Local 390px and 1440px checks on both pages show a 48px music entry and no page overflow. Song records, lyrics, local media, transcription and exports are unchanged; hosted release evidence follows on the scoped PR.
- 2026-11-06 — Codex — Added robots.txt and a two-page canonical sitemap for the existing song library and lyric studio; improved the library search title. Song data, lyrics and media behavior are preserved. XML parse, canonical URL checks, six existing tests and git diff --check pass. Production verification is recorded on the scoped PR.
- 2026-11-05 — Codex — Added the genuine Dimau D mark and Dimau Group label inside the link-preview phone footer. Retained the photorealistic scenes and app-specific copy. Existing image addresses and 1200×630 JPEG format are retained. Visual review, JPEG decode/dimensions and git diff --check pass; exact prompt and logo provenance are in docs/phone-preview-branding-20261105.json. Hosted publication evidence is recorded on this image-only revision.
- 2026-11-05 — Codex — Replaced the phone-screen imagery in the existing link-preview JPEG with generated photorealistic illustrative scenes. Existing image URLs and 1200×630 JPEG format are retained. Image decoding/dimensions, asset hashes and source whitespace checks pass. Prompt and provenance are recorded in docs/phone-preview-photography-20261105.json; hosted release evidence is recorded on this image-only revision.
- 2026-11-04 — Codex — Phone inspection found a long public song-source URL extending the library to 478px at a 390px viewport. Scoped source-link wrapping keeps the address readable within the page; lyric text, source addresses and all app behavior remain unchanged.
- 2026-11-04 — Codex — Added studio-specific public preview text and canonical address, reusing Sere’s existing artwork. Root and studio body bytes, songs, local media, transcription and export logic remain identical.
- 2026-11-04 — Codex — Completed scoped public preview metadata correction. Completed canonical and matching X preview details while retaining the original app-specific 1200 by 630 artwork and all page body bytes. Source whitespace checks pass; host gates and exact hosted evidence follow on this revision’s PR.

- 2026-11-13 — Claude — Switched links to sister apps from *.vercel.app to their dimau-fintech.com addresses (security rules keep both).

- 2026-11-27 (Claude): DONE — install-to-phone (manifest + icons) and shared Share button (dimau-share.js).

- 2026-12-01 — Claude — **Photos move and grow; boxes light up on hover** (Ops task 1772; Donovan: "Every image is to animate and expand, and all content is to light up when you hover over them", then "Merge, then roll out"). Shared Dimau glow kit added unchanged from Dimau-Fintech PR 865: `dimau-glow.js` + `dimau-glow.css`, loaded in index.html. Content photos drift, grow and brighten on hover and open full size in a frosted-glass box on click or tap; photo cards get a moving picture; cards, panels and tiles light up with a sky-blue glow on hover or keyboard focus. Logos, header, nav, maps and canvases are left alone; `data-no-glow` opts anything out; reduced motion keeps the glow only. Checks: page/build tests (1 files): 0 pass, 1 fail (base: 1 fail).

- 2026-12-02 — Claude — **Glass pop-ups** (Ops task 1809; Donovan: "apply glassmorphism to popup boxes", then "now add the glass pop-ups"). Shared Dimau glow kit updated (same bytes in every app): any pop-up box with a solid background (dialogs, modals, popovers, tooltips, menus, drawers, sheets, toasts, and the shared Dimau sign-in box) keeps its own colour but turns see-through over a blur of the page, with a light edge. Boxes already see-through and full-screen layers are left alone; `data-no-glass` opts out; reduced transparency turns it off. Page tags now ask for `?v=20261202` so the new files load. Checks: page/build tests (1 files):  pass, 0 fail (base: 0 fail).

- 2026-12-06 — Claude — **Browser caching for scripts, styles and pictures** (Ops task 2170; Donovan: "optimise download times and site metadata"). `cloudflare/_headers`: `/*.js` and `/*.css` cached 1 hour, pictures and fonts 1 day, both refreshed in the background (stale-while-revalidate); each rule detaches `Cache-Control` first. The site has no service worker; pages are unchanged. Nothing else changed. Files: cloudflare/_headers TRACKER.md.


## 12 December 2026 · Codex · Ops 2587 · Sere design review

The uncropped choir photograph leads the songbook on phones and desktop, followed by Ciqomi Au by Cagi Ni Delaiyatova using its existing catalogue detail, with a wide search field and one disclosure for genre, language and occasion. Active filters are counted and can be cleared together. No lyrics or source records changed. The clear control remains available after collapsing filters, and the mobile spacing overrides a single base rule. The photo keeps its full width beside long titles. The regression checks the active CSS parent scope at the mobile override.

12 December 2026 · Visual follow-up · Lead the songbook with the full choir photograph. Checked with 17 tests and three browser widths including clearing filters.

- 2026-12-12 — Bot merges now start the PR checks (12 Dec 2026, Claude, Ops task 2626). `keep-prs-mergeable` pushes with GITHUB_TOKEN, and GitHub holds the pull_request runs that push starts, so checks never ran on the bot's merge commits. The bot now starts each check workflow carrying the `# keep-prs-mergeable: run-after-bot-merge` line (plus `workflow_dispatch`) on the branch, and posts its result on the PR as `<workflow> (after bot merge)`. Opted in: tests.yml. Same fix as myfiji PRs 285 and 288.


## 13 December 2026 · Codex · Ops 2684 · Sere design review

Song dialogs use the real line counts to jump between stanzas. Practice opens with a playable scale whose step heights come from the selected key. The studio’s output choices show a video frame or a text page. No recordings or lyrics added.
- 2026-12-14 — Claude — **Music badge: Fijian music tooltip and Music caption** (Ops task 3005). `shared-music/launcher.js` and `launcher.css` updated to the shared music master (museum fe6e80a, PRs 1085/1089/1090/1091): tooltip "Fijian music" when the page gave none, a small "Music" caption under the badge at 1024px and wider, failed loads restore the host's own title. launcher.js: matched master 8f19ec0; launcher.css: matched master 1dc3bce. Cache tags bumped to `?v=20261214-music` (4 files).  Checks: museum launcher behaviour tests on this copy: 7 pass, 0 fail; this repo's launcher/shared-music tests (1 files): 3 pass, 0 fail (main without this change: 3 pass, 0 fail).
- 2026-12-14 — Claude — **Shared music launcher round 2** (Ops task 3071). `shared-music/launcher.js` and `launcher.css` updated to museum launcher round 2 (PR 1092): only a music control ever shows "Music unavailable" (DimauSharedMusic.open() with no button leaves the page alone); a title the host sets during an error is the one restored; only a failed player download counts as unavailable (player.open errors go to the console); the "Music" caption is removed if the page stylesheet has no caption rules; the caption sits on a light pill so it reads on dark headers. launcher.js: matched master 2f9257d; launcher.css: matched master 269b8cb. Cache tags bumped to `?v=20261214-music2` (4 files).  Checks: museum launcher behaviour tests on this copy: 11 pass, 0 fail; this repo's launcher/shared-music tests (1 files): 3 pass, 0 fail (main without this change: 3 pass, 0 fail).
- 2026-12-14 — Claude — **Shared music launcher round 3** (Ops task 3174). `shared-music/launcher.js` updated to museum launcher round 3 (museum PR): a page calling `DimauSharedMusic.open()` itself no longer gets an unhandled error when the player fails to open: the error is logged ("Shared music:") and `open()` returns null. A button click behaves as before, and a failed download still shows "Music unavailable. Tap to retry." launcher.js: matched master 96b769e; launcher.css: unchanged (06cb869). Cache tags bumped to `?v=20261214-music3` (4 files).  Checks: museum launcher behaviour tests on this copy: 13 pass, 0 fail; this repo's launcher/shared-music tests (1 files): 3 pass, 0 fail (main without this change: 3 pass, 0 fail).

- 2026-12-21 - Claude - **Shared Dimau app switcher in the header** (owner: "put the switcher in every app"). `<dimau-app-switcher>` from cdn.dimau-fintech.com; that address added to `script-src` and `connect-src`. Checks: node tests 48 pass, 0 fail, same as base; check.cjs (patched page inside the live site, 375 and 1280) OK for /, /films, /practice, /studio
