Assets folder

- Place sound files in `assets/sounds/`:
  - `caught.wav`, `found.wav`, `background.mp3` (optional)
- Place animated sprite frames in `assets/images/`:
  - `player_0.png`, `player_1.png`, ...
  - `seeker0_0.png`, `seeker0_1.png`, ...
- Add an app icon at `assets/icon.png` and set `icon.filename` in `buildozer.spec`.

This repo includes automatic fallbacks to vector shapes and silent failures when assets are missing. Replace placeholder assets with your own images and audio for a polished build.
