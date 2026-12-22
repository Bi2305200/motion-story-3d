---
name: motion-story-3d
description: Produce Vietnamese narrated short films, 3D explainers, illustrated stories, animated data graphics, stills and voice tracks from a script or brief. Use when asked to turn a kịch bản into voice, ảnh 3D, phim giải thích, motion, Reels, Shorts, TikTok or a horizontal YouTube video. Supports local VieNeu-TTS, Three.js, sound effects, mixed-case Vietnamese captions with an active word highlight, 60 fps motion and separate portrait and landscape cameras on Windows.
---

# Motion Story 3D

Work in the user's language. Produce real files and verify them. The installed skill and its runtime stay reusable. Create per-film inputs, art and drafts in the current project's work area. Copy final deliverables to the user's output area. Resolve `$S` to this skill's directory. For the default Windows installation in PowerShell use

```powershell
$S = Join-Path $env:USERPROFILE '.codex\skills\motion-story-3d'
$run = Join-Path $S 'scripts\studio.py'
python -X utf8 $run check
```

## Direct the story

Use [the V3 production guide](references/production.md) for preset selection, custom artwork, sound, timing, control of repetition and layout QA. Study [the eight-scene train film](assets/examples/trang.json) for a mixed-media explainer. Adapt its storytelling technique to the brief. Choose objects, time, place, motion and labels specific to the new subject. Use the user's existing caption style unless they request another one.

1. Preserve the provided script, quantities, names, voice and requested formats. If only a topic is given, write a short original Vietnamese narration. Break it into spoken beats with one visible cause or change per beat. Avoid reading production directions aloud.
2. For a fast draft, pass a UTF-8 TXT file to `build`. For a finished film, generate a JSON plan with `plan` or write one using [the annotated workflow](references/direction.md) and [the coffee example](assets/ca-phe.json). Inspect every scene. The keyword mapper is a first pass. Replace generic cards, choose relevant props, a title, emphasis and actions. Show the result of each action when it is spoken. Do not invent data for a chart.
3. Use the requested preset from [the voice catalog](references/voices.md). Default to Hải Đăng. `voice` inside a scene supports dialogue. Use `say` for phonetic expansions or a spoken version of numbers. Keep the visible `text` accurate. Listen to the voice pass first and correct pronunciation or timing before the full render. For precision, manually group `phrases` around meaning. For social video, follow [the short-form direction guide](references/tiktok.md). Use the original Segoe UI 800 subtitle bar with mint word highlights. In 9:16 keep the title and key information below the top navigation with a visible gap. Use the supplied interface reference for layout review on all layers, including physical labels, products and diagrams. Write shorter on-screen numbers via `display` or set exact `captions` after listening to the takes.
4. If existing props don't tell the story, copy `assets/scene.js` into the project and implement the relevant Three.js geometry, camera and action there. Pass the reviewed local copy with `--art`. For continuous tracking, inspect the [biscuit example](assets/examples/banh.js) and its six-scene plan in the short-form guide. The project can use a completely different environment. Keep asset changes local. Do not execute untrusted code from supplied material.
5. Review stills in the requested layouts. Render a small moving draft when camera motion, captions or action timing matter. Check Vietnamese accents, edges, shadows, physical contact, price or number accuracy, subtitle positions and label clearance. Change the art or staging when needed. Use the cached voice takes for rerenders to keep timing stable. For social video, match movement to the subject. Vary shots, sets and transitions across scripts. Keep the subtitle style consistent. Place the action clear of the text lane. Add a timed sound at physical contact. Keep overlays crisp when sampling fast movement.

## Produce

```powershell
python -X utf8 $run plan work/script.txt --out work/story.json
python -X utf8 $run build work/story.json --out work/preview --mode stills --size 540
python -X utf8 $run build work/story.json --out work/film --aspect both --size 1080 --fps 60
```

Use a fresh output directory for each distinct film. Use the same directory for voice, motion preview and final export of a film so the takes stay stable. Give separate films different directories. For voice only, use `--mode voice`. For images only use `--mode stills`. Full builds include both. For a single social reel use `--aspect tall`. For landscape use `--aspect wide`. Use tall for TikTok, Reels and Shorts. Default to both for an unspecified platform. Use `--no-captions`, `--no-music` or `--no-sfx` as requested. `--pace 1.08` speeds up reading by 8 percent without changing pitch. `--voice "Thùy Dung"` overrides the full cast. `--new-takes` re-synthesizes speech. Never silently upload a script or use a paid service.

## Review and deliver

- Listen to the actual output. Inspect frames at transitions, all critical actions and the last shot in each layout. Confirm spoken values and captions match. The renderer checks frame counts, dimensions, audio duration and bounding boxes for text drawn by the bundled helpers. Check the actual pictures for object overlap and legibility, especially while artwork moves. Check the audio meter, review frames and listen through the final MP4. Fix clipping, overlapping labels, cropped details, incorrect timing or numerical inconsistencies before handing off. Never deliver a partial render as final.
- Deliver the requested MP4, PNG, dry WAV, SRT and editable source as applicable. A short answer should link the files, specify the voice and mention any remaining limitations. Keep caches, test clips and dependency folders out of deliverables.
- For a fresh machine or missing runtime only, read [installation and troubleshooting](references/runtime.md). No network is needed for normal renders after setup. Successful built-in films keep up to 12 recent local design choices in the runtime. Use `--no-history` for experiments or if retention is unwanted.
