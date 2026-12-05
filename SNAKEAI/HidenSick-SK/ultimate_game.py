#!/usr/bin/env python3
"""
ULTIMATE HIDE & SEEK GAME - Same as Reference Game
Combines all features from the Google Play Store game:
- Hiders transform into map objects
- Seekers shoot to find hiders
- Multiple maps with different objects
- Escape zones for hiders to win
- Survival timer
- Pixelated/Voxel aesthetic
- Realistic characters
- Hand gesture control
"""

from ursina import *
import math
import time
from enum import Enum

# Game Enums
class GameState(Enum):
    MENU = 0
    COUNTDOWN = 1
    HIDING_PHASE = 2
    SEEKING_PHASE = 3
    GAME_OVER = 4

class RoleType(Enum):
    HIDER = 1
    SEEKER = 2

class HandGesture(Enum):
    IDLE = 0
    POINT = 1
    GRAB = 2
    PEACE = 3
    THUMBS_UP = 4
    WAVE = 5
    SHOOT = 6

# Map Objects - Hiders can transform into these
class MapObject(Entity):
    """Base class for objects hiders can hide as"""
    
    def __init__(self, obj_type, position, scale, obj_color, **kwargs):
        super().__init__(**kwargs)
        self.obj_type = obj_type
        self.position = position
        self.scale = scale
        self.obj_color = obj_color
        self.is_hiding_spot = False
        self.hidden_player = None
        
        # Create object model
        if obj_type == "barrel":
            self.model = 'cube'
            self.color = color.red
        elif obj_type == "crate":
            self.model = 'cube'
            self.color = color.brown
        elif obj_type == "stone":
            self.model = 'cube'
            self.color = color.gray
        elif obj_type == "plant":
            self.model = 'sphere'
            self.color = color.green
        elif obj_type == "trash":
            self.model = 'cube'
            self.color = color.gray
        
        self.collider = 'box'
    
    def hide_player(self, player):
        """Hide a player in this object"""
        self.hidden_player = player
        self.is_hiding_spot = True
        player.position = self.position
        player.is_hidden = True

# Player Character
class Player(Entity):
    """Player character with transformation ability"""
    
    def __init__(self, name, position, role, **kwargs):
        super().__init__(**kwargs)
        self.name = name
        self.position = position
        self.role = role
        self.is_hidden = False
        self.hidden_as = None
        self.movement_speed = 8
        self.rotation_speed = 90
        self.animation_time = 0
        
        # Create simple character
        self.model = 'cube'
        self.scale = (0.5, 1.8, 0.5)
        self.color = color.blue if role == RoleType.HIDER else color.red
        self.collider = 'box'
    
    def move(self, direction, dt):
        """Move character"""
        if direction != (0, 0, 0):
            self.position += Vec3(direction[0], 0, direction[2]) * self.movement_speed * dt
            # Simple walking animation
            self.animation_time += dt
            self.y += math.sin(self.animation_time * 8) * 0.02
    
    def rotate_view(self, angle, dt):
        """Rotate character"""
        self.rotation_y += angle * self.rotation_speed * dt
    
    def transform_into_object(self, obj_type):
        """Transform into a map object"""
        if self.role == RoleType.HIDER and not self.is_hidden:
            self.is_hidden = True
            self.hidden_as = obj_type
            
            # Change appearance to match object
            if obj_type == "barrel":
                self.color = color.red
            elif obj_type == "crate":
                self.color = color.brown
            elif obj_type == "stone":
                self.color = color.gray
            elif obj_type == "plant":
                self.color = color.green
            elif obj_type == "trash":
                self.color = color.gray
            
            self.scale = (0.8, 1.2, 0.8)
    
    def reveal(self):
        """Reveal player when found by seeker"""
        self.is_hidden = False
        self.hidden_as = None
        self.color = color.blue if self.role == RoleType.HIDER else color.red
        self.scale = (0.5, 1.8, 0.5)

# Ultimate Game Manager
class UltimateHideSeekGame:
    """Complete game matching reference game features"""
    
    def __init__(self, map_name="industrial"):
        self.state = GameState.COUNTDOWN
        self.map_name = map_name
        self.game_time = 0
        self.phase_time = 10
        self.hiding_time = 40
        self.seeking_time = 120
        
        # Initialize collections first
        self.escape_zones = []
        self.map_objects = []
        self.has_escaped = False
        self.game_over_reason = ""
        
        # Create game world
        self.create_game_world()
        
        # Create players
        self.player = Player("You", (0, 0, 5), RoleType.HIDER)
        self.seeker = Player("Seeker", (0, 0, -10), RoleType.SEEKER)
        
        self.player_velocity = Vec3(0, 0, 0)
        self.seeker_velocity = Vec3(0, 0, 0)
        self.seeker_target = Vec3(0, 0, 0)
        
        # Create HUD
        self.setup_hud()
    
    def create_game_world(self):
        """Create game world with maps"""
        # Ground
        self.ground = Entity(
            model='cube',
            scale=(50, 1, 50),
            color=color.green,
            position=(0, -0.5, 0)
        )
        self.ground.collider = 'box'
        
        # Sky
        self.sky = Sky()
        
        # Create map objects based on map type
        if self.map_name == "industrial":
            self.create_industrial_map()
        elif self.map_name == "forest":
            self.create_forest_map()
        elif self.map_name == "city":
            self.create_city_map()
    
    def create_industrial_map(self):
        """Industrial map with barrels, crates, stones"""
        # Objects
        objects = [
            ("barrel", (-5, 0, 0), (0.6, 1.2, 0.6), color.red),
            ("crate", (5, 0, 0), (1, 1, 1), color.brown),
            ("crate", (-8, 0, 5), (1, 1, 1), color.brown),
            ("barrel", (8, 0, 5), (0.6, 1.2, 0.6), color.red),
            ("stone", (-10, 0, -10), (1.5, 0.8, 1.5), color.gray),
            ("stone", (10, 0, -10), (1.5, 0.8, 1.5), color.gray),
            ("trash", (0, 0, 10), (0.8, 1, 0.8), color.dark_gray),
            ("trash", (0, 0, -15), (0.8, 1, 0.8), color.dark_gray),
        ]
        
        for obj_type, pos, scale, col in objects:
            obj = MapObject(obj_type, pos, scale, col)
            self.map_objects.append(obj)
        
        # Escape zones (safe areas for hiders)
        escape_zone = Entity(
            model='cube',
            scale=(3, 0.1, 3),
            color=color.cyan,
            position=(0, 0.05, 20),
            alpha=0.5
        )
        self.escape_zones.append(escape_zone)
    
    def create_forest_map(self):
        """Forest map with plants and stones"""
        # Tree positions
        tree_positions = [
            (-5, 0, 0), (5, 0, 5), (-8, 0, -8), (8, 0, -5),
            (0, 0, -10), (-15, 0, 10), (15, 0, 0), (0, 0, 15)
        ]
        
        for pos in tree_positions:
            obj = MapObject("plant", pos, (0.8, 2, 0.8), color.green)
            self.map_objects.append(obj)
        
        # Stones
        for i in range(4):
            x = -10 + i * 8
            z = -5
            obj = MapObject("stone", (x, 0, z), (1.2, 0.6, 1.2), color.gray)
            self.map_objects.append(obj)
        
        # Escape zones
        escape_zone = Entity(
            model='cube',
            scale=(4, 0.1, 4),
            color=color.cyan,
            position=(20, 0.05, 20),
            alpha=0.5
        )
        self.escape_zones.append(escape_zone)
    
    def create_city_map(self):
        """City map with buildings and objects"""
        # Buildings
        buildings = [
            ((-10, 0, -10), (4, 5, 6), color.gray),
            ((10, 0, -10), (5, 6, 5), color.gray),
            ((-10, 0, 10), (6, 4, 5), color.gray),
            ((10, 0, 10), (4, 5, 4), color.gray),
        ]
        
        for pos, scale, col in buildings:
            building = Entity(
                model='cube',
                position=pos,
                scale=scale,
                color=col,
                collider='box'
            )
        
        # Objects around city
        objects = [
            ("trash", (-5, 0, 5), (0.8, 1, 0.8), color.gray),
            ("trash", (5, 0, -5), (0.8, 1, 0.8), color.gray),
            ("crate", (0, 0, -8), (1, 1, 1), color.brown),
            ("plant", (15, 0, 0), (0.8, 2, 0.8), color.green),
        ]
        
        for obj_type, pos, scale, col in objects:
            obj = MapObject(obj_type, pos, scale, col)
            self.map_objects.append(obj)
        
        # Escape zone
        escape_zone = Entity(
            model='cube',
            scale=(4, 0.1, 4),
            color=color.cyan,
            position=(0, 0.05, 25),
            alpha=0.5
        )
        self.escape_zones.append(escape_zone)
    
    def setup_hud(self):
        """Setup game HUD"""
        self.role_text = Text(
            text='HIDER',
            origin=(0, 0),
            font_size=50,
            color=color.blue,
            position=(-0.8, 0.8)
        )
        
        self.timer_text = Text(
            text='10',
            origin=(0, 0),
            font_size=40,
            color=color.white,
            position=(0, 0.8)
        )
        
        self.status_text = Text(
            text='COUNTDOWN',
            origin=(0, 0),
            font_size=30,
            color=color.yellow,
            position=(0.6, 0.8)
        )
        
        self.map_text = Text(
            text=f'Map: {self.map_name.upper()}',
            origin=(0, 0),
            font_size=20,
            color=color.white,
            position=(-0.8, 0.6)
        )
    
    def handle_gesture(self, gesture):
        """Handle hand gestures"""
        if gesture == HandGesture.POINT:
            self.player.move((0, 0, 1), 0.016)
        elif gesture == HandGesture.PEACE:
            self.player.move((0, 0, -1), 0.016)
        elif gesture == HandGesture.WAVE:
            self.player.rotate_view(1, 0.016)
        elif gesture == HandGesture.GRAB:
            if self.state == GameState.HIDING_PHASE and self.player.role == RoleType.HIDER:
                obj_type = ["barrel", "crate", "stone", "plant"][int(time.time()) % 4]
                self.player.transform_into_object(obj_type)
        elif gesture == HandGesture.SHOOT:
            if self.state == GameState.SEEKING_PHASE and self.seeker.role == RoleType.SEEKER:
                dist = distance(self.seeker.position, self.player.position)
                if dist < 15:
                    self.player.reveal()
    
    def update(self, dt):
        """Update game logic"""
        self.phase_time -= dt
        self.game_time += dt
        
        # Update HUD
        self.timer_text.text = str(max(0, int(self.phase_time)))
        
        # State transitions
        if self.phase_time <= 0:
            if self.state == GameState.COUNTDOWN:
                self.state = GameState.HIDING_PHASE
                self.phase_time = self.hiding_time
                self.status_text.text = 'HIDING!'
                self.status_text.color = color.green
            elif self.state == GameState.HIDING_PHASE:
                self.state = GameState.SEEKING_PHASE
                self.phase_time = self.seeking_time
                self.role_text.text = 'SEEKING'
                self.role_text.color = color.red
                self.status_text.text = 'SEEKING!'
                self.status_text.color = color.red
            elif self.state == GameState.SEEKING_PHASE:
                self.state = GameState.GAME_OVER
                if not self.player.is_hidden:
                    self.status_text.text = 'ESCAPED!'
                    self.status_text.color = color.green
                    self.game_over_reason = "HIDER ESCAPED - WIN!"
                else:
                    self.status_text.text = 'SURVIVED!'
                    self.status_text.color = color.green
                    self.game_over_reason = "HIDER SURVIVED - WIN!"
        
        # Check escape
        if self.state == GameState.HIDING_PHASE:
            for zone in self.escape_zones:
                if distance(self.player.position, zone.position) < 2:
                    self.state = GameState.GAME_OVER
                    self.status_text.text = 'ESCAPED!'
                    self.status_text.color = color.green
                    self.game_over_reason = "HIDER ESCAPED - WIN!"
        
        # Check if seeker found hider
        if self.state == GameState.SEEKING_PHASE:
            dist = distance(self.seeker.position, self.player.position)
            if dist < 1.5:
                self.state = GameState.GAME_OVER
                self.status_text.text = 'CAUGHT!'
                self.status_text.color = color.red
                self.game_over_reason = "HIDER CAUGHT - SEEKER WINS!"
        
        # Simple AI seeker behavior
        if self.state == GameState.SEEKING_PHASE:
            target_pos = self.player.position
            direction = normalize(target_pos - self.seeker.position)
            self.seeker.move((direction.x, 0, direction.z), dt)
    
    def destroy(self):
        """Clean up"""
        destroy(self.player)
        destroy(self.seeker)
        for obj in self.map_objects:
            destroy(obj)
        for zone in self.escape_zones:
            destroy(zone)

def normalize(v):
    """Normalize vector"""
    length = math.sqrt(v.x**2 + v.y**2 + v.z**2)
    if length > 0:
        return Vec3(v.x/length, v.y/length, v.z/length)
    return v

def distance(v1, v2):
    """Distance between vectors"""
    return math.sqrt((v1.x-v2.x)**2 + (v1.y-v2.y)**2 + (v1.z-v2.z)**2)

# Game initialization
def init_game(map_name="industrial"):
    return UltimateHideSeekGame(map_name)

def process_gesture(gesture, hand_pos, confidence):
    """Process gesture"""
    global game
    if 'game' in globals():
        game.handle_gesture(gesture)
