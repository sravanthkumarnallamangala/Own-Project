Windows Build Instructions

This guide explains how to build a single-file Windows executable for the realistic runner (`run_realistic_game.py`) using PyInstaller.

Prerequisites
- Windows machine with Python 3.10+ installed and on PATH
- Git (optional)

Steps
1. Open PowerShell and change to the project folder:

```powershell
cd C:\Users\Welcome\Desktop\SNAKEAI\HidenSick-SK
```

2. Create and activate a virtual environment (recommended):

```powershell
python -m venv .venv
.\.venv\Scripts\activate
```

3. Install dependencies:

```powershell
pip install --upgrade pip
pip install -r requirements.txt
```

4. Run the build script (included):

```powershell
build_windows.bat
```

This will run PyInstaller and create a single-file executable in the `dist/` folder. The `--add-data "assets;assets"` option ensures the `assets/` folder is bundled.

Notes & Limitations
- PyInstaller may increase binary size significantly.
- Some dynamic imports (MediaPipe, TensorFlow Lite) may require extra data or hidden-import flags for PyInstaller. If the built executable crashes, try building with debugging flags or run the Python script directly to capture errors.
- Building an Android APK is outside the scope of this script; see BUILD_ANDROID.md for guidance.

