"""
Professional Dragon Battle Game
With Hand Gesture Control and Animations
"""

import pygame
import random
import math
import sys
import os
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

pygame.init()

# ===== COLORS =====
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)
RED = (220, 53, 69)
GREEN = (40, 167, 69)
BLUE = (0, 123, 255)
YELLOW = (255, 193, 7)
ORANGE = (255, 140, 0)
GOLD = (255, 215, 0)
GRAY = (128, 128, 128)
DARK_GRAY = (64, 64, 64)
SILVER = (192, 192, 192)
BROWN = (139, 69, 19)
PURPLE = (128, 0, 128)
CYAN = (0, 255, 255)

# Dragon colors
DRAGON_BODY = (34, 139, 34)
DRAGON_WINGS = (0, 100, 0)
DRAGON_BELLY = (144, 238, 144)
DRAGON_EYES = (255, 215, 0)
FIRE_ORANGE = (255, 140, 0)
FIRE_YELLOW = (255, 255, 0)
FIRE_RED = (255, 69, 0)

# UI Colors
UI_BLACK = (15, 15, 20)
UI_DARK = (25, 25, 35)
ACCENT_GOLD = (255, 215, 0)
ACCENT_RED = (220, 50, 50)
ACCENT_GREEN = (0, 200, 100)
ACCENT_CYAN = (0, 200, 220)

# Health colors
HEALTH_FULL = (80, 200, 80)
HEALTH_MEDIUM = (200, 180, 60)
HEALTH_LOW = (200, 60, 60)

# Game States
MENU = 0
PLAYING = 1
PAUSED = 2
GAME_OVER = 3
VICTORY = 4


class Particle:
    """Fire particle for dragon breath"""
    def __init__(self, x, y, angle, speed):
        self.x = x
        self.y = y
        self.angle = angle + random.uniform(-0.3, 0.3)
        self.speed = speed + random.uniform(-2, 2)
        self.life = 1.0
        self.decay = random.uniform(0.02, 0.05)
        self.size = random.randint(5, 15)
    
    def update(self):
        self.x += math.cos(self.angle) * self.speed
        self.y += math.sin(self.angle) * self.speed
        self.life -= self.decay
        self.size = max(1, self.size - 0.3)
        return self.life > 0
    
    def draw(self, screen, cam_x, cam_y):
        sx = int(self.x - cam_x)
        sy = int(self.y - cam_y)
        if 0 <= sx <= screen.get_width() and 0 <= sy <= screen.get_height():
            color = (
                int(FIRE_ORANGE[0] * self.life),
                int(FIRE_ORANGE[1] * self.life * 0.5),
                0
            )
            pygame.draw.circle(screen, color, (sx, sy), int(self.size * self.life))


class Dragon:
    """Player's dragon with animations"""
    def __init__(self, x, y):
        self.x = x
        self.y = y
        self.target_x = x
        self.target_y = y
        self.width = 60
        self.height = 80
        
        # Movement
        self.speed = 5
        self.fly_speed = 7
        
        # Health
        self.health = 100
        self.max_health = 100
        
        # Animation
        self.anim_frame = 0
        self.anim_timer = 0
        self.anim_speed = 0.15
        self.wing_angle = 0
        
        # Attack
        self.fire_cooldown = 0
        self.fire_rate = 15
        self.particles = []
        
        # State
        self.direction = 0  # 0 = right, 1 = left
        self.is_moving = False
        self.is_flying = False
        
        # Effects
        self.damage_flash = 0
        self.invincible = 0
    
    def move_to(self, direction):
        self.is_moving = True
        if direction == "UP":
            self.target_y -= self.fly_speed
            self.is_flying = True
        elif direction == "DOWN":
            self.target_y += self.fly_speed
            self.is_flying = True
        elif direction == "LEFT":
            self.target_x -= self.fly_speed
            self.direction = 1
        elif direction == "RIGHT":
            self.target_x += self.fly_speed
            self.direction = 0
    
    def shoot_fire(self):
        if self.fire_cooldown <= 0:
            # Create fire particles
            for _ in range(5):
                angle = 0 if self.direction == 0 else math.pi
                px = self.x + (20 if self.direction == 0 else -20)
                py = self.y
                self.particles.append(Particle(px, py, angle, 10))
            self.fire_cooldown = self.fire_rate
    
    def take_damage(self, amount):
        if self.invincible > 0:
            return
        self.health -= amount
        self.damage_flash = 10
        self.invincible = 30
        if self.health <= 0:
            self.health = 0
    
    def update(self):
        # Smooth movement
        dx = self.target_x - self.x
        dy = self.target_y - self.y
        dist = math.sqrt(dx*dx + dy*dy)
        if dist > 2:
            self.x += dx * 0.1
            self.y += dy * 0.1
        
        # Animation
        self.anim_timer += self.anim_speed
        if self.anim_timer >= 1:
            self.anim_timer = 0
            self.anim_frame = (self.anim_frame + 1) % 4
        
        # Wing animation
        self.wing_angle = math.sin(time.time() * 5) * 0.3
        
        # Fire cooldown
        if self.fire_cooldown > 0:
            self.fire_cooldown -= 1
        
        # Update particles
        self.particles = [p for p in self.particles if p.update()]
        
        # Effects
        if self.damage_flash > 0:
            self.damage_flash -= 1
        if self.invincible > 0:
            self.invincible -= 1
        
        # Reset moving state
        if abs(dx) < 2 and abs(dy) < 2:
            self.is_moving = False
            self.is_flying = False
    
    def draw(self, screen, cam_x, cam_y):
        sx = int(self.x - cam_x)
        sy = int(self.y - cam_y)
        
        if sx < -100 or sx > screen.get_width() + 100 or sy < -100 or sy > screen.get_height() + 100:
            return
        
        # Draw particles (fire breath)
        for p in self.particles:
            p.draw(screen, cam_x, cam_y)
        
        # Flash when damaged
        if self.damage_flash > 0 and self.damage_flash % 4 < 2:
            return
        
        # Wing offset for animation
        wing_offset = int(math.sin(self.anim_frame * math.pi / 2) * 10)
        
        # Draw wings
        wing_color = DRAGON_WINGS
        if self.direction == 0:
            # Right facing wings
            pygame.draw.polygon(screen, wing_color, [
                (sx - 20, sy - 20),
                (sx - 50, sy - 40 + wing_offset),
                (sx - 30, sy)
            ])
            pygame.draw.polygon(screen, wing_color, [
                (sx + 20, sy - 20),
                (sx + 50, sy - 40 + wing_offset),
                (sx + 30, sy)
            ])
        else:
            # Left facing wings
            pygame.draw.polygon(screen, wing_color, [
                (sx + 20, sy - 20),
                (sx + 50, sy - 40 + wing_offset),
                (sx + 30, sy)
            ])
            pygame.draw.polygon(screen, wing_color, [
                (sx - 20, sy - 20),
                (sx - 50, sy - 40 + wing_offset),
                (sx - 30, sy)
            ])
        
        # Draw body
        pygame.draw.ellipse(screen, DRAGON_BODY, (sx - 25, sy - 30, 50, 60))
        
        # Draw belly
        pygame.draw.ellipse(screen, DRAGON_BELLY, (sx - 15, sy - 20, 30, 40))
        
        # Draw head
        head_x = sx + (20 if self.direction == 0 else -20)
        pygame.draw.circle(screen, DRAGON_BODY, (head_x, sy - 35), 20)
        
        # Draw eyes
        eye_x = head_x + (5 if self.direction == 0 else -5)
        pygame.draw.circle(screen, WHITE, (eye_x, sy - 38), 8)
        pygame.draw.circle(screen, BLACK, (eye_x + (2 if self.direction == 0 else -2), sy - 38), 4)
        
        # Draw horns
        horn_color = BROWN
        pygame.draw.polygon(screen, horn_color, [
            (head_x - 10, sy - 50),
            (head_x, sy - 65),
            (head_x + 10, sy - 50)
        ])
        
        # Draw tail
        tail_start = sx - (25 if self.direction == 0 else -25)
        tail_end = sx - (50 if self.direction == 0 else -50)
        pygame.draw.line(screen, DRAGON_BODY, (tail_start, sy + 10), (tail_end, sy + 20), 8)
        pygame.draw.line(screen, DRAGON_BODY, (tail_start, sy + 15), (tail_end, sy + 25), 6)
        
        # Draw legs
        leg_offset = int(math.sin(self.anim_frame * math.pi / 2) * 5) if self.is_moving else 0
        pygame.draw.line(screen, DRAGON_BODY, (sx - 15, sy + 25), (sx - 20, sy + 40 + leg_offset), 6)
        pygame.draw.line(screen, DRAGON_BODY, (sx + 15, sy + 25), (sx + 20, sy + 40 - leg_offset), 6)


class Enemy:
    """Enemy that fights the dragon"""
    def __init__(self, x, y, level):
        self.x = x
        self.y = y
        self.width = 40
        self.height = 50
        self.level = level
        
        # Stats
        self.speed = 2 + level * 0.5
        self.health = 50 + level * 25
        self.max_health = self.health
        self.damage = 10 + level * 5
        
        # State
        self.alive = True
        self.attack_cooldown = 0
        self.direction = 0
        
        # Animation
        self.anim_frame = 0
        self.anim_timer = 0
        
        # Type
        self.enemy_types = [
            {'name': 'Goblin', 'color': (100, 80, 50), 'size': 0.8},
            {'name': 'Orc', 'color': (80, 120, 60), 'size': 1.2},
            {'name': 'Troll', 'color': (90, 90, 100), 'size': 1.5}
        ]
        self.type_data = self.enemy_types[min(level - 1, len(self.enemy_types) - 1)]
        
        # Movement
        self.target_x = x
        self.target_y = y
        self.wander_timer = 0
    
    def update(self, dragon_x, dragon_y):
        if not self.alive:
            return
        
        # AI: Move toward dragon, attack when close
        dx = dragon_x - self.x
        dy = dragon_y - self.y
        dist = math.sqrt(dx*dx + dy*dy)
        
        if dist > 0:
            self.direction = 0 if dx > 0 else 1
        
        # Move toward dragon if far, otherwise attack
        if dist > 100:
            self.x += (dx / dist) * self.speed
            self.y += (dy / dist) * self.speed
            self.wander_timer = 0
        elif dist < 50:
            # Move away if too close
            self.x -= (dx / dist) * self.speed * 0.5
            self.y -= (dy / dist) * self.speed * 0.5
        else:
            # Attack
            if self.attack_cooldown <= 0:
                self.attack_cooldown = 60
                return True  # Attack!
            self.wander_timer += 1
        
        if self.attack_cooldown > 0:
            self.attack_cooldown -= 1
        
        # Animation
        self.anim_timer += 0.1
        if self.anim_timer >= 1:
            self.anim_timer = 0
            self.anim_frame = (self.anim_frame + 1) % 4
        
        return False
    
    def take_damage(self, amount):
        if self.alive:
            self.health -= amount
            if self.health <= 0:
                self.alive = False
            return True
        return False
    
    def draw(self, screen, cam_x, cam_y):
        if not self.alive:
            return
        
        sx = int(self.x - cam_x)
        sy = int(self.y - cam_y)
        
        if sx < -50 or sx > screen.get_width() + 50 or sy < -50 or sy > screen.get_height() + 50:
            return
        
        color = self.type_data['color']
        size = self.type_data['size']
        
        # Body
        body_w = int(30 * size)
        body_h = int(40 * size)
        pygame.draw.ellipse(screen, color, (sx - body_w//2, sy - body_h//2, body_w, body_h))
        
        # Eyes (angry)
        eye_y = sy - body_h//4
        pygame.draw.circle(screen, RED, (sx - 5, eye_y), 4)
        pygame.draw.circle(screen, RED, (sx + 5, eye_y), 4)
        
        # Weapon (club)
        club_x = sx + (15 if self.direction == 0 else -15)
        club_y = sy - 10
        pygame.draw.line(screen, BROWN, (sx, club_y), (club_x, club_y - 10), 4)
        pygame.draw.circle(screen, BROWN, (club_x, club_y - 10), 5)
        
        # Health bar
        bar_w = 30
        bar_x = sx - bar_w // 2
        bar_y = sy - body_h//2 - 10
        pygame.draw.rect(screen, (50, 50, 50), (bar_x, bar_y, bar_w, 4))
        hp_ratio = self.health / self.max_health
        hp_color = HEALTH_FULL if hp_ratio > 0.5 else HEALTH_LOW
        pygame.draw.rect(screen, hp_color, (bar_x, bar_y, bar_w * hp_ratio, 4))


class Game:
    def __init__(self):
        self.width = 1200
        self.height = 700
        self.screen = pygame.display.set_mode((self.width, self.height))
        pygame.display.set_caption("🐉 Dragon Battle - Hand Control")
        
        self.world_width = 2000
        self.world_height = 1500
        self.camera_x = 0
        self.camera_y = 0
        
        self.state = MENU
        self.score = 0
        self.kills = 0
        self.level = 1
        self.enemies_per_level = 5
        
        # Hand control
        self.hand_control = None
        self.hand_enabled = False
        
        # Game objects
        self.dragon = None
        self.enemies = []
        
        # Fonts
        self.title_font = pygame.font.Font(None, 80)
        self.font = pygame.font.Font(None, 36)
        self.small_font = pygame.font.Font(None, 24)
        
        self.clock = pygame.time.Clock()
        
        # Background
        self.ground = self.create_ground()
        
        # Initialize hand control
        self.init_hand_control()
        
        self.reset_game()
    
    def init_hand_control(self):
        """Initialize hand gesture control"""
        try:
            from ai.hand_gesture import HandControl
            self.hand_control = HandControl()
            self.hand_enabled = True
            print("Hand control enabled!")
        except Exception as e:
            print(f"Hand control not available: {e}")
            self.hand_enabled = False
    
    def create_ground(self):
        """Create forest background"""
        s = pygame.Surface((self.world_width, self.world_height))
        s.fill((34, 139, 34))  # Forest green
        
        # Add trees
        for _ in range(500):
            x = random.randint(0, self.world_width)
            y = random.randint(0, self.world_height)
            # Tree trunk
            pygame.draw.rect(s, BROWN, (x, y, 8, 20))
            # Tree top
            pygame.draw.circle(s, (0, 100, 0), (x + 4, y - 10), 15)
        
        # Add grass patches
        for _ in range(1000):
            x = random.randint(0, self.world_width)
            y = random.randint(0, self.world_height)
            pygame.draw.circle(s, (50, 150, 50), (x, y), 3)
        
        return s
    
    def reset_game(self):
        """Reset game state"""
        self.dragon = Dragon(self.world_width // 2, self.world_height // 2)
        
        self.enemies = []
        self.spawn_enemies()
        
        self.score = 0
        self.kills = 0
        self.level = 1
    
    def spawn_enemies(self):
        """Spawn enemies"""
        self.enemies = []
        num_enemies = self.enemies_per_level + self.level * 2
        
        for _ in range(num_enemies):
            # Spawn away from dragon
            while True:
                x = random.randint(100, self.world_width - 100)
                y = random.randint(100, self.world_height - 100)
                if abs(x - self.dragon.x) > 300 and abs(y - self.dragon.y) > 300:
                    break
            self.enemies.append(Enemy(x, y, self.level))
    
    def handle_input(self):
        """Handle keyboard input"""
        k = pygame.key.get_pressed()
        
        if k[pygame.K_LEFT] or k[pygame.K_a]:
            self.dragon.move_to("LEFT")
        if k[pygame.K_RIGHT] or k[pygame.K_d]:
            self.dragon.move_to("RIGHT")
        if k[pygame.K_UP] or k[pygame.K_w]:
            self.dragon.move_to("UP")
        if k[pygame.K_DOWN] or k[pygame.K_s]:
            self.dragon.move_to("DOWN")
        if k[pygame.K_SPACE]:
            self.dragon.shoot_fire()
    
    def handle_hand_control(self):
        """Handle hand gesture input"""
        if not self.hand_enabled or not self.hand_control:
            return
        
        direction = self.hand_control.get_direction()
        
        if direction in ["LEFT", "RIGHT", "UP", "DOWN"]:
            self.dragon.move_to(direction)
        elif direction == "FIRE":
            self.dragon.shoot_fire()
    
    def check_collisions(self):
        """Check collisions between fire and enemies"""
        # Check fire particles vs enemies
        for particle in self.dragon.particles[:]:
            for enemy in self.enemies:
                if enemy.alive:
                    dx = particle.x - enemy.x
                    dy = particle.y - enemy.y
                    if math.sqrt(dx*dx + dy*dy) < 30:
                        if enemy.take_damage(5):
                            if particle in self.dragon.particles:
                                self.dragon.particles.remove(particle)
                            self.score += 10
        
        # Check enemy attacks vs dragon
        for enemy in self.enemies:
            if enemy.alive:
                dx = enemy.x - self.dragon.x
                dy = enemy.y - self.dragon.y
                if math.sqrt(dx*dx + dy*dy) < 50:
                    self.dragon.take_damage(enemy.damage)
        
        # Keep dragon in bounds
        self.dragon.x = max(50, min(self.world_width - 50, self.dragon.x))
        self.dragon.y = max(50, min(self.world_height - 50, self.dragon.y))
        self.dragon.target_x = max(50, min(self.world_width - 50, self.dragon.target_x))
        self.dragon.target_y = max(50, min(self.world_height - 50, self.dragon.target_y))
    
    def update(self):
        if self.state != PLAYING:
            return
        
        # Get input
        self.handle_input()
        self.handle_hand_control()
        
        # Update dragon
        self.dragon.update()
        
        # Update enemies
        for enemy in self.enemies:
            attack = enemy.update(self.dragon.x, self.dragon.y)
            if attack:
                self.dragon.take_damage(enemy.damage)
        
        # Check collisions
        self.check_collisions()
        
        # Remove dead enemies
        dead_enemies = [e for e in self.enemies if not e.alive]
        for e in dead_enemies:
            self.score += 100 + e.level * 50
            self.kills += 1
        
        self.enemies = [e for e in self.enemies if e.alive]
        
        # Check game state
        if self.dragon.health <= 0:
            self.state = GAME_OVER
        
        # Level up if all enemies defeated
        if len(self.enemies) == 0:
            self.level += 1
            self.dragon.health = min(self.dragon.max_health, self.dragon.health + 50)
            self.spawn_enemies()
        
        # Update camera
        self.camera_x = max(0, min(self.world_width - self.width, self.dragon.x - self.width // 2))
        self.camera_y = max(0, min(self.world_height - self.height, self.dragon.y - self.height // 2))
    
    def draw_menu(self):
        self.screen.fill(UI_BLACK)
        
        # Animated background
        t = int(time.time())
        for i in range(0, self.width, 80):
            offset = (t * 2 + i) % 160 - 80
            pygame.draw.line(self.screen, (ACCENT_GREEN[0], ACCENT_GREEN[1], ACCENT_GREEN[2], 20), 
                           (i + offset, 0), (i + offset, self.height), 2)
        
        # Title
        pulse = abs(math.sin(t * 0.05)) * 0.3 + 0.7
        title_color = (int(ACCENT_GOLD[0] * pulse), int(ACCENT_GOLD[1] * pulse), int(ACCENT_GOLD[2] * pulse))
        
        title = self.title_font.render("🐉 DRAGON BATTLE", True, title_color)
        self.screen.blit(title, (self.width//2 - title.get_width()//2, 100))
        
        subtitle = self.font.render("Hand Gesture Control Game", True, ACCENT_CYAN)
        self.screen.blit(subtitle, (self.width//2 - subtitle.get_width()//2, 160))
        
        # Start button
        btn_y = 300
        pygame.draw.rect(self.screen, UI_DARK, (self.width//2 - 150, btn_y, 300, 60))
        pygame.draw.rect(self.screen, ACCENT_GREEN, (self.width//2 - 150, btn_y, 300, 60), 3)
        
        start_text = self.font.render("PRESS SPACE TO START", True, ACCENT_GREEN)
        self.screen.blit(start_text, (self.width//2 - start_text.get_width()//2, btn_y + 15))
        
        # Controls info
        if self.hand_enabled:
            control_text = self.small_font.render("✋ Hand Control: Move finger, Pinch to fire", True, ACCENT_GREEN)
            self.screen.blit(control_text, (self.width//2 - control_text.get_width()//2, 420))
        else:
            control_text = self.small_font.render("❌ Hand Control not available", True, RED)
            self.screen.blit(control_text, (self.width//2 - control_text.get_width()//2, 420))
        
        kb_text = self.small_font.render("⌨️ Keyboard: WASD to move, SPACE to fire", True, GRAY)
        self.screen.blit(kb_text, (self.width//2 - kb_text.get_width()//2, 450))
        
        # Credits
        credit = self.small_font.render("🐉 Defeat enemies to level up!", True, GOLD)
        self.screen.blit(credit, (self.width//2 - credit.get_width()//2, 520))
    
    def draw_playing(self):
        # Draw background
        self.screen.blit(self.ground, (-self.camera_x, -self.camera_y))
        
        # Draw enemies
        for enemy in self.enemies:
            enemy.draw(self.screen, self.camera_x, self.camera_y)
        
        # Draw dragon
        self.dragon.draw(self.screen, self.camera_x, self.camera_y)
        
        # Draw UI
        self.draw_ui()
    
    def draw_ui(self):
        # Top bar
        pygame.draw.rect(self.screen, UI_DARK, (0, 0, self.width, 50))
        
        # Score
        score_text = self.font.render(f"SCORE: {self.score}", True, GOLD)
        self.screen.blit(score_text, (20, 10))
        
        # Level
        level_text = self.font.render(f"LEVEL: {self.level}", True, ACCENT_CYAN)
        self.screen.blit(level_text, (200, 10))
        
        # Kills
        kills_text = self.font.render(f"KILLS: {self.kills}", True, RED)
        self.screen.blit(kills_text, (380, 10))
        
        # Enemies
        enemies_text = self.font.render(f"ENEMIES: {len(self.enemies)}", True, WHITE)
        self.screen.blit(enemies_text, (self.width//2 - enemies_text.get_width()//2, 10))
        
        # Health bar
        bar_x = self.width - 200
        pygame.draw.rect(self.screen, (50, 0, 0), (bar_x, 12, 180, 26))
        hp_ratio = self.dragon.health / self.dragon.max_health
        hp_color = HEALTH_FULL if hp_ratio > 0.5 else HEALTH_MEDIUM if hp_ratio > 0.25 else HEALTH_LOW
        pygame.draw.rect(self.screen, hp_color, (bar_x, 12, 180 * hp_ratio, 26))
        pygame.draw.rect(self.screen, WHITE, (bar_x, 12, 180, 26), 2)
        
        # Health text
        hp_text = self.font.render(f"HP: {int(self.dragon.health)}/{self.dragon.max_health}", True, WHITE)
        self.screen.blit(hp_text, (bar_x + 5, 15))
        
        # Hand control indicator
        if self.hand_enabled:
            hand_text = self.small_font.render("✋ Hand Control Active", True, ACCENT_GREEN)
            self.screen.blit(hand_text, (self.width - 200, self.height - 30))
    
    def draw_game_over(self):
        # Dark overlay
        overlay = pygame.Surface((self.width, self.height), pygame.SRCALPHA)
        overlay.fill((50, 0, 0, 180))
        self.screen.blit(overlay, (0, 0))
        
        # Game over text
        title = self.title_font.render("GAME OVER", True, RED)
        self.screen.blit(title, (self.width//2 - title.get_width()//2, self.height//2 - 60))
        
        # Stats
        score_text = self.font.render(f"Final Score: {self.score}", True, GOLD)
        self.screen.blit(score_text, (self.width//2 - score_text.get_width()//2, self.height//2))
        
        kills_text = self.font.render(f"Total Kills: {self.kills}", True, WHITE)
        self.screen.blit(kills_text, (self.width//2 - kills_text.get_width()//2, self.height//2 + 40))
        
        level_text = self.font.render(f"Level Reached: {self.level}", True, ACCENT_CYAN)
        self.screen.blit(level_text, (self.width//2 - level_text.get_width()//2, self.height//2 + 80))
        
        # Restart prompt
        restart_text = self.font.render("Press SPACE to Restart", True, ACCENT_GREEN)
        self.screen.blit(restart_text, (self.width//2 - restart_text.get_width()//2, self.height//2 + 140))
    
    def run(self):
        running = True
        
        while running:
            self.clock.tick(60)
            
            # Event handling
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                
                if event.type == pygame.KEYDOWN:
                    if event.key == pygame.K_ESCAPE:
                        if self.state == PLAYING:
                            self.state = PAUSED
                        elif self.state == PAUSED:
                            self.state = PLAYING
                    
                    if self.state == MENU:
                        if event.key == pygame.K_SPACE:
                            self.reset_game()
                            self.state = PLAYING
                    
                    if self.state == GAME_OVER:
                        if event.key == pygame.K_SPACE:
                            self.reset_game()
                            self.state = MENU
            
            # Update
            self.update()
            
            # Draw
            if self.state == MENU:
                self.draw_menu()
            elif self.state == PLAYING:
                self.draw_playing()
            elif self.state == PAUSED:
                self.draw_playing()
                # Draw pause overlay
                overlay = pygame.Surface((self.width, self.height), pygame.SRCALPHA)
                overlay.fill((0, 0, 0, 100))
                self.screen.blit(overlay, (0, 0))
                pause_text = self.title_font.render("PAUSED", True, WHITE)
                self.screen.blit(pause_text, (self.width//2 - pause_text.get_width()//2, self.height//2))
            elif self.state == GAME_OVER:
                self.draw_playing()
                self.draw_game_over()
            
            pygame.display.update()
        
        pygame.quit()


def run_game():
    """Run the dragon game"""
    game = Game()
    game.run()


if __name__ == "__main__":
    run_game()
