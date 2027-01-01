# Handoff: portfolio redesign (continue locally)

Everything is on one branch, `claude/happy-brahmagupta-c4mv8f`. Keep it that way: the owner does not want more branches.
It is also the branch of PR #6, which should not be merged until the checks pass and the owner says so.

## What the owner wants
- Use ONLY the first front photo (clear glasses): `public/images/dots/face.webp`. Never the two side photos.
- The best portfolio anyone has seen: creative, immersive, professional. Not generic, not a copy of Minecraft.
- No page scrolling, no navigation bar, no clutter in the background, Night amber palette. Name high and prominent.
- All motion on one clock, smooth, not too fast.
- Work locally and review changes together.

## The design
One photo, one continuous camera move (`src/dots/camera.ts`, `camera.at` 0 to 4):
home (portrait under the full-width name) -> work (into the glasses; the projects show in the lens, in colour)
-> how (the head parts into six slabs, one per layer) -> about (close-up) -> contact (only the eyes).
- `src/dots/engine.ts`: WebGL2; a fixed grid of dots, each looks up the photo through a depth map (`maps.webp`: depth left, lens right).
- `src/dots/views.ts`: the camera's place on each screen, for wide and narrow windows.
- `src/dots/Deck.tsx`: wheel, keys, swipe, and the text's place in space.

## State
- Type check passes. Looked at on 1440x900, 1280x720 and 390x844 before the last small edits; those edits are not looked at yet.
- CI on d1fa402: types, unit tests, both builds and size budgets pass; 117 browser tests pass, 3 fail. Lighthouse did not run.

## Next
1. Look at it live, with the owner.
2. Fix the 3 failing tests in `e2e/home.spec.ts`:
   - 844x390 (a phone held sideways): something does not fit the window. Fix the page, not the test.
   - The wheel test and the swipe test (two tests) still look for the old text box, `.panel`; it is now `.scroller` with `.scroller-box` inside.
   Also update the old picture file names near the top of that file.
3. Finish `npm run brand`: it was stopped part-way. The `*-wide.png` and `*-narrow.png` stills are there but large (reduce to 16 colours); `og-image.png` still shows the earlier layout.
4. Check: email fits on phones, the send button shows at 1280x720, amber in flight is not too strong.
5. Try it on a real phone and graphics card.

## Rules from the owner
- Do not push, open or merge a PR, or deploy without an explicit go-ahead in chat.
- Keep replies short.
- Never invent project details, skills, experience or numbers.
- Never run `npm audit fix --force`. Never expose secrets. Keep the production CSP as it is. The site must work without WebGL.
- Do not check out commits made between 15 December and the malware clean-up, and do not use an old copy of the project.
