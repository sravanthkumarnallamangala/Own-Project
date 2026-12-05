#!/usr/bin/env python3
"""
SUPER ULTIMATE HIDE & SEEK GAME - ALL FEATURES
Includes:
- Flying/Gravity maps (low-gravity gameplay)
- 20+ hiding spot types (objects, buildings, platforms)
- Scoring/Reward system
- Full animation system (walking, jumping, dancing, hiding)
- 3 game modes (Classic, Flying, Speed)
- Complex multi-level maps with elevation
- Hand gesture control
"""

from ursina import *
import math
import time
from enum import Enum

# Enums
class GameState(Enum):
    COUNTDOWN = 1
    HIDING_PHASE = 2
    SEEKING_PHASE = 3
    GAME_OVER = 4

class RoleType(Enum):
    HIDER = 1
    SEEKER = 2

class GameMode(Enum):
    CLASSIC = 1
    FLYING = 2
    SPEED = 3

class HandGesture(Enum):
    IDLE = 0
    POINT = 1
    GRAB = 2
    PEACE = 3
    THUMBS_UP = 4
    WAVE = 5
    SHOOT = 6

# Animation Controller
class AnimationController:
    """Handles all character animations"""
    
    def __init__(self):
        self.animation_time = 0
        self.is_walking = False
        self.is_jumping = False
        self.is_hiding = False
        self.jump_velocity = 0
    
    def get_walk_bob(self, dt):
        """Walking animation - up/down bobbing"""
        self.animation_time += dt
        bob = math.sin(self.animation_time * 8) * 0.1
        arm_swing = math.sin(self.animation_time * 8) * 20
        return bob, arm_swing
    
    def get_jump_height(self, dt):
        """Jump animation"""
        self.animation_time += dt
        if self.animation_time < 0.5:
            height = math.sin(self.animation_time * 6.28) * 1.5
            return height
        else:
            self.is_jumping = False
            self.animation_time = 0
            return 0
    
    def get_dance_animation(self, dt):
        """Dance animation - side to side"""
        self.animation_time += dt
        rotation = math.sin(self.animation_time * 6) * 30
        bob = math.sin(self.animation_time * 4) * 0.2
        return rotation, bob
    
    def get_hide_animation(self, dt):
        """Hide transformation animation"""
        self.animation_time += dt
        if self.animation_time < 0.5:
            scale = 1.0 - (self.animation_time / 0.5) * 0.5
            alpha = 1.0 - (self.animation_time / 0.5) * 0.7
            return scale, alpha
        else:
            return 0.5, 0.3

# Enhanced Hiding Spot with 20+ types
class HidingSpot(Entity):
    """Hiding spot object - 20+ types"""
    
    def __init__(self, spot_type, position, **kwargs):
        super().__init__(**kwargs)
        self.spot_type = spot_type
        self.position = position
        self.is_hiding_spot = True
        self.hidden_player = None
        
        # Build the hiding spot based on type
        self.build_spot(spot_type)
        self.collider = 'box'
    
    def build_spot(self, spot_type):
        """Create different hiding spot types"""
        spots = {
            "barrel": {"model": "cube", "color": color.red, "scale": (0.6, 1.2, 0.6)},
            "crate": {"model": "cube", "color": color.brown, "scale": (1, 1, 1)},
            "stone": {"model": "cube", "color": color.gray, "scale": (1.5, 0.8, 1.5)},
            "plant": {"model": "sphere", "color": color.green, "scale": (0.8, 2, 0.8)},
            "trash": {"model": "cube", "color": color.gray, "scale": (0.8, 1, 0.8)},
            "pillar": {"model": "cube", "color": color.gray, "scale": (0.4, 3, 0.4)},
            "tower": {"model": "cube", "color": color.gray, "scale": (0.8, 4, 0.8)},
            "platform": {"model": "cube", "color": color.gray, "scale": (3, 0.2, 3)},
            "wall": {"model": "cube", "color": color.gray, "scale": (5, 2, 0.3)},
            "bush": {"model": "sphere", "color": color.green, "scale": (1.5, 1, 1.5)},
            "rock": {"model": "cube", "color": color.gray, "scale": (0.9, 0.6, 1)},
            "fence": {"model": "cube", "color": color.brown, "scale": (4, 1, 0.2)},
            "building": {"model": "cube", "color": color.gray, "scale": (2, 3, 2)},
            "tower_tall": {"model": "cube", "color": color.gray, "scale": (0.6, 5, 0.6)},
            "arch": {"model": "cube", "color": color.gray, "scale": (2, 2.5, 0.3)},
            "fountain": {"model": "sphere", "color": color.cyan, "scale": (1, 1.5, 1)},
            "statue": {"model": "cube", "color": color.gray, "scale": (0.5, 2, 0.5)},
            "log": {"model": "cube", "color": color.brown, "scale": (0.3, 0.3, 2)},
            "stack": {"model": "cube", "color": color.brown, "scale": (1, 2, 1)},
            "bridge": {"model": "cube", "color": color.gray, "scale": (4, 0.3, 2)},
        }
        
        if spot_type in spots:
            config = spots[spot_type]
            self.model = config["model"]
            self.color = config["color"]
            self.scale = config["scale"]

# Enhanced Player
class EnhancedPlayer(Entity):
    """Player with full animation system"""
    
    def __init__(self, name, position, role, game_mode=GameMode.CLASSIC, **kwargs):
        super().__init__(**kwargs)
        self.name = name
        self.position = position
        self.role = role
        self.game_mode = game_mode
        self.is_hidden = False
        self.hidden_as = None
        self.is_jumping = False
        self.velocity = Vec3(0, 0, 0)
        
        self.model = 'cube'
        self.scale = (0.5, 1.8, 0.5)
        self.color = color.blue if role == RoleType.HIDER else color.red
        self.collider = 'box'
        
        # Animation controller
        self.animator = AnimationController()
        
        # Gameplay stats
        self.score = 0
        self.kills = 0
        self.escapes = 0
    
    def move(self, direction, dt):
        """Move with animation"""
        if direction != (0, 0, 0):
            self.position += Vec3(direction[0], 0, direction[2]) * 8 * dt
            bob, swing = self.animator.get_walk_bob(dt)
            self.y += bob * 0.01
    
    def jump(self):
        """Jump animation"""
        if not self.is_jumping:
            self.is_jumping = True
            self.animator.is_jumping = True
            self.animator.animation_time = 0
    
    def dance(self, dt):
        """Dance animation"""
        rotation, bob = self.animator.get_dance_animation(dt)
        self.rotation_z = rotation
        self.y += bob * 0.01
    
    def transform_into_object(self, obj_type):
        """Transform into hiding object"""
        if self.role == RoleType.HIDER and not self.is_hidden:
            self.is_hidden = True
            self.hidden_as = obj_type
            
            # Color based on object type
            colors = {
                "barrel": color.red, "crate": color.brown, "stone": color.gray,
                "plant": color.green, "trash": color.gray, "pillar": color.gray,
                "tower": color.gray, "platform": color.gray, "bush": color.green,
                "building": color.gray, "wall": color.gray, "rock": color.gray,
            }
            
            self.color = colors.get(obj_type, color.gray)
            self.scale = (0.8, 1.2, 0.8)
    
    def reveal(self):
        """Reveal when found"""
        self.is_hidden = False
        self.hidden_as = None
        self.color = color.blue if self.role == RoleType.HIDER else color.red
        self.scale = (0.5, 1.8, 0.5)
        self.score -= 10

# Ultimate Game with All Features
class SuperUltimateGame:
    """Game with ALL features"""
    
    def __init__(self, game_mode=GameMode.CLASSIC):
        self.state = GameState.COUNTDOWN
        self.game_mode = game_mode
        self.game_time = 0
        self.phase_time = 10
        
        # Gravity (changes by mode)
        self.gravity = 0 if game_mode == GameMode.FLYING else 20
        
        # Initialize collections FIRST
        self.spots = []
        self.escape_zones = []
        self.platforms = []
        self.game_over_reason = ""
        
        # Create world
        self.create_world()
        
        # Create players
        self.player = EnhancedPlayer("You", (0, 0, 5), RoleType.HIDER, game_mode)
        self.seeker = EnhancedPlayer("Seeker", (0, 0, -10), RoleType.SEEKER, game_mode)
        
        # Setup HUD
        self.setup_hud()
    
    def create_world(self):
        """Create game world"""
        # Ground
        self.ground = Entity(
            model='cube',
            scale=(50, 1, 50),
            color=color.green,
            position=(0, -0.5, 0),
            collider='box'
        )
        
        # Sky
        self.sky = Sky()
        
        # Create map based on mode
        if self.game_mode == GameMode.CLASSIC:
            self.create_classic_map()
        elif self.game_mode == GameMode.FLYING:
            self.create_flying_map()
        elif self.game_mode == GameMode.SPEED:
            self.create_speed_map()
    
    def create_classic_map(self):
        """Classic map with 20+ hiding spots"""
        spot_types = ["barrel", "crate", "stone", "plant", "trash", "pillar", 
                     "tower", "bush", "rock", "fence", "building", "fountain",
                     "statue", "log", "stack", "wall", "arch", "bridge"]
        
        positions = [
            (-5, 0, 0), (5, 0, 0), (-8, 0, 5), (8, 0, 5),
            (-10, 0, -10), (10, 0, -10), (0, 0, 15), (0, 0, -15),
            (-15, 0, 0), (15, 0, 0), (-5, 0, -8), (5, 0, -8),
            (8, 0, 8), (-8, 0, 8), (0, 0, 0), (12, 0, -5),
            (-12, 0, -5), (0, 0, 10), (-15, 0, 15), (15, 0, -15),
        ]
        
        for i, (spot_type, pos) in enumerate(zip(spot_types, positions)):
            spot = HidingSpot(spot_type, pos)
            self.spots.append(spot)
        
        # Escape zones
        escape = Entity(
            model='cube', scale=(3, 0.1, 3), color=color.cyan,
            position=(0, 0.05, 20), alpha=0.5, collider='box'
        )
        self.escape_zones.append(escape)
    
    def create_flying_map(self):
        """Flying map with platforms at different heights - NO GRAVITY"""
        platforms = [
            ((-5, 0, 0), (2, 0.3, 2)),
            ((5, 0, 5), (2, 0.3, 2)),
            ((-8, 3, -8), (2, 0.3, 2)),
            ((8, 3, 8), (2, 0.3, 2)),
            ((0, 6, 0), (2, 0.3, 2)),
            ((-10, 2, 10), (3, 0.3, 3)),
            ((10, 2, -10), (3, 0.3, 3)),
            ((0, 4, 15), (2, 0.3, 2)),
            ((-15, 5, 0), (2, 0.3, 2)),
            ((15, 5, 0), (2, 0.3, 2)),
        ]
        
        for pos, scale in platforms:
            platform = Entity(
                model='cube', scale=scale, color=color.gray,
                position=pos, collider='box'
            )
            self.platforms.append(platform)
        
        # Flying-appropriate hiding spots
        spot_types = ["pillar", "tower", "tower_tall", "building", "arch"]
        fly_positions = [
            (-5, 2, 0), (5, 2, 5), (0, 5, 0), (-10, 3, 10), (10, 3, -10)
        ]
        
        for spot_type, pos in zip(spot_types, fly_positions):
            spot = HidingSpot(spot_type, pos)
            self.spots.append(spot)
        
        # Escape zone in air
        escape = Entity(
            model='cube', scale=(3, 0.3, 3), color=color.cyan,
            position=(0, 7, 20), alpha=0.5, collider='box'
        )
        self.escape_zones.append(escape)
    
    def create_speed_map(self):
        """Speed mode: tight, fast-paced map with fewer spots"""
        spot_types = ["barrel", "crate", "stone", "plant", "bush", "furniture"]
        
        positions = [
            (-3, 0, 0), (3, 0, 0), (0, 0, -3), (0, 0, 3),
            (-5, 0, -5), (5, 0, 5), (-2, 0, 5), (2, 0, -5),
        ]
        
        for spot_type, pos in zip(spot_types[:8], positions):
            spot = HidingSpot(spot_type, pos)
            self.spots.append(spot)
        
        # Speed mode: close escape zone
        escape = Entity(
            model='cube', scale=(2, 0.1, 2), color=color.cyan,
            position=(0, 0.05, 10), alpha=0.5, collider='box'
        )
        self.escape_zones.append(escape)
    
    def setup_hud(self):
        """Setup HUD with scoring"""
        self.role_text = Text(text='HIDER', origin=(0,0), font_size=50,
                             color=color.blue, position=(-0.8, 0.8))
        
        self.timer_text = Text(text='10', origin=(0,0), font_size=40,
                              color=color.white, position=(0, 0.8))
        
        self.status_text = Text(text='COUNTDOWN', origin=(0,0), font_size=30,
                               color=color.yellow, position=(0.6, 0.8))
        
        self.mode_text = Text(text=f'Mode: {self.game_mode.name}', origin=(0,0),
                             font_size=20, color=color.white, position=(-0.8, 0.6))
        
        self.score_text = Text(text=f'Score: 0', origin=(0,0),
                              font_size=20, color=color.white, position=(-0.8, 0.5))
    
    def handle_gesture(self, gesture):
        """Handle hand gestures with animations"""
        if gesture == HandGesture.POINT:
            self.player.move((0, 0, 1), 0.016)
        elif gesture == HandGesture.PEACE:
            self.player.move((0, 0, -1), 0.016)
        elif gesture == HandGesture.WAVE:
            self.player.rotation_y += 45
        elif gesture == HandGesture.GRAB:
            if self.state == GameState.HIDING_PHASE:
                obj = ["barrel", "crate", "stone", "plant"][int(time.time()) % 4]
                self.player.transform_into_object(obj)
                self.player.score += 5
        elif gesture == HandGesture.THUMBS_UP:
            self.player.jump()
            self.player.score += 2
        elif gesture == HandGesture.SHOOT:
            if self.state == GameState.SEEKING_PHASE:
                dist = distance(self.seeker.position, self.player.position)
                if dist < 15:
                    self.player.reveal()
                    self.seeker.kills += 1
                    self.seeker.score += 10
    
    def update(self, dt):
        """Update game"""
        self.phase_time -= dt
        self.game_time += dt
        
        # Apply gravity (flying mode has none)
        if self.gravity > 0:
            self.player.velocity.y -= self.gravity * dt
            self.player.position += self.player.velocity * dt
        
        # Update HUD
        self.timer_text.text = str(max(0, int(self.phase_time)))
        self.score_text.text = f'Score: {self.player.score}'
        
        # State transitions
        if self.phase_time <= 0:
            if self.state == GameState.COUNTDOWN:
                self.state = GameState.HIDING_PHASE
                self.phase_time = 40
                self.status_text.text = 'HIDING!'
                self.status_text.color = color.green
            elif self.state == GameState.HIDING_PHASE:
                self.state = GameState.SEEKING_PHASE
                self.phase_time = 120
                self.role_text.text = 'SEEKING'
                self.role_text.color = color.red
                self.status_text.text = 'SEEKING!'
                self.status_text.color = color.red
            elif self.state == GameState.SEEKING_PHASE:
                self.state = GameState.GAME_OVER
                if self.player.is_hidden:
                    self.status_text.text = 'SURVIVED!'
                    self.game_over_reason = f"HIDER SURVIVED! Score: {self.player.score}"
                else:
                    self.status_text.text = 'ESCAPED!'
                    self.game_over_reason = f"HIDER ESCAPED! Score: {self.player.score}"
        
        # Check escape
        if self.state == GameState.HIDING_PHASE:
            for zone in self.escape_zones:
                if distance(self.player.position, zone.position) < 2:
                    self.state = GameState.GAME_OVER
                    self.player.score += 50
                    self.status_text.text = 'ESCAPED!'
                    self.status_text.color = color.green
                    self.game_over_reason = f"HIDER ESCAPED! Score: {self.player.score}"
        
        # Check if caught
        if self.state == GameState.SEEKING_PHASE:
            dist = distance(self.seeker.position, self.player.position)
            if dist < 1.5:
                self.state = GameState.GAME_OVER
                self.seeker.score += 20
                self.status_text.text = 'CAUGHT!'
                self.status_text.color = color.red
                self.game_over_reason = f"CAUGHT! Seeker Score: {self.seeker.score}"

def normalize(v):
    length = math.sqrt(v.x**2 + v.y**2 + v.z**2)
    if length > 0:
        return Vec3(v.x/length, v.y/length, v.z/length)
    return v

def distance(v1, v2):
    return math.sqrt((v1.x-v2.x)**2 + (v1.y-v2.y)**2 + (v1.z-v2.z)**2)

def init_game(mode=GameMode.CLASSIC):
    return SuperUltimateGame(mode)

def process_gesture(gesture, hand_pos, confidence):
    global game
    if 'game' in globals():
        game.handle_gesture(gesture)
