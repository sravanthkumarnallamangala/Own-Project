import cv2
import mediapipe as mp

class HandControl:
    def __init__(self):
        self.cap = cv2.VideoCapture(0)
        self.hands = mp.solutions.hands.Hands(max_num_hands=1)
        self.mpDraw = mp.solutions.drawing_utils

    def get_direction(self):
        success, img = self.cap.read()
        if not success:
            return None

        img = cv2.flip(img, 1)
        rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        results = self.hands.process(rgb)

        direction = None

        if results.multi_hand_landmarks:
            for hand in results.multi_hand_landmarks:
                self.mpDraw.draw_landmarks(img, hand, mp.solutions.hands.HAND_CONNECTIONS)

                index = hand.landmark[8]
                thumb = hand.landmark[4]

                # Movement
                if index.x < 0.3:
                    direction = "LEFT"
                elif index.x > 0.7:
                    direction = "RIGHT"
                elif index.y < 0.3:
                    direction = "UP"
                elif index.y > 0.7:
                    direction = "DOWN"

                # Fire gesture (pinch)
                if abs(index.x - thumb.x) < 0.03:
                    direction = "FIRE"

        cv2.imshow("Hand Camera", img)
        cv2.waitKey(1)

        return direction