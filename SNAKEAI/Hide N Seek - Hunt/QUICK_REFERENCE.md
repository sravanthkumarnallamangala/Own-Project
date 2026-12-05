# QUICK REFERENCE CARD

## Hide N Seek - Hunt | Command Cheat Sheet

**Location**: c:\Users\Welcome\Desktop\SNAKEAI\Hide N Seek - Hunt\

---

### 🎮 TEST LOCALLY (5 min)

```bash
cd "Hide N Seek - Hunt"
python -m pip install -r requirements.txt
python main.py
```

Then click **HIDE MODE** or **SEEK MODE** and play.

---

### 🎨 GENERATE ASSETS (5 min)

```bash
python -m pip install pillow
python generate_assets.py
```

Creates: `assets/images/icon.png`, `splash.png`, `feature_graphic.png`, `screenshot_*.png`

---

### 🏗️ BUILD DEBUG APK (20-30 min)

**Windows (Docker Desktop)**:
```powershell
docker pull kivy/buildozer
docker run --rm -it -v ${PWD}:/home/user/app -w /home/user/app kivy/buildozer /bin/bash -lc "buildozer android debug"
```

**Linux/macOS**:
```bash
chmod +x build_apk.sh
./build_apk.sh
```

Output: `bin/hide_n_seek_hunt-0.2-debug.apk`

---

### 📱 INSTALL ON PHONE

```bash
adb install bin/hide_n_seek_hunt-0.2-debug.apk
```

Or manually: Copy APK to phone, tap to install.

---

### 🔑 CREATE SIGNING KEY (1 time only)

```bash
keytool -genkey -v -keystore hide_and_seek_release.keystore \
  -alias hideseek_key -keyalg RSA -keysize 2048 -validity 10000
```

Then update `buildozer.spec` with password and key path (see SETUP_AND_BUILD.md Step 7).

---

### 📦 BUILD RELEASE APK (25-35 min)

**Windows (Docker Desktop)**:
```powershell
docker run --rm -it -v ${PWD}:/home/user/app -w /home/user/app kivy/buildozer /bin/bash -lc "buildozer android release"
```

**Linux/macOS**:
```bash
buildozer android release
```

Output: `bin/hide_n_seek_hunt-0.2-release.aab` (signed for Play Store)

---

### 📋 QUICK CHECKLIST

- [ ] **Run `python main.py`** - Does the game work locally?
- [ ] **Run `python generate_assets.py`** - Do assets generate without errors?
- [ ] **Uncomment lines in `buildozer.spec`** - Icon and splash image paths
- [ ] **Build debug APK** - Does it build successfully?
- [ ] **Test on Android** - Does the game run on your phone?
- [ ] **Create signing key** - Keystore generated?
- [ ] **Update `buildozer.spec`** - Keystore path and password set?
- [ ] **Build release APK** - Production build complete?
- [ ] **Upload to Play Console** - APK/AAB uploaded and metadata filled in?

---

### 📂 KEY FILES

| File | Purpose |
|------|---------|
| `main.py` | Complete game source code |
| `buildozer.spec` | Android build configuration |
| `generate_assets.py` | Create icon/splash/screenshots |
| `SETUP_AND_BUILD.md` | 10-step build guide |
| `PLAY_STORE_SUBMISSION.md` | Play Store submission steps |
| `README.md` | Feature overview |
| `assets/images/` | Generated graphics |

---

### 🆘 COMMON ISSUES

**"keytool not found"**
- Install Java: https://www.oracle.com/java/technologies/downloads/
- Or use full path: `C:\Program Files\Java\jdkX.X.X\bin\keytool`

**"Docker not found"**
- Install Docker Desktop: https://www.docker.com/products/docker-desktop
- Start Docker application

**"APK too large"**
- Compress assets
- Remove unused files
- Check `.buildozer/android/platform/build/libs`

**"App crashes on Android"**
- Test locally first: `python main.py`
- Check logcat: `adb logcat | grep python`
- Ensure all imports available in buildozer.spec

---

### 📞 DOCUMENTATION REFERENCE

| Task | Read This |
|------|-----------|
| Full setup workflow | `SETUP_AND_BUILD.md` |
| Play Store submission | `PLAY_STORE_SUBMISSION.md` |
| Feature checklist | `COMPLETENESS_CHECKLIST.md` |
| Sound integration | `SOUND_INTEGRATION.md` |
| Game overview | `PROJECT_SUMMARY.md` |
| Asset info | `assets/ASSET_MANIFEST.md` |

---

### 🚀 FASTEST PATH TO PLAY STORE (Est. 3 hours)

1. ✅ **Test locally** (5 min): `python main.py`
2. ✅ **Generate assets** (5 min): `python generate_assets.py`
3. ✅ **Build debug APK** (30 min): Docker build command
4. ✅ **Test on phone** (10 min): `adb install`
5. ✅ **Create keystore** (5 min): keytool command
6. ✅ **Build release APK** (35 min): Docker release build
7. ✅ **Upload to Play Console** (30 min): App metadata + APK
8. ⏳ **Wait for approval** (24-48 hours): Google Play review
9. 🎉 **Live on Play Store!**

---

### ✨ TIPS

- Keep `hide_and_seek_release.keystore` file safe (needed for future updates)
- Use `.gitignore` to exclude `buildozer.spec` passwords if using Git
- Test on multiple Android devices before launch
- Monitor Play Store reviews and ratings after launch
- Plan for v0.3 enhancements (multiplayer, more levels, sounds)

---

**All commands assume you're in the `Hide N Seek - Hunt` directory.**

**For full details, see SETUP_AND_BUILD.md**

---

*Game Ready for Play Store | February 19, 2025* ✅
