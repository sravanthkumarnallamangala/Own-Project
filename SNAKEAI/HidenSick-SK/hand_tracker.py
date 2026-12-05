"""
Hand Tracking Module for Hide & Seek Game
Uses MediaPipe for hand gesture recognition
"""

import cv2
import mediapipe as mp
import numpy as np


class HandTracker:
    def __init__(self, max_hands=1, detection_confidence=0.7):
        self.max_hands = max_hands
        self.detection_confidence = detection_confidence
        
        # Initialize MediaPipe
        self.mp_hands = mp.solutions.hands
        self.mp_drawing = mp.solutions.drawing_utils
        self.hands = self.mp_hands.Hands(
            max_num_hands=max_hands,
            min_detection_confidence=detection_confidence,
            min_tracking_confidence=0.5
        )
        
        # Camera
        self.cap = None
        
    def start_camera(self, width=1280, height=720):
        """Initialize camera with specified resolution"""
        self.cap = cv2.VideoCapture(0)
        self.cap.set(3, width)  # width
        self.cap.set(4, height)  # height
        return self.cap.isOpened()
    
    def get_frame(self):
        """Read and return a frame from camera"""
        if self.cap is None:
            return None, False
        
        ret, frame = self.cap.read()
        if not ret:
            return None, False
        
        # Flip horizontally for natural interaction
        frame = cv2.flip(frame, 1)
        return frame, True
    
    def process_frame(self, frame):
        """Process frame and return hand landmarks"""
        if frame is None:
            return None
        
        # Convert to RGB
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        
        # Process hands
        results = self.hands.process(rgb_frame)
        
        return results
    
    def detect_gesture(self, landmarks):
        """
        Detect hand gesture and return action
        Returns: GESTURE_MOVE, GESTURE_HIDE, GESTURE_SEEK, GESTURE_IDLE, or GESTURE_THUMBS_UP
        """
        if not landmarks:
            return "IDLE"
        
        # Get landmark positions
        thumb_tip = landmarks[4]
        index_tip = landmarks[8]
        middle_tip = landmarks[12]
        ring_tip = landmarks[16]
        pinky_tip = landmarks[20]
        
        index_pip = landmarks[6]
        middle_pip = landmarks[10]
        ring_pip = landmarks[14]
        pinky_pip = landmarks[18]
        
        # Check which fingers are extended (y coordinate less than pip means extended)
        fingers = []
        
        # Thumb (horizontal check for side view)
        fingers.append(1 if thumb_tip.x > landmarks[3].x else 0)
        
        # Other fingers (vertical check)
        fingers.append(1 if index_tip.y < index_pip.y else 0)
        fingers.append(1 if middle_tip.y < middle_pip.y else 0)
        fingers.append(1 if ring_tip.y < ring_pip.y else 0)
        fingers.append(1 if pinky_tip.y < pinky_pip.y else 0)
        
        open_fingers = sum(fingers)
        
        # Gesture detection
        if open_fingers == 0:
            return "HIDE"  # All fingers closed - hide
        elif open_fingers >= 4:
            return "MOVE"  # Most fingers open - move
        elif open_fingers == 1 and fingers[1] == 1:
            return "SEEK"  # Only index finger up - seek/find
        elif open_fingers == 2 and fingers[0] == 1 and fingers[1] == 1:
            return "THUMBS_UP"  # Thumbs up + index - good job
        elif open_fingers == 2 and fingers[1] == 1 and fingers[2] == 1:
            return "POINT"  # Index + middle - point
        else:
            return "IDLE"
    
    def get_hand_position(self, landmarks):
        """Get the center position of the hand"""
        if not landmarks:
            return None
        
        # Average of all landmark positions
        x = sum(lm.x for lm in landmarks) / len(landmarks)
        y = sum(lm.y for lm in landmarks) / len(landmarks)
        
        return (x, y)
    
    def get_index_finger_position(self, landmarks):
        """Get the position of the index finger tip"""
        if not landmarks:
            return None
        
        index_tip = landmarks[8]
        return (index_tip.x, index_tip.y)
    
    def draw_hand(self, frame, landmarks):
        """Draw hand landmarks on frame"""
        if not landmarks:
            return frame
        
        # Draw landmarks
        self.mp_drawing.draw_landmarks(
            frame, 
            landmarks, 
            self.mp_hands.HAND_CONNECTIONS,
            self.mp_drawing.DrawingSpec(color=(0, 255, 0), thickness=2, circle_radius=3),
            self.mp_drawing.DrawingSpec(color=(0, 0, 255), thickness=2, circle_radius=2)
        )
        
        return frame
    
    def release(self):
        """Release camera resources"""
        if self.cap:
            self.cap.release()


def create_hand_tracker():
    """Factory function to create a hand tracker"""
    tracker = HandTracker(max_hands=1, detection_confidence=0.7)
    return tracker


if __name__ == "__main__":
    # Test the hand tracker
    tracker = create_hand_tracker()
    
    if tracker.start_camera():
        print("Camera opened successfully!")
        print("Press ESC to exit")
        
        while True:
            frame, success = tracker.get_frame()
            if not success:
                continue
            
            # Process frame
            results = tracker.process_frame(frame)
            
            # Detect gesture
            gesture = "IDLE"
            if results.multi_hand_landmarks:
                for hand_landmarks in results.multi_hand_landmarks:
                    frame = tracker.draw_hand(frame, hand_landmarks)
                    gesture = tracker.detect_gesture(hand_landmarks.landmark)
            
            # Display gesture
            cv2.putText(frame, f"Gesture: {gesture}", (50, 50),
                       cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
            
            cv2.imshow("Hand Tracker Test", frame)
            
            # Exit on ESC
            if cv2.waitKey(1) & 0xFF == 27:
                break
    else:
        print("Failed to open camera")
    
    tracker.release()
    cv2.destroyAllWindows()
