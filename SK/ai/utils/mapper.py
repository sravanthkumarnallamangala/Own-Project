# ai/utils/mapper.py

import numpy as np

class HandMapper:
    def __init__(self, screen_width=640, screen_height=480):
        self.screen_width = screen_width
        self.screen_height = screen_height

        # Center reference
        self.center_x = screen_width // 2
        self.center_y = screen_height // 2

        self.dead_zone = 40  # small area where no movement happens

    def get_direction(self, hand_landmarks):
        """
        Convert hand landmarks to movement direction
        Uses index finger tip (landmark 8)
        """

        if hand_landmarks is None:
            return None

        x = int(hand_landmarks.landmark[8].x * self.screen_width)
        y = int(hand_landmarks.landmark[8].y * self.screen_height)

        dx = x - self.center_x
        dy = y - self.center_y

        # Dead zone check
        if abs(dx) < self.dead_zone and abs(dy) < self.dead_zone:
            return "STOP"

        if abs(dx) > abs(dy):
            if dx > 0:
                return "RIGHT"
            else:
                return "LEFT"
        else:
            if dy > 0:
                return "DOWN"
            else:
                return "UP"

    def is_fist(self, hand_landmarks):
        """
        Detect simple fist gesture for FIRE action
        """
        if hand_landmarks is None:
            return False

        tip_ids = [4, 8, 12, 16, 20]

        fingers = []

        for tip in tip_ids:
            if hand_landmarks.landmark[tip].y < hand_landmarks.landmark[tip - 2].y:
                fingers.append(1)
            else:
                fingers.append(0)

        if sum(fingers) == 0:
            return True

        return False