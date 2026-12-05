"""
PUBG 3D - Battle Royale 3D Game
A 3D battle royale game with animations using Ursina engine
"""

from ursina import *
from ursina.prefabs.first_person_controller import FirstPersonController
import random
import math

# Initialize Ursina
app = Ursina()

# Set window title and size
window.title = "PUBG 3D - Battle Royale"
window.borderless = False
window.fullscreen = False
window.size = (1280, 720)

# Colors
SKY_COLOR = color.rgb(135, 206, 235)
GRASS_COLOR = color.rgb(34, 139, 34)
DIRT_COLOR = color.rgb(139, 69, 19)
STONE_COLOR = color.rgb(128, 128, 128)
RED_COLOR = color.rgb(220, 20, 60)
BLUE_COLOR = color.rgb(30, 144, 255)
ORANGE_COLOR = color.rgb(255, 140, 0)
YELLOW_COLOR = color.rgb(255, 215, 0)
GREEN_COLOR = color.rgb(0, 255, 0)
PURPLE_COLOR = color.rgb(128, 0, 128)
BLACK_COLOR = color.rgb(20, 20, 20)

# Game constants
WORLD_SIZE = 200
SAFE_ZONE_INITIAL = 180
SAFE_ZONE_MIN = 10
ZONE_DAMAGE = 0.5

# Player states
IDLE = 0
RUNNING = 1
CROUCHING = 2
PRONE = 3
SHOOTING = 4
RELOADING = 5

class Weapon(Entity):
    def __init__(self, name, damage, fire_rate, magazine_size, reload_time, **kwargs):
        super().__init__(**kwargs)
        self.name = name
        self.damage = damage
        self.fire_rate = fire_rate
        self.magazine_size = magazine_size
        self.reload_time = reload_time
        self.current_ammo = magazine_size
        self.is_reloading = False
        self.last_shot = 0
        
    def can_shoot(self):
        return (self.current_ammo > 0 and 
                not self.is_reloading and 
                time.time() - self.last_shot >= 1.0 / self.fire_rate)
    
    def shoot(self):
        if self.can_shoot():
            self.current_ammo -= 1
            self.last_shot = time.time()
            return True
        return False
    
    def reload(self):
        if not self.is_reloading and self.current_ammo < self.magazine_size:
            self.is_reloading = True
            invoke(self._finish_reload, delay=self.reload_time)
    
    def _finish_reload(self):
        self.current_ammo = self.magazine_size
        self.is_reloading = False

class Bullet(Entity):
    def __init__(self, position, direction, damage, **kwargs):
        super().__init__(
            model='sphere',
            color=color.yellow,
            scale=(0.1, 0.1, 0.1),
            position=position,
            collider='box',
            **kwargs
        )
        self.direction = direction
        self.damage = damage
        self.speed = 100
        self.lifetime = 3
        self.start_time = time.time()
    
    def update(self):
        # Move bullet
        self.position += self.direction * self.speed * time.dt
        
        # Check lifetime
        if time.time() - self.start_time > self.lifetime:
            destroy(self)
            return
        
        # Check collision with enemies
        for enemy in scene.entities:
            if hasattr(enemy, 'is_enemy') and enemy.is_enemy:
                if self.intersects(enemy).hit:
                    enemy.take_damage(self.damage)
                    destroy(self)
                    return

class Enemy(Entity):
    def __init__(self, position, **kwargs):
        super().__init__(
            model='cube',
            color=RED_COLOR,
            scale=(1, 2, 1),
            position=position,
            collider='box',
            **kwargs
        )
        self.is_enemy = True
        self.health = 100
        self.max_health = 100
        self.speed = 3
        self.attack_damage = 10
        self.attack_range = 2
        self.last_attack = 0
        self.is_alive = True
        self.target = None
        self.wander_target = Vec3(
            random.uniform(-WORLD_SIZE/2, WORLD_SIZE/2),
            1,
            random.uniform(-WORLD_SIZE/2, WORLD_SIZE/2)
        )
        
        # Animation
        self.anim_state = "idle"
        self.anim_timer = 0
        
    def take_damage(self, damage):
        self.health -= damage
        if self.health <= 0:
            self.die()
    
    def die(self):
        self.is_alive = False
        self.color = color.gray
        # Death animation
        self.animate_scale((1, 0.1, 1), duration=0.5)
        invoke(destroy, self, delay=1)
        
    def update(self):
        if not self.is_alive:
            return
            
        # Find player
        player = scene.entities[0] if hasattr(scene.entities[0], 'is_player') else None
        
        if player:
            distance_to_player = distance(self, player)
            
            # Attack player if in range
            if distance_to_player < self.attack_range:
                if time.time() - self.last_attack > 1:
                    player.take_damage(self.attack_damage)
                    self.last_attack = time.time()
                    # Attack animation
                    self.animate_scale((1.2, 2.2, 1.2), duration=0.1, curve=curve.linear)
                    self.animate_scale((1, 2, 1), duration=0.1, delay=0.1, curve=curve.linear)
            # Chase player
            elif distance_to_player < 30:
                self.target = player
                self.move_toward(player.position)
            else:
                self.target = None
                self.wander()
        else:
            self.wander()
        
        # Animation update
        self.anim_timer += time.dt
        if self.target:
            # Running animation
            if self.anim_state != "running":
                self.anim_state = "running"
                self.animate_scale((1, 2.2, 1), duration=0.2, curve=curve.ease_out_bounce)
        else:
            # Idle animation
            if self.anim_state != "idle":
                self.anim_state = "idle"
                self.animate_scale((1, 2, 1), duration=0.2)
        
    def wander(self):
        if distance(self, self.wander_target) < 2:
            self.wander_target = Vec3(
                random.uniform(-WORLD_SIZE/2, WORLD_SIZE/2),
                1,
                random.uniform(-WORLD_SIZE/2, WORLD_SIZE/2)
            )
        self.move_toward(self.wander_target)
    
    def move_toward(self, target):
        direction = (target - self.position).normalized()
        self.position += direction * self.speed * time.dt
        # Face direction
        if direction.length() > 0.1:
            self.look_at(target)

class Player(FirstPersonController):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.is_player = True
        self.health = 100
        self.max_health = 100
        self.armor = 0
        self.max_armor = 100
        self.state = IDLE
        
        # Weapons
        self.weapons = [
            Weapon("AKM", 47, 10, 30, 2),
            Weapon("Kar98k", 79, 1, 5, 5),
            Weapon("M416", 43, 12, 30, 2),
            Weapon("Mini14", 46, 8, 20, 2),
            Weapon("P92", 29, 5, 15, 1)
        ]
        self.current_weapon_index = 0
        self.current_weapon = self.weapons[0]
        
        # Ammo
        self.ammo = {
            "AKM": 120,
            "Kar98k": 20,
            "M416": 120,
            "Mini14": 80,
            "P92": 60
        }
        
        # Movement
        self.speed = 8
        self.run_speed = 12
        self.crouch_speed = 4
        self.prone_speed = 2
        
        # Attack
        self.last_shot = 0
        
        # Damage flash
        self.damage_flash_timer = 0
        
        # UI
        self.create_ui()
        
    def create_ui(self):
        # Health bar
        self.health_bar = Entity(
            model='quad',
            scale=(0.3, 0.03),
            position=(-0.7, -0.4),
            parent=camera.ui
        )
        
        # Armor bar
        self.armor_bar = Entity(
            model='quad',
            scale=(0.3, 0.03),
            position=(-0.7, -0.45),
            parent=camera.ui
        )
        
        # Ammo display
        self.ammo_text = Text(
            text="30/120",
            position=(-0.7, -0.35),
            scale=2,
            parent=camera.ui
        )
        
        # Weapon name
        self.weapon_text = Text(
            text="AKM",
            position=(-0.7, -0.3),
            scale=1.5,
            parent=camera.ui
        )
        
        # Health text
        self.health_text = Text(
            text="100",
            position=(-0.4, -0.4),
            scale=1.5,
            parent=camera.ui
        )
        
        # Zone warning
        self.zone_warning = Text(
            text="",
            position=(0, 0.3),
            scale=3,
            color=color.red,
            parent=camera.ui
        )
        
        # Kill count
        self.kill_count = 0
        self.kill_text = Text(
            text="Kills: 0",
            position=(0.6, 0.4),
            scale=2,
            parent=camera.ui
        )
        
        # Enemies remaining
        self.enemies_text = Text(
            text="Enemies: 0",
            position=(0.6, 0.35),
            scale=1.5,
            parent=camera.ui
        )
        
        # Compass
        self.compass = Entity(
            model='quad',
            scale=(0.2, 0.02),
            position=(0, 0.45),
            parent=camera.ui,
            color=color.gray
        )
        
        # Crosshair
        self.crosshair = Entity(
            model='quad',
            scale=(0.01, 0.01),
            position=(0, 0),
            parent=camera.ui,
            color=color.white
        )
        
    def update(self):
        super().update()
        
        # Handle movement state
        if held_keys['control']:
            self.state = CROUCHING
            self.speed = self.crouch_speed
            # Crouch animation
            self.animate_scale((1, 1, 1), duration=0.2)
        elif held_keys['shift']:
            self.state = RUNNING
            self.speed = self.run_speed
            # Run animation handled by FirstPersonController
        else:
            self.state = IDLE
            self.speed = 8
        
        # Handle shooting
        if held_keys['left mouse'] or held_keys['space']:
            self.shoot()
        
        # Weapon switching
        if held_keys['1']:
            self.switch_weapon(0)
        if held_keys['2']:
            self.switch_weapon(1)
        if held_keys['3']:
            self.switch_weapon(2)
        if held_keys['4']:
            self.switch_weapon(3)
        if held_keys['5']:
            self.switch_weapon(4)
        
        # Reload
        if held_keys['r']:
            self.current_weapon.reload()
        
        # Update UI
        self.update_ui()
        
        # Check zone damage
        self.check_zone()
        
        # Update damage flash
        if self.damage_flash_timer > 0:
            self.damage_flash_timer -= time.dt
            if self.damage_flash_timer <= 0:
                camera.bg_color = SKY_COLOR
        
        # Check if fallen off map
        if self.y < -10:
            self.take_damage(100)
    
    def shoot(self):
        if self.current_weapon.shoot():
            # Muzzle flash
            flash = Entity(
                model='sphere',
                color=color.yellow,
                scale=0.1,
                position=self.position + self.forward * 2,
                parent=camera
            )
            destroy(flash, delay=0.05)
            
            # Recoil
            camera.y += 2
            camera.animate_y(camera.y - 2, duration=0.1)
            
            # Bullet
            bullet = Bullet(
                position=self.position + self.forward * 2,
                direction=self.forward,
                damage=self.current_weapon.damage
            )
            
            # Shoot animation
            self.animate_scale((1.1, 0.9, 1.1), duration=0.05)
            self.animate_scale((1, 1, 1), duration=0.05, delay=0.05)
    
    def switch_weapon(self, index):
        if 0 <= index < len(self.weapons):
            self.current_weapon_index = index
            self.current_weapon = self.weapons[index]
            self.weapon_text.text = self.current_weapon.name
    
    def take_damage(self, damage):
        # Apply armor
        if self.armor > 0:
            armor_damage = min(self.armor, damage * 0.7)
            self.armor -= armor_damage
            damage -= armor_damage
        
        self.health -= damage
        self.damage_flash_timer = 0.2
        camera.bg_color = color.red
        
        if self.health <= 0:
            self.die()
    
    def die(self):
        # Death animation
        self.animate_scale((1, 0.1, 1), duration=0.5)
        invoke(destroy, self, delay=1)
        
        # Show death screen
        death_text = Text(
            text="YOU DIED",
            position=(0, 0),
            scale=5,
            color=color.red,
            parent=camera.ui
        )
        
        # Show stats
        stats_text = Text(
            text=f"Kills: {self.kill_count}",
            position=(0, -0.1),
            scale=2,
            parent=camera.ui
        )
    
    def check_zone(self):
        # Check if player is outside safe zone
        dist_from_center = Vec2(self.position.x, self.position.z).length()
        
        if dist_from_center > game.safe_zone_radius:
            # Take zone damage
            self.take_damage(ZONE_DAMAGE * time.dt)
            self.zone_warning.text = "ZONE DAMAGE!"
            self.zone_warning.color = color.red
        else:
            self.zone_warning.text = ""
    
    def update_ui(self):
        # Update health bar
        health_ratio = self.health / self.max_health
        self.health_bar.scale = (0.3 * health_ratio, 0.03)
        if health_ratio > 0.6:
            self.health_bar.color = GREEN_COLOR
        elif health_ratio > 0.3:
            self.health_bar.color = YELLOW_COLOR
        else:
            self.health_bar.color = RED_COLOR
        
        # Update armor bar
        armor_ratio = self.armor / self.max_armor
        self.armor_bar.scale = (0.3 * armor_ratio, 0.03)
        self.armor_bar.color = BLUE_COLOR
        
        # Update ammo
        weapon_name = self.current_weapon.name
        current_ammo = self.current_weapon.current_ammo
        total_ammo = self.ammo[weapon_name]
        self.ammo_text.text = f"{current_ammo}/{total_ammo}"
        
        # Update health text
        self.health_text.text = str(int(self.health))
        
        # Update compass
        angle = math.atan2(self.forward.x, self.forward.z)
        self.compass.rotation_y = angle * 180 / math.pi
        
        # Update enemies text
        enemies = [e for e in scene.entities if hasattr(e, 'is_enemy') and e.is_alive]
        self.enemies_text.text = f"Enemies: {len(enemies)}"

class Game:
    def __init__(self):
        self.safe_zone_radius = SAFE_ZONE_INITIAL
        self.safe_zone_target = SAFE_ZONE_INITIAL
        self.zone_shrinking = False
        self.game_time = 0
        self.enemies = []
        self.kill_count = 0
        
        # Create world
        self.create_world()
        
        # Create player
        self.player = Player(
            position=(0, 2, 0),
            speed=8
        )
        camera.position = self.player.position
        camera.rotation = self.player.rotation
        
        # Spawn enemies
        self.spawn_enemies(20)
        
        # Start zone shrinking after 30 seconds
        invoke(self.start_zone_shrink, delay=30)
        
    def create_world(self):
        # Ground
        ground = Entity(
            model='plane',
            scale=(WORLD_SIZE, 1, WORLD_SIZE),
            color=GRASS_COLOR,
            collider='box'
        )
        
        # Trees
        for _ in range(50):
            x = random.uniform(-WORLD_SIZE/2, WORLD_SIZE/2)
            z = random.uniform(-WORLD_SIZE/2, WORLD_SIZE/2)
            
            # Trunk
            trunk = Entity(
                model='cylinder',
                scale=(0.5, 3, 0.5),
                position=(x, 1.5, z),
                color=DIRT_COLOR
            )
            
            # Leaves
            leaves = Entity(
                model='cone',
                scale=(2, 3, 2),
                position=(x, 4, z),
                color=color.rgb(0, 100, 0)
            )
        
        # Rocks
        for _ in range(30):
            x = random.uniform(-WORLD_SIZE/2, WORLD_SIZE/2)
            z = random.uniform(-WORLD_SIZE/2, WORLD_SIZE/2)
            
            rock = Entity(
                model='sphere',
                scale=(random.uniform(1, 3), random.uniform(1, 2), random.uniform(1, 3)),
                position=(x, 0.5, z),
                color=STONE_COLOR
            )
        
        # Buildings
        for _ in range(15):
            x = random.uniform(-WORLD_SIZE/2, WORLD_SIZE/2)
            z = random.uniform(-WORLD_SIZE/2, WORLD_SIZE/2)
            width = random.uniform(5, 10)
            height = random.uniform(5, 15)
            depth = random.uniform(5, 10)
            
            # Building
            building = Entity(
                model='cube',
                scale=(width, height, depth),
                position=(x, height/2, z),
                color=color.rgb(150, 150, 150),
                collider='box'
            )
        
        # Safe zone indicator (circle on ground)
        self.safe_zone = Entity(
            model=Mesh(vertices=[], mode='line'),
            scale=(SAFE_ZONE_INITIAL * 2, 0.1, SAFE_ZONE_INITIAL * 2),
            position=(0, 0.1, 0),
            color=BLUE_COLOR
        )
        
        # Blue zone (outside safe zone)
        self.blue_zone = Entity(
            model='ring',
            scale=(WORLD_SIZE, WORLD_SIZE, WORLD_SIZE),
            position=(0, 0.1, 0),
            color=color.blue,
            rotation_x=90
        )
        
        # Sky
        camera.bg_color = SKY_COLOR
        
    def spawn_enemies(self, count):
        for _ in range(count):
            x = random.uniform(-WORLD_SIZE/2 + 10, WORLD_SIZE/2 - 10)
            z = random.uniform(-WORLD_SIZE/2 + 10, WORLD_SIZE/2 - 10)
            
            enemy = Enemy(position=(x, 1, z))
            self.enemies.append(enemy)
    
    def start_zone_shrink(self):
        self.zone_shrinking = True
        self.safe_zone_target = SAFE_ZONE_MIN
    
    def update(self):
        self.game_time += time.dt
        
        # Shrink zone
        if self.zone_shrinking and self.safe_zone_radius > SAFE_ZONE_MIN:
            self.safe_zone_radius = lerp(self.safe_zone_radius, self.safe_zone_target, time.dt * 0.1)
            
            # Update safe zone visual
            self.safe_zone.scale = (self.safe_zone_radius * 2, 0.1, self.safe_zone_radius * 2)
            self.blue_zone.scale = (WORLD_SIZE - self.safe_zone_radius, WORLD_SIZE - self.safe_zone_radius, 1)
        
        # Check win condition
        alive_enemies = [e for e in self.enemies if hasattr(e, 'is_alive') and e.is_alive]
        if len(alive_enemies) == 0 and self.player.health > 0:
            # Victory!
            victory_text = Text(
                text="VICTORY!",
                position=(0, 0),
                scale=5,
                color=GREEN_COLOR,
                parent=camera.ui
            )
    
    def run(self):
        # Run game
        app.run()

# Create and run game
game = Game()
game.run()
