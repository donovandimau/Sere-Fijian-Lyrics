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
