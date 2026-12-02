# EngCollo: IELTS Speaking app (Expo / React Native)

Read @AGENTS.md (Expo rules: SDK 58 changes often, check versioned docs before using an Expo API).
Product decisions live in [SPEC.md](SPEC.md); the IELTS research behind them in [docs/nghien-cuu-ielts-speaking.md](docs/nghien-cuu-ielts-speaking.md). Update SPEC.md when a decision changes.

Speaking direction set by the owner on 27/11/2026 (iOS and Android both primary, web completes a whole lesson, layout follows the real window width; both entry modes kept; freestyle modelled on a reference web; live hints while recording; shadowing and memorising a model answer; later live AI conversation): read @SPEAKING.md before any work on speaking, and keep it current. Per-screen specs and acceptance checks: `docs/speaking/man-hinh.md`; reference designs: `docs/design/speaking/`.

The owner writes in Vietnamese: reply in Vietnamese. App UI text is Vietnamese; English model text is spoken-style English.

## Working with the owner

- Knows JavaScript/React, works on Windows with an iPhone 14 Pro Max; budget is small (under 3 million VND before revenue), so prefer free tools and say what costs money.
- Often delegates ("cho bạn quyết định"): pick sensible defaults, say what you chose and why, keep going.
- For visual choices (colours, styles, layouts) show 3–4 concrete options side by side and let them pick; do not just describe them.
- Product values they set: learner autonomy (choose, don't impose), content grown from the learner's own ideas, gentle and fun like Duolingo without pressure.
- When they ask for a subagent or research, do it and report sources.

## Handing code to Sonnet (agent `coder`)

When the owner asks for Sonnet to write the code, the main session plans and verifies, and `coder` (`.claude/agents/coder.md`, model Sonnet) implements. The agent starts with no memory of the conversation, so the brief has to carry it:

1. **Brief:** quote the owner's request word for word; then the plan the owner approved; the files to touch; the rules that matter for this change; numbered acceptance criteria (AC1, AC2, …), each one checkable (a test, a command, a screen size), copied from the screen's criteria in `docs/speaking/man-hinh.md` when there are any; exact examples to turn into tests; and what is out of scope. One small part per brief; big work goes in several rounds.
2. **Verify, do not trust the report:** read the whole diff against each AC yourself; rerun typecheck, lint and tests; for UI, open it on web at 375×812 (and the other sizes the screen needs) and compare with the design. Look for changes outside the brief and for criteria marked "met" without a real check.
3. **Report to the owner** in a table: AC → met / not met → evidence. Send `coder` back (SendMessage keeps its context) for what is missing, or fix small things yourself. Say plainly what is still not checked (real phone, audio, AI).

## What the app is

Vietnamese learners at listening/reading A2–B1 practise IELTS Speaking toward 6.5–7. Core idea: the learner's own ideas first, never memorised answers.

- Two ways to learn each question, learner picks: **freestyle** (answer freely → corrected → phrases drawn from their own words) or **Học cùng Giọt** (SPEAKING.md §2.8: tap two idea chips or pick a short sample → listen and repeat a sentence carrying a topic phrase → answer with a keyword tray). The old "chunks" path (pick phrases → understand → build on a pattern → connect) was removed on 02/12/2026 (Y6a/Y6b, PR #30 and the Y6b PR); old saved turns keep `mode: 'chunks'` and still show in history.
- After each answer: natural version → "next step" (~1 band above current level) → goal band (folded). Frame check (point/reason/example; Part 2: length in words/details/feeling). Max 2 fixes, tagged with Vietnamese-learner error categories ("lỗi quen tay" in Profile).
- Lesson steps today (speaking plan G1–G4, merged into `main` 28/11/2026; one task per screen, skipped when they do not apply):
  - Q-01 (`mode`): card "Tự nói" with **Nói ngay** / **Ghi ý trước** ("Xem ý đã ghi" when notes exist), card "Học cùng Giọt" (every question has `content/giot.json` data);
  - Nói ngay: mode → question → result (K-01); Ghi ý trước: mode → ideas (N-01, notes auto-saved in `ideas`) → question → result; Part 2 always passes N-01 (cue points + optional 1-minute timer + the one notes box);
  - Học cùng Giọt (`GIOT_STEPS` / `SAMPLE_STEPS` in `lesson/[id].tsx`, `src/components/giot.tsx`, logic `src/lib/giot.ts`, saved in `Progress.giot`): Y-01 Giọt asks (Gợi ý cho mình / Nghe một bài mẫu) → chips Y-02 → Y-03 `RepeatSentence` (`src/components/repeat.tsx`, scored by `src/lib/diff.ts`, each attempt `recordRepeat`) → Thêm ý or Trả lời cả câu hỏi → (ideas, Part 2) → R-01 with "Từ khoá của bạn" → K-01 (turn `via: 'giot'`); or samples: list → repeat sentence by sentence → summary (`sampleScore`), a sample-only session keeps the streak but does not tick the stop;
  - the answer step is R-01 (`src/components/recording.tsx`): 72px mic (tap to start/stop, Space on web), timer, live transcript, "Gõ chữ thay" when there is no speech recognition; hint tray R-02 with 3 levels (Ý → Cụm từ → Khung câu, from `nextHint` in `src/lib/hints.ts` and each lesson's `guide`), "Cụm từ" opens level 2 directly; Gợi ý bobs once after 4 s of silence; Back closes the tray first and asks "Bỏ lượt đang ghi?" while recording; K-01 shows "Dùng N gợi ý" and phrases needed from the tray become "cụm vừa bí". Audio is not saved yet (N4);
  - a question already spoken opens on Q-02 (`spoken`): latest turn + history ("Nhắc theo mẫu · Kể theo từ khoá · Tự trả lời"), Học thêm rows (Nói lại, Luyện kỹ cụm, Bài mẫu chủ đề) with their own counts, saved phrases, "Nói lượt mới"; the map button reads "Mở lại";
  - the turn is saved the moment K-01 shows (`recordTurn`); from K-01: Xong, Nói lại (goal from `suggestExtras`, back on K-01 with a comparison line, up to 3 turns), Luyện kỹ cụm (drill + builder, `finishDrill`), Bài mẫu sheet; tap a highlighted phrase → K-02 sheet → save to notebook.
  - Notebook + Leitner review cards.
- **Decided 27/11/2026 (SPEAKING.md §2), G1–G4 done: a lesson is one speaking turn and is done on the result screen.** Speak now = 3 screens to the result, notes first 4; Học cùng Giọt reaches spoken English after two taps or one sample sentence (SPEAKING.md §2.8; the §2.7 chunks path it replaced was removed on 02/12/2026). Everything after (say it again with a goal, full phrase drill incl. builder, sample from notes, shadowing, memorising) is "Học thêm": shown only after the turn, separate parts, each with saved progress. No model answers before speaking, except on the Giọt path where chip sentences and samples are listened to and repeated; the free answer there shows keywords only. Back never loses finished work. Do not add screens before the result without the owner's OK.
- Drill ("Luyện cụm", SPEC 1e, research in `docs/nghien-cuu-luyen-collocation.md`):
  - meet → pick by meaning → match → listen → whole phrase in its sentence → partner word → tile sentence → own sentence;
  - a missed item comes back once at the end;
  - wrong options are always other whole phrases, never misspelt right ones.
- Builder: joins the examples of two practised phrases with a linking word the learner picks.
- Two learning tabs, each a scenic journey map (`src/components/journey.tsx`, layout in `src/lib/journey.ts`):
  - **IELTS** climbs a mountain: 6 topics from "Làng chân núi" up to "Đỉnh mây" (the band goal flag). Each topic is Part 1 → Part 2 cue card → Part 3.
  - **Giao tiếp** follows a river from the spring (a pool at the bottom of the map) up to the sea on the horizon (top): everyday collocations, no IELTS (`content/talk.json`: 6 topics, 12 lessons × 3 phrases, `talk/[id].tsx`). A lesson is the same drill, ending with a reply to a friend's line; its phrases join the review deck.
  - Both maps start at the bottom and scroll up (owner's request, 20/11/2026); they open on the suggested stop (a new learner sees the bottom).
  - Nothing is locked; the next stop is only suggested. Tap a stop → bottom sheet with details and "Bắt đầu".
  - Sheets and banners slide in with a timed ease-out, never a spring: springs overshoot on iPhone and made the sheet bob.
- Without AI (no `EXPO_PUBLIC_API_URL`, or the backend fails) every lesson still works: `src/lib/offline.ts` picks bank phrases from trigger words in the answer and shows labelled model answers.
- Tone: gentle, no penalties, no hearts; one rest day keeps the streak.

## Look and motion

- Style "Soft UI Evolution" + palette "Sương sớm" (pale sky, mint, misty white, navy text), chosen by the owner; the owner also calls it "xanh băng Glacier" (same palette, not a new one). **Light only**: the owner loves mountains, rivers, sea, clouds and sky and does not want a dark UI (the app stays light on a dark-mode phone). Mệnh Thủy (water element) theme: no earthy yellow/brown, even in scenery (`Nature` tokens). Tokens in `src/constants/theme.ts`; keep text contrast ≥ 4.5:1.
- The owner rejected a restyle towards a pure-white page, strong blue and chunky 3D/gradient buttons (14/11); keep the soft misty look. On 27/11 they asked for a soft gradient main button themselves (below): still no 3D lip, no glossy highlight band.
- The owner loves the current colours (15/11/2026): the "Sương sớm" UI with the journey scenery (`Nature` tokens, `SCENE_TOP` in `journey.tsx`: green valley → blue-grey rock → sky), and above all the river background of the Giao tiếp map. Treat them as the reference look; change them only with the owner's OK, and match new screens to them.
- **Decided 27/11/2026, not built yet:** the owner found the all-pale UI washed out and wants **4 appearance themes the learner picks** (Profile → Giao diện): Sương sớm (today), Biển sâu `#1A5FA6` (**default for new learners**, owner's pick), Hồ băng `#0E6E7A`, Chạng vạng `#3D4DB0` (designs: canvas board `Palette.dc.html`). Only the 10% accent changes (main button, question card tint, keyword marker, tags, icons); background, journey scenery (`Nature`), mint success and red warning stay the same in every theme. One emphasised main button per screen (the gradient + light sweep below), the rest outline or text; the question sits in a tinted card with keywords highlighted. All screens read colours through `useTheme()`, so a theme is a token swap; a pure test must check every theme's text pairs ≥ 4.5:1. How the question is presented/animated is still open: the earlier question-effects board was removed from the canvas on 27/11 at the owner's request, nothing chosen yet.
- **Main button, chosen 27/11 (provisional), board `Buttons.dc.html` option B:** soft misty gradient at 135° (Biển sâu `#3E95D6 → #7CC4F5 → #BFE3FB`; each theme has its own light gradient), navy text (≥ 4.8:1), no gloss band, thin white rim, and a long white light sweep round the border: one fast lap (~0.9 s), hidden for 2.5 s, repeat. Only the screen's main button gets it; off under reduced motion (rim only). Press: squish + ripple from the touch point + small water drops, plus an optional sound (kind still to pick; own generated files, follows the iPhone silent switch, a Profile toggle, never while recording or playing a model). Build with `react-native-svg` + Reanimated (dashed strokes animated round the rounded rect). This sweep is the one allowed repeating decoration.
- Fonts Baloo 2 + Nunito (both have Vietnamese). Icons: MaterialCommunityIcons only, never emoji as icons.
- Duolingo-like fun: mascot "Giọt" (water drop, `src/components/fun.tsx`), press-scale + haptics, ripple/bob on the current node, slide-up right/wrong banner, confetti, "+XP". Motion tokens in `src/lib/motion.ts`. No forever-looping decoration; respect reduced motion. With the React Compiler, update shared values via `.set()` inside handlers.
- No page scrolling in lessons (checked at 375×812; speaking screens also at the sizes in SPEAKING.md §5). Optional help goes in a bottom sheet (`Sheet` in `ui.tsx`, `HelpLink` in `lesson.tsx`), versions in one tabbed card, texts over 70 words as a preview plus "Đọc cả bài".
- UI skill installed at `.claude/skills/ui-ux-pro-max` (search script: `python .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <d>`).

## Map

| Path | What |
|---|---|
| `src/app` | Screens: onboarding, `consent` (AI permission), `privacy`, tabs (index = IELTS mountain, talk = conversation river, review, notes, profile), `lesson/[id].tsx`, `talk/[id].tsx`, `motion-lab.tsx` (dev only: compare drill transitions) |
| `src/components` | `ui.tsx` kit (incl. `Sheet`, `Chip`), `lesson.tsx` lesson parts, `lesson-frame.tsx` (exit + progress + bottom bar), `drill.tsx` practice screens, `step-motion.tsx` (drill transitions, default "Gợn nước"), `journey.tsx` + `journey-header.tsx` (maps), `fun.tsx` mascot/animations, `choice.tsx` |
| `content/` | The lesson content as plain JSON (no code): `ielts.json` (topics, questions, phrase bank, samples, Part 2 cards, in path order), `talk.json` (Giao tiếp), `giot.json` (Học cùng Giọt: chips and samples for all 24 questions), `meta.json` (`version` + `changes[n]`: lesson id and bank phrase renames). Bundled in the app; the server can serve the same files later. Add a topic: [docs/prompt-chatgpt-noi-dung.md](docs/prompt-chatgpt-noi-dung.md) "Thêm một chủ đề mới" |
| `shared/content.ts` | Content types (`Unit`, `Lesson`, `BankPhrase`, `TalkTopic`, `GiotLesson`, …; re-exported by `src/lib/types.ts`) and `validateContent(bundle)`: returns readable errors for a broken `content/*.json` (missing fields, bad `kind`/`part`, duplicate ids, unknown phrases, Giọt counts and word limits). `tests/content-schema.test.mjs` runs it on the bundled content. No imports, like `shared/api.ts` |
| `src/data/*.ts` | Only load `content/*.json` and look things up (`UNITS`, `findLesson`, `suggestedLesson`, `TALK_TOPICS`, `PATTERNS`, `PHRASE_USES`, `usesFor`, …); no lesson data lives in code |
| `src/data/content.ts` | Reads `content/meta.json`: `CONTENT_VERSION`, `lessonRenamesSince`, `phraseRenamesSince`, the id lists. Lesson ids are forever: progress is stored by id. To rename one, bump `version` and add old → new under `changes[previous version].lessons` (a bank phrase: `.phrases`; the store moves saved cards, notes and sentences with `renameLessons` / `renamePhrases`); `tests/content.test.mjs` lists every published id and fails if one vanishes. New lessons: add the id there |
| `src/lib` | `logic.ts` (pure: levels, bands, streak, Leitner, frame check), `offline.ts` (pure: phrase matching, offline feedback, joining sentences), `drill.ts` (pure: practice runs), `journey.ts` (pure: map layout), `progress.ts` (pure: `Progress` type + every change to it: lesson done, talk done, card rated, consent), `store.ts` (zustand API for screens; calls `progress.ts`, saves through `src/repositories`), `persist.ts` (pure: saved-data version + migrations; bump `STORE_VERSION` and add a step whenever the saved shape changes), `id.ts` (pure: anonymous `userId` per install, not sent anywhere yet), `voice.ts`, `motion.ts`, `types.ts` |
| `src/repositories` | Where progress is kept: `ProgressRepository` interface + local (AsyncStorage) version; `index.ts` is the one place that picks it. Screens never import this |
| `src/services` | Outside world: `api/client.ts` (HTTP + timeout), `feedback.ts` (AI only with consent, else offline), `reports.ts` |
| `src/config/app.ts` | `EXPO_PUBLIC_*` settings (API, privacy/terms URLs, support email, Sentry DSN, app env). No secrets |
| `src/lib/monitoring.ts` | Sentry crash reports: off without `EXPO_PUBLIC_SENTRY_DSN` and in dev; no replay/screenshots/PII/userId. Turning it on needs privacy declarations (`docs/store-checklist.md`) |
| `.github/workflows/ci.yml` | CI on every push/PR: app typecheck + lint + test, server check (separate jobs) |
| `shared/api.ts` | App ↔ API contract: paths, levels, bands, fix categories, limits, request/response types, `isFeedbackResponse`. No dependencies (not even Zod), so Metro and Node both load it; the server's Zod schemas and the app's types are compile-checked against it (`Expect<Same<…>>`). App imports `@shared/api`; pure files use `../../shared/api.ts`. Deploying the server needs `shared/` next to `server/` |
| `server/` | TypeScript + Hono, layered: routes → controllers → services → domain; `providers/llm` (Claude), `repositories`, `middleware`, `main.ts` wires it. See [docs/architecture.md](docs/architecture.md) |
| `tests/` | `node --test` on pure logic (imports `.ts` directly). Pure files (`logic.ts`, `offline.ts`, `drill.ts`, `lessons.ts`) import values from each other only with the explicit `.ts` extension (`allowImportingTsExtensions` is on) and never import React Native |
| `docs/design/` | Screenshots of the main screens (375×812) used in the Figma file "EngCollo – Thiết kế giao diện" (https://www.figma.com/design/ecV6mrFCGkSYZBPsvtDv9e): colour variables, type, spacing, components, screens, 3-level upgrade ideas. Owner is on Figma Starter: MCP calls are limited, batch work |
| `docs/` | `prompt-chatgpt-noi-dung.md` (ChatGPT prompts that output lesson content in the app's data shape), `architecture.md`, `store-checklist.md`, `legal/` (privacy + terms drafts), IELTS research, collocation practice research |
| `app.json`, `eas.json` | Store config (bundle id, privacy manifest, permissions) and EAS build profiles |

## Commands (run inside this folder)

```bash
npx expo start          # Expo Go on iPhone (same Wi-Fi), press w for web
npm test                # 200 tests (02/12/2026)
npm run typecheck
npm run lint
npm --prefix server run check   # backend typecheck + tests
npm --prefix server run dev     # backend on :8787 (needs server/.env with ANTHROPIC_API_KEY)
```

Before saying a change is done: typecheck, lint and tests pass; for UI, check it on web at 375px (also emulate a dark-mode phone once: the app must stay light).

## State (29/11/2026) and next steps

Done and verified on web (all merged into `main`): learning features above; journey maps (IELTS mountain, conversation river) and the Giao tiếp tab with 12 lessons; light-only UI; collocation drill; rename to EngCollo; store config (`app.json`, `eas.json`); AI consent screen, privacy screen, in-app AI report; layered TypeScript backend with 14 tests; docs (architecture, store checklist, legal drafts). Speaking plan stage 1 (SPEAKING.md §9 G1–G4, 28/11/2026): short lesson done on K-01, Q-01 two ways in, N-01 notes, Q-02 spoken-question page, R-01 recording with the 3-level hint tray, C-01/C-02 quick recall; saved data at `STORE_VERSION` 3 (turns, extras, picked, ideas). Re-checked end to end on web at 375×812 and 360×640 on 28/11 (all three paths, Q-02, Học thêm, Back, v1 → v3 migration, dark-mode phone stays light).

Done on 29/11/2026 (all merged into `main`, PR numbers in SPEAKING.md §9, verified on web at 375×812 and 360×640): the thorough chunks path SPEAKING.md §2.7 stages P1a–P5: Pattern Bank (`content/patterns.json`, 25 patterns), phrase kind + -ing for the 44 bank phrases, phrase × question content for all 24 questions (`content/uses.json`, 176 entries, a test walks every 1–3 phrase combination), `src/lib/sentence.ts`, C-02 Hiểu cụm, C-04 Ráp câu (`build.tsx`), C-05 Nối ý (`connect.tsx`); saved `built` and `joined` (new fields, no `STORE_VERSION` bump); P4 R-03 support level and the tray with built/joined sentences (PR #11); P5a K-01 of the chunks path ("Bạn đã dùng", learned line + topic progress, one Tiếp theo card, "Nói lại, ít gợi ý hơn"), C-03 Luyện sâu, saved `phraseLevels` and `learned` (`src/lib/chunks-result.ts`, PR #14); P5b learned phrases on C-01 (✓ "Đã học", learned last), "Học cụm khác · còn N cụm" on Q-02 and "X/Y cụm đã học" on the map sheet (PR #15). Also merged: T1 four learner-chosen themes (`STORE_VERSION` 4) and T2 gradient main button (PR #9, reduced motion not checked); lesson content moved to `content/*.json` (PR #10). Designs for P6 screens are on the canvas (`ChunksExtras.dc.html`).

Not verified yet: anything on a real phone (owner's iPhone, Android), so live recording and speech recognition (needs a development build), haptics, Android hardware Back, iOS swipe-back, the level bar, listen buttons' audio; real AI end to end (no Anthropic key yet); any EAS build; reduced-motion behaviour; scrolling smoothness of the journey maps on a real phone.

Known small issues left from G1–G4 (fix after testing on a phone): stopping a recording sends it straight to correction with no step to fix recognition errors (R-01 contract; revisit on device); Nói lại opened from Q-02 always counts as attempt 2 and Luyện kỹ from Q-02 skips the builder; the old `SpeakButton` "Nghe" is 28px tall (< 48px); onboarding title has an emoji ("Chào bạn 👋").

Done on 30/11/2026 (merged, PR #17, verified on web at 375×812 and 360×640): P6 Học thêm, all offline. C-06 Mở rộng câu (reason with *because*, then contrast where only the *Although* clause is typed; role-based frames as hints after an attempt), C-07 Đổi khung (same-function patterns that fit the phrase, offered after an easy-pattern sentence), N-03 Bài mẫu từ cụm của bạn (answer from the learner's own joined/built sentences + a bank example, gap fill; Shadowing / hidden-model buttons wait for S2/S3), and C-04 opened from Học thêm on the free path. Turns keep `builtPhrases`; counters in `extras`. Same PR: T2 fix, the light-sweep helpers are worklets (the app quit on iPhone when a lesson stop was tapped; owner confirmed fixed). Opening C-06/C-07/N-03 from K-01 was only read in code, not clicked.

Wide-screen design (N2 design part, PR #18, 30/11/2026): the owner picked layout B "Bàn ráp hai cột" for C-01…N-03 and K-01 on both paths (`docs/design/speaking/project/WideChunksB.dc.html`, rules under L-01 in `docs/speaking/man-hinh.md`). The N2 code is not done: on a computer the web is still one narrow column.

**Decided 01/12/2026 (SPEAKING.md §2.8, details `docs/speaking/de-xuat-giot.md`):** after testing the chunks path as a learner, the owner replaced it (C-02/C-04/C-05/R-03 and its Học thêm C-03 deep, C-06, C-07, N-03, "Nói lại, ít gợi ý hơn") with **Học cùng Giọt**: Giọt asks, the learner tells Giọt (AI), taps two idea chips to get a sentence carrying a topic phrase, or picks a short sample; then listens and repeats it aloud at once. Samples before speaking are now allowed on this path; the free answer (R-01) shows keywords only. A sample-only repeat session is saved and keeps the streak but does not tick the map stop. Done 02/12/2026: Y1–Y4 (PR #20–#26), Giọt content for all 24 questions Y5 (PR #28, #29); the owner skipped the real-learner test. The chunks path and Ráp câu were then removed (Y6a PR #30: screens; Y6b: `sentence.ts`, `uses.json`, `patterns.json`, the `built`/`joined`/`phraseLevels`/`learned`/`picked` fields, `STORE_VERSION` 5).

Speaking plan next (SPEAKING.md §9): N1 run on real phones + development build, N2 width-based layout, N3 screen gallery + size script, N4 recording file + player, followed by K1–K3, S1–S4, W1–W3, AI1–AI3. Main button: press ripple, water drops and the press sound are still to do.

Architecture plan for commercial release (15/11/2026, details in `docs/architecture.md` "Lộ trình để thương mại hoá"): stay offline-first; before the first release: turn on Sentry once there is an account (steps in `docs/store-checklist.md`), EAS Update channel with the first EAS build. Done (merged): saved-data versioning, anonymous `userId`, progress repository layer, `shared/` contract, stable lesson ids + `CONTENT_VERSION`, CI, Sentry wired (off). After launch: Supabase auth/sync, RevenueCat, remote content.

Next, roughly in order (one per session works best):
1. Run on an iPhone (the owner's) and an Android phone via Expo Go, both primary platforms since 27/11/2026; fix what breaks. Speech recognition needs a development build.
2. Get an Anthropic API key, run `server/` (`npm run dev`), test the app end to end with consent granted; measure tokens and cost per lesson; decide `AI_MODEL`.
3. Deploy `server/` over HTTPS (Render/Railway/Fly.io); point a `preview` EAS build at it.
4. Store assets: real icon/splash, screenshots; host privacy policy and terms (drafts in `docs/legal/`), set `EXPO_PUBLIC_PRIVACY_URL`, `EXPO_PUBLIC_TERMS_URL`, `EXPO_PUBLIC_SUPPORT_EMAIL`.
5. TestFlight + Google Play closed testing (new personal Play accounts need 12 testers for 14 days).
6. Paid plan via In-App Purchase / Play Billing (needs a backend receipt check), then notifications.
7. Content: more topics (target 16) and Part 2 cards; AI follow-up questions by voice (SPEC milestone 2b).
8. Practice follow-ups: reuse drill exercises in the Review tab instead of self-rating; Vietnamese example translations and L1-contrast notes per bank phrase; let the AI return gap-fill data (`blank`) for phrases it draws from answers.

## Pitfalls met (29/11/2026), do not repeat

- A new worktree has no `node_modules`: typecheck still works (Node walks up to the main checkout) but Metro does not. Run `npm ci` in the worktree; a junction to the main `node_modules` makes Metro load another worktree's `src/app`.
- Highlight a phrase with `highlightSegments` (`offline.ts`, finds the phrase span), not `highlight` (`drill.ts`, word by word: it also bolds "of" in "Because of the cost of living").
- A phrase starting with "a/an" is often said with "the" ("the fast pace of life"); `phraseSpan` accepts it, keep it that way so gaps never read "the ____".
- Sentences joined by the app from the learner's own ones can read clumsily ("Although X, because of Y, Z"); keep them editable and never present them as model answers.
- Do not write UI text that promises a feature not built yet (e.g. "these sentences will be in the hint tray" before P4).
- A session started from `main` lacks the work on this branch: tell it to read files with `git show refs/heads/<branch>:<path>`, not to merge.
- On Windows the `coder` agent may write CRLF files; `.gitattributes` turns them into LF at commit, check `git diff --check`.
- Two sessions built P5a at the same time (PR #13 and #14, one closed). Before starting a §9 task, run `gh pr list` and check no open PR or other worktree already carries that task code.
- (30/11/2026) The app quit on iPhone (Expo Go) the moment a lesson stop was tapped: the map sheet's main button runs the light sweep, and its `useAnimatedProps` called `sweepOpacity`/`sweepOffset` from `src/lib/gradient.ts` without `'worklet'`. Any function called inside `useAnimatedStyle`/`useAnimatedProps`/other worklets must be inline or start with `'worklet';`. Web runs worklets on the JS thread, so web checks never catch this: re-check animated screens on a phone.

## Git

- Remote: private repo `NguyenAnhTuM10/EngCollo` on GitHub (`gh` CLI is logged in). Default branch `main`.
- Work on a branch per task (`feat/...`, `fix/...`, `chore/...`), then merge into `main` (PR or fast-forward). Commit only when the owner asks.
- Every PR names its task code from SPEAKING.md §9 (or the theme plan: T1, T2…) in the title and as the first line of the description, e.g. `feat(P4): support level while speaking` and "Task: **P4**". After merging, mark the item in SPEAKING.md §9 with the date and PR number (owner's rule, 29/11/2026).
- Never commit `.env` / `server/.env` or keys (already in `.gitignore`). Line endings are LF via `.gitattributes`.
- Web preview: `.claude/launch.json` runs `npm run web` on port 8081.

Store rules already built in, keep them: explicit AI consent before any learner text leaves the phone (Apple 5.1.2(i)); in-app "report this AI answer" (Google Play); server never stores or logs learner answers; app name EngCollo, IDs `com.engcollo.app`.
