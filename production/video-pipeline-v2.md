# Fardachi Video Production Pipeline v2

## Decision

Retire the static-SVG-scene plus slow-zoom workflow for Reels. It is not an acceptable primary video format for Fardachi.

Adopt a hybrid, code-driven production pipeline:

1. **Remotion** for the main 9:16 video composition, animated typography, simulated product interfaces, cursor/type-on interactions, transitions, audio timing, and phrase-level captions. The project is suitable for an individual creator and its current license permits commercial video creation for eligible individuals and teams of up to three; re-check the license if the operating entity or team changes.
2. **Pexels / Pixabay** for carefully selected real-world B-roll and visual cutaways. Keep asset URLs, creator/source, license page, and download date in a per-video manifest. Do not use a stock clip as filler; each clip must explain or intensify the narration.
3. **FFmpeg** for final encoding, audio mastering, loudness normalization, and technical validation.
4. **Persian TTS benchmark** before choosing a permanent voice: compare at least three candidates on the same Persian script, including ParsVoice-XTTS and raydata-tts/pocket-tts-farsi-v2. Listen to the samples; do not approve a voice based on successful file generation alone. Check each model's code and weight license separately before commercial use.
5. **Motion Canvas** remains an optional specialist tool for complex vector explainers that need tightly synchronized animation. It is free/open-source and designed for informative vector animation synchronized with voice-over, but Remotion is the primary renderer for repeatable social templates.

## Required Reel grammar

Every Reel must use a storyboard with a visual change every 1–3 seconds, unless a deliberate pause is needed:

- 0–2s: strong visual hook; not a title card.
- 2–7s: problem shown visually (real screen, interface, or concrete scenario).
- 7–20s: step-by-step demonstration with cursor, typing, highlights, and before/after state.
- 20–30s: payoff/result with a clear visual comparison.
- final 2–4s: one specific CTA and brand signature.

Use varied visual modes: real B-roll, simulated AI product UI, animated diagrams, kinetic Persian typography, screen recordings where legally and technically possible, and concise comparison frames. Do not make every scene a text card.

## Audio and captions

- Narration is written for spoken Persian, not translated word-for-word from English.
- Avoid English terms in narration when a natural Persian equivalent exists; when unavoidable, add a pronunciation guide and manually audition it.
- Captions must be phrase-level, synchronized to speech, right-to-left, and placed inside Instagram safe zones.
- Mix voice, restrained music, and sound effects separately; never let music mask speech.
- No voice model is approved until a human has listened to the actual rendered sample.

## Quality gates

A Reel is not marked final unless all are true:

- The opening hook communicates a concrete benefit or curiosity in under two seconds.
- At least three distinct visual treatments are used where the subject allows.
- The visual changes are motivated by the script; no decorative motion for its own sake.
- Persian spelling, typography, RTL layout, punctuation, and line breaks are manually reviewed.
- Captions are synchronized and readable on a phone-sized preview.
- English names and technical terms are pronunciation-checked in the actual audio.
- Music/SFX are licensed for the intended use and mixed below narration.
- The MP4 is 1080x1920, H.264, 30 fps, AAC audio, and passes ffprobe checks.
- A contact sheet and a low-resolution preview are reviewed before the export is called final.
- Nothing is published without the user's approval.

## First pilot

Rebuild the existing "better prompts" topic as a 25–35 second demonstration, not a slideshow:

- Show a realistic chat interface.
- Type the weak request live.
- Reveal the vague answer briefly.
- Transform the request on screen by adding audience, goal, constraints, and output format.
- Show a visibly improved result.
- Add phrase-synchronized Persian captions, sound design, and a concise CTA.

The pilot must be reviewed before converting this pipeline into the default content factory.

## Cost policy

Use free software and free-licensed assets only. Do not purchase credits, subscribe to services, or use Creative Claw. Local open video-generation models are optional experiments only: model weights may be free, but practical rendering can require substantial GPU resources and is not assumed to be zero-cost.
