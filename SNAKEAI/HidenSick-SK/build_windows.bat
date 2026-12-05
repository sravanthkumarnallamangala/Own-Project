@echo off
REM Build Windows executable using PyInstaller for the realistic runner
REM Usage: run this from the project root in cmd.exe (not PowerShell)

REM Create virtual environment if missing
if not exist .venv (
	python -m venv .venv
)

REM Activate virtual environment
call .venv\Scripts\activate

REM Upgrade pip and install requirements
python -m pip install --upgrade pip
if exist requirements.txt (
	pip install -r requirements.txt
) else (
	pip install pyinstaller
)

REM Run PyInstaller to create a single-file executable for the realistic runner
pyinstaller --noconfirm --onefile --add-data "assets;assets" run_realistic_game.py

echo Build finished. See the dist folder for the executable.
pause