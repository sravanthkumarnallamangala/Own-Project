# Hide N Seek Hunt - Asset Manifest

## Generated Visual Assets - Updated February 2025

### Icons
- **app_icon.png** (512x512)
  - Primary app icon for Play Store
  - Used on device home screen and app drawer
  - Green background with blue/red game circles

### Splash & Boot Screens
- **splash.png** (1024x1024)
  - Splash screen shown on app launch
  - Green gradient background with game logo

### Play Store Graphics
- **feature_graphic.png** (1024x500)
  - Featured app graphic on Play Store listing
  - Horizontal format with game title and tagline

### Screenshots (Portrait - 1080x1920)
- **screenshot_menu.png**
  - Main menu with HIDE MODE and SEEK MODE buttons
  - Used as primary Play Store screenshot

- **screenshot_hide.png**
  - Hide mode gameplay
  - Shows player (blue circle), seekers (red), hiding spots (yellow)
  - Top bar with timer, score, mode indicator

- **screenshot_seek.png**
  - Seek mode gameplay
  - Shows objectives to find hidden players
  - Highlight found vs unfound objects

## Asset Directory Structure

```
assets/
├── images/
│   ├── icon.png                  (512x512)
│   ├── splash.png                (1024x1024)
│   ├── feature_graphic.png        (1024x500)
│   ├── screenshot_menu.png        (1080x1920)
│   ├── screenshot_hide.png        (1080x1920)
│   ├── screenshot_seek.png        (1080x1920)
│   └── (additional game textures/sprites)
└── sounds/
    ├── caught.wav                (alert sound)
    ├── found.wav                 (success sound)
    ├── background.mp3            (game music)
    └── ui_click.wav              (UI interaction)

```

## Integration Instructions

### For buildozer.spec
Uncomment these lines in buildozer.spec:
```
icon.filename = %(source.dir)s/assets/images/icon.png
presplash.filename = %(source.dir)s/assets/images/splash.png
```

### For Play Store Submission
Upload to Google Play Console:
1. App Icon: assets/images/icon.png (512x512)
2. Feature Graphic: assets/images/feature_graphic.png (1024x500)
3. Screenshots: screenshot_menu.png, screenshot_hide.png, screenshot_seek.png
4. Splash Screen: splash.png (used on launch)

## Notes
- All images are generated programmatically for quick prototyping
- For production release, replace with professional artwork
- Animations and more detailed graphics can be added later
- Sound files are placeholders; record/source actual audio before release

Last Updated: February 19, 2025
