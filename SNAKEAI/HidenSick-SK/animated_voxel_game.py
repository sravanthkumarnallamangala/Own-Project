"""
Animated Voxel Hide & Seek 3D - Blockman Style
Features:
- Pixelated/Voxel blocky aesthetic (Minecraft/Blockman style)
- Animated character movements and actions
- Smooth walking/running animations
- Character transformation animations
- Animated hiding mechanics
- Blocky environment with voxel buildings
- Hand gesture control with animations
"""

from ursina import *
import random
import math
import time as time_module
from enum import Enum
from collections import deque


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


class AnimationController:
    """Handles character animations"""
    
    def __init__(self, character_entity):
        self.character = character_entity
        self.is_walking = False
        self.is_hiding = False
        self.is_attacking = False
        self.animation_time = 0
        self.animation_speed = 5  # cycles per second
    
    def play_walk_animation(self, dt):
        """Animate walking motion"""
        if not self.is_walking:
            self.is_walking = True
            self.animation_time = 0
        
        self.animation_time += dt
        
        # Bob up and down while walking
        bob_height = math.sin(self.animation_time * self.animation_speed * math.pi) * 0.15
        
        # Swing arms
        arm_swing = math.sin(self.animation_time * self.animation_speed * math.pi) * 0.3
        
        return bob_height, arm_swing
    
    def stop_walk_animation(self):
        """Stop walking animation"""
        self.is_walking = False
        self.animation_time = 0
    
    def play_hide_animation(self, dt):
        """Animate hiding transformation"""
        if not self.is_hiding:
            self.is_hiding = True
            self.animation_time = 0
        
        self.animation_time += dt
        
        # Shrink character while hiding
        progress = min(self.animation_time / 0.5, 1.0)  # 0.5 second hide
        scale_factor = 1.0 - (progress * 0.5)  # Shrink to 50%
        alpha_factor = 1.0 - (progress * 0.7)  # Fade to 30% opacity
        
        return scale_factor, alpha_factor
    
    def play_attack_animation(self, dt):
        """Animate attack/shoot"""
        if not self.is_attacking:
            self.is_attacking = True
            self.animation_time = 0
        
        self.animation_time += dt
        
        # Quick punch/shoot motion
        punch = math.sin(self.animation_time * 10) * 0.3
        
        if self.animation_time > 0.2:
            self.is_attacking = False
        
        return punch


class VoxelCharacter(Entity):
    """Pixelated/Voxel-style character with animation"""
    
    def __init__(self, player_id, role=RoleType.HIDER, position=(0, 1, 0), **kwargs):
        super().__init__(
            model='cube',
            color=color.blue if role == RoleType.HIDER else color.red,
            scale=(0.6, 1.8, 0.6),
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
        self.animation_controller = AnimationController(self)
        self.movement_direction = Vec3(0, 0, 0)
        
        # Build voxel body
        self._create_voxel_body()
    
    def _create_voxel_body(self):
        """Create pixelated body parts"""
        # Head (simple cube)
        head = Entity(
            parent=self,
            model='cube',
            color=self.color,
            scale=(0.5, 0.5, 0.5),
            position=(0, 0.7, 0)
        )
        
        # Eyes (small dark blocks)
        eye_l = Entity(
            parent=head,
            model='cube',
            color=color.dark_gray,
            scale=(0.1, 0.1, 0.05),
            position=(-0.15, 0.1, -0.3)
        )
        eye_r = Entity(
            parent=head,
            model='cube',
            color=color.dark_gray,
            scale=(0.1, 0.1, 0.05),
            position=(0.15, 0.1, -0.3)
        )
        
        # Body blocks
        body = Entity(
            parent=self,
            model='cube',
            color=color.rgb(50, 100, 200),
            scale=(0.5, 0.8, 0.4),
            position=(0, 0, 0)
        )
        
        # Arms (animated)
        arm_l = Entity(
            parent=self,
            model='cube',
            color=self.color,
            scale=(0.2, 0.6, 0.2),
            position=(-0.4, 0.3, 0)
        )
        self.arm_l = arm_l
        
        arm_r = Entity(
            parent=self,
            model='cube',
            color=self.color,
            scale=(0.2, 0.6, 0.2),
            position=(0.4, 0.3, 0)
        )
        self.arm_r = arm_r
        
        # Legs
        leg_l = Entity(
            parent=self,
            model='cube',
            color=color.rgb(50, 50, 50),
            scale=(0.2, 0.7, 0.2),
            position=(-0.15, -0.6, 0)
        )
        leg_r = Entity(
            parent=self,
            model='cube',
            color=color.rgb(50, 50, 50),
            scale=(0.2, 0.7, 0.2),
            position=(0.15, -0.6, 0)
        )
    
    def move(self, direction, delta_time=0.016):
        """Move with animation"""
        if self.found or self.hidden:
            return
        
        if direction.length() > 0:
            # Play walk animation
            bob, arm_swing = self.animation_controller.play_walk_animation(delta_time)
            
            # Apply movement
            self.position += normalize(direction) * self.speed * delta_time
            self.movement_direction = direction
            
            # Bob character while walking
            offset_y = bob
            self.y = 1 + offset_y
            
            # Swing arms
            if hasattr(self, 'arm_l') and hasattr(self, 'arm_r'):
                self.arm_l.rotation_z = arm_swing
                self.arm_r.rotation_z = -arm_swing
        else:
            self.animation_controller.stop_walk_animation()
    
    def hide(self, delta_time=0.016):
        """Hide with transformation animation"""
        if self.hidden:
            return
        
        scale_factor, alpha_factor = self.animation_controller.play_hide_animation(delta_time)
        
        self.scale = (0.6 * scale_factor, 1.8 * scale_factor, 0.6 * scale_factor)
        self.alpha = alpha_factor
        
        if self.animation_controller.animation_time >= 0.5:
            self.hidden = True
            self.color = color.gray
    
    def attack(self, delta_time=0.016):
        """Attack animation with punch"""
        punch_offset = self.animation_controller.play_attack_animation(delta_time)
        
        # Extended arm forward
        if hasattr(self, 'arm_r'):
            self.arm_r.x = 0.4 + punch_offset
    
    def reveal(self):
        """Unhide animation"""
        self.hidden = False
        self.found = True
        self.color = color.dark_gray
        self.alpha = 1.0
        self.scale = (0.6, 1.8, 0.6)


class VoxelBuilding(Entity):
    """Blocky voxel-style building"""
    
    def __init__(self, name, position, size=(6, 5, 6), **kwargs):
        super().__init__(
            model='cube',
            color=color.rgb(180, 140, 100),
            scale=size,
            position=position,
            collider='box',
            **kwargs
        )
        self.name = name
        self.hiding_spots = []
        self._create_voxel_building()
    
    def _create_voxel_building(self):
        """Create blocky building with visible voxels"""
        # Roof voxel blocks
        roof = Entity(
            parent=self,
            model='cube',
            color=color.rgb(200, 100, 0),
            scale=(6.5, 0.5, 6.5),
            position=(0, 2.8, 0)
        )
        
        # Windows (blocky)
        for x in [-2, 0, 2]:
            for y in [0.5, -0.5]:
                window = Entity(
                    parent=self,
                    model='cube',
                    color=color.cyan,
                    scale=(0.6, 0.6, 0.1),
                    position=(x, y, -3.1)
                )
        
        # Door
        door = Entity(
            parent=self,
            model='cube',
            color=color.rgb(101, 67, 33),
            scale=(0.8, 1.5, 0.1),
            position=(0, -1.2, -3.1)
        )
        
        # Interior hiding spot
        hiding = Entity(
            parent=self,
            model='cube',
            color=color.rgb(100, 100, 100),
            scale=(2, 2, 2),
            position=(0, 0, 0),
            alpha=0.3
        )
        self.hiding_spots.append(hiding)


class VoxelTree(Entity):
    """Blocky voxel-style tree"""
    
    def __init__(self, position, **kwargs):
        super().__init__(
            model='cube',
            color=color.rgb(139, 69, 19),
            scale=(1, 6, 1),
            position=position,
            collider='box',
            **kwargs
        )
        
        # Blocky foliage (multiple cube blocks)
        for dx in [-1, 0, 1]:
            for dz in [-1, 0, 1]:
                for dy in [0, 1]:
                    foliage = Entity(
                        parent=self,
                        model='cube',
                        color=color.rgb(34, 139, 34),
                        scale=(1, 1, 1),
                        position=(dx, 3 + dy, dz)
                    )


class AnimatedGameHUD:
    """Game HUD with animated elements"""
    
    def __init__(self):
        self.role_text = Text(
            text="ROLE: LOADING",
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
            text="GAME STARTING",
            position=(0, 0.9),
            scale=1.2,
            color=color.yellow
        )
        self.pulse_time = 0
    
    def update(self, role, elapsed_time, phase, stats, dt):
        """Update HUD with animation"""
        # Animated role text with pulse
        self.pulse_time += dt
        pulse = math.sin(self.pulse_time * 3) * 0.2
        
        role_str = "SEEKER" if role == RoleType.SEEKER else "HIDER"
        self.role_text.text = role_str
        self.role_text.scale = 1.5 + pulse
        
        # Timer
        mins = int(elapsed_time) // 60
        secs = int(elapsed_time) % 60
        self.timer_text.text = f"TIME: {mins:02d}:{secs:02d}"
        
        # Status with color animation
        if phase == GameState.HIDING_PHASE:
            self.status_text.text = "HIDING PHASE"
            self.status_text.color = color.yellow
        elif phase == GameState.SEEKING_PHASE:
            self.status_text.text = "SEEKING PHASE"
            self.status_text.color = color.red
        elif phase == GameState.COUNTDOWN:
            self.status_text.text = "GET READY"
            self.status_text.color = color.cyan


class AnimatedVoxelGame:
    """Main animated voxel game"""
    
    def __init__(self):
        self.state = GameState.COUNTDOWN
        self.local_player = None
        self.ai_seeker = None
        self.players = {}
        self.phase_start_time = time_module.time()
        
        self.hiding_time = 40
        self.seeking_time = 150
        self.player_role = RoleType.HIDER
        
        self.environment_entities = []
        self.hud = AnimatedGameHUD()
        
        self.stats = {'found': 0, 'escaped': 0}
        self.current_gesture = HandGesture.IDLE
    
    def create_game_world(self):
        """Create voxel-style game world"""
        for entity in self.environment_entities:
            destroy(entity)
        self.environment_entities = []
        
        # Blocky ground (voxel grid pattern)
        ground = Entity(
            model='cube',
            color=color.rgb(100, 150, 100),
            scale=(150, 2, 150),
            position=(0, -1, 0),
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
        
        # Create blocky buildings
        buildings = [
            ("Building_1", Vec3(-30, 0, -30), (8, 6, 8)),
            ("Building_2", Vec3(30, 0, -30), (8, 6, 8)),
            ("Building_3", Vec3(-30, 0, 30), (8, 6, 8)),
            ("Building_4", Vec3(30, 0, 30), (8, 6, 8)),
        ]
        
        for name, pos, size in buildings:
            building = VoxelBuilding(name, pos, size)
            self.environment_entities.append(building)
        
        # Create blocky trees
        for x in range(-40, 40, 15):
            for z in range(-40, 40, 15):
                if random.random() > 0.4:
                    tree = VoxelTree(Vec3(x, 0, z))
                    self.environment_entities.append(tree)
        
        # Escape zones
        for pos in [Vec3(55, 0, 55), Vec3(-55, 0, -55)]:
            zone = Entity(
                model='cube',
                color=color.green,
                scale=(6, 1, 6),
                position=pos,
                alpha=0.6
            )
            self.environment_entities.append(zone)
        
        # Spawn player
        self.local_player = VoxelCharacter(
            "player_1",
            role=self.player_role,
            position=Vec3(0, 1, 0)
        )
        self.players[self.local_player.player_id] = self.local_player
        
        # Spawn AI seeker
        self.ai_seeker = VoxelCharacter(
            "ai_seeker",
            role=RoleType.SEEKER,
            position=Vec3(50, 1, 50)
        )
        self.players["ai_seeker"] = self.ai_seeker
    
    def process_gesture(self, gesture, hand_pos, confidence):
        """Process hand gesture with animation"""
        self.current_gesture = gesture
        
        if not self.local_player or self.state == GameState.GAME_OVER:
            return
        
        if gesture == HandGesture.POINT:
            self.local_player.move(Vec3(0, 0, -1), 0.016)
        elif gesture == HandGesture.PEACE:
            self.local_player.move(Vec3(0, 0, 1), 0.016)
        elif gesture == HandGesture.GRAB:
            self.local_player.hide(0.016)
        elif gesture == HandGesture.SHOOT:
            self.local_player.attack(0.016)
    
    def update_game_logic(self, delta_time=0.016):
        """Update game with animations"""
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
        self.hud.update(self.player_role, elapsed, self.state, self.stats, delta_time)
    
    def start_game(self):
        """Start new game"""
        self.create_game_world()
        self.state = GameState.COUNTDOWN
        self.phase_start_time = time_module.time()


# Global instance
_game_instance = None


def init_game():
    """Initialize game"""
    global _game_instance
    _game_instance = AnimatedVoxelGame()
    _game_instance.start_game()
    return _game_instance


def process_gesture(gesture, hand_pos, confidence):
    """Process gesture"""
    if _game_instance:
        _game_instance.process_gesture(gesture, hand_pos, confidence)


def get_game():
    """Get game instance"""
    return _game_instance
