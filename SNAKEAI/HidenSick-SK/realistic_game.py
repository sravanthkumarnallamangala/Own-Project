#!/usr/bin/env python3
"""
Realistic Hide & Seek Game with Human Character Models
Features:
- Realistic human character proportions
- Detailed environments
- Hand gesture control
"""

from ursina import *
from ursina.prefabs.first_person_controller import FirstPersonController
import math
import time
import queue
from enum import Enum
import json
import os


# Simple audio manager: loads sounds from assets/sounds/* if present, otherwise no-op
class AudioStub:
    def play(self, *a, **k):
        return None


class AudioManager:
    def __init__(self):
        self.sounds = {}
        self.volume = 1.0
        base_dir = os.path.dirname(__file__)
        sound_files = {
            'collect': os.path.join('assets', 'sounds', 'collect.wav'),
            'transform': os.path.join('assets', 'sounds', 'transform.wav'),
            'jump': os.path.join('assets', 'sounds', 'jump.wav'),
            'reveal': os.path.join('assets', 'sounds', 'reveal.wav'),
            'caught': os.path.join('assets', 'sounds', 'caught.wav'),
        }

        for key, rel in sound_files.items():
            path = os.path.join(base_dir, rel)
            if os.path.exists(path):
                try:
                    self.sounds[key] = Audio(path, autoplay=False)
                except Exception:
                    self.sounds[key] = AudioStub()
            else:
                self.sounds[key] = AudioStub()

    def play(self, name):
        try:
            snd = self.sounds.get(name)
            if snd:
                try:
                    # If Ursina Audio supports volume attribute, set it
                    if hasattr(snd, 'volume'):
                        snd.volume = self.volume
                except:
                    pass
                snd.play()
        except Exception:
            pass

    def set_volume(self, v: float):
        self.volume = max(0.0, min(1.0, float(v)))
        try:
            for snd in self.sounds.values():
                try:
                    if hasattr(snd, 'volume'):
                        snd.volume = self.volume
                except:
                    pass
        except:
            pass

# Game enums
class GameState(Enum):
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

# Realistic human character model
class RealisticCharacter(Entity):
    """Realistic human-like character with proper proportions"""
    
    def __init__(self, name="Player", position=(0,0,0), color=color.white, role=RoleType.HIDER, **kwargs):
        super().__init__(**kwargs)
        self.name = name
        self.position = position
        self.character_color = color
        self.role = role
        self.is_hidden = False
        self.animation_time = 0
        self.is_moving = False
        self.anim_state = 'idle'
        self.movement_speed = 8
        self.rotation_speed = 90
        # Jump / physics
        self.vertical_velocity = 0.0
        self.on_ground = True
        self.gravity = -20.0
        self.jump_strength = 6.0
        
        # Create human body with realistic proportions
        self.create_realistic_body()
        
    def create_realistic_body(self):
        """Create realistic human-shaped character"""
        # If a real 3D model with animations is provided, use it instead of primitives
        try:
            base_dir = os.path.dirname(__file__)
            model_path = os.path.join(base_dir, 'assets', 'models', 'player.gltf')
            if os.path.exists(model_path):
                try:
                    self.body_model = Entity(model=model_path, parent=self, scale=1)
                    self.uses_model = True
                    return
                except Exception:
                    # fall back to primitives if loading fails
                    self.uses_model = False
                    pass
        except Exception:
            pass
        # Head (sphere, proportional to body)
        self.head = Entity(
            model='sphere',
            scale=(0.35, 0.4, 0.35),
            color=self.character_color,
            position=(0, 1.65, 0),
            parent=self
        )
        
        # Eyes (white with pupils)
        self.left_eye = Entity(
            model='sphere',
            scale=(0.08, 0.12, 0.08),
            color=color.white,
            position=(-0.1, 1.75, 0.3),
            parent=self.head
        )
        
        self.left_pupil = Entity(
            model='sphere',
            scale=(0.04, 0.06, 0.04),
            color=color.black,
            position=(-0.1, 1.75, 0.32),
            parent=self.head
        )
        
        self.right_eye = duplicate(self.left_eye, parent=self.head)
        self.right_eye.x = 0.1
        
        self.right_pupil = duplicate(self.left_pupil, parent=self.head)
        self.right_pupil.x = 0.1
        
        # Torso (proper human proportions - wider, taller)
        self.torso = Entity(
            model='cube',
            scale=(0.4, 0.8, 0.25),
            color=self.character_color,
            position=(0, 0.9, 0),
            parent=self
        )
        
        # Arms (realistic length and thinness)
        arm_length = 0.75
        
        self.left_arm = Entity(
            model='cube',
            scale=(0.12, arm_length, 0.12),
            color=self.character_color,
            position=(-0.35, 1.2, 0),
            parent=self
        )
        
        self.right_arm = Entity(
            model='cube',
            scale=(0.12, arm_length, 0.12),
            color=self.character_color,
            position=(0.35, 1.2, 0),
            parent=self
        )
        
        # Hands (small spheres)
        self.left_hand = Entity(
            model='sphere',
            scale=(0.1, 0.12, 0.1),
            color=color.peach,
            position=(-0.35, 0.5, 0),
            parent=self
        )
        
        self.right_hand = Entity(
            model='sphere',
            scale=(0.1, 0.12, 0.1),
            color=color.peach,
            position=(0.35, 0.5, 0),
            parent=self
        )
        
        # Legs (realistic proportions)
        leg_height = 0.9
        
        self.left_leg = Entity(
            model='cube',
            scale=(0.15, leg_height, 0.15),
            color=self.character_color,
            position=(-0.15, 0.3, 0),
            parent=self
        )
        
        self.right_leg = Entity(
            model='cube',
            scale=(0.15, leg_height, 0.15),
            color=self.character_color,
            position=(0.15, 0.3, 0),
            parent=self
        )
        
        # Feet (small blocks)
        self.left_foot = Entity(
            model='cube',
            scale=(0.15, 0.15, 0.25),
            color=color.black,
            position=(-0.15, 0, 0),
            parent=self
        )
        
        self.right_foot = Entity(
            model='cube',
            scale=(0.15, 0.15, 0.25),
            color=color.black,
            position=(0.15, 0, 0),
            parent=self
        )
        
        self.collider = 'box'
        self.scale = (1, 1, 1)
    
    def move(self, direction, dt):
        """Move character with realistic walking animation"""
        if direction != (0, 0, 0):
            self.position += Vec3(direction[0], 0, direction[2]) * self.movement_speed * dt
            self.is_moving = True
            # Walking animation - arm and leg swing
            self.animation_time += dt
            swing = math.sin(self.animation_time * 8) * 15
            self.left_arm.rotation = (swing, 0, 0)
            self.right_arm.rotation = (-swing, 0, 0)
            self.left_leg.rotation = (swing * 0.8, 0, 0)
            self.right_leg.rotation = (-swing * 0.8, 0, 0)
        else:
            self.is_moving = False
            # slow decay to neutral pose
            self.animation_time = max(0, self.animation_time - dt * 4)

    def update_physics(self, dt):
        """Apply simple vertical physics for jumping"""
        if not self.on_ground:
            # integrate velocity
            self.vertical_velocity += self.gravity * dt
            self.position = Vec3(self.position.x, self.position.y + self.vertical_velocity * dt, self.position.z)
            # land
            if self.position.y <= 0:
                self.position = Vec3(self.position.x, 0, self.position.z)
                self.on_ground = True
                self.vertical_velocity = 0.0

    def jump(self):
        if self.on_ground:
            self.on_ground = False
            self.vertical_velocity = self.jump_strength
    
    def rotate_view(self, angle, dt):
        """Rotate character view"""
        self.rotation_y += angle * self.rotation_speed * dt
    
    def hide(self):
        """Hide the character"""
        if not self.is_hidden:
            self.is_hidden = True
            self.set_color(color.gray)
            for child in self.children:
                if hasattr(child, 'alpha'):
                    child.alpha = 0.3
            # set transform animation state
            try:
                self.anim_state = 'transform'
                self.animation_time = 0.0
            except:
                pass
    
    def reveal(self):
        """Reveal the hidden character"""
        if self.is_hidden:
            self.is_hidden = False
            self.set_color(self.character_color)
            for child in self.children:
                if hasattr(child, 'alpha'):
                    child.alpha = 1.0
    
    def set_color(self, new_color):
        """Change character color"""
        self.character_color = new_color
        self.head.color = new_color
        self.torso.color = new_color
        self.left_arm.color = new_color
        self.right_arm.color = new_color
        self.left_leg.color = new_color
        self.right_leg.color = new_color

    def update(self, dt=0):
        """Update animations per-frame. Call from game.update(dt)."""
        # breathing / idle bob
        try:
            if not self.is_moving and self.on_ground:
                t = time.time()
                bob = 0.02 * math.sin(t * 2)
                self.head.y = 1.65 + bob
                # slight arm sway when idle
                sway = math.sin(t * 1.5) * 3
                self.left_arm.rotation = lerp(self.left_arm.rotation, (sway, 0, 0), dt * 3)
                self.right_arm.rotation = lerp(self.right_arm.rotation, (-sway, 0, 0), dt * 3)

            # jump pose
            if not self.on_ground:
                # raise arms while jumping
                self.left_arm.rotation = lerp(self.left_arm.rotation, (-60, 0, 0), dt * 6)
                self.right_arm.rotation = lerp(self.right_arm.rotation, (-60, 0, 0), dt * 6)

            # dance state: spin and bob (auto-stop after 3s)
            if getattr(self, 'anim_state', '') == 'dance':
                self.rotation_y += 180 * dt
                self.head.y = 1.65 + 0.2 * math.sin(self.animation_time * 12)
                self.animation_time += dt
                if self.animation_time > 3.0:
                    self.anim_state = 'idle'
                    self.animation_time = 0

            # transform state: subtle shrink/expand to indicate morph
            if getattr(self, 'anim_state', '') == 'transform':
                self.animation_time += dt
                s = 1.0 + 0.05 * math.sin(self.animation_time * 12)
                try:
                    self.scale = lerp(self.scale, Vec3(s, s, s), dt * 4)
                except Exception:
                    pass
                # after a short period, revert to idle
                if self.animation_time > 1.5:
                    self.anim_state = 'idle'
                    self.scale = Vec3(1,1,1)
        except Exception:
            pass

# Game environment with realistic buildings
class RealisticEnvironment(Entity):
    """Create realistic-looking environment. Supports multiple themed maps."""

    def __init__(self, map_type='forest', **kwargs):
        super().__init__(**kwargs)
        self.map_objects = []
        self.collectibles = []
        self.map_type = map_type
        self.create_world()
    
    def create_world(self):
        """Create realistic game world"""
        # Clear previous children when re-creating world
        try:
            for c in list(self.children):
                destroy(c)
        except Exception:
            pass

        # Ground (color depends on map type)
        ground_color = color.lime if self.map_type == 'forest' else color.gray if self.map_type == 'industrial' else color.azure
        self.ground = Entity(
            model='cube',
            scale=(80, 0.5, 80),
            color=ground_color,
            position=(0, -0.25, 0),
            parent=self
        )
        self.ground.collider = 'box'
        
        # Sky
        self.sky = Sky(texture='white_cube', parent=self)
        
        # Realistic buildings
        buildings = [
            {"pos": (-10, 0, -10), "scale": (4, 5, 6), "color": color.gray},
            {"pos": (10, 0, -10), "scale": (5, 6, 5), "color": color.gray},
            {"pos": (-10, 0, 10), "scale": (6, 4, 5), "color": color.gray},
            {"pos": (10, 0, 10), "scale": (4, 5, 4), "color": color.gray},
        ]
        
        for b in buildings:
            building = Entity(
                model='cube',
                scale=b["scale"],
                color=b["color"],
                position=b["pos"],
                parent=self
            )
            building.collider = 'box'
            
            # Add windows (realistic)
            for floor in range(int(b["scale"][1])):
                for side in range(2):
                    window = Entity(
                        model='quad',
                        scale=(0.4, 0.4, 0.1),
                        color=color.cyan,
                        position=(
                            b["pos"][0] + (0.8 if side else -0.8),
                            b["pos"][1] + floor * 0.8,
                            b["pos"][2] + b["scale"][2]/2 + 0.1
                        ),
                        parent=building
                    )
        
        # Trees for hiding (realistic tree shapes)
        tree_positions = [
            (-5, 0, 5), (5, 0, -5), (-15, 0, 0), (15, 0, 5),
            (0, 0, -15), (0, 0, 15), (-8, 0, -8), (8, 0, 8)
        ]
        
        # Trees for hiding (realistic tree shapes) - spread more widely depending on map
        for pos in tree_positions:
            trunk = Entity(
                model='cylinder',
                scale=(0.5, 3, 0.5),
                color=color.brown,
                position=pos,
                rotation=(90, 0, 0),
                parent=self
            )
            trunk.collider = 'box'
            
            foliage = Entity(
                model='sphere',
                scale=(3, 3, 3),
                color=color.green,
                position=(pos[0], pos[1] + 2.5, pos[2]),
                parent=trunk
            )

        # Add scattered map objects that players can transform into (barrels, crates, plants)
        # Create many map objects (20+) as possible disguises/hiding spots
        self.map_objects = []
        # floating control
        self.floating = False
        self.float_phase = 0.0
        object_positions = []
        # Generate a grid of candidate positions
        for x in range(-12, 13, 4):
            for z in range(-12, 13, 4):
                # skip center a little
                if abs(x) < 2 and abs(z) < 2:
                    continue
                object_positions.append((x, 0, z))

        # limit to ~24 positions
        object_positions = object_positions[:24]
        for i, p in enumerate(object_positions):
            if i % 4 == 0:
                obj = Entity(model='cylinder', scale=(0.6, 1.0, 0.6), color=color.brown, position=p, parent=self)
                obj.obj_type = 'barrel'
            elif i % 4 == 1:
                obj = Entity(model='cube', scale=(0.9, 0.9, 0.9), color=color.rgb(150,120,80), position=p, parent=self)
                obj.obj_type = 'crate'
            elif i % 4 == 2:
                obj = Entity(model='sphere', scale=(1.0, 1.0, 1.0), color=color.green, position=p, parent=self)
                obj.obj_type = 'plant'
            else:
                obj = Entity(model='cube', scale=(0.5, 0.5, 0.5), color=color.rgb(200,200,200), position=p, parent=self)
                obj.obj_type = 'box'

            obj.collider = 'box'
            obj.is_disguise = False
            # store base Y for optional floating bob animation
            try:
                obj.base_y = obj.position.y
            except Exception:
                obj.base_y = 0
            # store base Y for floating animation
            obj.base_y = obj.position.y
            # Mark some objects as collectible or shelter spots
            obj.is_collectible = (i % 6 == 0)
            obj.collected = False
            obj.is_shelter_spot = (i % 7 == 0)
            obj.shelter_built = False
            self.map_objects.append(obj)

        # Spawn simple collectibles (coins) scattered around map
        self.collectibles = []
        for i, obj in enumerate(self.map_objects):
            if obj.is_collectible:
                coin = Entity(model='sphere', scale=(0.28, 0.28, 0.28), color=color.gold, position=(obj.position.x, 0.3, obj.position.z), parent=self)
                coin.is_collectible = True
                self.collectibles.append(coin)


    def set_floating(self, enabled: bool):
        """Enable/disable floating bob animation for map objects."""
        self.floating = bool(enabled)
        # reset phase so movement is smooth
        if not self.floating:
            # restore base y
            for obj in self.map_objects:
                try:
                    obj.y = getattr(obj, 'base_y', obj.position.y)
                except:
                    pass

    def update(self, dt):
        """Animate floating/bob for map objects when enabled."""
        try:
            if not self.floating:
                return
            self.float_phase += dt
            amp = 0.35
            speed = 1.2
            for i, obj in enumerate(self.map_objects):
                try:
                    base = getattr(obj, 'base_y', obj.position.y)
                    offset = math.sin(self.float_phase * speed + i * 0.5) * amp
                    obj.y = base + offset
                    # small slow rotation for variety
                    obj.rotation_y = (self.float_phase * 10 + i * 15) % 360
                except Exception:
                    pass
        except Exception:
            pass

# Realistic game manager
class RealisticGame:
    """Main realistic hide & seek game"""
    
    def __init__(self):
        self.state = GameState.COUNTDOWN
        self.game_time = 0
        self.phase_time = 10  # 10s countdown
        self.total_phase_time = 10

        self.map_types = ['forest', 'industrial', 'city']
        self.current_map_index = 0
        self.environment = RealisticEnvironment(map_type=self.map_types[self.current_map_index])
        self.map_objects = self.environment.map_objects
        
        # Create players
        self.player = RealisticCharacter(
            name="Player",
            position=(0, 0, 5),
            color=color.blue,
            role=RoleType.HIDER
        )
        
        self.seeker = RealisticCharacter(
            name="Seeker AI",
            position=(0, 0, -10),
            color=color.red,
            role=RoleType.SEEKER
        )
        
        self.player_velocity = Vec3(0, 0, 0)
        self.seeker_velocity = Vec3(0, 0, 0)
        self.seeker_target = Vec3(0, 0, 0)

        # Disguise / scoring
        self.disguise_entity = None
        self.score = 0

        # Audio manager (optional assets/assets/sounds/...)
        try:
            self.audio = AudioManager()
        except Exception:
            self.audio = None
        
        # Create HUD
        self.role_text = Text(
            text='HIDER',
            origin=(0, 0),
            font='arial.ttf',
            font_size=50,
            color=color.blue,
            position=(-0.8, 0.8)
        )
        
        self.timer_text = Text(
            text='10',
            origin=(0, 0),
            font='arial.ttf',
            font_size=40,
            color=color.white,
            position=(0, 0.8)
        )
        
        self.status_text = Text(
            text='COUNTDOWN',
            origin=(0, 0),
            font='arial.ttf',
            font_size=30,
            color=color.yellow,
            position=(0.6, 0.8)
        )

        self.score_text = Text(
            text='Score: 0',
            origin=(0, 0),
            font='arial.ttf',
            font_size=28,
            color=color.white,
            position=(0.8, 0.7)
        )

        # Monster entities
        self.monsters = []
        # spawn a single monster that hunts hidden players
        self.spawn_monster(position=(5,0,-5))

        # Tutorial prompt (shown at start)
        self.tutorial_shown = True
        self.tutorial_time = 8.0
        self.tutorial_text = Text(
            text='Controls: POINT=Forward, PEACE=Back, GRAB=Disguise, THUMBS=Jump, PALM=Shoot\nBuild shelter: GRAB+POINT (near object) ',
            origin=(0, 0),
            font='arial.ttf',
            font_size=20,
            color=color.azure,
            position=(0, -0.85)
        )
        self.tutorial_timer = 0.0

        # Disguise lerp state
        self.disguise_growing = False
        self.disguise_target_scale = None
        
        # Input handling
        self.movement_input = Vec3(0, 0, 0)
        # floating bob toggle
        self.floating_mode = False

    def switch_map(self, next_index=None):
        """Switch to another map type by index; cycles if None."""
        try:
            if next_index is None:
                self.current_map_index = (self.current_map_index + 1) % len(self.map_types)
            else:
                self.current_map_index = int(next_index) % len(self.map_types)
            # destroy old environment and create a new one
            try:
                destroy(self.environment)
            except:
                pass
            self.environment = RealisticEnvironment(map_type=self.map_types[self.current_map_index])
            self.map_objects = self.environment.map_objects
            # update overlay text to reflect map
            try:
                if hasattr(self, 'overlay') and self.overlay:
                    self.overlay.role_label.text = f"{self.role_text.text} | {self.map_types[self.current_map_index].title()}"
            except:
                pass
        except Exception:
            pass

    def on_input(self, key):
        """Handle keyboard input forwarded from global input()."""
        try:
            if key == 'm' or key == 'M':
                self.switch_map()
                try:
                    self.status_text.text = f"Map: {self.map_types[self.current_map_index].title()}"
                except:
                    pass
            # build shelter quick key
            if key == 'b' or key == 'B':
                self.build_shelter()
            # toggle overlay
            if key == 'h' or key == 'H':
                try:
                    self.show_hud = not getattr(self, 'show_hud', True)
                    if getattr(self, 'overlay', None):
                        if self.show_hud:
                            self.overlay = GameOverlay(self)
                        else:
                            try:
                                self.overlay.destroy()
                            except:
                                pass
                except:
                    pass
            # toggle floating bob animations
            if key == 'f' or key == 'F':
                try:
                    self.floating_mode = not getattr(self, 'floating_mode', False)
                    self.status_text.text = f"Floating: {'On' if self.floating_mode else 'Off'}"
                except:
                    pass
            # Toggle floating bob animation
            if key == 'f' or key == 'F':
                try:
                    new = not getattr(self.environment, 'floating', False)
                    self.environment.set_floating(new)
                    self.status_text.text = f'Floating: {"On" if new else "Off"}'
                except Exception:
                    pass
        except Exception:
            pass
    
    def handle_gesture(self, gesture):
        """Handle hand gestures"""
        if gesture == HandGesture.POINT:
            self.movement_input = Vec3(0, 0, 1)
        elif gesture == HandGesture.PEACE:
            self.movement_input = Vec3(0, 0, -1)
        elif gesture == HandGesture.WAVE:
            self.player.rotate_view(1, 1)
        elif gesture == HandGesture.GRAB:
            # Try to transform into nearest map object while hiding
            if self.state == GameState.HIDING_PHASE:
                self.attempt_transform()
            else:
                # allow quick hide visual
                self.player.hide()
                self.score += 0
                self.score_text.text = f'Score: {self.score}'
        elif gesture == HandGesture.THUMBS_UP:
            # Dance animation (thumbs up triggers dance) and small jump
            try:
                self.player.anim_state = 'dance'
                self.player.animation_time = 0.0
            except:
                pass
            # small jump as well
            self.player.jump()
            try:
                if getattr(self, 'audio', None):
                    self.audio.play('jump')
            except:
                pass
        elif gesture == HandGesture.SHOOT:
            # If seeker role, perform shooting check
            self.attempt_shoot()
        elif gesture == HandGesture.IDLE:
            self.movement_input = Vec3(0, 0, 0)

    def attempt_transform(self):
        """Transform player into nearest map object within range"""
        nearest = None
        nearest_dist = 999
        for obj in self.map_objects:
            d = distance(self.player.position, obj.position)
            if d < nearest_dist:
                nearest = obj
                nearest_dist = d

        if nearest and nearest_dist < 2.0 and not getattr(nearest, 'is_disguise', False):
            # create disguise entity attached to player and grow it smoothly
            if self.disguise_entity:
                destroy(self.disguise_entity)

            # spawn disguise at player's position, parent to player for movement
            self.disguise_entity = Entity(model=nearest.model, color=nearest.color, position=self.player.position, parent=self.player)
            # start small and lerp to target
            try:
                target_s = nearest.scale
            except Exception:
                target_s = Vec3(1,1,1)
            self.disguise_entity.local_scale = Vec3(0.01, 0.01, 0.01)
            self.disguise_target_scale = Vec3(target_s[0], target_s[1], target_s[2])
            self.disguise_growing = True

            self.player.set_color(color.gray)
            self.player.is_hidden = True
            nearest.is_disguise = True
            self.score += 5
            self.score_text.text = f'Score: {self.score}'
            try:
                if getattr(self, 'audio', None):
                    self.audio.play('transform')
            except:
                pass

    def attempt_shoot(self):
        """Seeker shooting: reveal nearby hidden hiders"""
        # simple close-range shoot mechanic
        shoot_range = 3.0
        # Check player if they are hidden and within range of seeker
        dist = distance(self.seeker.position, self.player.position)
        if dist <= shoot_range and self.player.is_hidden:
            # reveal player
            self.player.reveal()
            self.player.is_hidden = False
            # remove disguise entity
            if self.disguise_entity:
                destroy(self.disguise_entity)
                self.disguise_entity = None
            self.status_text.text = 'REVEALED!'
            self.score -= 10
            self.score_text.text = f'Score: {self.score}'
            try:
                if getattr(self, 'audio', None):
                    self.audio.play('reveal')
            except:
                pass

    # Shelter/building and collectibles
    def build_shelter(self):
        """Build a small shelter at the player's position (temporary)."""
        # place a small cube as shelter
        pos = Vec3(self.player.position.x, 0, self.player.position.z)
        shelter = Entity(model='cube', scale=(1.2, 1.2, 1.2), color=color.rgb(100,80,50), position=pos)
        shelter.collider = 'box'
        shelter.is_shelter = True
        shelter.lifetime = 12.0
        shelter.spawn_time = self.game_time
        # track shelter for removal
        if not hasattr(self, 'shelters'):
            self.shelters = []
        self.shelters.append(shelter)
        # give small score bonus
        self.score += 10
        self.score_text.text = f'Score: {self.score}'

    def check_collectibles(self):
        """Check if player picks up nearby collectibles"""
        for coin in list(self.environment.collectibles):
            if coin is None:
                continue
            if distance(self.player.position, coin.position) < 1.5:
                try:
                    self.environment.collectibles.remove(coin)
                except:
                    pass
                destroy(coin)
                self.score += 3
                self.score_text.text = f'Score: {self.score}'
                try:
                    if getattr(self, 'audio', None):
                        self.audio.play('collect')
                except:
                    pass

    def spawn_monster(self, position=(5,0,-5)):
        m = Monster(position=position)
        self.monsters.append(m)

    def update_monsters(self, dt):
        """Update simple monster AI: chase the player if not hidden in shelter or disguised"""
        for m in list(self.monsters):
            m.update(dt)
            # simple chase to player
            target = self.player
            if self.player.is_hidden:
                # if disguised, monster is less likely to detect (longer distance)
                detect_range = 1.5
            else:
                detect_range = 10.0

            d = distance(m.position, target.position)
            if d < detect_range:
                # instruct monster to chase the player smoothly
                m.chase(target, dt)
                # apply difficulty multiplier if set
                try:
                    mult = getattr(self, 'monster_speed_multiplier', 1.0)
                    m.speed = 3.0 * float(mult)
                except:
                    m.speed = 3.0
                # if reach player, cause reveal/catch
                if distance(m.position, target.position) < 1.2:
                    if target.is_hidden:
                        target.reveal()
                        target.is_hidden = False
                        if self.disguise_entity:
                            destroy(self.disguise_entity)
                            self.disguise_entity = None
                        self.status_text.text = 'MONSTER REVEAL!'
                        self.score -= 20
                        self.score_text.text = f'Score: {self.score}'
                        try:
                            if getattr(self, 'audio', None):
                                self.audio.play('reveal')
                        except:
                            pass
                    else:
                        # player caught
                        self.state = GameState.GAME_OVER
                        self.status_text.text = 'CAUGHT BY MONSTER'
                        self.role_text.text = 'GAME OVER'
                        try:
                            if getattr(self, 'audio', None):
                                self.audio.play('caught')
                        except:
                            pass
    
    def update(self, dt):
        """Update game logic"""
        # Update timer
        self.phase_time -= dt
        self.game_time += dt
        
        # Update HUD
        self.timer_text.text = str(max(0, int(self.phase_time)))
        
        # State transitions
        if self.phase_time <= 0:
            if self.state == GameState.COUNTDOWN:
                self.state = GameState.HIDING_PHASE
                self.phase_time = 40
                self.total_phase_time = 40
                self.role_text.color = color.blue
                self.status_text.text = 'HIDING!'
                self.status_text.color = color.green
            elif self.state == GameState.HIDING_PHASE:
                self.state = GameState.SEEKING_PHASE
                self.phase_time = 120
                self.total_phase_time = 120
                self.role_text.text = 'SEEKING'
                self.role_text.color = color.red
                self.status_text.text = 'SEEKING!'
                self.status_text.color = color.red
        
        # Player movement
        self.player.move(self.movement_input, dt)
        # Physics (jump)
        try:
            self.player.update_physics(dt)
            self.seeker.update_physics(dt)
        except Exception:
            pass

        # Check collectibles
        try:
            self.check_collectibles()
        except Exception:
            pass

        # Update shelters lifetime
        if hasattr(self, 'shelters'):
            for s in list(self.shelters):
                if self.game_time - s.spawn_time > s.lifetime:
                    try:
                        self.shelters.remove(s)
                    except:
                        pass
                    destroy(s)

        # Update monsters
        try:
            self.update_monsters(dt)
        except Exception:
            pass

        # Floating bob for map objects when enabled
        if getattr(self, 'floating_mode', False):
            try:
                amp = 0.35
                freq = 2.0
                for i, obj in enumerate(self.map_objects):
                    try:
                        off = math.sin(self.game_time * freq + i) * amp
                        obj.y = getattr(obj, 'base_y', obj.position.y) + off
                    except Exception:
                        pass
            except Exception:
                pass

        # update HUD overlay
        try:
            if hasattr(self, 'overlay') and self.overlay:
                self.overlay.update()
        except Exception:
            pass

        # Tutorial timer
        if self.tutorial_shown:
            self.tutorial_timer += dt
            if self.tutorial_timer >= self.tutorial_time:
                try:
                    destroy(self.tutorial_text)
                except:
                    pass
                self.tutorial_shown = False

        # Disguise growth lerp
        if getattr(self, 'disguise_growing', False) and self.disguise_entity is not None:
            try:
                # lerp local_scale toward target
                self.disguise_entity.local_scale = lerp(self.disguise_entity.local_scale, self.disguise_target_scale, dt * 4.0)
                # when close, finalize
                if distance(self.disguise_entity.local_scale, self.disguise_target_scale) < 0.05:
                    self.disguise_entity.local_scale = self.disguise_target_scale
                    self.disguise_growing = False
            except Exception:
                pass
        
        # AI Seeker behavior
        dist = distance(self.seeker.position, self.player.position)
        if dist < 20:
            self.seeker_target = self.player.position
        else:
            if self.game_time % 5 < dt:
                self.seeker_target = Vec3(
                    math.sin(self.game_time) * 15,
                    0,
                    math.cos(self.game_time) * 15
                )
        
        direction = normalize(self.seeker_target - self.seeker.position)
        self.seeker.move((direction.x, 0, direction.z), dt)
        # animate characters
        try:
            self.player.update(dt)
        except Exception:
            pass
        try:
            self.seeker.update(dt)
        except Exception:
            pass
        # animate environment (floating objects)
        try:
            if hasattr(self, 'environment') and getattr(self.environment, 'update', None):
                try:
                    self.environment.update(dt)
                except:
                    pass
        except Exception:
            pass
        
        # Check if seeker caught player
        if dist < 2 and self.state == GameState.SEEKING_PHASE:
            self.state = GameState.GAME_OVER
            self.status_text.text = 'CAUGHT!'
            self.status_text.color = color.red
            self.role_text.text = 'GAME OVER'
            # show game over overlay
            try:
                if hasattr(self, 'overlay') and self.overlay:
                    self.overlay.show_game_over(reason='Seeker Win - You Were Caught')
            except:
                pass
    
    def destroy(self):
        """Clean up game"""
        destroy(self.player)
        destroy(self.seeker)
        destroy(self.environment)
        destroy(self.role_text)
        destroy(self.timer_text)
        destroy(self.status_text)

def normalize(v):
    """Normalize vector"""
    length = math.sqrt(v.x**2 + v.y**2 + v.z**2)
    if length > 0:
        return Vec3(v.x/length, v.y/length, v.z/length)
    return v

def distance(v1, v2):
    """Calculate distance between two vectors"""
    return math.sqrt((v1.x-v2.x)**2 + (v1.y-v2.y)**2 + (v1.z-v2.z)**2)


class Monster(Entity):
    """Simple monster that can move and chase the player"""
    def __init__(self, position=(0,0,0), **kwargs):
        super().__init__(**kwargs)
        self.model = 'cube'
        self.scale = (0.8, 1.2, 0.8)
        self.color = color.rgb(60,20,20)
        self.position = Vec3(position[0], position[1], position[2])
        self.speed = 3.0
        self.collider = 'box'

    def update(self, dt=0):
        # idle animation bob; dt is optional because Ursina may call update() without args
        try:
            self.y = 0.2 * math.sin(time.time() * 2)
        except Exception:
            pass

    def chase(self, target, dt):
        """Move toward target with simple steering and rotation"""
        try:
            dirv = target.position - self.position
            dirv.y = 0
            dist = math.sqrt(dirv.x**2 + dirv.z**2)
            if dist > 0.1:
                dirn = Vec3(dirv.x/dist, 0, dirv.z/dist)
                # smooth movement toward player
                self.position += dirn * self.speed * dt
                # face movement direction (approx)
                try:
                    angle = math.degrees(math.atan2(dirn.x, dirn.z))
                    self.rotation_y = angle
                except Exception:
                    pass
        except Exception:
            pass


# Leaderboard persistence
SCORES_FILE = os.path.join(os.path.dirname(__file__), 'scores.json')

def load_leaderboard(limit=10):
    try:
        if os.path.exists(SCORES_FILE):
            with open(SCORES_FILE, 'r', encoding='utf-8') as f:
                data = json.load(f)
                if isinstance(data, list):
                    data.sort(key=lambda x: x.get('score', 0), reverse=True)
                    return data[:limit]
    except Exception:
        pass
    return []

def save_score(name, score):
    try:
        scores = []
        if os.path.exists(SCORES_FILE):
            with open(SCORES_FILE, 'r', encoding='utf-8') as f:
                scores = json.load(f) or []
        scores.append({'name': name, 'score': int(score)})
        scores.sort(key=lambda x: x.get('score', 0), reverse=True)
        # keep top 50
        scores = scores[:50]
        with open(SCORES_FILE, 'w', encoding='utf-8') as f:
            json.dump(scores, f, indent=2)
    except Exception:
        pass


# Settings persistence and UI
SETTINGS_FILE = os.path.join(os.path.dirname(__file__), 'settings.json')

def load_settings():
    defaults = {
        'audio_volume': 1.0,
        'difficulty': 'normal',
        'show_hud': True
    }
    try:
        if os.path.exists(SETTINGS_FILE):
            with open(SETTINGS_FILE, 'r', encoding='utf-8') as f:
                data = json.load(f)
                if isinstance(data, dict):
                    defaults.update(data)
    except Exception:
        pass
    return defaults

def save_settings(settings: dict):
    try:
        with open(SETTINGS_FILE, 'w', encoding='utf-8') as f:
            json.dump(settings, f, indent=2)
    except Exception:
        pass


class SettingsPanel:
    """Simple in-game settings panel allowing volume, difficulty and HUD toggle."""
    def __init__(self, game: 'RealisticGame'):
        self.game = game
        self.settings = load_settings()
        self.panel = Entity(model='quad', scale=(1.2, 0.7), color=color.rgba(10,10,20,220), position=(0,0))
        self.title = Text(text='Settings', position=(0,0.28), origin=(0,0), scale=1.5, color=color.azure)

        # Volume display
        self.volume_text = Text(text=f'Volume: {self.settings.get("audio_volume",1.0):.2f}', position=(0, 0.08), origin=(0,0), scale=1.0)
        # Difficulty display
        self.difficulty_text = Text(text=f'Difficulty: {self.settings.get("difficulty","normal")}', position=(0, -0.02), origin=(0,0), scale=1.0)
        # HUD toggle
        self.hud_text = Text(text=f'HUD: {"On" if self.settings.get("show_hud", True) else "Off"}', position=(0, -0.12), origin=(0,0), scale=1.0)

        # Controls hint
        self.hint = Text(text='Keys: +/- volume, D cycle difficulty, H toggle HUD, O close', position=(0, -0.28), origin=(0,0), scale=0.8, color=color.light_gray)

        # store created texts so we can destroy them
        self._widgets = [self.panel, self.title, self.volume_text, self.difficulty_text, self.hud_text, self.hint]

    def update_widgets(self):
        try:
            self.volume_text.text = f'Volume: {self.settings.get("audio_volume",1.0):.2f}'
            self.difficulty_text.text = f'Difficulty: {self.settings.get("difficulty","normal")}'
            self.hud_text.text = f'HUD: {"On" if self.settings.get("show_hud", True) else "Off"}'
        except Exception:
            pass

    def destroy(self):
        try:
            for w in self._widgets:
                destroy(w)
        except Exception:
            pass


class GameOverlay:
    """In-game HUD and overlays to mimic mobile-style UI panels"""
    def __init__(self, game: 'RealisticGame'):
        self.game = game
        # top panel background
        self.panel = Entity(model='quad', scale=(2.0, 0.18), color=color.rgba(20,20,30,220), position=(0,0.88))

        # role / state
        self.role_label = Text(text=game.role_text.text, position=(-0.85, 0.82), origin=(0,0), scale=1.2, color=game.role_text.color)

        # timer display (center)
        self.timer_label = Text(text=game.timer_text.text, position=(0, 0.82), origin=(0,0), scale=1.4, color=color.white)

        # score (right)
        self.score_label = Text(text=game.score_text.text, position=(0.65, 0.82), origin=(0,0), scale=1.1, color=color.yellow)

        # minimap placeholder (bottom-right)
        self.minimap_bg = Entity(model='quad', scale=(0.36, 0.22), color=color.rgba(10,10,20,180), position=(0.8, -0.6))
        self.minimap_label = Text(text='Minimap', position=(0.8, -0.6), origin=(0,0), scale=0.8, color=color.white)

        # Game over overlay (hidden until needed)
        self.game_over_panel = None

    def update(self):
        # sync dynamic text
        try:
            self.timer_label.text = self.game.timer_text.text
            self.score_label.text = self.game.score_text.text
            self.role_label.text = self.game.role_text.text
        except Exception:
            pass

    def show_game_over(self, reason='Game Over'):
        try:
            if self.game_over_panel:
                destroy(self.game_over_panel)
            self.game_over_panel = Entity(model='quad', scale=(1.6, 0.9), color=color.rgba(0,0,0,200), position=(0,0))
            Text(text=reason, position=(0, 0.32), origin=(0,0), scale=2.0, color=color.red)
            Text(text=f'Your Score: {self.game.score}', position=(0, 0.08), origin=(0,0), scale=1.4, color=color.white)

            # Save score and show leaderboard
            try:
                save_score('Player', self.game.score)
            except Exception:
                pass

            leaderboard = load_leaderboard(5)
            y = -0.05
            Text(text='Top Scores:', position=(0, y), origin=(0,0), scale=1.2, color=color.yellow)
            y -= 0.06
            for i, entry in enumerate(leaderboard):
                name = entry.get('name', 'Player')
                sc = entry.get('score', 0)
                Text(text=f'{i+1}. {name} — {sc}', position=(0, y), origin=(0,0), scale=1.0, color=color.white)
                y -= 0.06

            Text(text='Press ESC or close window to exit', position=(0, y-0.06), origin=(0,0), scale=0.9, color=color.azure)
        except Exception:
            pass

    def destroy(self):
        try:
            destroy(self.panel)
            destroy(self.role_label)
            destroy(self.timer_label)
            destroy(self.score_label)
            destroy(self.minimap_bg)
            destroy(self.minimap_label)
            if self.game_over_panel:
                destroy(self.game_over_panel)
        except Exception:
            pass


class MainMenu:
    """Simple main menu UI with Play/Settings/Leaderboard/Quit buttons."""
    def __init__(self):
        self.play_selected = False
        self.settings_selected = False
        self.leaderboard_selected = False
        self.visible = False

        # build menu UI
        self.bg = Entity(model='quad', scale=(2,2), color=color.rgba(10,10,30,220), position=(0,0,0.1))
        self.title = Text(text='Hide & Seek', position=(0,0.5), origin=(0,0), scale=2.5, color=color.azure)
        self.subtitle = Text(text='Hand Gesture Hide & Seek', position=(0,0.38), origin=(0,0), scale=1.0, color=color.light_gray)

        # Buttons
        self.play_btn = Button(text='Play', color=color.lime, scale=(0.5,0.12), position=(0,0.1))
        self.settings_btn = Button(text='Settings', color=color.orange, scale=(0.4,0.1), position=(0, -0.05))
        self.leader_btn = Button(text='Leaderboard', color=color.azure, scale=(0.5,0.1), position=(0, -0.2))
        self.quit_btn = Button(text='Quit', color=color.red, scale=(0.3,0.08), position=(0, -0.35))

        # hook events
        self.play_btn.on_click = self._on_play
        self.settings_btn.on_click = self._on_settings
        self.leader_btn.on_click = self._on_leader
        self.quit_btn.on_click = self._on_quit

        self._widgets = [self.bg, self.title, self.subtitle, self.play_btn, self.settings_btn, self.leader_btn, self.quit_btn]
        self.show()

    def _on_play(self):
        self.play_selected = True

    def _on_settings(self):
        self.settings_selected = True

    def _on_leader(self):
        self.leaderboard_selected = True

    def _on_quit(self):
        application.quit()

    def show(self):
        for w in self._widgets:
            w.enabled = True
        self.visible = True

    def hide(self):
        for w in self._widgets:
            try:
                destroy(w)
            except Exception:
                pass
        self.visible = False


# Initialize game
def init_game():
    global game
    game = RealisticGame()
    # attach overlay HUD
    try:
        game.overlay = GameOverlay(game)
    except Exception:
        game.overlay = None
    # apply persisted settings
    try:
        settings = load_settings()
        if getattr(game, 'audio', None):
            try:
                game.audio.set_volume(settings.get('audio_volume', 1.0))
            except:
                pass
        # apply difficulty
        diff = settings.get('difficulty', 'normal')
        if diff == 'easy':
            game.monster_speed_multiplier = 0.7
        elif diff == 'hard':
            game.monster_speed_multiplier = 1.4
        else:
            game.monster_speed_multiplier = 1.0
        game.show_hud = settings.get('show_hud', True)
    except Exception:
        game.monster_speed_multiplier = 1.0
        game.show_hud = True
    return game


def input(key):
    """Forward key events to the current game instance (runner provides game via init_game)."""
    try:
        if 'game' in globals() and game is not None:
            try:
                game.on_input(key)
            except Exception:
                pass
    except Exception:
        pass

# Process gesture
def process_gesture(gesture, hand_pos, confidence):
    """Process hand gesture"""
    global game
    if 'game' in globals():
        game.handle_gesture(gesture)
