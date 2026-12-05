"""
Hide & Seek Game Core Logic
Similar to the mobile game from Google Play Store
"""

import pygame
import random
import time
import math


# Colors
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)
RED = (255, 0, 0)
GREEN = (0, 255, 0)
BLUE = (0, 0, 255)
YELLOW = (255, 255, 0)
CYAN = (0, 255, 255)
MAGENTA = (255, 0, 255)
GRAY = (100, 100, 100)
LIGHT_GRAY = (150, 150, 150)
DARK_GRAY = (50, 50, 50)

# Game constants
SCREEN_WIDTH = 1280
SCREEN_HEIGHT = 720
PLAYER_SIZE = 30
SEEKER_SIZE = 35
FPS = 60

# Hiding spots with colors matching the mobile game
HIDING_SPOTS = [
    {"name": "Box", "x": 200, "y": 200, "width": 80, "height": 80, "color": (139, 69, 19), "type": "box"},
    {"name": "Barrel", "x": 500, "y": 300, "width": 60, "height": 90, "color": (80, 60, 40), "type": "barrel"},
    {"name": "Tree", "x": 800, "y": 150, "width": 70, "height": 120, "color": (34, 139, 34), "type": "tree"},
    {"name": "Rock", "x": 300, "y": 500, "width": 100, "height": 60, "color": (128, 128, 128), "type": "rock"},
    {"name": "Bush", "x": 900, "y": 450, "width": 90, "height": 70, "color": (0, 100, 0), "type": "bush"},
    {"name": "Crate", "x": 600, "y": 550, "width": 70, "height": 70, "color": (205, 133, 63), "type": "crate"},
    {"name": "Rock2", "x": 1000, "y": 300, "width": 80, "height": 50, "color": (105, 105, 105), "type": "rock"},
    {"name": "Bush2", "x": 150, "y": 400, "width": 70, "height": 60, "color": (0, 80, 0), "type": "bush"},
]


class Player:
    def __init__(self, x, y):
        self.x = x
        self.y = y
        self.start_x = x
        self.start_y = y
        self.size = PLAYER_SIZE
        self.color = GREEN
        self.hidden = False
        self.hiding_spot = None
        self.score = 0
        self.is_seeker = False
        self.speed = 5
        self.visible_timer = 0
        self.last_found_time = 0
        
    def reset(self):
        self.x = self.start_x
        self.y = self.start_y
        self.hidden = False
        self.hiding_spot = None
        self.is_seeker = False
        self.visible_timer = 0
        
    def move(self, dx, dy):
        if not self.hidden:
            self.x = max(self.size, min(SCREEN_WIDTH - self.size, self.x + dx))
            self.y = max(self.size, min(SCREEN_HEIGHT - self.size, self.y + dy))
    
    def hide(self, hiding_spot):
        self.hidden = True
        self.hiding_spot = hiding_spot
        
    def show(self):
        self.hidden = False
        self.hiding_spot = None
        
    def draw(self, screen, show_fully=False):
        # Draw player
        if self.hidden and not show_fully:
            # Draw player slightly visible when hidden (peeking out)
            pygame.draw.circle(screen, (150, 150, 150), (int(self.x), int(self.y)), self.size // 2)
        else:
            # Draw player circle
            color = RED if self.is_seeker else self.color
            pygame.draw.circle(screen, color, (int(self.x), int(self.y)), self.size)
            
            # Draw outline
            pygame.draw.circle(screen, WHITE, (int(self.x), int(self.y)), self.size, 3)
            
            # Draw eyes
            eye_offset = 8
            pygame.draw.circle(screen, WHITE, (int(self.x - eye_offset), int(self.y - 5)), 5)
            pygame.draw.circle(screen, WHITE, (int(self.x + eye_offset), int(self.y - 5)), 5)
            pygame.draw.circle(screen, BLACK, (int(self.x - eye_offset), int(self.y - 5)), 2)
            pygame.draw.circle(screen, BLACK, (int(self.x + eye_offset), int(self.y - 5)), 2)


class Seeker:
    def __init__(self, x, y):
        self.x = x
        self.y = y
        self.start_x = x
        self.start_y = y
        self.size = SEEKER_SIZE
        self.speed = 3
        self.found_player = False
        self.search_time = 0
        self.state = "SEARCHING"  # SEARCHING, FOUND
        self.last_direction_change = time.time()
        self.target_x = x
        self.target_y = y
        
    def reset(self):
        self.x = self.start_x
        self.y = self.start_y
        self.found_player = False
        self.search_time = 0
        self.state = "SEARCHING"
        self.target_x = self.start_x
        self.target_y = self.start_y
        self.last_direction_change = time.time()
        
    def move_towards(self, target_x, target_y, obstacles=None):
        dx = target_x - self.x
        dy = target_y - self.y
        dist = math.sqrt(dx**2 + dy**2)
        
        if dist > 0:
            # Move towards target
            move_x = (dx / dist) * self.speed
            move_y = (dy / dist) * self.speed
            
            # Check for collisions with obstacles
            new_x = self.x + move_x
            new_y = self.y + move_y
            
            # Keep within bounds
            new_x = max(self.size, min(SCREEN_WIDTH - self.size, new_x))
            new_y = max(self.size, min(SCREEN_HEIGHT - self.size, new_y))
            
            self.x = new_x
            self.y = new_y
            
    def search_randomly(self):
        # Change direction periodically
        if time.time() - self.last_direction_change > 2:
            self.target_x = random.randint(100, SCREEN_WIDTH - 100)
            self.target_y = random.randint(100, SCREEN_HEIGHT - 100)
            self.last_direction_change = time.time()
        
        self.move_towards(self.target_x, self.target_y)
        
    def draw(self, screen):
        # Draw seeker (red character)
        pygame.draw.circle(screen, RED, (int(self.x), int(self.y)), self.size)
        pygame.draw.circle(screen, WHITE, (int(self.x), int(self.y)), self.size, 3)
        
        # Draw angry eyes
        eye_offset = 10
        pygame.draw.circle(screen, WHITE, (int(self.x - eye_offset), int(self.y - 5)), 6)
        pygame.draw.circle(screen, WHITE, (int(self.x + eye_offset), int(self.y - 5)), 6)
        
        # Angry eyebrows
        pygame.draw.line(screen, BLACK, 
                        (int(self.x - eye_offset - 5), int(self.y - 15)),
                        (int(self.x - eye_offset + 5), int(self.y - 10)), 3)
        pygame.draw.line(screen, BLACK, 
                        (int(self.x + eye_offset - 5), int(self.y - 10)),
                        (int(self.x + eye_offset + 5), int(self.y - 15)), 3)
        
        # Draw "SEEKER" text above
        font = pygame.font.Font(None, 24)
        text = font.render("SEEKER", True, RED)
        screen.blit(text, (self.x - 30, self.y - self.size - 20))


class HidingSpot:
    def __init__(self, data):
        self.name = data["name"]
        self.x = data["x"]
        self.y = data["y"]
        self.width = data["width"]
        self.height = data["height"]
        self.color = data["color"]
        self.type = data.get("type", "box")
        
    def draw(self, screen):
        # Draw the hiding spot
        rect = pygame.Rect(
            self.x - self.width // 2,
            self.y - self.height // 2,
            self.width,
            self.height
        )
        
        # Draw filled rectangle
        pygame.draw.rect(screen, self.color, rect)
        
        # Draw outline
        pygame.draw.rect(screen, DARK_GRAY, rect, 3)
        
        # Draw name
        font = pygame.font.Font(None, 20)
        text = font.render(self.name, True, WHITE)
        text_rect = text.get_rect(center=(self.x, self.y + self.height // 2 + 15))
        screen.blit(text, text_rect)
        
    def contains_point(self, px, py):
        """Check if a point is near this hiding spot"""
        return (self.x - self.width // 2 < px < self.x + self.width // 2 and
                self.y - self.height // 2 < py < self.y + self.height // 2)


class Game:
    def __init__(self):
        pygame.init()
        self.screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
        pygame.display.set_caption("Hide & Seek - Hand Tracking Game")
        self.clock = pygame.time.Clock()
        
        # Initialize fonts
        self.font_large = pygame.font.Font(None, 72)
        self.font_medium = pygame.font.Font(None, 48)
        self.font_small = pygame.font.Font(None, 24)
        
        # Game state
        self.state = "START"  # START, PLAYING, GAME_OVER, ROUND_END
        self.game_mode = "CLASSIC"  # CLASSIC, TAG
        
        # Create game objects
        self.player = Player(SCREEN_WIDTH // 2, SCREEN_HEIGHT // 2)
        self.seeker = Seeker(100, 100)
        
        # Create hiding spots
        self.hiding_spots = [HidingSpot(spot) for spot in HIDING_SPOTS]
        
        # Game settings
        self.round_time = 60  # seconds per round
        self.round_start_time = time.time()
        self.current_round = 1
        self.max_rounds = 5
        self.round_end_delay = 3  # seconds to show round end
        
        # Score
        self.high_score = 0
        
        # Gesture state
        self.current_gesture = "IDLE"
        self.gesture_cooldown = 0
        
        # Animation
        self.flash_timer = 0
        self.flash_state = False
        
    def reset_round(self):
        self.player.reset()
        self.seeker.reset()
        self.round_start_time = time.time()
        
    def reset_game(self):
        self.current_round = 1
        self.reset_round()
        
    def handle_gesture(self, gesture):
        """Handle hand gesture input"""
        self.current_gesture = gesture
        
        if gesture == "MOVE":
            # Move in random direction
            direction = random.choice(["UP", "DOWN", "LEFT", "RIGHT"])
            speed = self.player.speed
            
            if direction == "UP":
                self.player.move(0, -speed)
            elif direction == "DOWN":
                self.player.move(0, speed)
            elif direction == "LEFT":
                self.player.move(-speed, 0)
            elif direction == "RIGHT":
                self.player.move(speed, 0)
                
        elif gesture == "HIDE":
            # Check if near hiding spot
            for spot in self.hiding_spots:
                if spot.contains_point(self.player.x, self.player.y):
                    self.player.hide(spot)
                    break
                    
        elif gesture == "SEEK":
            # Show player and become seeker
            self.player.show()
            self.player.is_seeker = True
            
        elif gesture == "THUMBS_UP":
            # Bonus points
            self.player.score += 10
    
    def update(self):
        """Update game state"""
        if self.state == "PLAYING":
            # Update time
            elapsed = time.time() - self.round_start_time
            remaining_time = max(0, self.round_time - elapsed)
            
            # Check if seeker found player
            dist = math.sqrt(
                (self.seeker.x - self.player.x)**2 + 
                (self.seeker.y - self.player.y)**2
            )
            
            if dist < (self.player.size + self.seeker.size) and not self.player.hidden:
                # Player found!
                self.player.score += 50
                self.seeker.found_player = True
                self.state = "ROUND_END"
                self.round_end_time = time.time()
                
            # Check time up
            if remaining_time <= 0:
                # Time's up - player survived!
                self.player.score += 30
                self.state = "ROUND_END"
                self.round_end_time = time.time()
            
            # Seeker AI
            if self.player.is_seeker:
                # Seeker chases player
                self.seeker.move_towards(self.player.x, self.player.y)
            else:
                # Seeker searches randomly
                self.seeker.search_randomly()
                
            # Flash animation
            self.flash_timer += 1
            if self.flash_timer > 30:
                self.flash_state = not self.flash_state
                self.flash_timer = 0
                
        elif self.state == "ROUND_END":
            # Show round end for a few seconds
            if time.time() - self.round_end_time > self.round_end_delay:
                self.current_round += 1
                if self.current_round > self.max_rounds:
                    self.state = "GAME_OVER"
                    if self.player.score > self.high_score:
                        self.high_score = self.player.score
                else:
                    self.reset_round()
                    self.state = "PLAYING"
    
    def draw_start_screen(self):
        """Draw start screen"""
        self.screen.fill(BLACK)
        
        # Title
        title = self.font_large.render("HIDE & SEEK", True, CYAN)
        title_rect = title.get_rect(center=(SCREEN_WIDTH // 2, 150))
        self.screen.blit(title, title_rect)
        
        # Subtitle
        subtitle = self.font_medium.render("Hand Tracking Game", True, WHITE)
        subtitle_rect = subtitle.get_rect(center=(SCREEN_WIDTH // 2, 220))
        self.screen.blit(subtitle, subtitle_rect)
        
        # Instructions
        instructions = [
            "CONTROLS:",
            "✋ Open Hand (4+ fingers) - MOVE",
            "✊ Closed Fist - HIDE",
            "👉 Index Finger - SEEK/FIND",
            "👍 Thumbs Up - BONUS POINTS",
            "",
            "OBJECTIVE:",
            "Hide from the Seeker!",
            "Use hand gestures to move and hide.",
            "",
            "Press SPACE to Start"
        ]
        
        y_offset = 300
        for line in instructions:
            text = self.font_small.render(line, True, WHITE)
            self.screen.blit(text, (SCREEN_WIDTH // 2 - 150, y_offset))
            y_offset += 30
        
        # Version
        version = self.font_small.render("v1.0 - Similar to Mobile Game", True, GRAY)
        self.screen.blit(version, (SCREEN_WIDTH - 200, SCREEN_HEIGHT - 30))
    
    def draw_game_over(self):
        """Draw game over screen"""
        self.screen.fill(BLACK)
        
        # Title
        title = self.font_large.render("GAME OVER!", True, RED)
        title_rect = title.get_rect(center=(SCREEN_WIDTH // 2, 150))
        self.screen.blit(title, title_rect)
        
        # Score
        score = self.font_medium.render(f"Final Score: {self.player.score}", True, YELLOW)
        score_rect = score.get_rect(center=(SCREEN_WIDTH // 2, 250))
        self.screen.blit(score, score_rect)
        
        # High score
        high_score = self.font_medium.render(f"High Score: {self.high_score}", True, GREEN)
        high_score_rect = high_score.get_rect(center=(SCREEN_WIDTH // 2, 320))
        self.screen.blit(high_score, high_score_rect)
        
        # Rounds
        rounds = self.font_small.render(f"Rounds Played: {self.current_round - 1}/{self.max_rounds}", True, WHITE)
        rounds_rect = rounds.get_rect(center=(SCREEN_WIDTH // 2, 400))
        self.screen.blit(rounds, rounds_rect)
        
        # Restart prompt
        restart = self.font_medium.render("Press SPACE to Play Again", True, CYAN)
        restart_rect = restart.get_rect(center=(SCREEN_WIDTH // 2, 500))
        self.screen.blit(restart, restart_rect)
    
    def draw_round_end(self):
        """Draw round end screen"""
        # Semi-transparent overlay
        overlay = pygame.Surface((SCREEN_WIDTH, SCREEN_HEIGHT))
        overlay.set_alpha(128)
        overlay.fill(BLACK)
        self.screen.blit(overlay, (0, 0))
        
        if self.seeker.found_player:
            message = "FOUND YOU!"
            color = RED
        else:
            message = "YOU SURVIVED!"
            color = GREEN
            
        # Message
        text = self.font_large.render(message, True, color)
        text_rect = text.get_rect(center=(SCREEN_WIDTH // 2, SCREEN_HEIGHT // 2))
        self.screen.blit(text, text_rect)
        
        # Score
        score = self.font_medium.render(f"Score: {self.player.score}", True, YELLOW)
        score_rect = score.get_rect(center=(SCREEN_WIDTH // 2, SCREEN_HEIGHT // 2 + 60))
        self.screen.blit(score, score_rect)
    
    def draw_game(self):
        """Draw the game screen"""
        # Background (grass-like)
        self.screen.fill((34, 139, 34))
        
        # Draw grid pattern for grass texture
        for x in range(0, SCREEN_WIDTH, 50):
            pygame.draw.line(self.screen, (28, 120, 28), (x, 0), (x, SCREEN_HEIGHT))
        for y in range(0, SCREEN_HEIGHT, 50):
            pygame.draw.line(self.screen, (28, 120, 28), (0, y), (SCREEN_WIDTH, y))
        
        # Draw hiding spots
        for spot in self.hiding_spots:
            spot.draw(self.screen)
        
        # Draw player
        show_fully = self.player.is_seeker or self.current_gesture == "SEEK"
        self.player.draw(self.screen, show_fully)
        
        # Draw seeker
        self.seeker.draw(self.screen)
        
        # Draw UI
        self.draw_ui()
        
        # Draw gesture indicator
        self.draw_gesture_indicator()
    
    def draw_ui(self):
        """Draw game UI"""
        # Score
        score_text = self.font_small.render(f"Score: {self.player.score}", True, WHITE)
        self.screen.blit(score_text, (20, 20))
        
        # Time
        elapsed = time.time() - self.round_start_time
        remaining = max(0, self.round_time - elapsed)
        time_text = self.font_small.render(f"Time: {int(remaining)}s", True, WHITE)
        self.screen.blit(time_text, (20, 50))
        
        # Round
        round_text = self.font_small.render(f"Round: {self.current_round}/{self.max_rounds}", True, WHITE)
        self.screen.blit(round_text, (20, 80))
        
        # Status
        if self.player.hidden:
            status = "HIDDEN"
            color = YELLOW
        elif self.player.is_seeker:
            status = "SEEKER MODE"
            color = RED
        else:
            status = "VISIBLE"
            color = GREEN
            
        status_text = self.font_small.render(f"Status: {status}", True, color)
        self.screen.blit(status_text, (SCREEN_WIDTH - 150, 20))
        
        # Controls help (bottom)
        help_text = self.font_small.render("✋Move  ✊Hide  👉Seek  👍Bonus", True, LIGHT_GRAY)
        self.screen.blit(help_text, (SCREEN_WIDTH // 2 - 100, SCREEN_HEIGHT - 30))
    
    def draw_gesture_indicator(self):
        """Draw current gesture indicator"""
        # Background box
        box_rect = pygame.Rect(SCREEN_WIDTH - 180, SCREEN_HEIGHT - 70, 170, 50)
        pygame.draw.rect(self.screen, DARK_GRAY, box_rect)
        pygame.draw.rect(self.screen, WHITE, box_rect, 2)
        
        # Gesture text
        gesture_text = self.font_small.render(f"Gesture: {self.current_gesture}", True, CYAN)
        self.screen.blit(gesture_text, (SCREEN_WIDTH - 170, SCREEN_HEIGHT - 55))
    
    def run(self, get_gesture_callback=None):
        """Main game loop - keyboard mode"""
        running = True
        
        while running:
            # Get gesture from callback if provided
            if get_gesture_callback:
                gesture = get_gesture_callback()
                if gesture and gesture != "IDLE":
                    self.handle_gesture(gesture)
            
            # Handle events
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                    
                elif event.type == pygame.KEYDOWN:
                    if event.key == pygame.K_ESCAPE:
                        running = False
                        
                    elif event.key == pygame.K_SPACE:
                        if self.state == "START":
                            self.reset_game()
                            self.state = "PLAYING"
                        elif self.state == "GAME_OVER":
                            self.reset_game()
                            self.state = "PLAYING"
                            
                    # Keyboard controls (for testing without camera)
                    elif self.state == "PLAYING":
                        if event.key == pygame.K_UP:
                            self.handle_gesture("MOVE")
                        elif event.key == pygame.K_h:
                            self.handle_gesture("HIDE")
                        elif event.key == pygame.K_s:
                            self.handle_gesture("SEEK")
                        elif event.key == pygame.K_t:
                            self.handle_gesture("THUMBS_UP")
            
            # Update
            self.update()
            
            # Draw
            if self.state == "START":
                self.draw_start_screen()
            elif self.state == "PLAYING":
                self.draw_game()
            elif self.state == "ROUND_END":
                self.draw_game()
                self.draw_round_end()
            elif self.state == "GAME_OVER":
                self.draw_game_over()
            
            # Update display
            pygame.display.flip()
            self.clock.tick(FPS)
        
        pygame.quit()

    def run_with_hand_tracking(self, get_hand_data_callback):
        """Main game loop - hand tracking mode with position control"""
        running = True
        
        # Previous hand position for smooth movement
        prev_hand_x = None
        prev_hand_y = None
        hand_smoothing = 0.3  # Smoothing factor for hand movement
        
        while running:
            # Get hand data from callback
            hand_data = get_hand_data_callback()
            
            if hand_data and self.state == "PLAYING":
                gesture = hand_data.get("gesture", "IDLE")
                position = hand_data.get("position")
                is_visible = hand_data.get("is_visible", False)
                
                # Handle gestures
                if gesture and gesture != "IDLE":
                    self.handle_gesture(gesture)
                
                # Move player based on hand position (when gesture is MOVE)
                if is_visible and position and gesture == "MOVE":
                    hand_x, hand_y = position
                    
                    # Convert normalized hand position (0-1) to screen coordinates
                    target_player_x = hand_x * SCREEN_WIDTH
                    target_player_y = hand_y * SCREEN_HEIGHT
                    
                    # Smooth movement towards hand position
                    if prev_hand_x is not None:
                        # Apply smoothing
                        smooth_x = prev_hand_x + (target_player_x - prev_hand_x) * hand_smoothing
                        smooth_y = prev_hand_y + (target_player_y - prev_hand_y) * hand_smoothing
                        
                        # Move player towards hand position
                        dx = smooth_x - self.player.x
                        dy = smooth_y - self.player.y
                        
                        # Only move if significant change
                        if abs(dx) > 5 or abs(dy) > 5:
                            self.player.move(dx * 0.1, dy * 0.1)
                        
                        prev_hand_x = smooth_x
                        prev_hand_y = smooth_y
                    else:
                        # First position - set directly
                        prev_hand_x = target_player_x
                        prev_hand_y = target_player_y
                        self.player.x = target_player_x
                        self.player.y = target_player_y
                else:
                    # Reset position tracking when hand not visible or not moving
                    prev_hand_x = None
                    prev_hand_y = None
            
            # Handle events
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                    
                elif event.type == pygame.KEYDOWN:
                    if event.key == pygame.K_ESCAPE:
                        running = False
                        
                    elif event.key == pygame.K_SPACE:
                        if self.state == "START":
                            self.reset_game()
                            self.state = "PLAYING"
                        elif self.state == "GAME_OVER":
                            self.reset_game()
                            self.state = "PLAYING"
            
            # Update
            self.update()
            
            # Draw
            if self.state == "START":
                self.draw_start_screen_hand()
            elif self.state == "PLAYING":
                self.draw_game()
            elif self.state == "ROUND_END":
                self.draw_game()
                self.draw_round_end()
            elif self.state == "GAME_OVER":
                self.draw_game_over()
            
            # Update display
            pygame.display.flip()
            self.clock.tick(FPS)
        
        pygame.quit()

    def draw_start_screen_hand(self):
        """Draw start screen for hand tracking mode"""
        self.screen.fill(BLACK)
        
        # Title
        title = self.font_large.render("HIDE & SEEK", True, CYAN)
        title_rect = title.get_rect(center=(SCREEN_WIDTH // 2, 150))
        self.screen.blit(title, title_rect)
        
        # Subtitle
        subtitle = self.font_medium.render("Hand Tracking Game", True, WHITE)
        subtitle_rect = subtitle.get_rect(center=(SCREEN_WIDTH // 2, 220))
        self.screen.blit(subtitle, subtitle_rect)
        
        # Instructions
        instructions = [
            "HAND CONTROLS:",
            "✋ Open Hand + Move hand = MOVE player",
            "✊ Closed Fist = HIDE in objects",
            "👉 Index Finger = SEEK (become seeker)",
            "👍 Thumbs Up = BONUS POINTS",
            "",
            "HOW TO PLAY:",
            "1. Show your hand to the camera",
            "2. Move your hand to control the green player",
            "3. Hide in boxes, barrels, trees, etc.",
            "4. Don't let the red seeker find you!",
            "",
            "Press SPACE to Start"
        ]
        
        y_offset = 300
        for line in instructions:
            text = self.font_small.render(line, True, WHITE)
            self.screen.blit(text, (SCREEN_WIDTH // 2 - 180, y_offset))
            y_offset += 30
        
        # Version
        version = self.font_small.render("v1.0 - Hand Position Control", True, GRAY)
        self.screen.blit(version, (SCREEN_WIDTH - 200, SCREEN_HEIGHT - 30))


if __name__ == "__main__":
    print("Starting Hide & Seek Game...")
    print("Press SPACE to start")
    print("Use arrow keys to test: UP=Move, H=Hide, S=Seek, T=Thumbs Up")
    
    game = Game()
    game.run()
