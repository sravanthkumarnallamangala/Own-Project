#!/usr/bin/env bash
# Build script for Unix-like systems (creates a Windows-style single-file via PyInstaller if run under Wine/Windows)
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

# On Unix use ':' as separator for --add-data
pyinstaller --noconfirm --onefile --add-data "assets:assets" run_realistic_game.py

echo "Build finished. See dist/ for the executable."
