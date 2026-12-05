"""
Hide & Seek - Animated Game with Hand Tracking
Similar to the real Hide & Seek game on Google Play
Using Pygame for smooth animations and MediaPipe for hand tracking
"""

import cv2
import mediapipe as mp
import pygame
import random
import time
import math

# Initialize Pygame
pygame.init()

# Game constants
SCREEN_WIDTH = 1280
SCREEN_HEIGHT = 720
FPS = 60

# Colors
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)
GREEN = (0, 255, 0)
RED = (255, 0, 0)
BLUE = (0, 0, 255)
YELLOW = (255, 255, 0)
ORANGE = (255, 165, 0)
PURPLE = (128, 0, 128)
BROWN = (139, 69, 19)
GRAY = (128, 128, 128)
DARK_GREEN = (0, 100, 0)
LIGHT_BLUE = (173, 216, 230)

# Initialize MediaPipe
mp_hands = mp.solutions.hands
mp_drawing = mp.solutions.drawing_utils
hands = mp_hands.Hands(max_num_hands=1, min_detection_confidence=0.7)

# Set up display
screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
pygame.display.set_caption("Hide & Seek - Hand Tracking Game")
clock = pygame.time.Clock()

class AnimatedSprite:
    """Base class for animated sprites"""
    def __init__(self, x, y, size):
        self.x = x
        self.y = y
        self.size = size
        self.anim_frame = 0
        self.anim_timer = 0
        self.anim_speed = 0.1
        
    def animate(self):
        self.anim_timer += 1
        if self.anim_timer >= 10:
            self.anim_timer = 0
            self.anim_frame = (self.anim_frame + 1) % 4

class Player(AnimatedSprite):
    def __init__(self):
        super().__init__(SCREEN_WIDTH // 2, SCREEN_HEIGHT // 2, 50)
        self.hidden = False
        self.hiding_spot = None
        self.score = 0
        self.is_seeker = False
        self.velocity_x = 0
        self.velocity_y = 0
        self.target_x = self.x
        self.target_y = self.y
        self.bob_offset = 0
        self.bob_direction = 1
        
    def move_to(self, target_x, target_y):
        """Smooth movement to target"""
        self.target_x = max(self.size, min(SCREEN_WIDTH - self.size, target_x))
        self.target_y = max(self.size, min(SCREEN_HEIGHT - self.size, target_y))
        
    def update(self):
        # Smooth movement
        dx = self.target_x - self.x
        dy = self.target_y - self.y
        self.x += dx * 0.1
        self.y += dy * 0.1
        
        # Bobbing animation when moving
        if abs(dx) > 1 or abs(dy) > 1:
            self.bob_offset += 0.3 * self.bob_direction
            if abs(self.bob_offset) > 5:
                self.bob_direction *= -1
        else:
            self.bob_offset = 0
            
    def hide(self, hiding_spot):
        self.hidden = True
        self.hiding_spot = hiding_spot
        
    def show(self):
        self.hidden = False
        self.hiding_spot = None
        
    def draw(self, surface):
        if self.hidden and self.hiding_spot:
            # Draw partially visible when hidden (blinking effect)
            if pygame.time.get_ticks() % 500 < 250:
                pygame.draw.circle(surface, (200, 200, 200), 
                                 (int(self.x), int(self.y)), self.size // 2)
        else:
            # Draw body
            color = RED if self.is_seeker else GREEN
            
            # Animated bounce
            bounce = math.sin(pygame.time.get_ticks() * 0.005) * 3 if not self.hidden else 0
            
            # Draw main body (circle with gradient effect)
            pygame.draw.circle(surface, color, (int(self.x), int(self.y + bounce)), self.size)
            
            # Draw outline
            pygame.draw.circle(surface, WHITE, (int(self.x), int(self.y + bounce)), self.size, 3)
            
            # Draw eyes
            eye_offset = 10
            pygame.draw.circle(surface, WHITE, (int(self.x - eye_offset), int(self.y - 10 + bounce)), 8)
            pygame.draw.circle(surface, WHITE, (int(self.x + eye_offset), int(self.y - 10 + bounce)), 8)
            pygame.draw.circle(surface, BLACK, (int(self.x - eye_offset), int(self.y - 10 + bounce)), 4)
            pygame.draw.circle(surface, BLACK, (int(self.x + eye_offset), int(self.y - 10 + bounce)), 4)
            
            # Draw smile
            pygame.draw.arc(surface, BLACK, 
                          (self.x - 15, self.y - 5 + bounce, 30, 20),
                          0, 3.14, 2)

class Seeker(AnimatedSprite):
    def __init__(self):
        super().__init__(100, 100, 50)
        self.speed = 3
        self.found_player = False
        self.search_time = 0
        self.patrol_points = []
        self.current_patrol = 0
        self.is_searching = True
        
    def set_patrol_points(self, points):
        self.patrol_points = points
        
    def move_towards(self, target_x, target_y):
        dx = target_x - self.x
        dy = target_y - self.y
        dist = math.sqrt(dx**2 + dy**2)
        
        if dist > 0:
            self.x += (dx / dist) * self.speed
            self.y += (dy / dist) * self.speed
            
    def update(self):
        # Patrol behavior
        if self.patrol_points and self.is_searching:
            target = self.patrol_points[self.current_patrol]
            self.move_towards(target[0], target[1])
            
            if math.sqrt((self.x - target[0])**2 + (self.y - target[1])**2) < 20:
                self.current_patrol = (self.current_patrol + 1) % len(self.patrol_points)
                
    def draw(self, surface):
        # Animated seeker character
        bounce = math.sin(pygame.time.get_ticks() * 0.008) * 3
        
        # Draw body
        pygame.draw.circle(surface, RED, (int(self.x), int(self.y + bounce)), self.size)
        pygame.draw.circle(surface, WHITE, (int(self.x), int(self.y + bounce)), self.size, 3)
        
        # Draw angry eyes
        eye_offset = 12
        # Left eye (angry)
        pygame.draw.line(surface, BLACK, 
                        (self.x - eye_offset - 5, self.y - 15 + bounce),
                        (self.x - eye_offset + 5, self.y - 10 + bounce), 3)
        pygame.draw.circle(surface, WHITE, (int(self.x - eye_offset), int(self.y - 12 + bounce)), 7)
        pygame.draw.circle(surface, BLACK, (int(self.x - eye_offset), int(self.y - 12 + bounce)), 3)
        
        # Right eye (angry)
        pygame.draw.line(surface, BLACK, 
                        (self.x + eye_offset - 5, self.y - 10 + bounce),
                        (self.x + eye_offset + 5, self.y - 15 + bounce), 3)
        pygame.draw.circle(surface, WHITE, (int(self.x + eye_offset), int(self.y - 12 + bounce)), 7)
        pygame.draw.circle(surface, BLACK, (int(self.x + eye_offset), int(self.y - 12 + bounce)), 3)
        
        # Draw angry mouth
        pygame.draw.arc(surface, BLACK, 
                       (self.x - 15, self.y + 5 + bounce, 30, 15),
                       3.14, 6.28, 3)
        
        # Draw "SEEKER" text
        font = pygame.font.Font(None, 36)
        text = font.render("SEEKER", True, RED)
        surface.blit(text, (self.x - 40, self.y - self.size - 25))

class HidingSpot:
    def __init__(self, name, x, y, width, height, color, shape="rect"):
        self.name = name
        self.x = x
        self.y = y
        self.width = width
        self.height = height
        self.color = color
        self.shape = shape
        self.occupied = False
        self.hover_offset = 0
        self.hover_direction = 1
        
    def draw(self, surface):
        # Hover animation
        self.hover_offset += 0.05 * self.hover_direction
        if abs(self.hover_offset) > 3:
            self.hover_direction *= -1
            
        draw_y = self.y + self.hover_offset
        
        if self.shape == "rect":
            # Draw main box
            pygame.draw.rect(surface, self.color, 
                           (self.x - self.width//2, draw_y - self.height//2, 
                            self.width, self.height))
            # Draw outline
            pygame.draw.rect(surface, BLACK, 
                           (self.x - self.width//2, draw_y - self.height//2, 
                            self.width, self.height), 3)
            
            # Draw highlight
            pygame.draw.rect(surface, (min(255, self.color[0]+30), 
                                      min(255, self.color[1]+30), 
                                      min(255, self.color[2]+30)),
                           (self.x - self.width//2 + 5, draw_y - self.height//2 + 5, 
                            self.width - 10, 5))
                            
        elif self.shape == "circle":
            pygame.draw.circle(surface, self.color, (self.x, int(draw_y)), self.width//2)
            pygame.draw.circle(surface, BLACK, (self.x, int(draw_y)), self.width//2, 3)
            
        elif self.shape == "tree":
            # Tree trunk
            pygame.draw.rect(surface, BROWN, 
                           (self.x - 10, draw_y, 20, 40))
            # Tree foliage (triangle)
            points = [(self.x, draw_y - 60),
                     (self.x - 40, draw_y + 10),
                     (self.x + 40, draw_y + 10)]
            pygame.draw.polygon(surface, self.color, points)
            pygame.draw.polygon(surface, BLACK, points, 3)
            
        # Draw name
        font = pygame.font.Font(None, 28)
        text = font.render(self.name, True, WHITE)
        surface.blit(text, (self.x - text.get_width()//2, draw_y + self.height//2 + 5))
        
        # Show occupied indicator
        if self.occupied:
            pygame.draw.circle(surface, YELLOW, 
                             (self.x + self.width//2 - 10, draw_y - self.height//2 + 10), 8)

class Particle:
    def __init__(self, x, y, color):
        self.x = x
        self.y = y
        self.color = color
        self.vx = random.uniform(-2, 2)
        self.vy = random.uniform(-2, 2)
        self.life = 60
        self.size = random.randint(3, 8)
        
    def update(self):
        self.x += self.vx
        self.y += self.vy
        self.life -= 1
        self.size = max(1, self.size - 0.1)
        
    def draw(self, surface):
        if self.life > 0:
            pygame.draw.circle(surface, self.color, (int(self.x), int(self.y)), int(self.size))

def create_hiding_spots():
    """Create all hiding spots"""
    return [
        HidingSpot("Box", 200, 200, 80, 80, GRAY, "rect"),
        HidingSpot("Barrel", 450, 280, 60, 90, BROWN, "circle"),
        HidingSpot("Tree", 700, 150, 70, 120, DARK_GREEN, "tree"),
        HidingSpot("Rock", 280, 480, 100, 60, (128, 128, 128), "rect"),
        HidingSpot("Bush", 850, 420, 90, 70, (0, 100, 0), "circle"),
        HidingSpot("Crate", 550, 520, 70, 70, ORANGE, "rect"),
        HidingSpot("Tent", 1000, 300, 100, 80, LIGHT_BLUE, "rect"),
        HidingSpot("Rock2", 150, 350, 80, 50, (100, 100, 100), "rect"),
    ]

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
        return "HIDE"
    elif open_fingers >= 4:
        return "MOVE"
    elif open_fingers == 1 and fingers[1] == 1:
        return "SEEK"
    elif open_fingers == 2 and fingers[0] == 1 and fingers[1] == 1:
        return "THUMBS_UP"
    else:
        return "IDLE"

def check_collision(player, spot):
    """Check if player is near a hiding spot"""
    px, py = player.x, player.y
    sx, sy = spot.x, spot.y
    sw, sh = spot.width, spot.height
    
    return (sx - sw//2 < px < sx + sw//2 + sw and 
            sy - sh//2 < py < sy + sh//2 + sh)

def draw_background(surface):
    """Draw animated background"""
    # Sky gradient
    for y in range(SCREEN_HEIGHT):
        color = (
            int(135 + (y / SCREEN_HEIGHT) * 50),  # R
            int(206, y / SCREEN_HEIGHT) * 50,     # G  
            int(250 - (y / SCREEN_HEIGHT) * 30),  # B
        )
        pygame.draw.line(surface, color, (0, y), (SCREEN_WIDTH, y))
    
    # Ground
    pygame.draw.rect(surface, (34, 139, 34), (0, SCREEN_HEIGHT - 100, SCREEN_WIDTH, 100))
    pygame.draw.line(surface, (0, 100, 0), (0, SCREEN_HEIGHT - 100), (SCREEN_WIDTH, SCREEN_HEIGHT - 100), 5)
    
    # Grass blades (animated)
    for i in range(0, SCREEN_WIDTH, 30):
        offset = math.sin(pygame.time.get_ticks() * 0.002 + i * 0.1) * 5
        pygame.draw.line(surface, DARK_GREEN, 
                        (i, SCREEN_HEIGHT - 100), 
                        (i + offset, SCREEN_HEIGHT - 120), 2)

def draw_ui(surface, player, game_time, round_num, gesture):
    """Draw game UI"""
    # Score
    font = pygame.font.Font(None, 36)
    
    score_text = font.render(f"Score: {player.score}", True, WHITE)
    surface.blit(score_text, (20, 20))
    
    # Time
    time_text = font.render(f"Time: {int(game_time)}s", True, WHITE)
    surface.blit(time_text, (20, 60))
    
    # Round
    round_text = font.render(f"Round: {round_num}/5", True, WHITE)
    surface.blit(round_text, (20, 100))
    
    # Status
    status = "HIDDEN" if player.hidden else "VISIBLE"
    status_color = YELLOW if player.hidden else GREEN
    status_text = font.render(f"Status: {status}", True, status_color)
    surface.blit(status_text, (SCREEN_WIDTH - 200, 20))
    
    # Gesture
    gesture_text = font.render(f"Gesture: {gesture}", True, LIGHT_BLUE)
    surface.blit(gesture_text, (SCREEN_WIDTH - 220, 60))
    
    # Instructions panel
    pygame.draw.rect(surface, (0, 0, 0, 150), (10, SCREEN_HEIGHT - 130, 300, 120))
    pygame.draw.rect(surface, WHITE, (10, SCREEN_HEIGHT - 130, 300, 120), 2)
    
    small_font = pygame.font.Font(None, 24)
    instructions = [
        "✊ HIDE - Close fist",
        "✋ MOVE - Open hand", 
        "☝️ SEEK - Index finger",
        "👍 Good - Thumbs up"
    ]
    
    for i, text in enumerate(instructions):
        inst_text = small_font.render(text, True, WHITE)
        surface.blit(inst_text, (20, SCREEN_HEIGHT - 120 + i * 25))

def main():
    """Main game loop"""
    print("=" * 50)
    print("HIDE & SEEK - Animated Hand Tracking Game")
    print("=" * 50)
    print("Starting game... Press ESC to quit")
    print("=" * 50)
    
    # Initialize camera
    cap = cv2.VideoCapture(0)
    cap.set(3, SCREEN_WIDTH)
    cap.set(4, SCREEN_HEIGHT)
    
    if not cap.isOpened():
        print("ERROR: Could not open camera!")
        return
    
    # Initialize game objects
    player = Player()
    seeker = Seeker()
    hiding_spots = create_hiding_spots()
    
    # Set seeker patrol points
    seeker.set_patrol_points([(200, 200), (600, 200), (1000, 200), 
                              (1000, 500), (600, 500), (200, 500)])
    
    # Particles for effects
    particles = []
    
    # Game state
    game_time = 60
    round_num = 1
    max_rounds = 5
    round_start_time = time.time()
    game_over = False
    game_won = False
    
    # Current gesture
    current_gesture = "IDLE"
    
    running = True
    while running:
        # Handle events
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
            elif event.type == pygame.KEYDOWN:
                if event.key == pygame.K_ESCAPE:
                    running = False
        
        try:
            # Read frame from camera
            ret, frame = cap.read()
            if not ret:
                continue
            
            # Flip frame horizontally
            frame = cv2.flip(frame, 1)
            
            # Resize to game screen
            frame = cv2.resize(frame, (SCREEN_WIDTH, SCREEN_HEIGHT))
            
            # Convert to RGB for MediaPipe
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # Process hand tracking
            results = hands.process(rgb_frame)
            
            # Detect gesture
            if results.multi_hand_landmarks:
                for hand_landmarks in results.multi_hand_landmarks:
                    current_gesture = detect_gesture(hand_landmarks.landmark)
        except Exception as e:
            print(f"Camera error: {e}")
        
        # Handle gesture
        if current_gesture == "MOVE":
            # Move to random position
            player.move_to(
                player.x + random.randint(-30, 30),
                player.y + random.randint(-30, 30)
            )
        elif current_gesture == "HIDE":
            # Check if near hiding spot
            for spot in hiding_spots:
                if check_collision(player, spot):
                    player.hide(spot)
                    spot.occupied = True
                    # Add particles
                    for _ in range(10):
                        particles.append(Particle(player.x, player.y, GRAY))
                    break
        elif current_gesture == "SEEK":
            player.show()
            player.is_seeker = True
            seeker.is_searching = False
        elif current_gesture == "THUMBS_UP":
            player.score += 10
            # Add celebration particles
            for _ in range(5):
                particles.append(Particle(player.x, player.y, YELLOW))
        
        # Update game objects
        player.update()
        seeker.update()
        
        # Seeker AI
        if player.is_seeker:
            seeker.move_towards(player.x, player.y)
            
            # Check if seeker found player
            dist = math.sqrt((seeker.x - player.x)**2 + (seeker.y - player.y)**2)
            if dist < player.size + seeker.size and not player.hidden:
                player.score += 50
                seeker.found_player = True
                # Add celebration particles
                for _ in range(20):
                    particles.append(Particle(seeker.x, seeker.y, RED))
        
        # Update particles
        particles = [p for p in particles if p.life > 0]
        for p in particles:
            p.update()
        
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
                seeker.is_searching = True
                round_start_time = time.time()
                for spot in hiding_spots:
                    spot.occupied = False
        
        # Draw everything
        screen.fill(BLACK)
        draw_background(screen)
        
        # Draw hiding spots
        for spot in hiding_spots:
            spot.draw(screen)
        
        # Draw particles
        for p in particles:
            p.draw(screen)
        
        # Draw characters
        player.draw(screen)
        seeker.draw(screen)
        
        # Draw UI
        draw_ui(screen, player, game_time, round_num, current_gesture)
        
        # Check for game over
        if game_over:
            # Draw game over overlay
            overlay = pygame.Surface((SCREEN_WIDTH, SCREEN_HEIGHT))
            overlay.set_alpha(180)
            overlay.fill(BLACK)
            screen.blit(overlay, (0, 0))
            
            # Game over text
            font = pygame.font.Font(None, 72)
            game_over_text = font.render("GAME OVER!", True, RED)
            screen.blit(game_over_text, 
                       (SCREEN_WIDTH//2 - game_over_text.get_width()//2, 
                        SCREEN_HEIGHT//2 - 50))
            
            # Final score
            font = pygame.font.Font(None, 48)
            score_text = font.render(f"Final Score: {player.score}", True, WHITE)
            screen.blit(score_text,
                       (SCREEN_WIDTH//2 - score_text.get_width()//2,
                        SCREEN_HEIGHT//2 + 20))
            
            pygame.display.flip()
            pygame.time.wait(3000)
            break
        
        # Update display
        pygame.display.flip()
        clock.tick(FPS)
    
    # Cleanup
    cap.release()
    cv2.destroyAllWindows()
    pygame.quit()
    print(f"Game Over! Final Score: {player.score}")

if __name__ == "__main__":
    main()
