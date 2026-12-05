"""
Enhanced 3D Hide & Seek Game - Full Features Edition
Matches Google Play Store game: com.sandboxol.indiegame.hideandseek

Features:
- Hiders transform into map objects
- Seekers shoot to find hiders
- Multiple maps with unique layouts
- Survival timer (hiders escape to win)
- Escape zones for hiders
- Competitive scoring system
- Hand gesture control (MediaPipe)
"""

from ursina import *
from ursina.prefabs.first_person_controller import FirstPersonController
import random
import math
import time as time_module
import numpy as np
from enum import Enum
from collections import deque


# Helper functions for vector operations
def normalize(v):
    """Normalize a vector"""
    length = math.sqrt(v.x**2 + v.y**2 + v.z**2)
    if length == 0:
        return v
    return Vec3(v.x/length, v.y/length, v.z/length)


def distance(v1, v2):
    """Calculate distance between two vectors"""
    return math.sqrt((v1.x-v2.x)**2 + (v1.y-v2.y)**2 + (v1.z-v2.z)**2)


class GameState(Enum):
    MENU = 0
    LOBBY = 1
    COUNTDOWN = 2
    HIDING_PHASE = 3
    SEEKING_PHASE = 4
    GAME_OVER = 5


class RoleType(Enum):
    HIDER = 0
    SEEKER = 1


class HandGesture(Enum):
    IDLE = 0
    POINT = 1          # Index finger - Move forward
    GRAB = 2           # Closed fist - Hide/Transform
    PEACE = 3          # V-gesture - Move backward
    THUMBS_UP = 4      # Thumbs up - Confirm/Ready
    WAVE = 5           # Wave - Rotate camera
    SHOOT = 6          # Open palm - Shoot (seekers only!)


class Projectile(Entity):
    """Bullet/projectile for seeker shooting"""
    
    def __init__(self, position, direction, speed=50, life_time=10, **kwargs):
        super().__init__(
            model='sphere',
            color=color.yellow,
            scale=0.2,
            position=position,
            **kwargs
        )
        self.direction = normalize(direction)
        self.speed = speed
        self.life_time = life_time
        self.creation_time = time_module.time()
        self.hit_objects = set()
        
    def update(self):
        """Move projectile"""
        age = time_module.time() - self.creation_time
        
        if age > self.life_time:
            destroy(self)
            return
            
        # Move
        self.position += self.direction * self.speed * dt
        
        # Bounds check
        if abs(self.position.x) > 60 or abs(self.position.z) > 60:
            destroy(self)


class HidingSpot(Entity):
    """3D Hiding spot in the game world"""
    
    def __init__(self, name, position, spot_type, size=(2, 2, 2), **kwargs):
        super().__init__(**kwargs)
        self.name = name
        self.spot_type = spot_type
        self.position = position
        self.original_color = color.white
        self.hidden_player = None
        self.discovered = False
        self.discovery_time = None
        
        self._setup_model(spot_type, size)
        
    def _setup_model(self, spot_type, size):
        """Setup 3D model based on spot type"""
        if spot_type == "box":
            self.model = 'cube'
            self.original_color = color.rgb(139, 69, 19)
            self.scale = size
            self.collider = 'box'
            
        elif spot_type == "barrel":
            self.model = 'cylinder'
            self.original_color = color.rgb(100, 80, 60)
            self.scale = (size[0] * 0.8, size[1], size[2] * 0.8)
            self.collider = 'cylinder'
            
        elif spot_type == "tree":
            self.model = 'cube'
            self.original_color = color.rgb(101, 67, 33)
            self.scale = (size[0] * 0.6, size[1] * 2, size[2] * 0.6)
            self.collider = 'box'
            leaves = Entity(
                parent=self,
                model='sphere',
                color=color.rgb(34, 139, 34),
                scale=(size[0] * 2, size[1] * 0.8, size[2] * 2),
                y=size[1] * 0.7
            )
            
        elif spot_type == "rock":
            self.model = 'sphere'
            self.original_color = color.gray
            self.scale = (size[0], size[1] * 0.6, size[2])
            self.collider = 'sphere'
            
        elif spot_type == "bush":
            self.model = 'cube'
            self.original_color = color.rgb(34, 139, 34)
            self.scale = (size[0], size[1] * 0.7, size[2])
            self.collider = 'box'
            
        elif spot_type == "cave":
            self.model = 'cube'
            self.original_color = color.rgb(60, 60, 60)
            self.scale = (size[0] * 1.5, size[1], size[2] * 1.5)
            self.collider = 'box'
        
        self.color = self.original_color
    
    def can_hide_player(self):
        """Check if player can hide here"""
        return self.hidden_player is None
    
    def hide_player(self, player_id):
        """Hide a player in this spot"""
        if self.can_hide_player():
            self.hidden_player = player_id
            self.color = color.gray  # Darker when occupied
            return True
        return False
    
    def reveal_player(self):
        """Reveal hidden player"""
        if self.hidden_player:
            player_id = self.hidden_player
            self.hidden_player = None
            self.discovered = True
            self.discovery_time = time_module.time()
            self.color = color.red  # Red when discovered
            return player_id
        return None
    
    def reset(self):
        """Reset hiding spot"""
        self.hidden_player = None
        self.discovered = False
        self.discovery_time = None
        self.color = self.original_color


class GamePlayer(Entity):
    """Player character in the game"""
    
    def __init__(self, player_id, role=RoleType.HIDER, position=(0, 1, 0), **kwargs):
        super().__init__(
            model='cube',
            color=color.blue if role == RoleType.HIDER else color.red,
            scale=(0.5, 1.5, 0.5),
            position=position,
            collider='box',
            **kwargs
        )
        self.player_id = player_id
        self.role = role
        self.speed = 15
        self.found = False
        self.hidden = False
        self.hiding_spot = None
        self.shots_fired = 0
        self.players_found = 0
        self.escaped = False
        self.escape_time = None
        
        # Body parts for visibility
        self._create_body()
        
    def _create_body(self):
        """Create simple body with head and limbs"""
        # Head
        head = Entity(
            parent=self,
            model='sphere',
            color=self.color,
            scale=(0.4, 0.5, 0.4),
            y=0.8
        )
        # Eyes
        eye_left = Entity(
            parent=head,
            model='sphere',
            color=color.white,
            scale=(0.1, 0.1, 0.05),
            position=(-0.1, 0.1, -0.2)
        )
        eye_right = Entity(
            parent=head,
            model='sphere',
            color=color.white,
            scale=(0.1, 0.1, 0.05),
            position=(0.1, 0.1, -0.2)
        )
        # Arms
        arm_left = Entity(
            parent=self,
            model='cube',
            color=self.color,
            scale=(0.25, 0.7, 0.25),
            position=(-0.5, 0.3, 0)
        )
        arm_right = Entity(
            parent=self,
            model='cube',
            color=self.color,
            scale=(0.25, 0.7, 0.25),
            position=(0.5, 0.3, 0)
        )
    
    def move(self, direction, camera_rotation, delta_time=0.016):
        """Move player in specified direction"""
        if self.hidden or self.found:
            return
        
        angle = math.radians(camera_rotation)
        rotated_x = direction.x * math.cos(angle) - direction.z * math.sin(angle)
        rotated_z = direction.x * math.sin(angle) + direction.z * math.cos(angle)
        
        new_pos = self.position + Vec3(rotated_x, 0, rotated_z) * self.speed * delta_time
        
        if abs(new_pos.x) < 55 and abs(new_pos.z) < 55:
            self.position = new_pos
    
    def hide_in_spot(self, spot):
        """Transform into hiding spot"""
        if spot.can_hide_player():
            if spot.hide_player(self.player_id):
                self.hidden = True
                self.hiding_spot = spot
                self.alpha = 0.2
                return True
        return False
    
    def reveal(self):
        """Player found by seeker"""
        if self.hidden:
            self.hidden_spot.reveal_player()
        self.found = True
        self.color = color.dark_gray
        self.alpha = 1.0
    
    def escape_to_safety(self, zone):
        """Hider escapes to safe zone"""
        if not self.found and self.role == RoleType.HIDER:
            self.escaped = True
            self.escape_time = time_module.time()
            self.color = color.green
            return True
        return False


class AISeeker(GamePlayer):
    """AI Seeker with advanced pathfinding"""
    
    def __init__(self, player_id, position=(0, 1, 0), **kwargs):
        super().__init__(player_id, role=RoleType.SEEKER, position=position, **kwargs)
        self.patrol_points = []
        self.current_patrol_idx = 0
        self.detection_range = 18
        self.shooting_range = 25
        self.memory = deque(maxlen=10)
        self.last_action_time = time_module.time()
        self.projectiles = []
        
    def set_patrol_points(self, points):
        """Set patrol waypoints for this map"""
        self.patrol_points = points
        self.current_patrol_idx = 0
    
    def think(self, players, hiding_spots, delta_time=0.016):
        """AI decision making and actions"""
        current_time = time_module.time()
        
        # Look for hiders
        min_distance = float('inf')
        closest_player = None
        
        for player in players:
            if player.player_id != self.player_id and not player.found:
                dist = distance(self.position, player.position)
                
                # Check if detected
                if dist < self.detection_range:
                    if dist < min_distance:
                        min_distance = dist
                        closest_player = player
                    self.memory.append(('player_spotted', player.position))
        
        # Chase closest player
        if closest_player:
            direction = normalize(closest_player.position - self.position)
            self.position += direction * self.speed * 0.8 * delta_time
            
            # Try to shoot if in range
            if min_distance < self.shooting_range:
                self._shoot_at(closest_player.position)
        else:
            # Patrol
            if current_time - self.last_action_time > 3:
                self.current_patrol_idx = (self.current_patrol_idx + 1) % len(self.patrol_points)
                self.last_action_time = current_time
            
            if self.patrol_points:
                target = self.patrol_points[self.current_patrol_idx]
                direction = normalize(target - self.position)
                self.position += direction * (self.speed * 0.5) * delta_time
    
    def _shoot_at(self, target_pos):
        """Shoot projectile at target"""
        direction = normalize(target_pos - self.position)
        bullet = Projectile(self.position + direction * 1, direction)
        self.projectiles.append(bullet)
        self.shots_fired += 1


class EscapeZone(Entity):
    """Safe zone for hiders to escape to"""
    
    def __init__(self, position, size=(5, 1, 5), **kwargs):
        super().__init__(
            model='cube',
            color=color.green,
            scale=size,
            position=position,
            alpha=0.6,
            collider='box',
            **kwargs
        )
        self.safe = True
        self.escaped_count = 0


class GameMap:
    """Represents a game map with unique layout"""
    
    def __init__(self, name, description):
        self.name = name
        self.description = description
        self.hiding_spots = []
        self.patrol_points = []
        self.escape_zones = []
        self.spawn_point_hider = Vec3(0, 1, 0)
        self.spawn_point_seeker = Vec3(40, 1, 40)


class MapFactory:
    """Create different game maps"""
    
    @staticmethod
    def create_map_1():
        """Large industrial area with containers"""
        m = GameMap("Industrial Zone", "Large containers and machinery")
        
        # Hiding spots (boxes, barrels, crates)
        spots = [
            ("Container_1", Vec3(-35, 1, -35), "box", (4, 4, 4)),
            ("Container_2", Vec3(-15, 1, 35), "box", (4, 4, 4)),
            ("Barrel_1", Vec3(25, 1, -25), "barrel", (2, 3, 2)),
            ("Barrel_2", Vec3(35, 1, 15), "barrel", (2, 3, 2)),
            ("Barrel_3", Vec3(-40, 1, 15), "barrel", (2, 3, 2)),
            ("Crate_1", Vec3(10, 1, -40), "box", (3, 3, 3)),
            ("Crate_2", Vec3(40, 1, 35), "box", (3, 3, 3)),
            ("Crate_3", Vec3(-25, 1, 0), "box", (3, 3, 3)),
        ]
        m.hiding_spots = spots
        
        # Patrol points for seeker
        m.patrol_points = [
            Vec3(-40, 1, -40), Vec3(40, 1, -40),
            Vec3(40, 1, 40), Vec3(-40, 1, 40)
        ]
        
        # Escape zones
        m.escape_zones = [
            Vec3(50, 1, -50),
            Vec3(-50, 1, 50)
        ]
        
        m.spawn_point_hider = Vec3(0, 1, 0)
        m.spawn_point_seeker = Vec3(45, 1, 45)
        
        return m
    
    @staticmethod
    def create_map_2():
        """Forest area with trees, rocks, bushes"""
        m = GameMap("Forest", "Dense forest with natural hiding spots")
        
        spots = [
            ("Tree_1", Vec3(-35, 0, -35), "tree", (1.5, 4, 1.5)),
            ("Tree_2", Vec3(35, 0, -35), "tree", (1.5, 4, 1.5)),
            ("Tree_3", Vec3(-35, 0, 35), "tree", (1.5, 4, 1.5)),
            ("Tree_4", Vec3(35, 0, 35), "tree", (1.5, 4, 1.5)),
            ("Rock_1", Vec3(-20, 0.5, 0), "rock", (3, 2, 3)),
            ("Rock_2", Vec3(20, 0.5, 0), "rock", (3, 2, 3)),
            ("Bush_1", Vec3(0, 0.5, -30), "bush", (2.5, 2, 2.5)),
            ("Bush_2", Vec3(0, 0.5, 30), "bush", (2.5, 2, 2.5)),
            ("Cave", Vec3(-10, 1, -10), "cave", (3, 2, 3)),
        ]
        m.hiding_spots = spots
        
        # Patrol points
        m.patrol_points = [
            Vec3(-45, 1, -45), Vec3(45, 1, -45),
            Vec3(45, 1, 45), Vec3(-45, 1, 45), Vec3(0, 1, 0)
        ]
        
        # Escape zones
        m.escape_zones = [
            Vec3(55, 1, 0),
            Vec3(-55, 1, 0),
            Vec3(0, 1, 55)
        ]
        
        m.spawn_point_hider = Vec3(-30, 1, 0)
        m.spawn_point_seeker = Vec3(30, 1, 30)
        
        return m
    
    @staticmethod
    def create_map_3():
        """Urban area with mixed hiding spots"""
        m = GameMap("City", "Urban environment with buildings and objects")
        
        spots = [
            ("Building_1", Vec3(-40, 1, 0), "box", (4, 5, 4)),
            ("Building_2", Vec3(40, 1, 0), "box", (4, 5, 4)),
            ("Dumpster_1", Vec3(-20, 1, -30), "barrel", (2, 2.5, 2)),
            ("Dumpster_2", Vec3(20, 1, 30), "barrel", (2, 2.5, 2)),
            ("Pile_1", Vec3(0, 0.5, -40), "rock", (3.5, 2, 3.5)),
            ("Pile_2", Vec3(0, 0.5, 40), "rock", (3.5, 2, 3.5)),
            ("Bush_1", Vec3(-35, 0.5, 35), "bush", (2.5, 1.5, 2.5)),
            ("Bush_2", Vec3(35, 0.5, -35), "bush", (2.5, 1.5, 2.5)),
        ]
        m.hiding_spots = spots
        
        m.patrol_points = [
            Vec3(-50, 1, -50), Vec3(50, 1, -50),
            Vec3(50, 1, 50), Vec3(-50, 1, 50)
        ]
        
        m.escape_zones = [
            Vec3(55, 1, 55),
            Vec3(-55, 1, -55)
        ]
        
        m.spawn_point_hider = Vec3(-20, 1, -20)
        m.spawn_point_seeker = Vec3(20, 1, 20)
        
        return m


class GameHUD:
    """Game UI/HUD display"""
    
    def __init__(self):
        self.role_text = Text(text="ROLE: HIDER", position=(-0.95, 0.95), scale=1.5, color=color.cyan)
        self.timer_text = Text(text="TIME: 00:00", position=(-0.95, 0.85), scale=1.3, color=color.white)
        self.status_text = Text(text="", position=(0, 0.9), scale=1.2)
        self.found_text = Text(text="FOUND: 0/5", position=(0.7, 0.95), scale=1, color=color.red)
        self.escaped_text = Text(text="ESCAPED: 0", position=(0.7, 0.85), scale=1, color=color.green)
        self.instructions = Text(
            text="POINT:Move | GRAB:Hide | PEACE:Back | WAVE:Rotate | PALM:Shoot(Seeker)",
            position=(-0.95, -0.95),
            scale=0.7,
            color=color.gray
        )
        
    def update(self, role, elapsed_time, phase, stats):
        """Update HUD display"""
        # Role
        role_str = "SEEKER 🔍" if role == RoleType.SEEKER else "HIDER 👻"
        self.role_text.text = role_str
        
        # Timer
        mins = int(elapsed_time) // 60
        secs = int(elapsed_time) % 60
        self.timer_text.text = f"TIME: {mins:02d}:{secs:02d}"
        
        # Status
        if phase == GameState.HIDING_PHASE:
            self.status_text.text = "⏳ HIDING PHASE - Hide or Escape!"
            self.status_text.color = color.yellow
        elif phase == GameState.SEEKING_PHASE:
            self.status_text.text = "🔍 SEEKING PHASE - Find all Hiders!"
            self.status_text.color = color.red
        elif phase == GameState.COUNTDOWN:
            self.status_text.text = "⏱️ GET READY..."
            self.status_text.color = color.cyan
        
        # Stats
        self.found_text.text = f"FOUND: {stats.get('found', 0)}/5"
        self.escaped_text.text = f"ESCAPED: {stats.get('escaped', 0)}"


class HideSeekGame:
    """Main Game Manager"""
    
    def __init__(self):
        # Game state
        self.state = GameState.MENU
        self.current_phase_start = time.time()
        
        # Players
        self.local_player_id = "player_1"
        self.local_player = None
        self.players = {}
        self.ai_seeker = None
        
        # Game settings
        self.player_role = RoleType.HIDER
        self.hiding_time = 30  # 30 seconds to hide
        self.seeking_time = 120  # 2 minutes to seek
        
        # Map
        self.current_map = None
        self.hiding_spots = {}
        self.escape_zones = []
        self.environment_entities = []
        
        # Hand data
        self.hand_position = Vec3(0, 1, 0)
        self.hand_gesture = HandGesture.IDLE
        self.hand_confidence = 0
        self.camera_yaw = 0
        
        # HUD
        self.hud = GameHUD()
        
        # Stats
        self.game_stats = {
            'found': 0,
            'escaped': 0,
            'total_hiders': 5
        }
        
        # Projectiles
        self.projectiles = []
        
    def select_map(self, map_num=1):
        """Select and load a game map"""
        if map_num == 1:
            self.current_map = MapFactory.create_map_1()
        elif map_num == 2:
            self.current_map = MapFactory.create_map_2()
        else:
            self.current_map = MapFactory.create_map_3()
        
        self._create_game_world()
    
    def _create_game_world(self):
        """Create the 3D game environment"""
        # Clear previous
        for entity in self.environment_entities:
            destroy(entity)
        self.environment_entities = []
        
        # Ground
        ground = Entity(
            model='cube',
            scale=(110, 0.5, 110),
            color=color.rgb(34, 139, 34),
            position=(0, -0.25, 0),
            collider='box'
        )
        self.environment_entities.append(ground)
        
        # Sky
        sky = Entity(
            model='cube',
            scale=(300, 300, 300),
            color=color.cyan,
            position=(0, 100, 0)
        )
        self.environment_entities.append(sky)
        
        # Create hiding spots
        for name, pos, spot_type, size in self.current_map.hiding_spots:
            spot = HidingSpot(name, pos, spot_type, size)
            self.hiding_spots[name] = spot
            self.environment_entities.append(spot)
        
        # Create escape zones
        for pos in self.current_map.escape_zones:
            zone = EscapeZone(pos)
            self.escape_zones.append(zone)
            self.environment_entities.append(zone)
        
        # Spawn local player
        self.local_player = GamePlayer(
            self.local_player_id,
            role=self.player_role,
            position=self.current_map.spawn_point_hider
        )
        self.players[self.local_player_id] = self.local_player
        
        # Spawn AI seeker
        self.ai_seeker = AISeeker(
            "ai_seeker",
            position=self.current_map.spawn_point_seeker
        )
        self.ai_seeker.set_patrol_points(self.current_map.patrol_points)
        self.players["ai_seeker"] = self.ai_seeker
    
    def process_gesture(self, gesture, hand_pos, confidence):
        """Process hand gesture input"""
        self.hand_gesture = gesture
        self.hand_position = Vec3(hand_pos[0] * 20, 1 + hand_pos[1] * 10, hand_pos[2] * 20)
        self.hand_confidence = confidence
        
        if not self.local_player or self.state != GameState.SEEKING_PHASE and self.state != GameState.HIDING_PHASE:
            return
        
        # Seeker shooting
        if self.player_role == RoleType.SEEKER:
            if gesture == HandGesture.SHOOT or gesture == HandGesture.PALM_OPEN:
                self._try_shoot()
        
        # Movement
        if gesture == HandGesture.POINT:
            self.local_player.move(Vec3(0, 0, -1), self.camera_yaw)
        elif gesture == HandGesture.PEACE:
            self.local_player.move(Vec3(0, 0, 1), self.camera_yaw)
        elif gesture == HandGesture.WAVE:
            self.camera_yaw += 2
        elif gesture == HandGesture.GRAB:
            self._try_hide()
    
    def _try_hide(self):
        """Try to hide in nearby spot"""
        if self.local_player.role != RoleType.HIDER:
            return
        
        for spot in self.hiding_spots.values():
            dist = distance(self.local_player.position, spot.position)
            if dist < 3:  # Close enough to hide
                if self.local_player.hide_in_spot(spot):
                    return
    
    def _try_shoot(self):
        """Shoot projectile (seeker only)"""
        if self.local_player.role != RoleType.SEEKER:
            return
        
        # Shoot forward
        direction = Vec3(0, 0, -1)
        angle = math.radians(self.camera_yaw)
        rotated_x = direction.x * math.cos(angle) - direction.z * math.sin(angle)
        rotated_z = direction.x * math.sin(angle) + direction.z * math.cos(angle)
        
        bullet = Projectile(
            self.local_player.position + Vec3(0, 0.5, 0),
            Vec3(rotated_x, 0, rotated_z)
        )
        self.projectiles.append(bullet)
        self.local_player.shots_fired += 1
    
    def update_game_logic(self, delta_time=0.016):
        """Main game update loop"""
        if self.state == GameState.MENU or self.state == GameState.LOBBY:
            return
        
        elapsed = time_module.time() - self.current_phase_start
        
        # Phase transitions
        if self.state == GameState.COUNTDOWN:
            if elapsed > 10:  # 10 second countdown
                self.start_hiding_phase()
        
        elif self.state == GameState.HIDING_PHASE:
            if elapsed > self.hiding_time:
                self.start_seeking_phase()
        
        elif self.state == GameState.SEEKING_PHASE:
            if elapsed > self.seeking_time:
                self.end_game()
        
        # Update HUD
        self.hud.update(
            self.player_role,
            elapsed,
            self.state,
            self.game_stats
        )
        
        # Update AI
        if self.ai_seeker:
            self.ai_seeker.think(list(self.players.values()), self.hiding_spots, delta_time)
        
        # Update projectiles
        for proj in self.projectiles:
            proj.update()
            
            # Check hits against hiders
            for player in self.players.values():
                if player.hidden and distance(proj.position, player.position) < 2:
                    player.reveal()
                    self.game_stats['found'] += 1
                    destroy(proj)
                    self.projectiles.remove(proj)
                    break
        
        # Check escape conditions
        for player in self.players.values():
            if player.role == RoleType.HIDER and not player.found:
                for zone in self.escape_zones:
                    if distance(player.position, zone.position) < 4:
                        player.escape_to_safety(zone)
                        self.game_stats['escaped'] += 1
    
    def start_hiding_phase(self):
        """Start hiding phase"""
        self.state = GameState.HIDING_PHASE
        self.current_phase_start = time_module.time()
        print(f"Hiding phase started! Hide or escape within {self.hiding_time} seconds!")
    
    def start_seeking_phase(self):
        """Start seeking phase"""
        self.state = GameState.SEEKING_PHASE
        self.current_phase_start = time_module.time()
        print(f"Seeking phase started! Find all hiders within {self.seeking_time} seconds!")
    
    def end_game(self):
        """End game and show results"""
        self.state = GameState.GAME_OVER
        print("\n" + "="*50)
        print("GAME OVER!")
        print(f"Found: {self.game_stats['found']}/{self.game_stats['total_hiders']}")
        print(f"Escaped: {self.game_stats['escaped']}")
        if self.player_role == RoleType.HIDER:
            print("HIDERS WIN!" if self.game_stats['escaped'] > 0 else "ALL FOUND!")
        else:
            print("SEEKER WINS!" if self.game_stats['found'] == self.game_stats['total_hiders'] else "Some escaped!")
        print("="*50)
    
    def start_game(self):
        """Start a new game"""
        self.select_map(random.randint(1, 3))  # Random map
        self.state = GameState.COUNTDOWN
        self.current_phase_start = time_module.time()


# Global game instance
_game_instance = None


def init_game():
    """Initialize the game"""
    global _game_instance
    _game_instance = HideSeekGame()
    _game_instance.start_game()
    return _game_instance


def process_gesture(gesture, hand_pos, confidence):
    """Process hand gesture (called from game loop)"""
    if _game_instance:
        _game_instance.process_gesture(gesture, hand_pos, confidence)


def get_game():
    """Get current game instance"""
    return _game_instance
