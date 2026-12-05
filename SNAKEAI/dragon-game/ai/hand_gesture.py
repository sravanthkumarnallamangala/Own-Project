import cv2
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import os

print("Initializing Hand Control...")

# Define hand landmark connections manually for drawing
HAND_CONNECTIONS = [
    (0, 1), (1, 2), (2, 3), (3, 4),  # Thumb
    (0, 5), (5, 6), (6, 7), (7, 8),  # Index finger
    (0, 9), (9, 10), (10, 11), (11, 12),  # Middle finger
    (0, 13), (13, 14), (14, 15), (15, 16),  # Ring finger
    (0, 17), (17, 18), (18, 19), (19, 20),  # Pinky
    (5, 9), (9, 13), (13, 17)  # Palm
]

class HandControl:
    def __init__(self):
        # Find the hand_landmarker.task file
        model_path = 'hand_landmarker.task'
        
        # Check if file exists in different locations
        if not os.path.exists(model_path):
            # Try dragon-game folder
            if os.path.exists('../hand_landmarker.task'):
                model_path = '../hand_landmarker.task'
            elif os.path.exists('dragon-game/hand_landmarker.task'):
                model_path = 'dragon-game/hand_landmarker.task'
        
        print(f"Loading hand model from: {model_path}")
        
        # Create a hand landmarker
        base_options = python.BaseOptions(model_asset_path=model_path)
        options = vision.HandLandmarkerOptions(base_options=base_options, num_hands=1, min_tracking_confidence=0.5, min_hand_detection_confidence=0.5)
        self.detector = vision.HandLandmarker.create_from_options(options)
        
        # Open camera - try multiple indices
        self.cap = None
        for i in range(3):  # Try camera 0, 1, 2
            self.cap = cv2.VideoCapture(i)
            if self.cap.isOpened():
                print(f"Camera opened successfully on index {i}")
                break
        
        if self.cap is None or not self.cap.isOpened():
            print("ERROR: Could not open any camera!")
        else:
            # Set camera properties for better performance
            self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
            self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
            self.cap.set(cv2.CAP_PROP_FPS, 30)
        
        self.last_direction = None
        self.direction_cooldown = 0
        print("Hand Control initialized successfully!")

    def draw_landmarks(self, image, hand_landmarks):
        """Draw hand landmarks and connections manually"""
        h, w, _ = image.shape
        
        # Draw landmarks
        for i, landmark in enumerate(hand_landmarks):
            x = int(landmark.x * w)
            y = int(landmark.y * h)
            # Different colors for finger tips
            if i in [4, 8, 12, 16, 20]:  # Finger tips
                cv2.circle(image, (x, y), 8, (0, 255, 255), -1)
            else:
                cv2.circle(image, (x, y), 5, (0, 255, 0), -1)
        
        # Draw connections
        for connection in HAND_CONNECTIONS:
            start_idx, end_idx = connection
            if start_idx < len(hand_landmarks) and end_idx < len(hand_landmarks):
                start = hand_landmarks[start_idx]
                end = hand_landmarks[end_idx]
                start_x = int(start.x * w)
                start_y = int(start.y * h)
                end_x = int(end.x * w)
                end_y = int(end.y * h)
                cv2.line(image, (start_x, start_y), (end_x, end_y), (0, 255, 0), 2)

    def get_direction(self):
        try:
            success, img = self.cap.read()
            if not success:
                print("Warning: Could not read frame from camera")
                return None

            img = cv2.flip(img, 1)
            
            # Convert to mediapipe image
            img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=img_rgb)
            
            # Detect hands
            detection_result = self.detector.detect(mp_image)

            direction = None

            # Get image dimensions first so they're always defined
            img_h, img_w, _ = img.shape

            if detection_result.hand_landmarks and len(detection_result.hand_landmarks) > 0:
                for hand_landmarks in detection_result.hand_landmarks:
                    # Draw landmarks manually
                    self.draw_landmarks(img, hand_landmarks)

                    # Get finger positions
                    index_tip = hand_landmarks[8]
                    index_mcp = hand_landmarks[5]  # Index finger base
                    thumb_tip = hand_landmarks[4]
                    wrist = hand_landmarks[0]
                    
                    # Calculate relative position from wrist
                    dx = index_tip.x - wrist.x
                    dy = index_tip.y - wrist.y
                    
                    # Move dragon based on finger position (with larger zones)
                    if index_tip.x < 0.25:
                        direction = "LEFT"
                        cv2.putText(img, "< LEFT", (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
                    elif index_tip.x > 0.75:
                        direction = "RIGHT"
                        cv2.putText(img, "RIGHT >", (img_w-120, 30), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
                    elif index_tip.y < 0.25:
                        direction = "UP"
                        cv2.putText(img, "^ UP", (img_w//2-50, 30), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
                    elif index_tip.y > 0.75:
                        direction = "DOWN"
                        cv2.putText(img, "v DOWN", (img_w//2-50, img_h-30), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)

                    # Fire attack gesture (pinch - thumb and index tip close together)
                    thumb_x = thumb_tip.x
                    index_x = index_tip.x
                    thumb_y = thumb_tip.y
                    index_y = index_tip.y
                    
                    distance = ((thumb_x - index_x)**2 + (thumb_y - index_y)**2)**0.5
                    
                    if distance < 0.05:  # Pinch gesture
                        direction = "FIRE"
                        cv2.putText(img, "!!! FIRE !!!", (img_w//2-80, img_h//2), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 3)
                    
                    # Show debug info
                    cv2.putText(img, f"Hand detected! dx:{dx:.2f} dy:{dy:.2f}", (10, img_h-20), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 0), 1)
            else:
                # No hand detected
                cv2.putText(img, "Show your hand to control!", (img_w//2-150, img_h//2), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (100, 100, 100), 2)

            cv2.imshow("Hand Control - Show hand to play!", img)
            cv2.waitKey(1)

            return direction
            
        except Exception as e:
            print(f"Error in get_direction: {e}")
            return None
