[app]
# (str) Title of your application
title = Hide N Seek Hunt

# (str) Package name
package.name = hide_n_seek_hunt

# (str) Package domain (needed for android/ios packaging)
package.domain = org.example

# (str) Source code where the main.py is located
source.dir = .

# (str) List of inclusions (extensions)
source.include_exts = py,png,jpg,kv,atlas,wav,mp3,txt,md

# (str) Application versioning (method 1)
version = 1.0.0

# (str) Application version code (for Play Store)
android.version_code = 2

# (list) Application requirements
requirements = python3,kivy

# (str) Supported orientation (portrait, landscape or all)
orientation = portrait

# (str) Path to application icon
icon.filename = %(source.dir)s/assets/icon.png

# (str) Presplash image
#presplash.filename = %(source.dir)s/assets/splash.png

# (list) Permissions
# Added CAMERA permission for optional hand-tracking via camera
android.permissions = INTERNET,ACCESS_NETWORK_STATE,CAMERA,WRITE_EXTERNAL_STORAGE

# (list) Application requirements
# Note: MediaPipe/OpenCV-based hand tracking on Android is advanced and may require
# extra recipes or custom packaging. Keep requirements minimal for initial builds.
# requirements = python3,kivy,opencv-python,mediapipe

# Play Store release settings (update before release):
# version = 1.0.0
# android.release_key = /path/to/your.keystore
# android.release_key_alias = myalias

# (str) Android API and architectures
android.api = 31
android.minapi = 21
android.archs = arm64-v8a,armeabi-v7a

# (bool) Indicate if the application should be fullscreen
fullscreen = 0

# Application metadata
android.gradle_dependencies = 

# Java packages
android.add_src = 

[buildozer]
log_level = 2

# (str) path to the key to sign the release (required for Play Store release)
# Example: android.release_key = /home/user/.android/myreleasekey.keystore
android.release_key = %(source.dir)s/key.keystore
# android.release_key_alias = your_alias
# android.release_key_alias_password = your_alias_password
# android.release_key_password = your_keystore_password
