#!/usr/bin/env python3
"""
Generate visual assets for Hide N Seek Hunt game.
Requires: pillow (PIL)
Install: pip install pillow
Run: python generate_assets.py
"""

from PIL import Image, ImageDraw, ImageFont
import os


def create_asset_dir():
    """Create assets directory structure."""
    os.makedirs("assets/images", exist_ok=True)
    os.makedirs("assets/sounds", exist_ok=True)
    print("✓ Created assets/ directories")


def create_icon(size=512):
    """Create app icon (512x512) with game logo."""
    img = Image.new("RGB", (size, size), color=(30, 165, 75))  # Green background
    draw = ImageDraw.Draw(img)
    
    # Draw a simple hide-and-seek themed icon
    # Circle 1 (hider)
    draw.ellipse([50, 100, 200, 250], fill=(0, 130, 200), outline=(255, 255, 255), width=5)
    # Circle 2 (seeker)
    draw.ellipse([312, 100, 462, 250], fill=(220, 50, 50), outline=(255, 255, 255), width=5)
    # Text
    text = "HIDE\nSEEK"
    draw.text((256, 300), text, fill=(255, 255, 255), anchor="mm", align="center")
    
    icon_path = "assets/images/icon.png"
    img.save(icon_path)
    print(f"✓ Created icon: {icon_path}")


def create_splash(width=1024, height=1024):
    """Create splash screen (1024x1024)."""
    img = Image.new("RGB", (width, height), color=(50, 180, 100))
    draw = ImageDraw.Draw(img)
    
    # Background gradient effect (simple two-color blocks)
    for y in range(0, height, 50):
        color_intensity = int(50 + (180 * y / height))
        draw.rectangle([0, y, width, y+50], fill=(int(color_intensity*0.3), int(color_intensity), int(color_intensity*0.5)))
    
    # Central game logo
    # Draw hiding spots (circles)
    draw.ellipse([150, 200, 350, 400], fill=(255, 200, 100), outline=(255, 255, 255), width=8)
    draw.ellipse([650, 200, 850, 400], fill=(255, 200, 100), outline=(255, 255, 255), width=8)
    
    # Game title
    title = "HIDE N SEEK\nHUNT"
    draw.text((width//2, height//2 + 100), title, fill=(255, 255, 255), anchor="mm", align="center")
    
    # Subtitle
    subtitle = "Choose to Hide or Seek!"
    draw.text((width//2, height - 150), subtitle, fill=(200, 255, 200), anchor="mm", align="center")
    
    splash_path = "assets/images/splash.png"
    img.save(splash_path)
    print(f"✓ Created splash: {splash_path}")


def create_feature_graphic(width=1024, height=500):
    """Create Play Store feature graphic (1024x500)."""
    img = Image.new("RGB", (width, height), color=(30, 150, 80))
    draw = ImageDraw.Draw(img)
    
    # Add gradient effect vertically
    for y in range(0, height, 20):
        color_val = int(30 + (120 * y / height))
        draw.rectangle([0, y, width, y+20], fill=(30, color_val, 60))
    
    # Game title - centered
    title = "HIDE N SEEK HUNT"
    draw.text((width//2, height//3), title, fill=(255, 255, 255), anchor="mm", align="center")
    
    # Tagline
    tagline = "Dual Mode Hide & Seek Game"
    draw.text((width//2, height//2 + 50), tagline, fill=(200, 255, 200), anchor="mm", align="center")
    
    # Features list (simplified)
    features = "Hide from AI Seekers | Find Hidden Opponents | Timed Challenges"
    draw.text((width//2, height - 100), features, fill=(255, 255, 200), anchor="mm", align="center")
    
    feature_path = "assets/images/feature_graphic.png"
    img.save(feature_path)
    print(f"✓ Created feature graphic: {feature_path}")


def create_screenshots():
    """Create sample gameplay screenshots (1080x1920 portrait)."""
    width, height = 1080, 1920
    
    # Screenshot 1: Menu Screen
    img1 = Image.new("RGB", (width, height), color=(230, 240, 235))
    draw1 = ImageDraw.Draw(img1)
    
    draw1.rectangle([0, 0, width, height//4], fill=(50, 180, 100))
    draw1.text((width//2, height//8), "HIDE N SEEK HUNT", fill=(255, 255, 255), anchor="mm", align="center")
    
    # Drawing buttons
    draw1.rectangle([150, height//2 - 150, width-150, height//2 - 50], fill=(0, 120, 200), outline=(255, 255, 255), width=5)
    draw1.text((width//2, height//2 - 100), "HIDE MODE", fill=(255, 255, 255), anchor="mm")
    
    draw1.rectangle([150, height//2 + 50, width-150, height//2 + 150], fill=(220, 50, 50), outline=(255, 255, 255), width=5)
    draw1.text((width//2, height//2 + 100), "SEEK MODE", fill=(255, 255, 255), anchor="mm")
    
    screenshot1_path = "assets/images/screenshot_menu.png"
    img1.save(screenshot1_path)
    print(f"✓ Created screenshot (menu): {screenshot1_path}")
    
    # Screenshot 2: Hide Mode Gameplay
    img2 = Image.new("RGB", (width, height), color=(50, 180, 100))
    draw2 = ImageDraw.Draw(img2)
    
    # Sky gradient
    for y in range(0, height//3, 30):
        draw2.rectangle([0, y, width, y+30], fill=(100, 200, 150))
    
    # Info bars at top
    draw2.rectangle([0, 0, width, 80], fill=(0, 0, 0, 128))
    draw2.text((50, 20), "Mode: HIDE", fill=(255, 255, 255), anchor="lm")
    draw2.text((width//2, 20), "Time: 45s", fill=(255, 255, 255), anchor="mm")
    draw2.text((width-50, 20), "Score: 45", fill=(255, 255, 255), anchor="rm")
    
    # Game objects (hiding spots)
    draw2.ellipse([150, 400, 350, 600], fill=(255, 200, 100), outline=(255, 255, 255), width=8)
    draw2.text((250, 500), "TENT", fill=(0, 0, 0), anchor="mm")
    
    draw2.ellipse([700, 300, 900, 500], fill=(255, 200, 100), outline=(255, 255, 255), width=8)
    draw2.text((800, 400), "BOX", fill=(0, 0, 0), anchor="mm")
    
    # Player (blue circle)
    draw2.ellipse([480, 1600, 600, 1720], fill=(0, 130, 200), outline=(255, 255, 255), width=5)
    
    # Seeker/enemy (red circle)
    draw2.ellipse([200, 800, 350, 950], fill=(220, 50, 50), outline=(255, 255, 255), width=5)
    
    screenshot2_path = "assets/images/screenshot_hide.png"
    img2.save(screenshot2_path)
    print(f"✓ Created screenshot (hide mode): {screenshot2_path}")
    
    # Screenshot 3: Seek Mode Gameplay
    img3 = Image.new("RGB", (width, height), color=(50, 180, 100))
    draw3 = ImageDraw.Draw(img3)
    
    # Info bars
    draw3.rectangle([0, 0, width, 80], fill=(0, 0, 0, 128))
    draw3.text((50, 20), "Mode: SEEK", fill=(255, 255, 255), anchor="lm")
    draw3.text((width//2, 20), "Time: 38s", fill=(255, 255, 255), anchor="mm")
    draw3.text((width-50, 20), "Found: 1/2", fill=(255, 255, 255), anchor="rm")
    
    # Hiding spots - one found, one not found
    draw3.ellipse([150, 400, 350, 600], fill=(150, 150, 150), outline=(255, 255, 255), width=8)
    draw3.text((250, 500), "FOUND!", fill=(255, 255, 0), anchor="mm")
    
    draw3.ellipse([700, 300, 900, 500], fill=(255, 200, 100), outline=(255, 255, 255), width=8)
    draw3.text((800, 400), "SEEK", fill=(0, 0, 0), anchor="mm")
    
    # Bottom instruction
    draw3.text((width//2, height-100), "Tap on objects to find hidden players!", fill=(255, 255, 200), anchor="mm")
    
    screenshot3_path = "assets/images/screenshot_seek.png"
    img3.save(screenshot3_path)
    print(f"✓ Created screenshot (seek mode): {screenshot3_path}")


def create_asset_manifest():
    """Create a manifest file documenting all assets."""
    manifest = """# Hide N Seek Hunt - Asset Manifest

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
"""
    
    manifest_path = "assets/ASSET_MANIFEST.md"
    with open(manifest_path, "w", encoding="utf-8") as f:
        f.write(manifest)
    print(f"✓ Created manifest: {manifest_path}")


def main():
    print("=" * 60)
    print("Hide N Seek Hunt - Asset Generator")
    print("=" * 60)
    
    create_asset_dir()
    create_icon(512)
    create_splash(1024, 1024)
    create_feature_graphic(1024, 500)
    create_screenshots()
    create_asset_manifest()
    
    print("\n" + "=" * 60)
    print("✓ Asset generation complete!")
    print("=" * 60)
    print("\nGenerated files:")
    print("  - assets/images/icon.png (512x512)")
    print("  - assets/images/splash.png (1024x1024)")
    print("  - assets/images/feature_graphic.png (1024x500)")
    print("  - assets/images/screenshot_menu.png (1080x1920)")
    print("  - assets/images/screenshot_hide.png (1080x1920)")
    print("  - assets/images/screenshot_seek.png (1080x1920)")
    print("  - assets/ASSET_MANIFEST.md")
    print("\nNext steps:")
    print("  1. Review generated images in assets/images/")
    print("  2. Customize or replace with professional artwork if needed")
    print("  3. Uncomment icon/splash paths in buildozer.spec")
    print("  4. Add sound files to assets/sounds/")
    print("  5. Build APK: ./build_apk.sh or use Docker")


if __name__ == "__main__":
    main()
