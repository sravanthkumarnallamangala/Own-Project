PLAY STORE SUBMISSION CHECKLIST

Game: Hide N Seek - Hunt
Status: Ready for testing and Play Store submission prep
Updated: February 19, 2025

---

COMPLETED ITEMS:

✓ Core Gameplay Implementation
  - Hide Mode: Player evades AI seekers, hides in objects, survives timer.
  - Seek Mode: Player finds hidden opponents by clicking on shelters.
  - Dual-mode menu with mode selection and score tracking.
  - Time limits (60 seconds per round).
  - Scoring system with bonuses.

✓ Project Structure & Build System
  - main.py: Full game logic with dual modes and AI.
  - requirements.txt: Dependencies (Kivy).
  - buildozer.spec: Android packaging configuration (updated for v0.2).
  - Dockerfile + build_apk.sh: Reproducible Buildozer build.
  - README.md: Comprehensive docs with features and build instructions.
  - LICENSE: MIT license for legal compliance.
  - PRIVACY_POLICY.md: Privacy policy template for Play Store.

✓ AI & Gameplay
  - Seeker AI: Patrol, detect, chase mechanics.
  - Hidden object system with morph/hide mechanics.
  - Collision detection and win/lose conditions.
  - UI with mode, timer, score, and info labels.

---

NEXT STEPS (To Complete Before Play Store Upload):

1. CREATE RELEASE SIGNING KEY
   $ keytool -genkey -v -keystore hide_and_seek_release.keystore \
     -alias hideseek_key -keyalg RSA -keysize 2048 -validity 10000
   
   Then update buildozer.spec:
   [buildozer]
   android.release_key = /path/to/hide_and_seek_release.keystore
   android.release_key_alias = hideseek_key
   android.release_key_alias_password = [your_password]
   android.release_key_password = [your_password]

2. ADD VISUAL ASSETS (Required for Play Store)
   a) App Icon (512x512 PNG minimum)
      - Save to: assets/images/icon.png
      - Also create adaptive icon layers if possible
   
   b) Splash/Presplash Image (1024x1024 PNG)
      - Save to: assets/images/splash.png
      - Update buildozer.spec paths:
        icon.filename = %(source.dir)s/assets/images/icon.png
        presplash.filename = %(source.dir)s/assets/images/splash.png
   
   c) Play Store Graphics Assets
      - Feature Graphic: 1024x500 PNG
      - Icon: 512x512 PNG (also for app listing)
      - Screenshots: Min 2, max 8 (portrait orientation recommended)
         * Suggested: Menu screen, Hide mode in action, Seek mode gameplay
         * Format: 1080x1920 PNG or JPG
      - Video (optional): 30-sec gameplay trailer (YouTube upload)

3. ADD SOUNDS (Optional but Recommended)
   a) Sound files in assets/sounds/:
      - caught.wav or caught.mp3 (short alert sound)
      - background.mp3 (looping background music)
      - ui_click.wav (button/interaction sound)
   
   b) Integrate in main.py (e.g., on catch, on seek found):
      from kivy.core.audio import SoundLoader
      sound = SoundLoader.load('assets/sounds/caught.wav')
      sound.play()

4. PREPARE PLAY STORE LISTING
   a) Short Description (max 80 chars):
      "Choose to HIDE from monsters or SEEK to find them!
   
   b) Long Description (suggested):
      "Hide N Seek - Hunt is an exciting childhood classic with a twist!
      
      Choose your role:
      • HIDE: Evade intelligent AI seekers, find safe shelters, 
        morph into objects to blend in.
      • SEEK: Find all hidden opponents before time runs out.
      
      Features:
      - Dual-mode gameplay (hide & seek)
      - Smart AI opponent behavior
      - Timed challenges for fast-paced action
      - Progressive difficulty
      - Safe hiding spots and puzzle elements
      
      Perfect for kids and adults. Relive the thrill of childhood 
      hide-and-seek games!"
   
   c) Category: Action or Casual Games
   
   d) Content Rating: PEGI 3 / ESRB Everyone (no violence/mature content)

5. UPDATE PRIVACY POLICY
   - Edit PRIVACY_POLICY.md with actual contact email
   - Host on a public URL (e.g., GitHub Pages or your website)
   - Add the public URL to Play Console listing

6. BUILD RELEASE APK
   # Requires Linux or Linux VM (or set up Buildozer locally)
   $ buildozer android release
   
   Or in Docker (Windows/Mac):
   $ docker run --rm -it -v ${PWD}:/home/user/app \
     -w /home/user/app kivy/buildozer \
     /bin/bash -lc "buildozer android release"
   
   Output: bin/hide_and_seek_hunt-0.2-release.apk (or .aab)

7. TEST ON DEVICE
   - Install APK on Android test device
   - Test both Hide and Seek modes
   - Verify collision detection, AI behavior, UI responsiveness
   - Check sound playback (if added)
   - Test back button and menu navigation
   - Verify score/timer display

8. SUBMIT TO GOOGLE PLAY CONSOLE
   a) Create developer account ($25 one-time fee if not done)
   b) Register application (package name: org.example.hide_n_seek_hunt)
   c) Upload release APK/AAB
   d) Fill in app listing:
      - Title, description, short description
      - Category, content rating questionnaire
      - Screenshot, feature graphic, icon
      - Privacy policy URL
      - Contact info, website (if available)
   e) Review and submit for approval
   f) Monitor review status (typically 24-48 hours)

---

OPTIONAL ENHANCEMENTS (Post-Launch):

- Add more maps and level progression
- Implement power-ups (speed boost, invisibility, radar)
- Add character skins and customization
- High-score leaderboard (local or cloud-based)
- Multiplayer support (network-based play)
- More sophisticated AI patterns
- Particle effects for caught/found events
- Settings menu (difficulty, sound toggle, etc.)

---

VERSION HISTORY:

v0.1 - Initial prototype: single hide mode with seekers and hiding spots
v0.2 - Dual modes (hide & seek), menu, scoring, improved AI
v0.3 - (Future) Sound effects, graphics assets, Play Store release

---

CONTACT & SUPPORT:
For questions about the build process or Play Store submission, refer to:
- Buildozer docs: https://github.com/kivy/buildozer
- Google Play Console Help: https://support.google.com/googleplay/android-developer
- Kivy documentation: https://kivy.org/doc/stable/

---

Ready to build! Next command to test locally:

$ python -m pip install -r requirements.txt
$ python main.py
