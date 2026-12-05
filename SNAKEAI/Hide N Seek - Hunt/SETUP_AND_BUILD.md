SETUP AND BUILD GUIDE

Project: Hide N Seek - Hunt
Status: Complete and ready to build
Updated: February 19, 2025

=============================================================================

QUICK START (5 MINUTES)

If you just want to test the game locally:

```bash
cd "Hide N Seek - Hunt"
python -m pip install -r requirements.txt
python main.py
```

Then:
1. Click "HIDE MODE" or "SEEK MODE"
2. In HIDE: Move around, hide in yellow circles, avoid red seekers
3. In SEEK: Tap on yellow circles to find hidden opponents
4. Return to menu when done

=============================================================================

COMPLETE BUILD WORKFLOW (Windows)

STEP 1: GENERATE VISUAL ASSETS (5 minutes)
Purpose: Create icon, splash, and screenshot images for Play Store

```bash
cd "Hide N Seek - Hunt"
python -m pip install pillow
python generate_assets.py
```

What this does:
✓ Creates assets/images/ directory
✓ Generates app icon (512x512)
✓ Generates splash screen (1024x1024)
✓ Generates Play Store feature graphic (1024x500)
✓ Generates 3 gameplay screenshots (1080x1920)
✓ Creates ASSET_MANIFEST.md documentation

Result: All images in assets/images/ ready for Play Store


STEP 2: UPDATE buildozer.spec (2 minutes)
Purpose: Enable generated assets in Android build

Edit `buildozer.spec` and find these lines (around line 30-33):
```
# (str) Path to application icon
#icon.filename = %(source.dir)s/assets/icon.png

# (str) Presplash image
#presplash.filename = %(source.dir)s/assets/splash.png
```

Uncomment them (remove the #):
```
# (str) Path to application icon
icon.filename = %(source.dir)s/assets/images/icon.png

# (str) Presplash image
presplash.filename = %(source.dir)s/assets/images/splash.png
```

Save the file.


STEP 3: TEST LOCALLY (5 minutes)
Purpose: Verify game works and both modes are playable

```bash
python -m pip install -r requirements.txt
python main.py
```

Tests to perform:
□ Click "HIDE MODE"
  - Player (blue circle) appears
  - Timer counts down from 60
  - Red seekers chase you
  - Yellow circles show hiding spots
  - Move mouse/touch to "HIDE MODE" -> survive 60s or hide to win
□ Return to menu (wait for time up or click)
□ Click "SEEK MODE"
  - Timer counts down from 60
  - Click on yellow circles to find hidden opponents
  - Score increases as you find opponents
  - Win when found all 2 opponents
□ Verify UI displays correctly
  - Mode label visible
  - Timer updates in real-time
  - Score updates
  - Info text shows status

If all tests pass: ✓ Ready to build APK


STEP 4: BUILD DEBUG APK (15-20 minutes)
Purpose: Create Android app file for testing

Prerequisites:
- Docker Desktop installed (Windows/Mac) OR
- Native Buildozer on Linux
- ~10GB free disk space

Windows PowerShell (Recommended):
```powershell
# Make sure Docker Desktop is running
docker pull kivy/buildozer
docker run --rm -it -v ${PWD}:/home/user/app -w /home/user/app kivy/buildozer /bin/bash -lc "buildozer android debug"
```

Linux/macOS:
```bash
chmod +x build_apk.sh
./build_apk.sh
```

What happens:
1. Downloads Android SDK, NDK, Java (first time: 5-10 minutes)
2. Compiles Python code to Android package
3. Packages app with assets (images, sounds)
4. Creates debug APK (unsigned)
5. Saves to: bin/hide_n_seek_hunt-0.2-debug.apk

Expected output at end:
```
[INFO]: APK created at bin/hide_n_seek_hunt-0.2-debug.apk
```

If build fails, check:
□ Docker is running (Windows/Mac)
□ At least 10GB free disk space
□ No special characters in folder path
□ buildozer.spec is valid (no syntax errors)


STEP 5: TEST ON ANDROID DEVICE (5 minutes)
Purpose: Verify app works on actual phone

Prerequisites:
- Android phone/tablet with USB debugging enabled
- USB cable
- ADB installed (Android SDK tools)

Install debug APK:
```bash
# Windows PowerShell
adb install bin/hide_n_seek_hunt-0.2-debug.apk

# Linux/Mac
adb install bin/hide_n_seek_hunt-0.2-debug.apk
```

Or manually:
1. Copy APK from bin/ folder to phone
2. Open file manager on phone
3. Tap APK to install
4. Launch app from home screen

Testing on device:
□ App launches
□ Menu displays clearly
□ Can select HIDE MODE
  - Game runs at good speed
  - No crashes
  - Can interact with touches
  - Game ends when caught or timer runs out
□ Can select SEEK MODE
  - Can tap objects to find players
  - Score updates
  - Game ends when found all or timer runs out
□ Can return to menu after game
□ UI is readable on phone screen

If all tests pass: ✓ Ready for release build


STEP 6: CREATE RELEASE SIGNING KEY (3 minutes)
Purpose: Generate cryptographic key to sign production APK

This requires keytool (comes with Java). First, find Java:

Windows (PowerShell):
```powershell
# Find Java installation
Get-Command keytool
```

If not found, Java may not be in PATH. Keytool is at:
```
C:\Program Files\Java\jdkX.X.X\bin\keytool.exe
```

Generate keystore:
```bash
keytool -genkey -v -keystore hide_and_seek_release.keystore \
  -alias hideseek_key \
  -keyalg RSA -keysize 2048 -validity 10000
```

You'll be prompted for:
```
Enter keystore password: [create a strong password, remember it!]
Re-enter new password: [repeat]
What is your first and last name? [Your Name]
What is the name of your organizational unit? [Games]
What is the name of your organization? [Your Company]
What is the name of your City or Locality? [City]
What is the name of your State or Province? [State]
What is the two-letter country code for this location? [US]
Is CN=[Your Name], OU=Games, O=[Your Company], L=[City], ST=[State], C=[US] correct? [yes]
```

Result: File `hide_and_seek_release.keystore` created (keep this safe!)


STEP 7: UPDATE buildozer.spec WITH KEYSTORE (2 minutes)
Purpose: Tell Buildozer where to find and use signing key

Edit buildozer.spec, find [buildozer] section (bottom), and add:

```
[buildozer]
log_level = 2

# Release key signing
android.release_key = /path/to/hide_and_seek_release.keystore
android.release_key_alias = hideseek_key
android.release_key_alias_password = [YOUR_PASSWORD_FROM_STEP_6]
android.release_key_password = [YOUR_PASSWORD_FROM_STEP_6]
```

Replace [YOUR_PASSWORD_FROM_STEP_6] with the password you created.

WARNING: Keep this keystore file and password safe!
- You'll need it for future app updates
- Don't commit to public repositories
- Add to .gitignore if using Git


STEP 8: BUILD RELEASE APK (20-30 minutes)
Purpose: Create signed production APK for Google Play Store

Windows PowerShell:
```powershell
docker run --rm -it -v ${PWD}:/home/user/app -w /home/user/app kivy/buildozer /bin/bash -lc "buildozer android release"
```

Linux/macOS:
```bash
buildozer android release
```

Expected output at end:
```
[INFO]: Build succeeded
[INFO]: APK available at bin/hide_n_seek_hunt-0.2-release.aab
(or .apk depending on your build settings)
```

Result: Signed APK in bin/


STEP 9: PREPARE GOOGLE PLAY CONSOLE (15 minutes)
Purpose: Set up app listing on Play Store

Requirements:
- Google Play Developer account ($25 one-time fee if new)
- Generated APK from STEP 8
- Generated images from STEP 1

Go to: https://play.google.com/console/

1. Create new app
   - App name: "Hide N Seek - Hunt"
   - Package name: "org.example.hide_n_seek_hunt"
   
2. Fill app store listing:
   - Short description: "Choose to hide or seek in this thrilling game!"
   - Full description: (see PLAY_STORE_SUBMISSION.md)
   - Screenshots: (upload 3 from assets/images/screenshot_*.png)
   - Feature graphic: (upload assets/images/feature_graphic.png)
   - App icon: (upload assets/images/icon.png)
   - Category: Action or Casual Games
   - Content rating: Everyone (PEGI 3)
   - Privacy policy: (see PRIVACY_POLICY.md)

3. Upload signed APK/AAB from Step 8

4. Review and submit for approval


STEP 10: MONITOR REVIEW & PUBLISH (varies, typically 24-48 hours)
Purpose: Wait for Play Store approval and publish

Google Play will review your app:
- Automated checks for malware, permissions, policy compliance
- Manual review by Google (usually quick)
- May request changes

Once approved:
1. App appears in Play Store
2. Users can search and install
3. Monitor reviews and ratings
4. Update app as needed

=============================================================================

TROUBLESHOOTING

Problem: "Docker command not found"
Solution: 
  1. Install Docker Desktop: https://www.docker.com/products/docker-desktop
  2. Start Docker Desktop application
  3. Try again in new PowerShell window

Problem: "APK not created" but no error shown
Solution:
  1. Check buildozer output carefully for errors
  2. Ensure buildozer.spec syntax is correct (no extra spaces)
  3. Try clearing build cache: rm -r .buildozer build in project root
  4. Rebuild from scratch

Problem: Java/keytool not found when generating keystore
Solution:
  1. Download and install Java JDK: https://www.oracle.com/java/technologies/downloads/
  2. Add to PATH or use full path: "C:\Program Files\Java\jdkX.X.X\bin\keytool"

Problem: App crashes on Android device
Solution:
  1. Check logcat: adb logcat | grep python
  2. Ensure all required files exist (buildozer.spec, main.py)
  3. Test locally first: python main.py
  4. Check for file path issues (use relative paths, not absolute)

Problem: Sounds not playing on Android
Solution:
  1. Add sound files to assets/sounds/
  2. Update source.include_exts in buildozer.spec to include .wav,.mp3
  3. Rebuild APK
  4. Test with device volume on

Problem: APK too large (>100MB)
Solution:
  1. Compress images (use .jpg instead of .png where possible)
  2. Remove unused assets
  3. Use APK size analyzer in Android Studio to identify large files

=============================================================================

OPTIONAL ENHANCEMENTS (Post-Launch)

Add sound effects:
1. Download or create 4 sound files (see SOUND_INTEGRATION.md)
2. Place in assets/sounds/
3. Sound integration code is already in main.py - just uncomment!
4. Rebuild APK

Add more levels:
1. Modify HIDDEN_OBJECT_COUNT and SEEKER_COUNT in main.py
2. Add more variety to gameplay
3. Test and rebuild

Add multiplayer:
1. Advanced feature requiring networking library
2. Would require significant code changes
3. Consider for future version

=============================================================================

FINAL CHECKLIST BEFORE SUBMITTING TO PLAY STORE

□ Tested locally (python main.py works)
□ Tested on Android device (both modes playable)
□ Visual assets generated (icon, splash, screenshots)
□ buildozer.spec updated with asset paths
□ Release keystore generated and configured
□ Release APK built successfully
□ No crash logs or errors
□ Gameplay is smooth and responsive
□ Win/lose conditions work correctly
□ Timer and scoring work correctly
□ UI is clear and readable on small screens
□ Privacy policy completed
□ Play Store listing metadata prepared
□ Content rating questionnaire answered
□ All required images uploaded

Once all checked: You're ready to submit to Google Play!

=============================================================================

SUPPORT & RESOURCES

Official Docs:
- Kivy: https://kivy.org/doc/stable/
- Buildozer: https://github.com/kivy/buildozer
- Google Play Console: https://support.google.com/googleplay/android-developer
- Android SDK: https://developer.android.com/studio

Community:
- Kivy Discord: https://discord.gg/kivy
- Stack Overflow: Tag with [kivy]

Generated Files in This Project:
- generate_assets.py - Asset generator script
- buildozer.spec - Android build configuration
- main.py - Complete game source code
- README.md - Feature documentation
- PLAY_STORE_SUBMISSION.md - Detailed submission steps
- SOUND_INTEGRATION.md - Audio integration guide
- COMPLETENESS_CHECKLIST.md - Feature verification list

=============================================================================

You're all set! Follow the steps above to go from development to Play Store.

Any questions, refer to the documentation files or the resources above.

Good luck! 🎮

=============================================================================
