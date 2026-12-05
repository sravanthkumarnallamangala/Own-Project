"""Simple desktop hand-control module using MediaPipe + OpenCV.

This module runs a background camera capture and provides `get_direction()`
returning a normalized (x,y) tuple where x,y are in [-1,1], relative to the
frame center and the detected index fingertip (landmark 8). If no hand is
detected, returns None.

Usage:
    import hand_control
    # module starts capturing on import; call get_direction() periodically
    v = hand_control.get_direction()

Note: This is intended for desktop testing only. MediaPipe on Android requires
custom packaging and is not covered by this helper.
"""
import threading
import time

_enabled = False
_dir = None

try:
    import cv2
    import mediapipe as mp

    _mp_hands = mp.solutions.hands

    def _capture_loop():
        global _dir, _enabled
        cap = cv2.VideoCapture(0)
        with _mp_hands.Hands(max_num_hands=1, min_detection_confidence=0.6) as hands:
            while _enabled:
                ret, frame = cap.read()
                if not ret:
                    time.sleep(0.01)
                    continue
                h, w, _ = frame.shape
                img = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                results = hands.process(img)
                if results.multi_hand_landmarks:
                    lm = results.multi_hand_landmarks[0]
                    # index fingertip is landmark 8
                    x = lm.landmark[8].x * w
                    y = lm.landmark[8].y * h
                    cx = w / 2
                    cy = h / 2
                    vx = (x - cx) / (w / 2)
                    vy = (y - cy) / (h / 2)
                    # clamp
                    vx = max(-1.0, min(1.0, vx))
                    vy = max(-1.0, min(1.0, vy))
                    # invert y for typical game coordinates (up positive)
                    _dir = (vx, -vy)
                else:
                    _dir = None
                # small sleep to avoid busy loop
                time.sleep(0.02)
        cap.release()

    def start():
        global _enabled
        if _enabled:
            return
        _enabled = True
        t = threading.Thread(target=_capture_loop, daemon=True)
        t.start()

    def stop():
        global _enabled
        _enabled = False

    def get_direction():
        """Return normalized (x,y) or None if not detected."""
        return _dir

    # start automatically
    start()

except Exception:
    # If dependencies are missing, provide fallback stubs.
    def get_direction():
        return None

    def start():
        return

    def stop():
        return
