SOUND INTEGRATION GUIDE

Project: Hide N Seek - Hunt
Purpose: Add sound effects and music to enhance gameplay
Status: Ready for integration
Updated: February 19, 2025

=============================================================================

SOUND FILES REQUIRED

1. **caught.wav** (or .mp3)
   - When: Hider is caught by seeker
   - Duration: 0.5-1.0 seconds
   - Type: Alert/error sound (high pitch warning)
   - Suggested: "BUZZ" or "WRONG" sound

2. **found.wav** (or .mp3)
   - When: Seeker finds hidden opponent
   - Duration: 0.5-1.0 seconds
   - Type: Success sound (cheerful bell/chime)
   - Suggested: "DING" or "SUCCESS" sound

3. **background.mp3** (or .wav)
   - When: Background music during menu and gameplay
   - Duration: 30-60 seconds (loopable)
   - Type: Upbeat, playful background music
   - Suggested: Looping game music (royalty-free)

4. **ui_click.wav** (optional)
   - When: Button clicks and UI interactions
   - Duration: 0.2-0.3 seconds
   - Type: Soft click/tap sound
   - Suggested: Simple "click" or "pop" sound

=============================================================================

WHERE TO GET SOUNDS (ROYALTY-FREE)

Option 1: Freesound.org
- Search: "game sound", "alert", "success", "button click"
- License: Creative Commons (check attribution)
- Download as .wav or .mp3

Option 2: OpenGameArt.org
- Free game assets
- Various game sound packs available
- Attribution requirements vary

Option 3: Create Your Own
- Use Audacity (free) to record simple sounds
- Use BFXR (retro game sound generator)
- Use GarageBand (macOS/iOS)

Option 4: Purchase Assets (Optional)
- Unity Asset Store
- AudioJungle
- Epidemic Sound
- Minimal cost for high-quality audio

=============================================================================

INSTALLATION INSTRUCTIONS

1. Download sound files (or record your own)

2. Place files in assets/sounds/
   Hide N Seek - Hunt/
   └── assets/
       └── sounds/
           ├── caught.wav
           ├── found.wav
           ├── background.mp3
           └── ui_click.wav

3. Update main.py to use sounds (see code section below)

4. Test on desktop first:
   $ python main.py
   (Listen for sound playback)

5. Build APK with sound assets included:
   $ ./build_apk.sh

=============================================================================

CODE INTEGRATION (main.py)

The sound hooks are already in place in main.py:

Location 1: In on_caught() method
  # Play sound: caught.wav
  self.play_sound("assets/sounds/caught.wav")

Location 2: In update_seek_mode() when opponent found
  # Play sound: caught.wav (or use found.wav for success)
  self.play_sound("assets/sounds/found.wav")

Location 3: In on_seek_won() when all found
  # Play sound on victory
  self.play_sound("assets/sounds/found.wav")

Location 4: In on_time_up() when time expires
  # Could add time-up sound
  self.play_sound("assets/sounds/caught.wav")

Location 5: In start_hide_mode() / start_seek_mode()
  # Could play mode selection sound
  self.play_sound("assets/sounds/ui_click.wav")

=============================================================================

SOUND PLAYBACK METHOD (To Add to main.py)

Add this method to the GameWidget class:

```python
def play_sound(self, sound_path):
    """Play a sound effect. Requires: from kivy.core.audio import SoundLoader"""
    try:
        from kivy.core.audio import SoundLoader
        sound = SoundLoader.load(sound_path)
        if sound:
            sound.play()
    except Exception as e:
        print(f"Could not play sound {sound_path}: {e}")
```

For background music (looping), add to __init__:

```python
def load_background_music(self):
    """Load and start background music."""
    try:
        from kivy.core.audio import SoundLoader
        self.bg_music = SoundLoader.load('assets/sounds/background.mp3')
        if self.bg_music:
            self.bg_music.loop = True
            self.bg_music.play()
    except Exception as e:
        print(f"Could not load background music: {e}")
```

Then call in __init__:
```python
self.load_background_music()
```

=============================================================================

BUILDOZER CONFIGURATION

Update buildozer.spec to include sound files:

In [app] section:
source.include_exts = py,png,jpg,kv,atlas,wav,mp3,txt,md

The .wav and .mp3 extensions ensure sounds are packaged in the APK.

=============================================================================

TESTING SOUNDS

Desktop Testing (before building APK):
1. Ensure sound files are in assets/sounds/
2. Run locally: python main.py
3. Trigger game events to test sounds:
   - Get caught (Hide Mode) → should play caught.wav
   - Find opponent (Seek Mode) → should play found.wav
4. Verify no errors in console

Android Testing:
1. Build APK with sound files included
2. Install on device
3. Test gameplay with speakers ON
4. Verify volume and sound output
5. Check for latency or skipping

=============================================================================

SOUND OPTIMIZATION TIPS

1. File Format
   - .wav: High quality, larger file size, plays immediately
   - .mp3: Smaller file size, slight latency, better streaming
   - Use .wav for sound effects, .mp3 for music

2. File Size
   - Keep sound effects under 100KB each
   - Keep background music under 2MB
   - Total audio assets: <5MB (APK size consideration)

3. Playback Settings
   - Set loop=True for background music only
   - Set loop=False for sound effects
   - Use sound.stop() to stop playback if needed

4. Volume Control
   - Kivy's SoundLoader uses system volume by default
   - User system volume controls audio output

=============================================================================

TROUBLESHOOTING

Issue: Sounds not playing
Solution: 
  - Check file paths (must be relative to app root)
  - Verify file format (.wav or .mp3)
  - Check device volume is not muted
  - Check Kivy audio permissions in buildozer.spec

Issue: Lag when playing sounds
Solution: 
  - Pre-load sounds in __init__ instead of on-demand
  - Use .mp3 format (smaller downloads)
  - Reduce sound quality in audio editor

Issue: Background music loops incorrectly
Solution: 
  - Use cross-platform audio library (SoundLoader handles this)
  - Ensure .mp3 is properly encoded (no silence at start/end)
  - Test with different .mp3 encodings

Issue: APK too large with sounds
Solution: 
  - Compress audio files further
  - Remove unused sounds
  - Use lower bitrate (128 kbps for MP3)

=============================================================================

OPTIONAL: BACKGROUND MUSIC DURING MENU

Uncomment/add to GameWidget.__init__():
```python
# Load menu music
self.load_background_music()
```

Stop music during gameplay (to prevent overlap):
```python
def start_hide_mode(self, *a):
    if hasattr(self, 'bg_music') and self.bg_music:
        self.bg_music.stop()
    # ... rest of method
```

Restart music when returning to menu:
```python
def reset_to_menu(self):
    # ... existing code
    self.load_background_music()  # Restart menu music
```

=============================================================================

NEXT STEPS

1. Download or create 4 sound files
2. Place in assets/sounds/
3. Uncomment sound integration code in main.py
4. Test on desktop: python main.py
5. Build APK: ./build_apk.sh
6. Test on Android device
7. Submit to Play Store

=============================================================================
