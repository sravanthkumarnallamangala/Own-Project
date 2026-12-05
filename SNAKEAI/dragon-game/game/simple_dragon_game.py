import pygame
import random
import math
import os
import sys

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Initialize pygame
pygame.init()

# Colors
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)
RED = (255, 0, 0)
GREEN = (0, 255, 0)
BLUE = (0, 0, 255)
YELLOW = (255, 255, 0)
ORANGE = (255, 165, 0)
PURPLE = (128, 0, 128)
CYAN = (0, 255, 255)

# Game states
MENU = 0
PLAYING = 1
GAME_OVER = 2
VICTORY = 3

class Game:
    def __init__(self):
        # Simple window size
        self.width = 1000
        self.height = 600
        self.screen = pygame.display.set_mode((self.width, self.height))
        pygame.display.set_caption("🐉 Dragon Battle - Simple Version")
        
        # Colors
        self.bg_color = (50, 150, 50)  # Green grass
        self.player_color = GREEN
        self.enemy_color = RED
        
        # Player
        self.player_x = self.width // 2
        self.player_y = self.height // 2
        self.player_size = 40
        self.player_speed = 5
        self.player_health = 100
        self.player_max_health = 100
        self.player_direction = 0  # angle in degrees
        
        # Enemies
        self.enemies = []
        self.enemy_size = 30
        self.enemy_speed = 2
        
        # Bullets
        self.bullets = []
        self.bullet_speed = 10
        
        # Score
        self.score = 0
        self.kills = 0
        self.level = 1
        self.max_enemies = 5
        
        # Game state
        self.state = MENU
        
        # Fonts
        self.title_font = pygame.font.Font(None, 72)
        self.font = pygame.font.Font(None, 36)
        self.small_font = pygame.font.Font(None, 24)
        
        # Clock
        self.clock = pygame.time.Clock()
        
        # Try to initialize hand control
        try:
            from ai.hand_gesture import HandControl
            self.hand = HandControl()
            self.hand_control_enabled = True
            print("Hand control enabled!")
            # Auto-start with hand control
            self.state = PLAYING
            print("Game auto-started with hand control!")
        except Exception as e:
            self.hand_control_enabled = False
            print(f"Hand control not available: {e}")
        
        # Spawn initial enemies
        self.spawn_enemies()
    
    def spawn_enemies(self):
        """Spawn enemies at random positions"""
        self.enemies = []
        for _ in range(self.max_enemies + self.level - 1):
            # Spawn away from player
            while True:
                x = random.randint(50, self.width - 50)
                y = random.randint(50, self.height - 50)
                dist = math.sqrt((x - self.player_x)**2 + (y - self.player_y)**2)
                if dist > 150:
                    break
            self.enemies.append({
                'x': x,
                'y': y,
                'health': 30,
                'max_health': 30
            })
    
    def handle_input(self):
        """Handle keyboard input"""
        keys = pygame.key.get_pressed()
        
        # Movement
        if keys[pygame.K_LEFT] or keys[pygame.K_a]:
            self.player_x -= self.player_speed
        if keys[pygame.K_RIGHT] or keys[pygame.K_d]:
            self.player_x += self.player_speed
        if keys[pygame.K_UP] or keys[pygame.K_w]:
            self.player_y -= self.player_speed
        if keys[pygame.K_DOWN] or keys[pygame.K_s]:
            self.player_y += self.player_speed
        
        # Keep player in bounds
        self.player_x = max(self.player_size//2, min(self.width - self.player_size//2, self.player_x))
        self.player_y = max(self.player_size//2, min(self.height - self.player_size//2, self.player_y))
    
    def handle_hand_control(self):
        """Handle hand gesture control"""
        if not self.hand_control_enabled:
            return
        
        try:
            direction = self.hand.get_direction()
            if direction == "LEFT":
                self.player_x -= self.player_speed
            elif direction == "RIGHT":
                self.player_x += self.player_speed
            elif direction == "UP":
                self.player_y -= self.player_speed
            elif direction == "DOWN":
                self.player_y += self.player_speed
            elif direction == "FIRE":
                self.shoot()
            
            # Keep player in bounds
            self.player_x = max(self.player_size//2, min(self.width - self.player_size//2, self.player_x))
            self.player_y = max(self.player_size//2, min(self.height - self.player_size//2, self.player_y))
        except Exception as e:
            pass
    
    def shoot(self):
        """Shoot a bullet"""
        # Shoot in the direction the player is facing
        angle_rad = math.radians(self.player_direction)
        bullet = {
            'x': self.player_x,
            'y': self.player_y,
            'vx': math.cos(angle_rad) * self.bullet_speed,
            'vy': math.sin(angle_rad) * self.bullet_speed
        }
        self.bullets.append(bullet)
    
    def update(self):
        """Update game state"""
        if self.state != PLAYING:
            return
        
        # Handle input
        self.handle_input()
        self.handle_hand_control()
        
        # Update bullets
        for bullet in self.bullets[:]:
            bullet['x'] += bullet['vx']
            bullet['y'] += bullet['vy']
            
            # Remove bullets that go off screen
            if (bullet['x'] < 0 or bullet['x'] > self.width or
                bullet['y'] < 0 or bullet['y'] > self.height):
                self.bullets.remove(bullet)
        
        # Update enemies
        for enemy in self.enemies:
            # Move towards player
            dx = self.player_x - enemy['x']
            dy = self.player_y - enemy['y']
            dist = math.sqrt(dx**2 + dy**2)
            
            if dist > 0:
                enemy['x'] += (dx / dist) * self.enemy_speed
                enemy['y'] += (dy / dist) * self.enemy_speed
        
        # Check bullet-enemy collisions
        for bullet in self.bullets[:]:
            for enemy in self.enemies[:]:
                dist = math.sqrt((bullet['x'] - enemy['x'])**2 + (bullet['y'] - enemy['y'])**2)
                if dist < self.enemy_size:
                    enemy['health'] -= 10
                    if bullet in self.bullets:
                        self.bullets.remove(bullet)
                    
                    if enemy['health'] <= 0:
                        if enemy in self.enemies:
                            self.enemies.remove(enemy)
                        self.score += 100
                        self.kills += 1
                    break
        
        # Check player-enemy collisions
        for enemy in self.enemies:
            dist = math.sqrt((self.player_x - enemy['x'])**2 + (self.player_y - enemy['y'])**2)
            if dist < (self.player_size + self.enemy_size) // 2:
                self.player_health -= 1
        
        # Check game over
        if self.player_health <= 0:
            self.state = GAME_OVER
        
        # Check level complete
        if len(self.enemies) == 0:
            if self.level < 10:
                self.level += 1
                self.player_health = min(self.player_max_health, self.player_health + 30)
                self.spawn_enemies()
            else:
                self.state = VICTORY
    
    def draw_menu(self):
        """Draw menu screen"""
        # Background
        self.screen.fill((30, 30, 60))
        
        # Title
        title = self.title_font.render("🐉 DRAGON BATTLE", True, YELLOW)
        self.screen.blit(title, (self.width//2 - title.get_width()//2, 100))
        
        # Subtitle
        sub = self.font.render("Simple Version - Easy to Play!", True, WHITE)
        self.screen.blit(sub, (self.width//2 - sub.get_width()//2, 170))
        
        # Dragon preview
        pygame.draw.rect(self.screen, GREEN, (self.width//2 - 30, 230, 60, 60))
        pygame.draw.circle(self.screen, YELLOW, (self.width//2 + 20, 250), 10)
        
        # Instructions
        instructions = [
            "Press 1 - START GAME",
            "",
            "Controls:",
            "  Arrow Keys or WASD - Move",
            "  SPACE - Shoot",
            "  Hand Gestures - Move your hand",
            "",
            f"Hand Control: {'ON' if self.hand_control_enabled else 'OFF'}"
        ]
        
        y = 320
        for text in instructions:
            rendered = self.small_font.render(text, True, WHITE)
            self.screen.blit(rendered, (self.width//2 - rendered.get_width()//2, y))
            y += 30
    
    def draw_playing(self):
        """Draw playing screen"""
        # Background (simple green)
        self.screen.fill(self.bg_color)
        
        # Draw grid lines
        for x in range(0, self.width, 50):
            pygame.draw.line(self.screen, (60, 160, 60), (x, 0), (x, self.height))
        for y in range(0, self.height, 50):
            pygame.draw.line(self.screen, (60, 160, 60), (0, y), (self.width, y))
        
        # Draw enemies (red circles with health bars)
        for enemy in self.enemies:
            # Body
            pygame.draw.circle(self.screen, RED, (enemy['x'], enemy['y']), self.enemy_size//2)
            pygame.draw.circle(self.screen, (150, 0, 0), (enemy['x'], enemy['y']), self.enemy_size//2, 2)
            
            # Health bar
            health_ratio = enemy['health'] / enemy['max_health']
            pygame.draw.rect(self.screen, RED, (enemy['x'] - 15, enemy['y'] - 25, 30, 5))
            pygame.draw.rect(self.screen, GREEN, (enemy['x'] - 15, enemy['y'] - 25, 30 * health_ratio, 5))
        
        # Draw bullets (yellow circles)
        for bullet in self.bullets:
            pygame.draw.circle(self.screen, YELLOW, (int(bullet['x']), int(bullet['y'])), 5)
        
        # Draw player (green circle with direction)
        # Body
        pygame.draw.circle(self.screen, GREEN, (self.player_x, self.player_y), self.player_size//2)
        pygame.draw.circle(self.screen, (0, 150, 0), (self.player_x, self.player_y), self.player_size//2, 3)
        
        # Direction indicator (line from center)
        angle_rad = math.radians(self.player_direction)
        end_x = self.player_x + math.cos(angle_rad) * 25
        end_y = self.player_y + math.sin(angle_rad) * 25
        pygame.draw.line(self.screen, YELLOW, (self.player_x, self.player_y), (end_x, end_y), 3)
        
        # Eye
        eye_x = self.player_x + math.cos(angle_rad) * 12
        eye_y = self.player_y + math.sin(angle_rad) * 12
        pygame.draw.circle(self.screen, YELLOW, (int(eye_x), int(eye_y)), 8)
        pygame.draw.circle(self.screen, BLACK, (int(eye_x), int(eye_y)), 4)
        
        # Health bar
        health_ratio = self.player_health / self.player_max_health
        pygame.draw.rect(self.screen, RED, (self.player_x - 25, self.player_y + 25, 50, 8))
        pygame.draw.rect(self.screen, GREEN, (self.player_x - 25, self.player_y + 25, 50 * health_ratio, 8))
        pygame.draw.rect(self.screen, WHITE, (self.player_x - 25, self.player_y + 25, 50, 8), 1)
        
        # UI
        # Top bar
        pygame.draw.rect(self.screen, (0, 0, 0, 180), (0, 0, self.width, 50))
        
        # Score
        score_text = self.font.render(f"SCORE: {self.score}", True, YELLOW)
        self.screen.blit(score_text, (20, 12))
        
        # Kills
        kills_text = self.font.render(f"KILLS: {self.kills}", True, RED)
        self.screen.blit(kills_text, (200, 12))
        
        # Level
        level_text = self.font.render(f"LEVEL: {self.level}", True, WHITE)
        self.screen.blit(level_text, (380, 12))
        
        # Health
        health_text = self.font.render(f"HP: {int(self.player_health)}", True, GREEN)
        self.screen.blit(health_text, (520, 12))
        
        # Enemies remaining
        enemy_text = self.font.render(f"ENEMIES: {len(self.enemies)}", True, RED)
        self.screen.blit(enemy_text, (self.width//2 - enemy_text.get_width()//2, 12))
        
        # Controls hint
        hint = self.small_font.render("WASD:Move | SPACE:Shoot | Hand:Move", True, (150, 150, 150))
        self.screen.blit(hint, (self.width//2 - hint.get_width()//2, self.height - 25))
    
    def draw_game_over(self):
        """Draw game over screen"""
        self.screen.fill((50, 0, 0))
        
        title = self.title_font.render("GAME OVER", True, RED)
        self.screen.blit(title, (self.width//2 - title.get_width()//2, 150))
        
        score_text = self.font.render(f"Score: {self.score}", True, YELLOW)
        self.screen.blit(score_text, (self.width//2 - score_text.get_width()//2, 250))
        
        kills_text = self.font.render(f"Kills: {self.kills}", True, WHITE)
        self.screen.blit(kills_text, (self.width//2 - kills_text.get_width()//2, 300))
        
        restart_text = self.font.render("Press 1 to Restart", True, GREEN)
        self.screen.blit(restart_text, (self.width//2 - restart_text.get_width()//2, 400))
    
    def draw_victory(self):
        """Draw victory screen"""
        self.screen.fill((30, 60, 30))
        
        title = self.title_font.render("🎉 VICTORY! 🎉", True, YELLOW)
        self.screen.blit(title, (self.width//2 - title.get_width()//2, 150))
        
        score_text = self.font.render(f"Score: {self.score}", True, WHITE)
        self.screen.blit(score_text, (self.width//2 - score_text.get_width()//2, 250))
        
        kills_text = self.font.render(f"Total Kills: {self.kills}", True, GREEN)
        self.screen.blit(kills_text, (self.width//2 - kills_text.get_width()//2, 300))
        
        restart_text = self.font.render("Press 1 to Play Again", True, CYAN)
        self.screen.blit(restart_text, (self.width//2 - restart_text.get_width()//2, 400))
    
    def reset_game(self):
        """Reset the game"""
        self.player_x = self.width // 2
        self.player_y = self.height // 2
        self.player_health = 100
        self.score = 0
        self.kills = 0
        self.level = 1
        self.bullets = []
        self.spawn_enemies()
        self.state = PLAYING
    
    def run(self):
        """Main game loop"""
        running = True
        
        while running:
            self.clock.tick(60)
            
            # Event handling
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                
                if event.type == pygame.KEYDOWN:
                    # Menu controls
                    if self.state == MENU:
                        if event.key == pygame.K_1:
                            self.reset_game()
                    
                    # Game over / Victory controls
                    elif self.state == GAME_OVER or self.state == VICTORY:
                        if event.key == pygame.K_1:
                            self.reset_game()
                    
                    # Playing controls
                    elif self.state == PLAYING:
                        if event.key == pygame.K_SPACE:
                            self.shoot()
            
            # Update
            self.update()
            
            # Draw
            if self.state == MENU:
                self.draw_menu()
            elif self.state == PLAYING:
                self.draw_playing()
            elif self.state == GAME_OVER:
                self.draw_game_over()
            elif self.state == VICTORY:
                self.draw_victory()
            
            pygame.display.update()
        
        pygame.quit()

# Run the game
if __name__ == "__main__":
    game = Game()
    game.run()
