# ai/main.py

import cv2
import mediapipe as mp
import websocket
import json

from utils.mapper import HandMapper

# ======================
# WebSocket Config
# ======================

SERVER_URL = "ws://localhost:3000"

ws = websocket.WebSocket()
ws.connect(SERVER_URL)

# ======================
# MediaPipe Setup
# ======================

mp_hands = mp.solutions.hands
mp_draw = mp.solutions.drawing_utils

hands = mp_hands.Hands(
    max_num_hands=1,
    min_detection_confidence=0.7,
    min_tracking_confidence=0.7
)

# ======================
# Mapper
# ======================

mapper = HandMapper()

# ======================
# Webcam
# ======================

cap = cv2.VideoCapture(0)

print("AI Controller Started... Press Q to quit")

while True:
    ret, frame = cap.read()
    if not ret:
        break

    frame = cv2.flip(frame, 1)
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

    result = hands.process(rgb)

    direction = "STOP"
    fire = False

    if result.multi_hand_landmarks:
        for hand_landmarks in result.multi_hand_landmarks:

            mp_draw.draw_landmarks(
                frame,
                hand_landmarks,
                mp_hands.HAND_CONNECTIONS
            )

            direction = mapper.get_direction(hand_landmarks)
            fire = mapper.is_fist(hand_landmarks)

    # ======================
    # Send to Server
    # ======================

    data = {
        "type": "move",
        "direction": direction,
        "fire": fire
    }

    try:
        ws.send(json.dumps(data))
    except:
        pass

    # Display Info
    cv2.putText(
        frame,
        f"Direction: {direction}",
        (20, 40),
        cv2.FONT_HERSHEY_SIMPLEX,
        1,
        (0, 255, 0),
        2
    )

    if fire:
        cv2.putText(
            frame,
            "FIRE 🔥",
            (20, 80),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (0, 0, 255),
            2
        )

    cv2.imshow("AI Controller", frame)

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break


cap.release()
cv2.destroyAllWindows()
ws.close()