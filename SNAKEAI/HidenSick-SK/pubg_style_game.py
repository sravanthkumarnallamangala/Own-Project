"""
Enhanced Hide & Seek 3D - PUBG Style with Detailed Environments
Features:
- Detailed buildings with multiple rooms and floors
- Houses with interior/exterior hiding spots
- Dense forest areas with trees
- Urban cityscape with skyscrapers
- Vehicles and obstacles
- Complex multi-level maps
- Hand gesture control (MediaPipe)
"""

from ursina import *
import random
import math
import time as time_module
import numpy as np
from enum import Enum
from collections import deque


# Helper functions
def normalize(v):
    """Normalize a vector"""
    length = math.sqrt(v.x**2 + v.y**2 + v.z**2)
    if length == 0:
        return v
    return Vec3(v.x/length, v.y/length, v.z/length)


def distance(v1, v2):
    """Calculate distance between two vectors"""
    return math.sqrt((v1.x-v2.x)**2 + (v1.y-v2.y)**2 + (v1.z-v2.z)**2)


# Enums
class GameState(Enum):
    MENU = 0
    COUNTDOWN = 1
    HIDING_PHASE = 2
    SEEKING_PHASE = 3
    GAME_OVER = 4


class RoleType(Enum):
    HIDER = 0
    SEEKER = 1


class HandGesture(Enum):
    IDLE = 0
    POINT = 1
    GRAB = 2
    PEACE = 3
    THUMBS_UP = 4
    WAVE = 5
    SHOOT = 6


# Building Components
class Building(Entity):
    """Complex building structure with multiple rooms"""
    
    def __init__(self, name, position, size=(10, 8, 10), floor_count=2, **kwargs):
        super().__init__(
            model='cube',
            color=color.rgb(180, 140, 100),
            scale=size,
            position=position,
            collider='box',
            **kwargs
        )
        self.name = name
        self.size = size
        self.floor_count = floor_count
        self.rooms = []
        self.doors = []
        
        self._create_building()
    
    def _create_building(self):
        """Create building with walls and roof"""
        # Main walls
        wall_thickness = 0.2
        height = self.size[1]
        width = self.size[0]
        depth = self.size[2]
        
        # Roof
        roof = Entity(
            parent=self,
            model='cube',
            color=color.rgb(139, 69, 19),
            scale=(width + 0.5, 0.3, depth + 0.5),
            y=height/2 + 0.15
        )
        
        # Windows
        for i in range(3):
            window_x = -width/3 + (i * width/3)
            for floor in range(self.floor_count):
                window_y = height * (floor + 1) / (self.floor_count + 1) - height/2
                window = Entity(
                    parent=self,
                    model='cube',
                    color=color.cyan,
                    scale=(0.8, 0.8, 0.1),
                    position=(window_x, window_y, -depth/2),
                    collider='box'
                )
        
        # Create rooms
        room_height = height / self.floor_count
        for floor in range(self.floor_count):
            # Room 1
            room1 = Entity(
                parent=self,
                model='cube',
                color=color.rgb(255, 200, 200),
                scale=(width/2 - 0.2, room_height - 0.2, depth - 0.2),
                position=(-width/4, floor * room_height - height/2 + room_height/2, 0),
                alpha=0.3
            )
            self.rooms.append(room1)
            
            # Room 2
            room2 = Entity(
                parent=self,
                model='cube',
                color=color.rgb(200, 255, 200),
                scale=(width/2 - 0.2, room_height - 0.2, depth - 0.2),
                position=(width/4, floor * room_height - height/2 + room_height/2, 0),
                alpha=0.3
            )
            self.rooms.append(room2)


class House(Entity):
    """Residential house with interior and exterior"""
    
    def __init__(self, name, position, **kwargs):
        super().__init__(
            model='cube',
            color=color.rgb(210, 180, 140),
            scale=(6, 5, 6),
            position=position,
            collider='box',
            **kwargs
        )
        self.name = name
        self.hiding_spots = []
        self._create_house()
    
    def _create_house(self):
        """Create house structure"""
        # Roof (triangle)
        roof = Entity(
            parent=self,
            model='cube',
            color=color.rgb(200, 100, 0),
            scale=(6.5, 1.5, 6.5),
            y=2.75
        )
        
        # Front door
        door = Entity(
            parent=self,
            model='cube',
            color=color.rgb(101, 67, 33),
            scale=(1, 2, 0.2),
            position=(0, -1.5, -3.1)
        )
        
        # Interior walls (dividing rooms)
        wall = Entity(
            parent=self,
            model='cube',
            color=color.rgb(200, 200, 200),
            scale=(0.2, 5, 6),
            position=(0, 0, 0)
        )
        
        # Bedroom (hiding spot in closet simulation)
        bedroom = Entity(
            parent=self,
            model='cube',
            color=color.rgb(200, 220, 255),
            scale=(2.5, 4.5, 2.5),
            position=(-2, 0, 1),
            alpha=0.2
        )
        self.hiding_spots.append(bedroom)
        
        # Living room
        living = Entity(
            parent=self,
            model='cube',
            color=color.rgb(255, 240, 200),
            scale=(2.5, 4.5, 2.5),
            position=(2, 0, 1),
            alpha=0.2
        )
        
        # Kitchen counter (hiding spot)
        kitchen = Entity(
            parent=self,
            model='cube',
            color=color.rgb(200, 200, 150),
            scale=(2.5, 1.5, 2.5),
            position=(2, -2, -2)
        )
        self.hiding_spots.append(kitchen)


class Tree(Entity):
    """Tall tree for forest areas"""
    
    def __init__(self, position, height=6, **kwargs):
        super().__init__(
            model='cube',
            color=color.rgb(101, 67, 33),
            scale=(0.8, height, 0.8),
            position=position,
            collider='box',
            **kwargs
        )
        self.height = height
        
        # Foliage/canopy
        canopy = Entity(
            parent=self,
            model='sphere',
            color=color.rgb(34, 139, 34),
            scale=(4, 3, 4),
            position=(0, height/2, 0)
        )


class Vehicle(Entity):
    """Vehicles for hiding (like vehicles in PUBG)"""
    
    def __init__(self, name, position, v_type='car', **kwargs):
        super().__init__(
            model='cube',
            color=color.rgb(255, 100, 100) if v_type == 'car' else color.rgb(200, 200, 0),
            scale=(2, 1.5, 4) if v_type == 'car' else (3, 2, 6),
            position=position,
            collider='box',
            **kwargs
        )
        self.name = name
        self.vehicle_type = v_type
        
        # Windows
        window = Entity(
            parent=self,
            model='cube',
            color=color.cyan,
            scale=(1.5, 1, 0.1),
            position=(0, 0.4, 1)
        )


class GamePlayer(Entity):
    """Player character"""
    
    def __init__(self, player_id, role=RoleType.HIDER, position=(0, 1, 0), **kwargs):
        super().__init__(
            model='cube',
            color=color.blue if role == RoleType.HIDER else color.red,
            scale=(0.5, 1.8, 0.5),
            position=position,
            collider='box',
            **kwargs
        )
        self.player_id = player_id
        self.role = role
        self.speed = 20
        self.found = False
        self.hidden = False
        self.escaped = False
        self.shots_fired = 0
        self.players_found = 0


class AISeeker(GamePlayer):
    """AI Seeker with advanced behavior"""
    
    def __init__(self, player_id, position=(0, 1, 0), **kwargs):
        super().__init__(player_id, role=RoleType.SEEKER, position=position, **kwargs)
        self.patrol_points = []
        self.detection_range = 20
        self.shooting_range = 25
        self.last_action_time = time_module.time()
        self.current_target = None


class GameHUD:
    """Game UI Display"""
    
    def __init__(self):
        self.role_text = Text(
            text="ROLE: LOADING...",
            position=(-0.95, 0.95),
            scale=1.5,
            color=color.cyan
        )
        self.timer_text = Text(
            text="TIME: 00:00",
            position=(-0.95, 0.85),
            scale=1.3,
            color=color.white
        )
        self.status_text = Text(
            text="GAME STARTING...",
            position=(0, 0.9),
            scale=1.2,
            color=color.yellow
        )
        self.instructions = Text(
            text="POINT:Move | GRAB:Hide | PEACE:Back | WAVE:Rotate | PALM:Shoot",
            position=(-0.95, -0.95),
            scale=0.7,
            color=color.gray
        )
    
    def update(self, role, elapsed_time, phase, stats):
        """Update HUD"""
        role_str = "SEEKER" if role == RoleType.SEEKER else "HIDER"
        self.role_text.text = role_str
        
        mins = int(elapsed_time) // 60
        secs = int(elapsed_time) % 60
        self.timer_text.text = f"TIME: {mins:02d}:{secs:02d}"
        
        if phase == GameState.HIDING_PHASE:
            self.status_text.text = "HIDING PHASE - Hide or Escape!"
            self.status_text.color = color.yellow
        elif phase == GameState.SEEKING_PHASE:
            self.status_text.text = "SEEKING PHASE - Find all Hiders!"
            self.status_text.color = color.red
        elif phase == GameState.COUNTDOWN:
            self.status_text.text = "GET READY..."
            self.status_text.color = color.cyan


class PUBGStyleMap:
    """PUBG-style game map with detailed environments"""
    
    def __init__(self, name):
        self.name = name
        self.buildings = []
        self.houses = []
        self.trees = []
        self.vehicles = []
        self.hiding_spots = []
        self.escape_zones = []
        self.spawn_hider = Vec3(0, 1, 0)
        self.spawn_seeker = Vec3(50, 1, 50)


class UrbanMap(PUBGStyleMap):
    """Urban city environment"""
    
    def __init__(self):
        super().__init__("Urban City")
        self._create_map()
    
    def _create_map(self):
        """Create urban environment with buildings"""
        # Tall buildings (skyscrapers)
        self.buildings.append(("Skyscraper_1", Vec3(-40, 0, -40), (8, 12, 8), 4))
        self.buildings.append(("Skyscraper_2", Vec3(40, 0, -40), (8, 12, 8), 4))
        self.buildings.append(("Skyscraper_3", Vec3(-40, 0, 40), (8, 12, 8), 4))
        self.buildings.append(("Office_1", Vec3(20, 0, 0), (6, 6, 6), 2))
        self.buildings.append(("Office_2", Vec3(-20, 0, 20), (6, 6, 6), 2))
        
        # Vehicles parked
        self.vehicles.append(("Car_1", Vec3(-30, 0, 0), "car"))
        self.vehicles.append(("Car_2", Vec3(30, 0, 0), "car"))
        self.vehicles.append(("Truck_1", Vec3(0, 0, -30), "truck"))
        
        # Escape zones
        self.escape_zones.append(Vec3(60, 1, 60))
        self.escape_zones.append(Vec3(-60, 1, 60))


class SuburbanMap(PUBGStyleMap):
    """Suburban residential environment"""
    
    def __init__(self):
        super().__init__("Suburban Area")
        self._create_map()
    
    def _create_map(self):
        """Create suburban environment with houses"""
        # Houses scattered
        house_positions = [
            (-35, 0, -35), (-35, 0, 0), (-35, 0, 35),
            (0, 0, -35), (0, 0, 35),
            (35, 0, -35), (35, 0, 0), (35, 0, 35)
        ]
        for i, pos in enumerate(house_positions):
            self.houses.append((f"House_{i+1}", Vec3(*pos)))
        
        # Trees scattered around
        for x in range(-40, 40, 15):
            for z in range(-40, 40, 15):
                if random.random() > 0.3:
                    self.trees.append((f"Tree_{x}_{z}", Vec3(x, 0, z)))
        
        # Escape zones
        self.escape_zones.append(Vec3(55, 1, 55))
        self.escape_zones.append(Vec3(-55, 1, -55))


class ForestMap(PUBGStyleMap):
    """Dense forest environment"""
    
    def __init__(self):
        super().__init__("Dense Forest")
        self._create_map()
    
    def _create_map(self):
        """Create forest environment with many trees"""
        # Dense tree coverage
        for x in range(-50, 50, 8):
            for z in range(-50, 50, 8):
                height = random.uniform(5, 10)
                self.trees.append((f"Tree_{x}_{z}", Vec3(x, 0, z), height))
        
        # Few clearing areas with rocks/boulders (hiding spots)
        clearings = [
            (Vec3(-40, 0, 0), "clearing_1"),
            (Vec3(0, 0, 40), "clearing_2"),
            (Vec3(40, 0, -40), "clearing_3")
        ]
        
        # Escape zones in clearings
        self.escape_zones.append(Vec3(55, 1, 0))
        self.escape_zones.append(Vec3(-55, 1, 55))


class PUBGGame:
    """Main PUBG-style game manager"""
    
    def __init__(self):
        self.state = GameState.COUNTDOWN
        self.current_map = None
        self.local_player = None
        self.ai_seeker = None
        self.players = {}
        self.phase_start_time = time_module.time()
        
        self.hiding_time = 40
        self.seeking_time = 150
        self.player_role = RoleType.HIDER
        
        self.environment_entities = []
        self.hud = GameHUD()
        
        self.stats = {
            'found': 0,
            'escaped': 0,
            'total_hiders': 5
        }
    
    def load_map(self, map_type=1):
        """Load a game map"""
        if map_type == 1:
            self.current_map = UrbanMap()
        elif map_type == 2:
            self.current_map = SuburbanMap()
        else:
            self.current_map = ForestMap()
        
        self._create_game_world()
    
    def _create_game_world(self):
        """Create the 3D game world"""
        # Clear previous
        for entity in self.environment_entities:
            destroy(entity)
        self.environment_entities = []
        
        # Ground
        ground = Entity(
            model='cube',
            color=color.rgb(100, 150, 100),
            scale=(150, 1, 150),
            position=(0, -0.5, 0),
            collider='box'
        )
        self.environment_entities.append(ground)
        
        # Sky
        sky = Entity(
            model='cube',
            color=color.cyan,
            scale=(300, 300, 300),
            position=(0, 150, 0)
        )
        self.environment_entities.append(sky)
        
        # Create buildings
        if hasattr(self.current_map, 'buildings'):
            for name, pos, size, floors in self.current_map.buildings:
                building = Building(name, pos, size, floors)
                self.environment_entities.append(building)
        
        # Create houses
        if hasattr(self.current_map, 'houses'):
            for name, pos in self.current_map.houses:
                house = House(name, pos)
                self.environment_entities.append(house)
        
        # Create trees
        if hasattr(self.current_map, 'trees'):
            for tree_data in self.current_map.trees:
                if len(tree_data) == 3:
                    name, pos, height = tree_data
                    tree = Tree(pos, height)
                else:
                    name, pos = tree_data
                    tree = Tree(pos)
                self.environment_entities.append(tree)
        
        # Create vehicles
        if hasattr(self.current_map, 'vehicles'):
            for name, pos, v_type in self.current_map.vehicles:
                vehicle = Vehicle(name, pos, v_type)
                self.environment_entities.append(vehicle)
        
        # Create escape zones
        for pos in self.current_map.escape_zones:
            zone = Entity(
                model='cube',
                color=color.green,
                scale=(5, 1, 5),
                position=pos,
                alpha=0.6
            )
            self.environment_entities.append(zone)
        
        # Spawn local player
        self.local_player = GamePlayer(
            "player_1",
            role=self.player_role,
            position=self.current_map.spawn_hider
        )
        self.players[self.local_player.player_id] = self.local_player
        
        # Spawn AI seeker
        self.ai_seeker = AISeeker("ai_seeker", position=self.current_map.spawn_seeker)
        self.players["ai_seeker"] = self.ai_seeker
    
    def process_gesture(self, gesture, hand_pos, confidence):
        """Process hand gesture input"""
        if not self.local_player or self.state == GameState.GAME_OVER:
            return
        
        if gesture == HandGesture.POINT:
            self.local_player.position += Vec3(0, 0, -1) * self.local_player.speed * 0.016
        elif gesture == HandGesture.PEACE:
            self.local_player.position += Vec3(0, 0, 1) * self.local_player.speed * 0.016
        elif gesture == HandGesture.WAVE:
            # Rotate camera (would be integrated with actual camera)
            pass
        elif gesture == HandGesture.GRAB:
            # Try to hide
            if self.player_role == RoleType.HIDER:
                self.local_player.hidden = True
                self.local_player.color = color.gray
        elif gesture == HandGesture.SHOOT:
            # Seeker shooting
            if self.player_role == RoleType.SEEKER:
                self.local_player.shots_fired += 1
    
    def update_game_logic(self, delta_time=0.016):
        """Main game logic update"""
        if self.state == GameState.COUNTDOWN:
            elapsed = time_module.time() - self.phase_start_time
            if elapsed > 10:
                self.state = GameState.HIDING_PHASE
                self.phase_start_time = time_module.time()
        
        elif self.state == GameState.HIDING_PHASE:
            elapsed = time_module.time() - self.phase_start_time
            if elapsed > self.hiding_time:
                self.state = GameState.SEEKING_PHASE
                self.phase_start_time = time_module.time()
        
        elif self.state == GameState.SEEKING_PHASE:
            elapsed = time_module.time() - self.phase_start_time
            if elapsed > self.seeking_time:
                self.state = GameState.GAME_OVER
        
        # Update HUD
        elapsed = time_module.time() - self.phase_start_time
        self.hud.update(self.player_role, elapsed, self.state, self.stats)
        
        # AI behavior
        if self.ai_seeker:
            self._update_ai_behavior()
    
    def _update_ai_behavior(self):
        """Update AI seeker behavior"""
        # Simple patrol and hunt
        for player in self.players.values():
            if player.player_id != self.ai_seeker.player_id and not player.found:
                dist = distance(self.ai_seeker.position, player.position)
                if dist < self.ai_seeker.detection_range:
                    # Chase
                    direction = normalize(player.position - self.ai_seeker.position)
                    self.ai_seeker.position += direction * 15 * 0.016
                    
                    if dist < self.ai_seeker.shooting_range:
                        player.found = True
                        player.color = color.dark_gray
                        self.stats['found'] += 1
    
    def start_game(self):
        """Start a new game"""
        map_choice = random.randint(1, 3)
        self.load_map(map_choice)
        self.state = GameState.COUNTDOWN
        self.phase_start_time = time_module.time()


# Global game instance
_game_instance = None


def init_game():
    """Initialize the game"""
    global _game_instance
    _game_instance = PUBGGame()
    _game_instance.start_game()
    return _game_instance


def process_gesture(gesture, hand_pos, confidence):
    """Process hand gesture"""
    if _game_instance:
        _game_instance.process_gesture(gesture, hand_pos, confidence)


def get_game():
    """Get current game instance"""
    return _game_instance
