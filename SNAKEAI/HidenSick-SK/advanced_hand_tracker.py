"""
Advanced Hand Tracking & Gesture Recognition
Provides real-time hand gesture detection for game control
"""

import cv2
import mediapipe as mp
import numpy as np
from enum import Enum
import threading
import queue


class GestureType(Enum):
    IDLE = 0
    POINT = 1
    GRAB = 2
    PEACE = 3
    THUMBS_UP = 4
    WAVE = 5
    PALM_OPEN = 6


class HandTracker:
    """Real-time hand tracking and gesture detection"""
    
    def __init__(self, max_hands=1, detection_confidence=0.7):
        self.max_hands = max_hands
        self.detection_confidence = detection_confidence
        
        # Initialize MediaPipe
        self.mp_hands = mp.solutions.hands
        self.mp_drawing = mp.solutions.drawing_utils
        self.hands = self.mp_hands.Hands(
            max_num_hands=max_hands,
            min_detection_confidence=detection_confidence,
            min_tracking_confidence=0.5,
            model_complexity=1  # Better for real-time
        )
        
        self.cap = None
        self.frame = None
        self.frame_height = 0
        self.frame_width = 0
        
        # Gesture smoothing
        self.gesture_history = []
        self.smoothing_window = 5
        
        # Performance tracking
        self.fps = 0
        self.prev_time = 0
        
    def start_camera(self, width=1280, height=720):
        """Initialize camera"""
        self.cap = cv2.VideoCapture(0)
        
        if not self.cap.isOpened():
            print("ERROR: Could not open camera!")
            return False
        
        self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, width)
        self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, height)
        self.cap.set(cv2.CAP_PROP_FPS, 30)
        
        # Warmup frames
        for _ in range(5):
            self.cap.read()
        
        return True
    
    def get_frame(self):
        """Get current camera frame"""
        if self.cap is None:
            return None, False
        
        ret, frame = self.cap.read()
        if not ret:
            return None, False
        
        frame = cv2.flip(frame, 1)  # Mirror for natural interaction
        self.frame = frame
        self.frame_height, self.frame_width = frame.shape[:2]
        
        return frame, True
    
    def process_frame(self, frame):
        """Detect hands in frame"""
        if frame is None:
            return None
        
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = self.hands.process(rgb_frame)
        
        return results
    
    def extract_landmarks(self, hand_landmarks):
        """Extract and normalize landmark coordinates"""
        landmarks = []
        
        for lm in hand_landmarks.landmark:
            landmarks.append({
                'x': lm.x,
                'y': lm.y,
                'z': lm.z
            })
        
        return landmarks
    
    def detect_gesture(self, landmarks):
        """
        Detect gesture from hand landmarks
        Returns: (gesture_type, confidence)
        """
        if not landmarks or len(landmarks) < 21:
            return GestureType.IDLE, 0.0
        
        # Calculate finger states
        fingers = self._get_finger_states(landmarks)
        finger_curl = self._get_finger_curl(landmarks)
        
        # Detect specific gestures
        if fingers[0] == 1 and sum(fingers[1:]) == 0:
            # Thumbs up
            return GestureType.THUMBS_UP, 0.9
        
        if fingers[1] == 1 and fingers[2] == 1 and sum(fingers[3:]) == 0:
            # Peace sign
            return GestureType.PEACE, 0.9
        
        if fingers[1] == 1 and sum(fingers[2:]) == 0:
            # Point (index only)
            return GestureType.POINT, 0.85
        
        if sum(fingers) == 0:
            # All fingers closed - grab
            return GestureType.GRAB, 0.9
        
        if sum(fingers) >= 4:
            # Most fingers open
            if self._is_waving(landmarks):
                return GestureType.WAVE, 0.8
            else:
                return GestureType.PALM_OPEN, 0.85
        
        return GestureType.IDLE, 0.5
    
    def _get_finger_states(self, landmarks):
        """Determine which fingers are extended (0-5: thumb, index, middle, ring, pinky)"""
        fingers = []
        
        # Thumb (check horizontal)
        if landmarks[4]['x'] > landmarks[3]['x']:
            fingers.append(1)
        else:
            fingers.append(0)
        
        # Other fingers (check vertical)
        finger_tips = [8, 12, 16, 20]
        finger_pips = [6, 10, 14, 18]
        
        for tip_idx, pip_idx in zip(finger_tips, finger_pips):
            if landmarks[tip_idx]['y'] < landmarks[pip_idx]['y']:
                fingers.append(1)
            else:
                fingers.append(0)
        
        return fingers
    
    def _get_finger_curl(self, landmarks):
        """Calculate curl amount for each finger (0-1, where 1 is fully curled)"""
        curl = []
        
        # Distance ratios for each finger
        for tip_idx, pip_idx, mcp_idx in [
            (4, 3, 2),    # Thumb
            (8, 6, 5),    # Index
            (12, 10, 9),  # Middle
            (16, 14, 13), # Ring
            (20, 18, 17)  # Pinky
        ]:
            distance_tip_pip = np.linalg.norm(
                np.array([landmarks[tip_idx]['x'], landmarks[tip_idx]['y']]) -
                np.array([landmarks[pip_idx]['x'], landmarks[pip_idx]['y']])
            )
            
            distance_pip_mcp = np.linalg.norm(
                np.array([landmarks[pip_idx]['x'], landmarks[pip_idx]['y']]) -
                np.array([landmarks[mcp_idx]['x'], landmarks[mcp_idx]['y']])
            )
            
            if distance_pip_mcp > 0:
                ratio = distance_tip_pip / distance_pip_mcp
                curl.append(min(1.0, ratio))
            else:
                curl.append(0)
        
        return curl
    
    def _is_waving(self, landmarks):
        """Detect if hand is waving (lateral movement)"""
        # Check for rapid changes in hand position
        wrist = landmarks[0]
        middle_mcp = landmarks[9]
        
        lateral_distance = abs(wrist['x'] - middle_mcp['x'])
        
        # Waving is high lateral distance with fingers extended
        return lateral_distance > 0.1
    
    def get_hand_position(self, landmarks):
        """Get 3D position of hand center"""
        if not landmarks:
            return [0, 0, 0]
        
        # Use wrist position as hand center
        wrist = landmarks[0]
        
        # Normalize to -1 to 1 range
        x = (wrist['x'] * 2) - 1
        y = (wrist['y'] * 2) - 1
        z = wrist['z']
        
        return [x, y, z]
    
    def smooth_gesture(self, gesture):
        """Smooth gesture detection using history"""
        self.gesture_history.append(gesture)
        
        if len(self.gesture_history) > self.smoothing_window:
            self.gesture_history.pop(0)
        
        # Return most common gesture in history
        if self.gesture_history:
            return max(set(self.gesture_history), 
                      key=self.gesture_history.count)
        
        return GestureType.IDLE
    
    def draw_hand(self, frame, hand_landmarks):
        """Draw hand skeleton on frame"""
        if frame is None or not hand_landmarks:
            return frame
        
        # Draw landmarks
        for landmark in hand_landmarks.landmark:
            x = int(landmark.x * frame.shape[1])
            y = int(landmark.y * frame.shape[0])
            cv2.circle(frame, (x, y), 5, (0, 255, 0), -1)
        
        # Draw connections
        hand_connections = self.mp_hands.HAND_CONNECTIONS
        for connection in hand_connections:
            start_idx, end_idx = connection
            
            start_pos = (
                int(hand_landmarks.landmark[start_idx].x * frame.shape[1]),
                int(hand_landmarks.landmark[start_idx].y * frame.shape[0])
            )
            
            end_pos = (
                int(hand_landmarks.landmark[end_idx].x * frame.shape[1]),
                int(hand_landmarks.landmark[end_idx].y * frame.shape[0])
            )
            
            cv2.line(frame, start_pos, end_pos, (255, 0, 0), 2)
        
        return frame
    
    def draw_ui(self, frame, gesture, confidence, fps):
        """Draw UI elements on frame"""
        if frame is None:
            return frame
        
        # FPS
        cv2.putText(frame, f"FPS: {fps:.1f}", (10, 30),
                   cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
        
        # Gesture display
        gesture_name = gesture.name if isinstance(gesture, GestureType) else str(gesture)
        cv2.putText(frame, f"Gesture: {gesture_name}", (10, 70),
                   cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
        
        # Confidence
        cv2.putText(frame, f"Confidence: {confidence:.2f}", (10, 110),
                   cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
        
        return frame
    
    def run(self, callback=None):
        """Main tracking loop"""
        if not self.start_camera():
            return
        
        print("Hand tracking started. Press 'q' to quit.")
        
        current_gesture = GestureType.IDLE
        gesture_confidence = 0.0
        
        while True:
            frame, success = self.get_frame()
            if not frame:
                break
            
            # Process frame
            results = self.process_frame(frame)
            
            if results.multi_hand_landmarks:
                hand_landmarks = results.multi_hand_landmarks[0]
                
                # Extract landmarks
                landmarks = self.extract_landmarks(hand_landmarks)
                
                # Detect gesture
                gesture, confidence = self.detect_gesture(landmarks)
                current_gesture = self.smooth_gesture(gesture)
                gesture_confidence = confidence
                
                # Get hand position
                hand_pos = self.get_hand_position(landmarks)
                
                # Callback
                if callback:
                    callback(current_gesture, hand_pos, gesture_confidence)
                
                # Draw
                frame = self.draw_hand(frame, hand_landmarks)
            
            # Calculate FPS
            current_time = cv2.getTickCount()
            self.fps = cv2.getTickFrequency() / (current_time - self.prev_time)
            self.prev_time = current_time
            
            # Draw UI
            frame = self.draw_ui(frame, current_gesture, gesture_confidence, self.fps)
            
            # Display
            cv2.imshow('Hand Tracking', frame)
            
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
        
        self.cleanup()
    
    def cleanup(self):
        """Clean up resources"""
        if self.cap:
            self.cap.release()
        cv2.destroyAllWindows()
        
        if self.hands:
            self.hands.close()


class HandTrackerThread(threading.Thread):
    """Hand tracking in separate thread"""
    
    def __init__(self, gesture_queue, position_queue):
        super().__init__(daemon=True)
        self.gesture_queue = gesture_queue
        self.position_queue = position_queue
        self.tracker = HandTracker()
        self.running = False
        
    def run(self):
        """Run tracking thread"""
        self.running = True
        
        if not self.tracker.start_camera():
            print("Failed to start camera")
            return
        
        print("Hand tracking thread started")
        
        current_gesture = GestureType.IDLE
        
        while self.running:
            frame, success = self.tracker.get_frame()
            if not success:
                continue
            
            results = self.tracker.process_frame(frame)
            
            if results.multi_hand_landmarks:
                hand_landmarks = results.multi_hand_landmarks[0]
                landmarks = self.tracker.extract_landmarks(hand_landmarks)
                
                # Detect gesture
                gesture, confidence = self.tracker.detect_gesture(landmarks)
                current_gesture = self.tracker.smooth_gesture(gesture)
                
                # Get hand position
                hand_pos = self.tracker.get_hand_position(landmarks)
                
                # Queue data
                try:
                    self.gesture_queue.put_nowait((current_gesture, confidence))
                    self.position_queue.put_nowait(hand_pos)
                except:
                    pass
        
        self.tracker.cleanup()
    
    def stop(self):
        """Stop tracking thread"""
        self.running = False


if __name__ == "__main__":
    tracker = HandTracker()
    tracker.run()
