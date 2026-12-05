"""
SETUP & INSTALLATION GUIDE
Hide & Seek 3D - Hand Gesture Controlled Game

Complete step-by-step installation and configuration
"""

print("""
╔══════════════════════════════════════════════════════════════════════════════╗
║                                                                              ║
║              HIDE & SEEK 3D - HAND GESTURE CONTROLLED GAME                  ║
║                       SETUP & INSTALLATION GUIDE                             ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝

SYSTEM REQUIREMENTS:
═══════════════════════════════════════════════════════════════════════════════

✓ Windows 10/11, macOS 10.14+, or Linux (Ubuntu 18.04+)
✓ Python 3.8 or higher
✓ Webcam/Camera (for hand tracking)
✓ 4GB RAM minimum, 8GB recommended
✓ GPU recommended for smooth 3D rendering
✓ 500MB disk space for game data + dependencies
✓ Internet connection (for first-time setup)


STEP 1: VERIFY PYTHON INSTALLATION
═══════════════════════════════════════════════════════════════════════════════

Windows:
--------
1. Open Command Prompt (Press Windows + R, type 'cmd')
2. Run: python --version
3. Should show: Python 3.8.x or higher

macOS/Linux:
-----------
1. Open Terminal
2. Run: python3 --version
3. Should show: Python 3.8.x or higher

If Python is not installed:
- Download from https://www.python.org/downloads/
- Windows: Run installer, IMPORTANT: Check "Add Python to PATH"
- macOS: Use https://brew.sh/ or official installer
- Linux: apt-get install python3.9 / dnf install python3.9


STEP 2: NAVIGATE TO PROJECT DIRECTORY
═══════════════════════════════════════════════════════════════════════════════

Windows:
--------
Open Command Prompt and type:
  cd C:\\Users\\Welcome\\Desktop\\SNAKEAI\\HidenSick-SK

macOS/Linux:
-----------
Open Terminal and type:
  cd ~/Desktop/SNAKEAI/HidenSick-SK


STEP 3: CREATE VIRTUAL ENVIRONMENT (RECOMMENDED)
═══════════════════════════════════════════════════════════════════════════════

Virtual environment isolates project dependencies. This is optional but recommended.

Windows:
--------
  python -m venv venv
  venv\\Scripts\\activate

macOS/Linux:
-----------
  python3 -m venv venv
  source venv/bin/activate

You should see (venv) in your terminal prompt.


STEP 4: UPGRADE PIP
═══════════════════════════════════════════════════════════════════════════════

Ensure you have the latest pip version:

Windows:
  python -m pip install --upgrade pip

macOS/Linux:
  python3 -m pip install --upgrade pip


STEP 5: INSTALL DEPENDENCIES
═══════════════════════════════════════════════════════════════════════════════

Two options:

OPTION A: Automatic Installation (Recommended)
----------------------------------------------
Run the quick start helper:
  Windows: python quick_start.py --install
  macOS/Linux: python3 quick_start.py --install

This will:
✓ Check system requirements
✓ Install all dependencies
✓ Verify installation
✓ Suggest next steps


OPTION B: Manual Installation
------------------------------
Windows:
  pip install -r requirements.txt

macOS/Linux:
  pip3 install -r requirements.txt

This takes 5-10 minutes depending on internet speed.

Packages being installed:
  - opencv-python (computer vision)
  - mediapipe (hand tracking)
  - ursina (3D game engine)
  - panda3d (3D graphics)
  - numpy (numerical computing)
  - pygame (game utilities)
  - And dependencies


STEP 6: VERIFY INSTALLATION
═══════════════════════════════════════════════════════════════════════════════

Run the system check:

Windows:
  python quick_start.py

macOS/Linux:
  python3 quick_start.py

This checks:
✓ Python version
✓ All packages installed
✓ Camera access
✓ File structure
✓ Disk space
✓ System performance

Expected output:
  Passed: 10/10 (100%)
  ✅ ALL CHECKS PASSED - READY TO PLAY!


STEP 7: CONFIGURE GAME (OPTIONAL)
═══════════════════════════════════════════════════════════════════════════════

The game comes with default settings, but you can customize:

1. Edit game_config.py to change:
   - Graphics resolution
   - Hand tracking sensitivity
   - AI difficulty
   - Game duration
   - Audio settings

2. Or configure through the game menu:
   - Start game → Settings
   - Adjust difficulty, FPS, etc.


STEP 8: START PLAYING!
═══════════════════════════════════════════════════════════════════════════════

THREE WAYS TO START:

1. FULL GAME WITH MENU (Recommended)
   Windows: python game_launcher.py
   macOS/Linux: python3 game_launcher.py
   
   This opens the main menu where you can:
   • Start Game (vs AI)
   • View Tutorial
   • Configure Settings
   • Check About page

2. DIRECT GAME START (Skip Menu)
   Windows: python advanced_game_3d.py
   macOS/Linux: python3 advanced_game_3d.py
   
   Starts game immediately

3. TEST HAND TRACKING ONLY
   Windows: python advanced_hand_tracker.py
   macOS/Linux: python3 advanced_hand_tracker.py
   
   Shows real-time hand detection and gesture recognition


TROUBLESHOOTING
═══════════════════════════════════════════════════════════════════════════════

PROBLEM: "Command 'python' not recognized"
SOLUTION:
  • Try 'python3' instead
  • Add Python to system PATH (Windows)
  • Reinstall Python and check "Add to PATH"

PROBLEM: "ModuleNotFoundError: No module named 'ursina'"
SOLUTION:
  • Run: pip install ursina
  • Or: pip install --upgrade --force-reinstall ursina
  • Check that virtual environment is activated

PROBLEM: "Error: Could not open camera"
SOLUTION:
  • Check that webcam is connected
  • Give Python permission to access camera (Settings → Privacy)
  • Close other apps using camera (Zoom, Teams, etc.)
  • Try: python advanced_hand_tracker.py

PROBLEM: "Game runs slowly / Low FPS"
SOLUTION:
  • Settings → FPS Cap → 30 (lower from default 60)
  • Close background applications
  • Update GPU drivers
  • Try lower graphics settings

PROBLEM: "Hand tracking not detecting gestures"
SOLUTION:
  • Improve lighting (good natural/artificial light)
  • Clear hand visibility (remove jewelry)
  • Hold hand at 45-degree angle to camera
  • Run: python advanced_hand_tracker.py for debugging

PROBLEM: "Permission denied" on Linux/macOS
SOLUTION:
  • Make executable: chmod +x game_launcher.py
  • Or: python3 game_launcher.py

PROBLEM: "Socket already in use" error
SOLUTION:
  • Close all other game instances
  • Wait 30 seconds before starting
  • Or restart your computer


CONFIGURATION & CUSTOMIZATION
═══════════════════════════════════════════════════════════════════════════════

Game Configuration (game_config.py):

# Graphics Settings
- width, height: Screen resolution
- fullscreen: True/False
- shadow_mapping: Better lighting but slower

# Hand Tracking
- detection_confidence: 0.5-0.9 (lower = more sensitive)
- tracking_confidence: 0.5-1.0
- smoothing_window: 3-10 (higher = smoother)

# Game Settings
- hide_duration: Seconds to hide (default: 60)
- seek_duration: Seconds to seek (default: 180)
- ai_difficulty: "easy", "normal", "hard"
- ai_detection_range: How far AI can see (default: 15)

# Performance
- fps_cap: 30, 60, 120, 240
- physics_quality: "low", "medium", "high"


HARDWARE OPTIMIZATION
═══════════════════════════════════════════════════════════════════════════════

For LOW-END Systems (4GB RAM, Intel i3):
  • game_config.py → Apply "low" preset
  • Enable FPS Cap: 30
  • Disable shadow mapping
  • Use dynamic quality

For MID-RANGE Systems (8GB RAM, Intel i5):
  • game_config.py → Apply "medium" preset
  • FPS Cap: 60
  • Standard graphics
  • Good performance expected

For HIGH-END Systems (16GB+ RAM, i7/i9 + RTX):
  • game_config.py → Apply "high" preset
  • FPS Cap: 120+
  • Ultra graphics
  • Maximum visual quality


FILE STRUCTURE & KEY FILES
═══════════════════════════════════════════════════════════════════════════════

HidenSick-SK/
├── game_launcher.py            ← Start here (main menu)
├── advanced_game_3d.py         ← Core 3D game engine
├── advanced_hand_tracker.py    ← Hand tracking system
├── quick_start.py              ← System checker & installer
├── game_config.py              ← Configuration manager
├── requirements.txt            ← Python dependencies
├── README.md                   ← Full documentation
├── SETUP_INSTALLATION.md       ← This file
│
├── game.py                     ← Legacy 2D game (reference)
├── game_3d.py                  ← Legacy 3D (reference)
├── hand_tracker.py             ← Legacy tracking (reference)
└── assets/                     ← Game assets (images, sounds)


FIRST GAME SESSION - EXPECTED EXPERIENCE
═══════════════════════════════════════════════════════════════════════════════

1. Launch game → Main menu appears
2. Select "Start Game" → Countdown: 3...2...1....START!
3. HIDING PHASE (60 seconds):
   - Use hand gestures to move to hiding spot
   - Grab gesture when near spot to hide
   - When hidden, stay still

4. SEEKING PHASE (180 seconds):
   - AI seeker hunts for you
   - Try to stay hidden
   - Can unhide and run if necessary
   - Win by surviving the time!

Example gestures:
- POINT finger forward: Move in that direction
- GRAB (closed fist): Hide in nearby spot
- PEACE sign: Unhide/Reveal self
- WAVE hand: Rotate camera view


TIPS FOR BEST EXPERIENCE
═══════════════════════════════════════════════════════════════════════════════

✓ Play in well-lit room (natural light best)
✓ Keep camera at chest level, 1-2 meters away
✓ Clear hand movements - don't overlap with body
✓ Choose hiding spots strategically (not too obvious!)
✓ Listen for AI seeker's patrol patterns
✓ Use multiple positions to confuse AI
✓ Some spots are better than others - experiment!


UNINSTALLING / CLEANING UP
═══════════════════════════════════════════════════════════════════════════════

If you want to remove the game:

Windows:
  1. Delete the HidenSick-SK folder
  2. (If using venv) Delete the venv\ folder
  3. Done!

Linux/macOS:
  1. rm -rf ~/Desktop/SNAKEAI/HidenSick-SK/
  2. (If using venv) rm -rf ./venv
  3. Done!

If you want to keep game but reset:
  • Delete game_config.json (resets to defaults)
  • Delete __pycache__/ folders
  • Run quick_start.py again


GETTING HELP & SUPPORT
═══════════════════════════════════════════════════════════════════════════════

1. Check README.md for detailed documentation
2. Review Troubleshooting section above
3. Check console output for error messages
4. Run: python quick_start.py for diagnostic info
5. Test hand tracking: python advanced_hand_tracker.py


NEXT STEPS AFTER INSTALLATION
═══════════════════════════════════════════════════════════════════════════════

1. ✓ Installation complete
2. ✓ Run quick_start.py to verify
3. → Start game: python game_launcher.py
4. → View tutorial in-game
5. → Select AI mode to play
6. → Have fun! 🎮


VERSION & UPDATES
═══════════════════════════════════════════════════════════════════════════════

Current Version: 1.0.0
Release Date: February 2025

Features:
✓ 3D hide & seek gameplay
✓ Real-time hand tracking
✓ AI seeker with pathfinding
✓ Multiple hiding spots
✓ Gesture-based control
✓ Full menu system
✓ Configuration options


═══════════════════════════════════════════════════════════════════════════════
                    INSTALLATION COMPLETE - READY TO PLAY!
═══════════════════════════════════════════════════════════════════════════════

Command to start:
  python game_launcher.py

Enjoy your hide and seek adventure! 👋🎮
═══════════════════════════════════════════════════════════════════════════════
""")


# Quick setup check
if __name__ == "__main__":
    import sys
    print("\nRunning quick check...")
    
    checks_passed = 0
    
    # Check Python version
    if sys.version_info >= (3, 8):
        print("✓ Python 3.8+ detected")
        checks_passed += 1
    else:
        print("✗ Python 3.8+ required")
    
    # Check opencv
    try:
        import cv2
        print("✓ OpenCV installed")
        checks_passed += 1
    except:
        print("✗ OpenCV not installed - run: pip install opencv-python")
    
    # Check mediapipe
    try:
        import mediapipe
        print("✓ MediaPipe installed")
        checks_passed += 1
    except:
        print("✗ MediaPipe not installed - run: pip install mediapipe")
    
    # Check ursina
    try:
        from ursina import Ursina
        print("✓ Ursina installed")
        checks_passed += 1
    except:
        print("✗ Ursina not installed - run: pip install ursina")
    
    print(f"\nPassed {checks_passed}/4 checks")
    
    if checks_passed == 4:
        print("\n✅ Ready to play! Run: python game_launcher.py")
    else:
        print("\n⚠️  Install missing packages: pip install -r requirements.txt")
