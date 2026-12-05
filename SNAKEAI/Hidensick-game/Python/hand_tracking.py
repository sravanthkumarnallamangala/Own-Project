import cv2
import mediapipe as mp
import socket
import sys

# Initialize MediaPipe Hands
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(max_num_hands=1)

# Initialize UDP socket
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
serverAddressPort = ("127.0.0.1", 5052)

# Initialize camera with error handling
cap = cv2.VideoCapture(0)
if not cap.isOpened():
    print("ERROR: Could not open camera. Please check camera connection.")
    sys.exit(1)

print("Camera initialized successfully!")

def detect_gesture(landmarks):
    tips = [8, 12, 16, 20]
    fingers = []

    for tip in tips:
        if landmarks[tip].y < landmarks[tip - 2].y:
            fingers.append(1)
        else:
            fingers.append(0)

    # Gesture detection logic
    if sum(fingers) == 0:
        return "HIDE"      # All fingers closed - hide player
    elif sum(fingers) >= 3:
        return "MOVE"      # 3+ fingers open - move player
    elif sum(fingers) == 2 and fingers[0] == 1 and fingers[1] == 1:
        return "SEEK"      # Index and thumb up - seek (show player)
    else:
        return "IDLE"      # Other - idle

print("Starting hand tracking... Press ESC to exit")

while True:
    try:
        success, frame = cap.read()
        if not success:
            print("WARNING: Failed to read frame")
            continue
            
        frame = cv2.flip(frame, 1)

        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        result = hands.process(rgb)

        gesture = "IDLE"

        if result.multi_hand_landmarks:
            for hand_landmarks in result.multi_hand_landmarks:
                gesture = detect_gesture(hand_landmarks.landmark)

        # Send gesture via UDP
        sock.sendto(gesture.encode(), serverAddressPort)

        # Display gesture on screen
        cv2.putText(frame, gesture, (10, 70),
                    cv2.FONT_HERSHEY_SIMPLEX, 2, (0,255,0), 3)

        cv2.imshow("Hand Tracking", frame)

        # Exit on ESC key
        if cv2.waitKey(1) & 0xFF == 27:
            break
            
    except Exception as e:
        print(f"Error in main loop: {e}")
        break

# Cleanup
cap.release()
cv2.destroyAllWindows()
sock.close()
print("Hand tracking stopped.")
