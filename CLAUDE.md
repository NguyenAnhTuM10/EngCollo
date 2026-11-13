# Nói Lên: IELTS Speaking app (Expo / React Native)

Read @AGENTS.md (Expo rules: SDK 58 changes often, check versioned docs before using an Expo API).
Product decisions live in [SPEC.md](SPEC.md); the IELTS research behind them in [docs/nghien-cuu-ielts-speaking.md](docs/nghien-cuu-ielts-speaking.md). Update SPEC.md when a decision changes.

The owner writes in Vietnamese: reply in Vietnamese. App UI text is Vietnamese; English model text is spoken-style English.

## Working with the owner

- Knows JavaScript/React, works on Windows with an iPhone 14 Pro Max; budget is small (under 3 million VND before revenue), so prefer free tools and say what costs money.
- Often delegates ("cho bạn quyết định"): pick sensible defaults, say what you chose and why, keep going.
- For visual choices (colours, styles, layouts) show 3–4 concrete options side by side and let them pick; do not just describe them.
- Product values they set: learner autonomy (choose, don't impose), content grown from the learner's own ideas, gentle and fun like Duolingo without pressure.
- When they ask for a subagent or research, do it and report sources.

## What the app is

Vietnamese learners at listening/reading A2–B1 practise IELTS Speaking toward 6.5–7. Core idea: the learner's own ideas first, never memorised answers.

- Two ways to learn each question, learner picks: **freestyle** (answer freely → corrected → phrases drawn from their own words) or **chunks** (pick 1–3 topic phrases → quick intro + quiz → answer using them, live tick list).
- After each answer: natural version → "next step" (~1 band above current level) → goal band (folded). Frame check (point/reason/example; Part 2: length in words/details/feeling). Max 2 fixes, tagged with Vietnamese-learner error categories ("lỗi quen tay" in Profile).
- Lesson steps: mode → (pick → learn) → question → feedback → phrases → (quiz) → builder → recall (repeat up to 3) → done. Notebook + Leitner review cards.
- Path: 6 topics (concrete → abstract), each Part 1 → Part 2 cue card → Part 3. Nothing locked; next lesson is only suggested.
- Without AI (no `EXPO_PUBLIC_API_URL`, or the backend fails) every lesson still works: `src/lib/offline.ts` picks bank phrases from trigger words in the answer and shows labelled model answers.
- Tone: gentle, no penalties, no hearts; one rest day keeps the streak.

## Look and motion

- Style "Soft UI Evolution" + palette "Sương sớm" (pale sky, mint, misty white, navy text; dark "Sương đêm"), chosen by the owner. Mệnh Thủy (water element) theme: no earthy yellow/brown. Tokens in `src/constants/theme.ts`; keep text contrast ≥ 4.5:1.
- Fonts Baloo 2 + Nunito (both have Vietnamese). Icons: MaterialCommunityIcons only, never emoji as icons.
- Duolingo-like fun: mascot "Giọt" (water drop, `src/components/fun.tsx`), press-scale + haptics, ripple/bob on the current node, slide-up right/wrong banner, confetti, "+XP". Motion tokens in `src/lib/motion.ts`. No forever-looping decoration; respect reduced motion. With the React Compiler, update shared values via `.set()` inside handlers.
- UI skill installed at `.claude/skills/ui-ux-pro-max` (search script: `python .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <d>`).

## Map

| Path | What |
|---|---|
| `src/app` | Screens: onboarding, tabs (index = path, review, notes, profile), `lesson/[id].tsx` |
| `src/components` | `ui.tsx` kit, `lesson.tsx` lesson parts, `fun.tsx` mascot/animations, `choice.tsx` |
| `src/data/lessons.ts` | Topics, questions, phrase bank, samples, Part 2 cards, path order |
| `src/lib` | `logic.ts` (pure: levels, bands, streak, Leitner, frame check), `offline.ts` (pure), `ai.ts`, `store.ts` (zustand + AsyncStorage), `voice.ts`, `motion.ts`, `types.ts` |
| `server/` | Node backend: Claude via `@anthropic-ai/sdk`, structured output (Zod), prompt in `prompt.mjs` |
| `tests/` | `node --test` on pure logic (imports `.ts` directly; keep `logic.ts`/`offline.ts`/`lessons.ts` free of value imports) |

## Commands (run inside this folder)

```bash
npx expo start          # Expo Go on iPhone (same Wi-Fi), press w for web
npm test                # 32 tests
npm run typecheck
npm run lint
npm --prefix server run check
```

Before saying a change is done: typecheck, lint and tests pass; for UI, check it on web at 375px in light and dark.

## State (14/11/2026) and next steps

Done: everything above, verified on web. Not verified: real AI (no API key yet), running on the owner's iPhone, haptics on device, reduced-motion behaviour, dark mode of lesson screens.

Next, roughly in order:
1. Run on the owner's iPhone via Expo Go; fix what breaks.
2. Get an Anthropic API key, run `server/`, test real feedback quality; decide model (cost).
3. AI follow-up questions by voice after a recall (SPEC milestone 2b); dictation needs a development build (EAS, Apple Developer account).
4. More topics (target 16, list in the research doc), more Part 2 cards.
5. Store readiness: notifications, paywall/IAP, privacy policy (speech data), icon/screenshots.
