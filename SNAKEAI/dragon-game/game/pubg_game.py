"""
PUBG-Style Battle Royale Game
A complete transformation from Dragon Game to Battle Royale style
With Hand Gesture Control
"""

import pygame
import random
import math
import time
import sys
import os

# Add parent directory to path for imports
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
TAN = (210, 180, 140)
SILVER = (192, 192, 192)

# UI Colors
UI_BLACK = (15, 15, 20)
UI_DARK = (25, 25, 35)
ACCENT_ORANGE = (255, 140, 0)
ACCENT_GREEN = (0, 200, 100)
ACCENT_CYAN = (0, 200, 220)

# Health
HEALTH_FULL = (80, 200, 80)
HEALTH_MEDIUM = (200, 180, 60)
HEALTH_LOW = (200, 60, 60)

# Game States
MENU = 0
PLAYING = 1
PAUSED = 2
DEAD = 3
WINNER = 4

# Weapons
WEAPONS = {
    'AKM': {'damage': 47, 'fire_rate': 9, 'ammo': '7.62mm', 'color': (80, 70, 60)},
    'M416': {'damage': 43, 'fire_rate': 10, 'ammo': '5.56mm', 'color': (60, 60, 60)},
    'Kar98': {'damage': 79, 'fire_rate': 2, 'ammo': '7.62mm', 'color': (90, 75, 55)},
    'UMP45': {'damage': 39, 'fire_rate': 11, 'ammo': '.45 ACP', 'color': (50, 50, 55)},
    'P92': {'damage': 29, 'fire_rate': 5, 'ammo': '9mm', 'color': (70, 70, 70)},
}


class Bullet:
    def __init__(self, x, y, angle, speed, damage, color):
        self.x = x
        self.y = y
        self.speed = speed
        self.angle = angle
        self.damage = damage
        self.color = color
        self.trail = []
    
    def update(self):
        self.trail.append((self.x, self.y))
        if len(self.trail) > 5:
            self.trail.pop(0)
        self.x += math.cos(self.angle) * self.speed
        self.y += math.sin(self.angle) * self.speed
    
    def draw(self, screen, cam_x, cam_y):
        for i, (tx, ty) in enumerate(self.trail):
            pos = (int(tx - cam_x), int(ty - cam_y))
            if 0 <= pos[0] <= screen.get_width() and 0 <= pos[1] <= screen.get_height():
                pygame.draw.circle(screen, self.color, pos, max(1, i))
        pygame.draw.circle(screen, self.color, (int(self.x - cam_x), int(self.y - cam_y)), 3)


class Player:
    def __init__(self, x, y):
        self.x = x
        self.y = y
        self.width = 20
        self.height = 40
        self.speed = 4
        self.run_speed = 7
        self.crouch_speed = 2.5
        self.crouching = False
        self.running = False
        self.health = 100
        self.max_health = 100
        self.alive = True
        self.weapon = None
        self.weapon_data = None
        self.ammo = {'5.56mm': 60, '7.62mm': 30, '9mm': 30, '.45 ACP': 30}
        self.direction = 0
        self.shoot_cooldown = 0
        self.recoil = 0
        self.bullets = []
    
    def get_speed(self):
        if self.crouching:
            return self.crouch_speed
        elif self.running:
            return self.run_speed
        return self.speed
    
    def update(self):
        if not self.alive:
            return
        if self.shoot_cooldown > 0:
            self.shoot_cooldown -= 1
        if self.recoil > 0:
            self.recoil -= 0.5
    
    def move(self, dx, dy):
        if not self.alive:
            return
        if dx != 0 or dy != 0:
            self.direction = math.atan2(dy, dx)
            self.x += dx * self.get_speed()
            self.y += dy * self.get_speed()
    
    def shoot(self):
        if not self.weapon or not self.alive:
            return
        w = self.weapon_data
        if not w:
            return
        ammo = w['ammo']
        if self.ammo.get(ammo, 0) <= 0:
            return
        if self.shoot_cooldown > 0:
            return
        
        self.ammo[ammo] -= 1
        spread = 0.05 + self.recoil * 0.02
        angle = self.direction + random.uniform(-spread, spread)
        self.recoil += 1.0
        
        bx = self.x + math.cos(self.direction) * 25
        by = self.y + math.sin(self.direction) * 25
        self.bullets.append(Bullet(bx, by, angle, 25, w['damage'], YELLOW))
        self.shoot_cooldown = w['fire_rate']
    
    def take_damage(self, amount):
        if not self.alive:
            return
        self.health -= amount
        if self.health <= 0:
            self.health = 0
            self.alive = False
    
    def equip_weapon(self, name):
        if name in WEAPONS:
            self.weapon = name
            self.weapon_data = WEAPONS[name]
    
    def draw(self, screen, cam_x, cam_y):
        if not self.alive:
            return
        sx = self.x - cam_x
        sy = self.y - cam_y
        if sx < -50 or sx > screen.get_width() + 50 or sy < -50 or sy > screen.get_height() + 50:
            return
        h = self.height if not self.crouching else self.height // 2
        pygame.draw.rect(screen, TAN, (sx - 10, sy - h//2, 20, h))
        pygame.draw.rect(screen, ACCENT_GREEN, (sx - 10, sy - h//2, 20, h), 2)
        if self.weapon:
            wx = sx + math.cos(self.direction) * 20
            wy = sy + math.sin(self.direction) * 15 - 5
            pygame.draw.line(screen, self.weapon_data['color'], (sx, sy - 5), (wx, wy), 4)
        for b in self.bullets:
            b.draw(screen, cam_x, cam_y)
        # Health bar
        pygame.draw.rect(screen, (50, 50, 50), (sx - 15, sy - h//2 - 8, 30, 4))
        hp_ratio = self.health / self.max_health
        hp_color = HEALTH_FULL if hp_ratio > 0.5 else HEALTH_MEDIUM if hp_ratio > 0.25 else HEALTH_LOW
        pygame.draw.rect(screen, hp_color, (sx - 15, sy - h//2 - 8, 30 * hp_ratio, 4))
        pygame.draw.rect(screen, WHITE, (sx - 15, sy - h//2 - 8, 30, 4), 1)


class Enemy:
    def __init__(self, x, y, level):
        self.x = x
        self.y = y
        self.speed = 2 + level * 0.3
        self.health = 80 + level * 15
        self.max_health = self.health
        self.alive = True
        self.direction = 0
        self.shoot_cooldown = random.randint(30, 80)
        self.bullets = []
        weapons = ['AKM', 'M416', 'Kar98', 'UMP45']
        self.weapon = random.choice(weapons)
        self.weapon_data = WEAPONS[self.weapon]
        self.accuracy = 0.3 + level * 0.05
    
    def update(self, target_x, target_y):
        if not self.alive:
            return
        dx = target_x - self.x
        dy = target_y - self.y
        dist = math.sqrt(dx**2 + dy**2)
        if dist > 150:
            if dist > 0:
                self.x += (dx/dist) * self.speed
                self.y += (dy/dist) * self.speed
        elif dist < 80:
            if dist > 0:
                self.x -= (dx/dist) * self.speed * 0.5
                self.y -= (dy/dist) * self.speed * 0.5
        self.direction = math.atan2(dy, dx)
        if self.shoot_cooldown > 0:
            self.shoot_cooldown -= 1
        else:
            self.shoot()
    
    def shoot(self):
        angle = self.direction + random.uniform(-self.accuracy, self.accuracy)
        bx = self.x
        by = self.y - 10
        self.bullets.append(Bullet(bx, by, angle, 25, self.weapon_data['damage'], RED))
        self.shoot_cooldown = self.weapon_data['fire_rate'] + random.randint(-10, 20)
    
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
        sx = self.x - cam_x
        sy = self.y - cam_y
        if sx < -50 or sx > screen.get_width() + 50 or sy < -50 or sy > screen.get_height() + 50:
            return
        color = (120, 90, 70)
        pygame.draw.rect(screen, color, (sx - 10, sy - 20, 20, 40))
        pygame.draw.rect(screen, RED, (sx - 10, sy - 20, 20, 40), 2)
        wx = sx + math.cos(self.direction) * 20
        wy = sy - 10 + math.sin(self.direction) * 20
        pygame.draw.line(screen, self.weapon_data['color'], (sx, sy - 10), (wx, wy), 4)
        for b in self.bullets:
            b.draw(screen, cam_x, cam_y)
        # Health bar
        pygame.draw.rect(screen, (50, 50, 50), (sx - 12, sy - 28, 24, 4))
        hp_ratio = self.health / self.max_health
        pygame.draw.rect(screen, HEALTH_LOW, (sx - 12, sy - 28, 24 * hp_ratio, 4))
        pygame.draw.rect(screen, WHITE, (sx - 12, sy - 28, 24, 4), 1)


class Game:
    def __init__(self):
        self.width = 1200
        self.height = 700
        self.screen = pygame.display.set_mode((self.width, self.height))
        pygame.display.set_caption("PUBG Battle Royale")
        
        self.world_width = 2000
        self.world_height = 1500
        self.camera_x = 0
        self.camera_y = 0
        
        self.state = MENU
        self.score = 0
        self.kills = 0
        self.alive_count = 0
        
        self.zone_x = self.world_width // 2
        self.zone_y = self.world_height // 2
        self.zone_radius = 800
        self.zone_damage = 0
        self.zone_phase = 0
        
        self.player = None
        self.enemies = []
        
        self.title_font = pygame.font.Font(None, 80)
        self.font = pygame.font.Font(None, 36)
        self.small_font = pygame.font.Font(None, 24)
        
        self.clock = pygame.time.Clock()
        
        self.ground = self.create_ground()
        
        self.reset_game()
    
    def create_ground(self):
        s = pygame.Surface((self.world_width, self.world_height))
        s.fill((90, 140, 70))
        for _ in range(2000):
            x = random.randint(0, self.world_width)
            y = random.randint(0, self.world_height)
            color = random.choice([(80, 130, 60), (100, 150, 80), (70, 120, 50)])
            pygame.draw.rect(s, color, (x, y, 5, 5))
        for x in range(0, self.world_width, 250):
            pygame.draw.line(s, (110, 130, 90), (x, 0), (x, self.world_height), 1)
        for y in range(0, self.world_height, 250):
            pygame.draw.line(s, (110, 130, 90), (0, y), (self.world_width, y), 1)
        return s
    
    def reset_game(self):
        self.player = Player(self.world_width // 2, self.world_height // 2)
        self.player.equip_weapon('M416')
        
        self.enemies = []
        num_enemies = 12
        for _ in range(num_enemies):
            x = random.randint(200, self.world_width - 200)
            y = random.randint(200, self.world_height - 200)
            while abs(x - self.player.x) < 350 and abs(y - self.player.y) < 350:
                x = random.randint(200, self.world_width - 200)
                y = random.randint(200, self.world_height - 200)
            self.enemies.append(Enemy(x, y, random.randint(1, 3)))
        
        self.alive_count = num_enemies + 1
        
        self.zone_x = self.world_width // 2
        self.zone_y = self.world_height // 2
        self.zone_radius = 800
        self.zone_damage = 0
        self.zone_phase = 0
    
    def handle_input(self):
        k = pygame.key.get_pressed()
        dx = dy = 0
        if k[pygame.K_LEFT] or k[pygame.K_a]:
            dx = -1
        if k[pygame.K_RIGHT] or k[pygame.K_d]:
            dx = 1
        if k[pygame.K_UP] or k[pygame.K_w]:
            dy = -1
        if k[pygame.K_DOWN] or k[pygame.K_s]:
            dy = 1
        if dx != 0 or dy != 0:
            self.player.move(dx, dy)
        if k[pygame.K_SPACE]:
            self.player.shoot()
        if k[pygame.K_LSHIFT] or k[pygame.K_RSHIFT]:
            self.player.running = True
        else:
            self.player.running = False
        if k[pygame.K_c]:
            self.player.crouching = True
        else:
            self.player.crouching = False
    
    def check_collisions(self):
        for b in self.player.bullets[:]:
            b.update()
            if b.x < 0 or b.x > self.world_width or b.y < 0 or b.y > self.world_height:
                if b in self.player.bullets:
                    self.player.bullets.remove(b)
                continue
            for e in self.enemies:
                if e.alive and abs(b.x - e.x) < 20 and abs(b.y - e.y) < 30:
                    e.take_damage(b.damage)
                    if b in self.player.bullets:
                        self.player.bullets.remove(b)
                    if not e.alive:
                        self.score += 300
                        self.kills += 1
                        self.alive_count -= 1
                    break
        for e in self.enemies:
            for b in e.bullets[:]:
                b.update()
                if b.x < 0 or b.x > self.world_width or b.y < 0 or b.y > self.world_height:
                    if b in e.bullets:
                        e.bullets.remove(b)
                    continue
                if abs(b.x - self.player.x) < 15 and abs(b.y - self.player.y) < 25:
                    self.player.take_damage(b.damage)
                    if b in e.bullets:
                        e.bullets.remove(b)
        # Zone damage
        dist = math.sqrt((self.player.x - self.zone_x)**2 + (self.player.y - self.zone_y)**2)
        if dist > self.zone_radius:
            self.player.take_damage(self.zone_damage)
        self.player.x = max(10, min(self.world_width - 10, self.player.x))
        self.player.y = max(10, min(self.world_height - 10, self.player.y))
    
    def update_zone(self):
        if self.zone_phase < 5:
            if random.random() < 0.002:
                self.zone_phase += 1
                self.zone_damage = 1 + self.zone_phase * 2
                self.zone_radius = max(100, self.zone_radius - 150)
        if self.zone_radius > 100:
            self.zone_radius -= 0.2
    
    def update(self):
        if self.state != PLAYING:
            return
        self.handle_input()
        self.player.update()
        for b in self.player.bullets[:]:
            b.update()
        for e in self.enemies:
            e.update(self.player.x, self.player.y)
            for b in e.bullets[:]:
                b.update()
        self.check_collisions()
        self.update_zone()
        self.enemies = [e for e in self.enemies if e.alive]
        if len(self.enemies) == 0:
            self.state = WINNER
        if not self.player.alive:
            self.state = DEAD
        self.camera_x = max(0, min(self.world_width - self.width, self.player.x - self.width//2))
        self.camera_y = max(0, min(self.world_height - self.height, self.player.y - self.height//2))
    
    def draw_menu(self):
        t = int(time.time())
        self.screen.fill(UI_BLACK)
        for x in range(0, self.width, 60):
            pygame.draw.line(self.screen, (ACCENT_CYAN[0], ACCENT_CYAN[1], ACCENT_CYAN[2], 20), (x, 0), (x, self.height), 1)
        pulse = abs(math.sin(t * 0.05)) * 0.3 + 0.7
        # Title
        for offset in range(4, 0, -1):
            glow = (int(ACCENT_ORANGE[0] * pulse), int(ACCENT_ORANGE[1] * pulse), int(ACCENT_ORANGE[2] * pulse))
            title = self.title_font.render("PUBG", True, glow)
            self.screen.blit(title, (self.width//2 - title.get_width()//2, 120 - offset * 2))
        title = self.title_font.render("PUBG", True, ACCENT_ORANGE)
        self.screen.blit(title, (self.width//2 - title.get_width()//2, 115))
        sub = self.font.render("BATTLE ROYALE", True, ACCENT_CYAN)
        self.screen.blit(sub, (self.width//2 - sub.get_width()//2, 165))
        # Start button
        btn_y = 300
        pygame.draw.rect(self.screen, UI_DARK, (self.width//2 - 120, btn_y, 240, 50))
        pygame.draw.rect(self.screen, ACCENT_GREEN, (self.width//2 - 120, btn_y, 240, 50), 2)
        start_text = self.font.render("PRESS SPACE TO START", True, ACCENT_GREEN)
        self.screen.blit(start_text, (self.width//2 - start_text.get_width()//2, btn_y + 12))
        # Controls
        controls = self.small_font.render("WASD: Move | SPACE: Shoot | SHIFT: Run | C: Crouch", True, GRAY)
        self.screen.blit(controls, (self.width//2 - controls.get_width()//2, 400))
    
    def draw_playing(self):
        self.screen.blit(self.ground, (-self.camera_x, -self.camera_y))
        # Draw zone circle (blue)
        zone_screen_x = self.zone_x - self.camera_x
        zone_screen_y = self.zone_y - self.camera_y
        pygame.draw.circle(self.screen, (0, 100, 255, 50), (int(zone_screen_x), int(zone_screen_y)), int(self.zone_radius), 3)
        for e in self.enemies:
            e.draw(self.screen, self.camera_x, self.camera_y)
        self.player.draw(self.screen, self.camera_x, self.camera_y)
        self.draw_ui()
    
    def draw_ui(self):
        # Top bar
        pygame.draw.rect(self.screen, (20, 20, 30), (0, 0, self.width, 50))
        # Score
        sc = self.font.render(f"SCORE: {self.score}", True, YELLOW)
        self.screen.blit(sc, (20, 12))
        # Kills
        kl = self.font.render(f"KILLS: {self.kills}", True, RED)
        self.screen.blit(kl, (180, 12))
        # Alive
        al = self.font.render(f"ALIVE: {self.alive_count}", True, WHITE)
        self.screen.blit(al, (350, 12))
        # Weapon
        if self.player.weapon:
            wp = self.font.render(f"{self.player.weapon}", True, self.player.weapon_data['color'])
            self.screen.blit(wp, (500, 12))
        # Health bar
        bx = self.width - 220
        pygame.draw.rect(self.screen, (50, 0, 0), (bx, 12, 180, 20))
        hp_ratio = self.player.health / self.player.max_health
        hp_color = GREEN if hp_ratio > 0.5 else YELLOW if hp_ratio > 0.25 else RED
        pygame.draw.rect(self.screen, hp_color, (bx, 12, 180 * hp_ratio, 20))
        pygame.draw.rect(self.screen, WHITE, (bx, 12, 180, 20), 2)
        # Enemies remaining
        en = self.font.render(f"ENEMIES: {len(self.enemies)}", True, RED)
        self.screen.blit(en, (self.width//2 - en.get_width()//2, 12))
        # Minimap
        map_size = 120
        map_x = self.width - map_size - 10
        map_y = self.height - map_size - 10
        pygame.draw.rect(self.screen, (0, 0, 0, 150), (map_x, map_y, map_size, map_size))
        pygame.draw.rect(self.screen, GRAY, (map_x, map_y, map_size, map_size), 2)
        scale = map_size / self.world_width
        # Zone
        zx = map_x + self.zone_x * scale
        zy = map_y + self.zone_y * scale
        zr = self.zone_radius * scale
        pygame.draw.circle(self.screen, (0, 100, 255), (int(zx), int(zy)), int(zr), 1)
        # Enemies
        for e in self.enemies:
            ex = map_x + e.x * scale
            ey = map_y + e.y * scale
            pygame.draw.circle(self.screen, RED, (int(ex), int(ey)), 3)
        # Player
        px = map_x + self.player.x * scale
        py = map_y + self.player.y * scale
        pygame.draw.circle(self.screen, GREEN, (int(px), int(py)), 5)
        pygame.draw.circle(self.screen, WHITE, (int(px), int(py)), 7, 1)
        # Crosshair
        cx, cy = self.width // 2, self.height // 2
        pygame.draw.circle(self.screen, WHITE, (cx, cy), 12, 2)
        pygame.draw.circle(self.screen, RED, (cx, cy), 3)
    
    def draw_dead(self):
        overlay = pygame.Surface((self.width, self.height), pygame.SRCALPHA)
        overlay.fill((50, 0, 0, 150))
        self.screen.blit(overlay, (0, 0))
        title = self.title_font.render("GAME OVER", True, RED)
        self.screen.blit(title, (self.width//2 - title.get_width()//2, self.height//2 - 60))
        sc = self.font.render(f"Score: {self.score}", True, YELLOW)
        self.screen.blit(sc, (self.width//2 - sc.get_width()//2, self.height//2))
        kl = self.font.render(f"Kills: {self.kills}", True, WHITE)
        self.screen.blit(kl, (self.width//2 - kl.get_width()//2, self.height//2 + 40))
        pr = self.font.render("Press SPACE to Restart", True, ACCENT_GREEN)
        self.screen.blit(pr, (self.width//2 - pr.get_width()//2, self.height//2 + 100))
    
    def draw_winner(self):
        self.screen.fill((30, 50, 30))
        title = self.title_font.render("VICTORY!", True, GOLD)
        self.screen.blit(title, (self.width//2 - title.get_width()//2, self.height//2 - 60))
        sc = self.font.render(f"Score: {self.score}", True, YELLOW)
        self.screen.blit(sc, (self.width//2 - sc.get_width()//2, self.height//2))
        kl = self.font.render(f"Kills: {self.kills}", True, WHITE)
        self.screen.blit(kl, (self.width//2 - kl.get_width()//2, self.height//2 + 40))
        pr = self.font.render("Press SPACE to Play Again", True, ACCENT_GREEN)
        self.screen.blit(pr, (self.width//2 - pr.get_width()//2, self.height//2 + 100))
    
    def run(self):
        running = True
        while running:
            self.clock.tick(60)
            for e in pygame.event.get():
                if e.type == pygame.QUIT:
                    running = False
                if e.type == pygame.KEYDOWN:
                    if e.key == pygame.K_ESCAPE:
                        if self.state == PLAYING:
                            self.state = PAUSED
                        elif self.state == PAUSED:
                            self.state = PLAYING
                    if self.state == MENU and e.key == pygame.K_SPACE:
                        self.reset_game()
                        self.state = PLAYING
                    if (self.state == DEAD or self.state == WINNER) and e.key == pygame.K_SPACE:
                        self.reset_game()
                        self.state = MENU
            
            if self.state == PLAYING:
                self.update()
            
            if self.state == MENU:
                self.draw_menu()
            elif self.state == PLAYING:
                self.draw_playing()
            elif self.state == DEAD:
                self.draw_playing()
                self.draw_dead()
            elif self.state == WINNER:
                self.draw_winner()
            
            pygame.display.update()
        pygame.quit()


def run_game():
    g = Game()
    g.run()


if __name__ == "__main__":
    run_game()
