TILTALLY — UPDATED FILES
=======================

Replace these three files in your existing Tiltally website/repository:
  index.html
  app.js
  style.css

KEEP every other file in the repository, including:
  engine.js, art.js, daily.js, progress.js, drag.js,
  your favicon/images, about/privacy pages and other assets.
Do NOT upload this ZIP as a replacement for the entire repository.

WHAT CHANGED
- Working background music: an original, gentle Web Audio loop that starts
  after the first player interaction. No external audio file required.
- Separate Music and Sound Effects switches, plus a volume slider.
- More distinct placement, weighing, result, clear and restore SFX.
- Music pauses when the tab is hidden; sound preferences persist locally.
- Redesigned balance-scale SVG and polished movement/feedback styles.
- More readable item size/contents descriptions without revealing weights.
- Links to Spydle, Historale and Cost Guesser in both the page and results.

IMPORTANT
- Object definitions and their true weights live outside app.js, probably
  in daily.js or a catalog imported by it. Share those files for a proper
  review of ambiguous item descriptions. We did not change reference weights.
- If you previously muted sound, the new settings respect that choice.
  Tap the speaker icon and switch Music on.
- This update was syntax-checked and exercised in Chromium with a mock
  version of the missing game modules, on mobile and desktop. Full gameplay
  integration still needs testing in your live repository.
- It is normal for browsers to block music before the first interaction.

After publishing, hard refresh your website and test a weighing on a phone.
