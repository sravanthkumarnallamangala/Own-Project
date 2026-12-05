"""
Hide & Seek Game with Hand Tracking
Using MediaPipe for hand gesture recognition
Similar to the real Hide & Seek game
"""

import cv2
import mediapipe as mp
import numpy as np
import random
import time

# Initialize MediaPipe
mp_hands = mp.solutions.hands
mp_drawing = mp.solutions.drawing_utils
hands = mp_hands.Hands(max_num_hands=1, min_detection_confidence=0.7)

# Game constants
SCREEN_WIDTH = 1280
SCREEN_HEIGHT = 720
PLAYER_SIZE = 50
HIDING_SPOTS = [
    {"name": "Box", "x": 200, "y": 200, "width": 80, "height": 80, "color": (100, 100, 100)},
    {"name": "Barrel", "x": 500, "y": 300, "width": 60, "height": 90, "color": (80, 60, 40)},
    {"name": "Tree", "x": 800, "y": 150, "width": 70, "height": 120, "color": (34, 139, 34)},
    {"name": "Rock", "x": 300, "y": 500, "width": 100, "height": 60, "color": (128, 128, 128)},
    {"name": "Bush", "x": 900, "y": 450, "width": 90, "height": 70, "color": (0, 100, 0)},
    {"name": "Crate", "x": 600, "y": 550, "width": 70, "height": 70, "color": (139, 69, 19)},
]

class Player:
    def __init__(self):
        self.x = SCREEN_WIDTH // 2
        self.y = SCREEN_HEIGHT // 2
        self.hidden = False
        self.hiding_spot = None
        self.score = 0
        self.is_seeker = False
        
    def move(self, dx, dy):
        if not self.hidden:
            self.x = max(PLAYER_SIZE, min(SCREEN_WIDTH - PLAYER_SIZE, self.x + dx))
            self.y = max(PLAYER_SIZE, min(SCREEN_HEIGHT - PLAYER_SIZE, self.y + dy))
    
    def hide(self, hiding_spot):
        self.hidden = True
        self.hiding_spot = hiding_spot
        
    def show(self):
        self.hidden = False
        self.hiding_spot = None
        
    def draw(self, frame):
        if self.hidden and self.hiding_spot:
            # Draw player slightly visible when hidden
            cv2.circle(frame, (self.x, self.y), PLAYER_SIZE // 3, (200, 200, 200), -1)
        else:
            # Draw player
            color = (255, 0, 0) if self.is_seeker else (0, 255, 0)
            cv2.circle(frame, (self.x, self.y), PLAYER_SIZE, color, -1)
            # Draw outline
            cv2.circle(frame, (self.x, self.y), PLAYER_SIZE, (255, 255, 255), 3)

class Seeker:
    def __init__(self):
        self.x = 100
        self.y = 100
        self.speed = 3
        self.found_player = False
        self.search_time = 0
        
    def move_towards(self, target_x, target_y):
        dx = target_x - self.x
        dy = target_y - self.y
        dist = (dx**2 + dy**2)**0.5
        
        if dist > 0:
            self.x += (dx / dist) * self.speed
            self.y += (dy / dist) * self.speed
            
    def draw(self, frame):
        # Draw seeker (red character)
        cv2.circle(frame, (int(self.x), int(self.y)), PLAYER_SIZE, (0, 0, 255), -1)
        cv2.circle(frame, (int(self.x), int(self.y)), PLAYER_SIZE, (255, 255, 255), 3)
        
        # Draw "SEEKER" text above
        cv2.putText(frame, "SEEKER", (int(self.x) - 40, int(self.y) - PLAYER_SIZE - 10),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)

def detect_gesture(landmarks):
    """Detect hand gesture and return action"""
    if not landmarks:
        return "IDLE"
    
    # Get finger states
    thumb_tip = landmarks[4]
    index_tip = landmarks[8]
    middle_tip = landmarks[12]
    ring_tip = landmarks[16]
    pinky_tip = landmarks[20]
    
    index_pip = landmarks[6]
    middle_pip = landmarks[10]
    ring_pip = landmarks[14]
    pinky_pip = landmarks[18]
    
    # Check which fingers are up
    fingers = []
    
    # Thumb (horizontal check)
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
        return "THUMBS_UP"  # Thumbs up - good job
    else:
        return "IDLE"

def check_collision(player, spot):
    """Check if player is near a hiding spot"""
    px, py = player.x, player.y
    sx, sy = spot["x"], spot["y"]
    sw, sh = spot["width"], spot["height"]
    
    return (sx - sw//2 < px < sx + sw + sw//2 and 
            sy - sh//2 < py < sy + sh + sh//2)

def draw_hiding_spots(frame, spots, player_hidden=False):
    """Draw hiding spots on the screen"""
    for spot in spots:
        x, y = spot["x"], spot["y"]
        w, h = spot["width"], spot["height"]
        
        # Draw the hiding spot
        cv2.rectangle(frame, 
                     (x - w//2, y - h//2), 
                     (x + w//2, y + h//2), 
                     spot["color"], -1)
        cv2.rectangle(frame, 
                     (x - w//2, y - h//2), 
                     (x + w//2, y + h//2), 
                     (0, 0, 0), 2)
        
        # Draw name
        cv2.putText(frame, spot["name"], 
                   (x - 30, y + h//2 + 20),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)

def draw_ui(frame, player, game_time, round_num):
    """Draw game UI"""
    # Score
    cv2.putText(frame, f"Score: {player.score}", (20, 40),
                cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
    
    # Time
    cv2.putText(frame, f"Time: {int(game_time)}s", (20, 80),
                cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
    
    # Round
    cv2.putText(frame, f"Round: {round_num}", (20, 120),
                cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
    
    # Status
    status = "HIDDEN" if player.hidden else "VISIBLE"
    color = (0, 255, 255) if player.hidden else (0, 255, 0)
    cv2.putText(frame, f"Status: {status}", (SCREEN_WIDTH - 200, 40),
                cv2.FONT_HERSHEY_SIMPLEX, 0.8, color, 2)
    
    # Instructions
    cv2.putText(frame, "Gestures:", (20, SCREEN_HEIGHT - 100),
                cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 0), 2)
    cv2.putText(frame, "HIDE - Close fist", (20, SCREEN_HEIGHT - 70),
                cv2.FONT_HERSHEY_SIMPLEX, 0.6, (200, 200, 200), 1)
    cv2.putText(frame, "MOVE - Open hand", (20, SCREEN_HEIGHT - 45),
                cv2.FONT_HERSHEY_SIMPLEX, 0.6, (200, 200, 200), 1)
    cv2.putText(frame, "SEEK - Index finger", (20, SCREEN_HEIGHT - 20),
                cv2.FONT_HERSHEY_SIMPLEX, 0.6, (200, 200, 200), 1)

def main():
    """Main game loop"""
    print("=" * 50)
    print("HIDE & SEEK - Hand Tracking Game")
    print("=" * 50)
    print("Instructions:")
    print("- HIDE (close fist): Hide in objects")
    print("- MOVE (open hand): Move around")
    print("- SEEK (index finger): Find hidden player")
    print("- ESC: Quit game")
    print("=" * 50)
    
    # Initialize camera
    cap = cv2.VideoCapture(0)
    cap.set(SCREEN_WIDTH, 1280)
    cap.set(SCREEN_HEIGHT, 720)
    
    if not cap.isOpened():
        print("ERROR: Could not open camera!")
        return
    
    # Initialize game objects
    player = Player()
    seeker = Seeker()
    
    # Game state
    game_time = 60
    round_num = 1
    max_rounds = 5
    round_start_time = time.time()
    game_over = False
    
    print("Starting game... Press ESC to quit")
    
    while True:
        try:
            # Read frame
            ret, frame = cap.read()
            if not ret:
                print("Failed to read frame")
                continue
            
            # Flip frame horizontally for natural interaction
            frame = cv2.flip(frame, 1)
            
            # Resize to game screen
            frame = cv2.resize(frame, (SCREEN_WIDTH, SCREEN_HEIGHT))
            
            # Convert to RGB for MediaPipe
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # Process hand tracking
            results = hands.process(rgb_frame)
            
            # Detect gesture
            gesture = "IDLE"
            if results.multi_hand_landmarks:
                for hand_landmarks in results.multi_hand_landmarks:
                    # Draw hand landmarks
                    mp_drawing.draw_landmarks(
                        frame, hand_landmarks, mp_hands.HAND_CONNECTIONS)
                    
                    # Detect gesture
                    gesture = detect_gesture(hand_landmarks.landmark)
            
            # Handle gesture
            if gesture == "MOVE":
                player.move(15, 15)  # Move in random direction
            elif gesture == "HIDE":
                # Check if near hiding spot
                for spot in HIDING_SPOTS:
                    if check_collision(player, spot):
                        player.hide(spot)
                        break
            elif gesture == "SEEK":
                player.show()
                player.is_seeker = True
            elif gesture == "THUMBS_UP":
                player.score += 10
            
            # Seeker AI (moves towards player if seeking)
            if player.is_seeker:
                seeker.move_towards(player.x, player.y)
                
                # Check if seeker found player
                dist = ((seeker.x - player.x)**2 + (seeker.y - player.y)**2)**0.5
                if dist < PLAYER_SIZE * 2 and not player.hidden:
                    player.score += 50
                    seeker.found_player = True
            
            # Draw game elements
            draw_hiding_spots(frame, HIDING_SPOTS, player.hidden)
            player.draw(frame)
            seeker.draw(frame)
            draw_ui(frame, player, game_time, round_num)
            
            # Display gesture
            cv2.putText(frame, f"Gesture: {gesture}", (SCREEN_WIDTH - 250, SCREEN_HEIGHT - 30),
                       cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 255), 2)
            
            # Show frame
            cv2.imshow("Hide & Seek - Hand Tracking Game", frame)
            
            # Update game time
            elapsed = time.time() - round_start_time
            game_time = max(0, 60 - elapsed)
            
            # Check round end
            if game_time <= 0 or seeker.found_player:
                round_num += 1
                if round_num > max_rounds:
                    game_over = True
                else:
                    # Reset for next round
                    player.x = SCREEN_WIDTH // 2
                    player.y = SCREEN_HEIGHT // 2
                    player.show()
                    player.is_seeker = False
                    seeker.x = 100
                    seeker.y = 100
                    seeker.found_player = False
                    round_start_time = time.time()
            
            # Check for game over
            if game_over:
                cv2.putText(frame, "GAME OVER!", (SCREEN_WIDTH//2 - 100, SCREEN_HEIGHT//2),
                           cv2.FONT_HERSHEY_SIMPLEX, 2, (0, 0, 255), 3)
                cv2.putText(frame, f"Final Score: {player.score}", 
                           (SCREEN_WIDTH//2 - 80, SCREEN_HEIGHT//2 + 50),
                           cv2.FONT_HERSHEY_SIMPLEX, 1.5, (255, 255, 255), 2)
                cv2.imshow("Hide & Seek - Hand Tracking Game", frame)
                cv2.waitKey(3000)
                break
            
            # Check for ESC key
            key = cv2.waitKey(1) & 0xFF
            if key == 27:  # ESC
                break
                
        except Exception as e:
            print(f"Error: {e}")
            break
    
    # Cleanup
    cap.release()
    cv2.destroyAllWindows()
    print(f"Game Over! Final Score: {player.score}")

if __name__ == "__main__":
    main()
