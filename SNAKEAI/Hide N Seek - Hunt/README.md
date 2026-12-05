Hide N Seek - Hunt
===================

This folder contains a Kivy-based implementation of the "Hide N Seek - Hunt" game and configuration for building an Android APK using Buildozer.

Quick test (Desktop)
---------------------
- Create a virtual environment and install dependencies:

```bash
python -m venv .venv
source .venv/bin/activate    # on Windows use `.venv\Scripts\activate`
pip install -r requirements.txt
```

- Run the game on desktop:

```bash
python main.py
```

Build Android APK (Linux / WSL / macOS)
-------------------------------------
This project includes `buildozer.spec`. Buildozer requires Linux/macOS (or WSL on Windows).

- Install Buildozer and dependencies (Ubuntu example):

```bash
sudo apt update && sudo apt install -y python3-pip python3-venv build-essential git
python3 -m pip install --user --upgrade buildozer
```

- From the project folder run:

```bash
# Initialize (already present in this repo)
# buildozer init

# Build debug APK (first build will download the Android toolchain)
buildozer -v android debug

# The generated APK will be in bin/ (e.g. bin/hide_n_seek_hunt-0.1-debug.apk)
```

Notes
-----
- The app entry point is `main.py` which uses Kivy. The `buildozer.spec` already lists `requirements = python3,kivy`.
- If you are on Windows, use WSL2 (Ubuntu) or a Linux VM to run Buildozer.
- Customize `buildozer.spec` for icons, permissions, and package metadata before release.

Want me to:
- Add touch UI polish (on-screen joystick / virtual buttons)?
- Add simple sprite art / sound integration and package assets?
- Prepare a signed release build and Play Store checklist?
Hide N Seek - Hunt

Enhanced multiplayer hide-and-seek game inspired by the popular Play Store title.

Features:
- **Dual Modes**: Choose to HIDE from seekers or SEEK to find hidden opponents.
- **Hide Mode**: Evade AI seekers, hide in objects/shelters, morph to blend in, survive the time limit.
- **Seek Mode**: Find all hidden players before time runs out by tapping on objects.
- **Progressive difficulty**: Multiple levels, increasing challenges.
- **AI Opponents**: Intelligent seeker behavior with vision, patrol, and chase mechanics.
- **Scoring system**: Earn points for survival time, finding opponents, and bonus time.
- **Safe shelters**: Hide in designated objects to avoid detection.
- **Fast-paced gameplay**: Timed challenges keep the action intense.

Run locally (desktop):

```bash
python -m pip install -r requirements.txt
python main.py
```

Generate placeholder assets
---------------------------
Run the included generator to create low-res demo sprites and short WAVs:

```bash
python assets/generate_placeholders.py
```

This creates images in `assets/images/` and sounds in `assets/sounds/`.

Gameplay Controls:
- **Hide Mode**: Tap to move the player. Move into yellow circles and stay still to hide/morph into an object.
- **Seek Mode**: Tap on yellow circles to search for hidden players. Found players turn gray.
- Return to menu: When caught or time runs out, tap to return to the mode selection menu.

Assets:
- Placeholder sound files can be added to `assets/sounds/` (e.g., `caught.wav`, `background.mp3`).
- Placeholder images in `assets/images/` for future graphics updates.

Sprite naming conventions
------------------------
- To enable animated sprites, add frame sequences to `assets/images/` using the naming pattern:
	- `player_0.png`, `player_1.png`, ... for the player
	- `seeker0_0.png`, `seeker0_1.png`, ... for seeker 0
	- `seeker1_0.png`, `seeker1_1.png`, ... for seeker 1
- The game will automatically use frames if they are present; otherwise it falls back to vector shapes.

Build for Android (using Buildozer + Docker)

This repo includes helper files to build an Android debug APK using Buildozer inside Docker.

Prerequisites:
- Docker Desktop (Windows) or Docker on Linux, or WSL2 with Docker.
- At least 10 GB free disk space (Android toolchain downloads).

Quick build (Linux or macOS):

```bash
chmod +x build_apk.sh
./build_apk.sh
```

Quick build (Windows PowerShell):

```powershell
# from project root
docker run --rm -it -v ${PWD}:/home/user/app -w /home/user/app kivy/buildozer /bin/bash -lc "buildozer android debug"
```

Result:
- The generated APK will be in `bin/` (for example `bin/hide_n_seek_hunt-0.1-debug.apk`).

Notes & troubleshooting:
- Buildozer typically requires a Linux environment. Using Docker Desktop on Windows is the easiest approach. WSL2 with Docker is also supported.
- If the `kivy/buildozer` image is not available, you can install Buildozer on a Linux VM or follow the official Buildozer docs: https://github.com/kivy/buildozer
- Replace placeholder assets in `assets/` with real images/audio before creating a release build.

Future Enhancements:
- Multiple maps and level progression.
- Power-ups and special abilities.
- Multiplayer support (network-based hide-and-seek).
- Leaderboard and achievement system.
- Enhanced graphics and animations.
- Sound effects and background music.
- Character customization and skins.

Hand-control (camera) notes
----------------------------
- This project includes an optional hook to integrate a hand-tracking module (MediaPipe/OpenCV). The Kivy app will attempt to import a `hand_control` module that should expose a `get_direction()` function returning a normalized (x,y) tuple.
- MediaPipe on Android requires custom provisioning (native wheels or recipes) and is not supported out-of-the-box by Buildozer. For quick desktop testing, install `opencv-python` and `mediapipe` in your venv and provide a `hand_control.py` that reads the camera and returns movement vectors.
- On Android, consider building a separate native extension or using an external service to stream hand data; I can help design that pipeline.

Desktop hand-control quick start
--------------------------------
- Install optional dependencies in your development venv (desktop only):

```bash
pip install opencv-python mediapipe
```

- The repo now includes a `hand_control.py` helper for desktop testing that runs the webcam in a background thread and exposes `get_direction()` used by the game.

Play Store & release checklist
-----------------------------
- Update `buildozer.spec` with a proper `version`, `android.release_key`, and `android.release_key_alias` before producing a signed release.
- Provide launcher icons and a high-resolution adaptive icon in `assets/` and set `icon.filename` in `buildozer.spec`.
- Test on physical devices across Android API levels listed in `buildozer.spec`.
- Prepare a privacy policy and follow Play Store content guidelines if the app uses camera permissions.

Generating a signing key (example)
---------------------------------
Use the Java `keytool` to generate a keystore for signing:

```bash
keytool -genkey -v -keystore key.keystore -alias myalias -keyalg RSA -keysize 2048 -validity 10000
```

Place the generated `key.keystore` in the project root (or update `buildozer.spec` to point to it), then set the alias and passwords in `buildozer.spec` before running `buildozer android release`.

Important: keep your keystore secure — losing it means you cannot publish updates under the same app id.
