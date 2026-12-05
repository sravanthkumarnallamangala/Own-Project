import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import cv2
import pygame
import random
import numpy as np

# --- 1. Hand Tracking Setup ---
# Create HandLandmarker using the new MediaPipe Tasks API
base_options = python.BaseOptions(model_asset_path='snake-game/hand_landmarker.task')
options = vision.HandLandmarkerOptions(base_options=base_options, num_hands=1, min_tracking_confidence=0.7, min_hand_detection_confidence=0.7)
hand_landmarker = vision.HandLandmarker.create_from_options(options)

# Drawing utils for landmarks (using cv2.circle instead)

# --- 2. Pygame Setup ---
pygame.init()
W, H = 600, 400
screen = pygame.display.set_mode((W, H))
pygame.display.set_caption("CNN Hand-Controlled Snake")

snake = [[100, 50], [90, 50], [80, 50]]
direction = 'RIGHT'
food = [random.randrange(1, W//10)*10, random.randrange(1, H//10)*10]
score = 0

def get_hand_direction(landmarks):
    # Landmark 8 is Index Tip, Landmark 0 is Wrist
    # Landmark 4 is Thumb Tip, Landmark 20 is Pinky Tip
    index_tip = landmarks[8]
    wrist = landmarks[0]
    
    # Calculate Horizontal and Vertical differences
    dx = index_tip.x - wrist.x
    dy = index_tip.y - wrist.y

    if abs(dx) < 0.15 and abs(dy) < 0.15:
        return 'STOP'

    if abs(dx) > abs(dy): # Moving horizontally
        return 'LEFT' if dx < 0 else 'RIGHT'
    else: # Moving vertically
        return 'UP' if dy < 0 else 'DOWN'

# --- 3. Main Game Loop ---
cap = cv2.VideoCapture(0)
while True:
    ret, frame = cap.read()
    if not ret: break
    frame = cv2.flip(frame, 1) # Mirror view
    rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    
    # AI Hand Detection using new MediaPipe Tasks API
    should_move = True
    
    # Convert frame to MediaPipe Image
    mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame)
    
    # Process the image
    result = hand_landmarker.detect(mp_image)
    
    if result.hand_landmarks:
        for hand_landmarks in result.hand_landmarks:
            move = get_hand_direction(hand_landmarks)
            if move == 'STOP':
                should_move = False
            elif move:
                # Prevent 180-degree turns (suicide)
                if (move == 'UP' and direction != 'DOWN') or \
                   (move == 'DOWN' and direction != 'UP') or \
                   (move == 'LEFT' and direction != 'RIGHT') or \
                   (move == 'RIGHT' and direction != 'LEFT'):
                    direction = move
            
            # Draw landmarks on the frame
            # Draw landmarks manually
            for landmark in hand_landmarks:
                x = int(landmark.x * frame.shape[1])
                y = int(landmark.y * frame.shape[0])
                cv2.circle(frame, (x, y), 5, (0, 255, 0), -1)

    # Snake Movement Logic
    if should_move:
        head = list(snake[0])
        if direction == 'UP': head[1] -= 10
        if direction == 'DOWN': head[1] += 10
        if direction == 'LEFT': head[0] -= 10
        if direction == 'RIGHT': head[0] += 10
        
        snake.insert(0, head)
        if head == food:
            food = [random.randrange(1, W//10)*10, random.randrange(1, H//10)*10]
            score += 1
        else:
            snake.pop()

        # Game Over Checks
        if head[0]<0 or head[0]>=W or head[1]<0 or head[1]>=H or head in snake[1:]:
            print(f"Game Over! Score: {score}")
            # Reset Game
            snake = [[100, 50], [90, 50], [80, 50]]
            direction = 'RIGHT'
            food = [random.randrange(1, W//10)*10, random.randrange(1, H//10)*10]
            score = 0
            pygame.time.delay(1000) # Pause for 1 second before restarting

    # Drawing
    screen.fill((30, 30, 30))
    for p in snake: pygame.draw.rect(screen, (0, 255, 0), (p[0], p[1], 10, 10))
    pygame.draw.rect(screen, (255, 0, 0), (food[0], food[1], 10, 10))
    
    # Display Score on Screen
    font = pygame.font.SysFont('Arial', 24)
    score_text = font.render(f'Score: {score}', True, (255, 255, 255))
    screen.blit(score_text, (10, 10))

    pygame.display.update()
    cv2.imshow("Hand Tracking Feed", frame)
    
    # Handle Pygame events to prevent window freezing
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            cap.release()
            cv2.destroyAllWindows()
            pygame.quit()
            raise SystemExit

    if cv2.waitKey(1) & 0xFF == ord('q'): break
    pygame.time.Clock().tick(20)

cap.release()
cv2.destroyAllWindows()
pygame.quit()
