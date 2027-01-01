# Handoff: portfolio redesign (continue locally)

Everything is on one branch, `claude/happy-brahmagupta-c4mv8f`. Keep it that way: the owner does not want more branches.
It is also the branch of PR #6, which should not be merged until the checks pass and the owner says so.

## What the owner wants
- Use ONLY the first front photo (clear glasses): `public/images/dots/face.webp`, as background decoration. Never the two side photos.
- The best portfolio anyone has seen: creative, immersive, professional. Not generic, not a copy of Minecraft.
- No page scrolling except into the screen (Z), no navigation bar, no clutter in the background, Night amber palette. Name high and prominent.
- All motion on one clock, smooth, not too fast.
- Work locally and review changes together.

## The design
Inspired by glgl.me (the owner's reference): a living scene behind, plain readable content floating above it.
Five places one behind another along Z: home, work, how, about, contact. Scrolling goes into the screen.
- `src/dots/engine.ts`: WebGL2; a dithered night landscape in six colours (`--scene-0` to `--scene-5`). The camera passes its ridges, and the sun rises on the way. The portrait is scenery: faint, still, off-centre in the sky.
- `src/dots/camera.ts`: the one clock; a spring draws the camera to where it is going.
- `src/dots/Deck.tsx`: wheel, keys, swipe, and each text's place along Z.
- `npm run brand` renders the still shown without WebGL, and the link preview.

The owner rejected the version before this one: no head cut in slabs, no projects in the glasses, no turning face.

## Still to do
- Try it on a real phone. Run Lighthouse (CI does).

## Rules from the owner
- Do not push, open or merge a PR, or deploy without an explicit go-ahead in chat.
- Keep replies short.
- Never invent project details, skills, experience or numbers.
- Never run `npm audit fix --force`. Never expose secrets. Keep the production CSP as it is. The site must work without WebGL.
- Do not check out commits made between 15 December and the malware clean-up, and do not use an old copy of the project.
