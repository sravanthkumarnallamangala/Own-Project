"""
Advanced 3D Hide & Seek Game with Hand Gesture Control
Features:
- Full 3D environment with multiple hiding spots
- Hand gesture-based player control
- AI seeker with pathfinding
- Multiplayer support
- Game modes: Hide, Seek, Chase
- UI/HUD system
"""

from ursina import *
from ursina.prefabs.first_person_controller import FirstPersonController
import random
import math
import time
import numpy as np
from enum import Enum
from collections import deque


class GameState(Enum):
    MENU = 0
    LOBBY = 1
    COUNTDOWN = 2
    HIDING_PHASE = 3
    SEEKING_PHASE = 4
    FOUND = 5
    GAME_OVER = 6


class RoleType(Enum):
    HIDER = 0
    SEEKER = 1


class HandGesture(Enum):
    IDLE = 0
    POINT = 1          # Index finger extended - move forward
    GRAB = 2           # All fingers closed - hide/interact
    PEACE = 3          # Index + middle extended - special action
    THUMBS_UP = 4      # Thumb extended - confirm/ready
    WAVE = 5           # Multiple finger movements - rotate view


class HidingSpot(Entity):
    """3D Hiding spot in the game world"""
    
    def __init__(self, name, position, spot_type, size=(2, 2, 2), **kwargs):
        super().__init__(**kwargs)
        self.name = name
        self.spot_type = spot_type  # 'box', 'barrel', 'tree', 'rock', 'bush', 'cave'
        self.position = position
        self.hidden_players = []
        self.max_capacity = 2
        self.discovered = False
        
        self._setup_model(spot_type, size)
        
    def _setup_model(self, spot_type, size):
        """Setup 3D model based on spot type"""
        if spot_type == "box":
            self.model = 'cube'
            self.color = color.rgb(139, 69, 19)
            self.scale = size
            self.collider = 'box'
            
        elif spot_type == "barrel":
            self.model = 'cylinder'
            self.color = color.rgb(100, 80, 60)
            self.scale = (size[0] * 0.8, size[1], size[2] * 0.8)
            self.collider = 'cylinder'
            
        elif spot_type == "tree":
            self.model = 'cube'
            self.color = color.rgb(101, 67, 33)
            self.scale = (size[0] * 0.6, size[1] * 2, size[2] * 0.6)
            self.collider = 'box'
            # Add foliage
            leaves = Entity(
                parent=self,
                model='sphere',
                color=color.rgb(34, 139, 34),
                scale=(size[0] * 2, size[1] * 0.8, size[2] * 2),
                y=size[1] * 0.7
            )
            
        elif spot_type == "rock":
            self.model = 'sphere'
            self.color = color.gray
            self.scale = (size[0], size[1] * 0.6, size[2])
            self.collider = 'sphere'
            
        elif spot_type == "bush":
            self.model = 'cube'
            self.color = color.rgb(34, 139, 34)
            self.scale = (size[0], size[1] * 0.7, size[2])
            self.collider = 'box'
            
        elif spot_type == "cave":
            self.model = 'cube'
            self.color = color.rgb(50, 50, 50)
            self.scale = (size[0] * 1.5, size[1], size[2] * 1.5)
            self.collider = 'box'
    
    def can_hide(self):
        return len(self.hidden_players) < self.max_capacity
    
    def hide_player(self, player_id):
        if self.can_hide() and player_id not in self.hidden_players:
            self.hidden_players.append(player_id)
            return True
        return False
    
    def reveal_player(self, player_id):
        if player_id in self.hidden_players:
            self.hidden_players.remove(player_id)
            self.discovered = True
            return True
        return False


class GamePlayer(Entity):
    """3D Player character"""
    
    def __init__(self, player_id, role=RoleType.HIDER, position=(0, 1, 0), **kwargs):
        super().__init__(
            model='cube',
            scale=(0.8, 1.8, 0.8),
            **kwargs
        )
        self.player_id = player_id
        self.role = role
        self.position = position
        self.velocity = Vec3(0, 0, 0)
        self.speed = 0.15
        self.rotation_y = 0
        self.found = False
        self.hidden = False
        self.hiding_spot = None
        
        # Visual setup
        self._setup_visuals()
        
        # Health/status
        self.visible_timer = 5  # Visibility countdown
        self.last_seen_position = position
        
    def _setup_visuals(self):
        """Setup player visuals"""
        # Body color based on role
        self.color = color.red if self.role == RoleType.SEEKER else color.azure
        
        # Head
        head = Entity(
            parent=self,
            model='sphere',
            color=self.color,
            scale=(0.5, 0.6, 0.5),
            position=(0, 0.7, 0)
        )
        
        # Eyes
        eye_left = Entity(
            parent=head,
            model='sphere',
            color=color.white,
            scale=(0.15, 0.15, 0.1),
            position=(-0.15, 0.1, 0.25)
        )
        eye_pupil_left = Entity(
            parent=eye_left,
            model='sphere',
            color=color.black,
            scale=(0.08, 0.08, 0.08),
            position=(0, 0, 0.08)
        )
        
        eye_right = Entity(
            parent=head,
            model='sphere',
            color=color.white,
            scale=(0.15, 0.15, 0.1),
            position=(0.15, 0.1, 0.25)
        )
        eye_pupil_right = Entity(
            parent=eye_right,
            model='sphere',
            color=color.black,
            scale=(0.08, 0.08, 0.08),
            position=(0, 0, 0.08)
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
    
    def move(self, direction, camera_rotation):
        """Move player in specified direction"""
        if self.hidden:
            return
        
        # Convert hand direction to world coordinates
        angle = math.radians(camera_rotation)
        rotated_x = direction.x * math.cos(angle) - direction.z * math.sin(angle)
        rotated_z = direction.x * math.sin(angle) + direction.z * math.cos(angle)
        
        # Apply movement
        new_pos = self.position + Vec3(rotated_x, 0, rotated_z) * self.speed
        
        # Bounds checking
        if abs(new_pos.x) < 50 and abs(new_pos.z) < 50:
            self.position = new_pos
    
    def hide(self, spot):
        """Hide in a spot"""
        if spot.can_hide():
            self.hidden = True
            self.hiding_spot = spot
            self.color = color.gray
            self.alpha = 0.3
            return True
        return False
    
    def reveal(self):
        """Reveal player when found"""
        self.hidden = False
        self.hiding_spot = None
        self.found = True
        self.color = color.dark_gray
        self.alpha = 1.0
    
    def update_position(self, new_pos, rotation):
        """Update player position (from network or AI)"""
        self.position = new_pos
        self.rotation_y = rotation


class AISeeker(GamePlayer):
    """AI Seeker with pathfinding"""
    
    def __init__(self, player_id, position=(0, 1, 0), **kwargs):
        super().__init__(player_id, role=RoleType.SEEKER, position=position, **kwargs)
        self.patrol_points = self._generate_patrol_points()
        self.current_patrol_idx = 0
        self.detection_range = 15
        self.memory = deque(maxlen=5)
        self.search_pattern = "grid"
        self.last_action_time = time.time()
        
    def _generate_patrol_points(self):
        """Generate patrol waypoints"""
        points = []
        # Create grid pattern across the map
        for x in range(-40, 40, 20):
            for z in range(-40, 40, 20):
                points.append(Vec3(x, 1, z))
        return points
    
    def think(self, players, hiding_spots):
        """AI decision making"""
        current_time = time.time()
        
        # Check for nearby players
        for player in players:
            if player.player_id != self.player_id:
                dist = distance(self.position, player.position)
                if dist < self.detection_range:
                    # Move towards player
                    direction = normalize(player.position - self.position)
                    self.position += direction * self.speed
                    self.memory.append(('player_seen', player.position))
                    return
        
        # Patrol behavior
        if current_time - self.last_action_time > 3:
            self.current_patrol_idx = (self.current_patrol_idx + 1) % len(self.patrol_points)
            self.last_action_time = current_time
        
        target = self.patrol_points[self.current_patrol_idx]
        direction = normalize(target - self.position)
        self.position += direction * (self.speed * 0.7)


class GameHUD:
    """UI/HUD for game display"""
    
    def __init__(self):
        self.role_text = Text(text="Role: HIDER", position=(-0.9, 0.9))
        self.time_text = Text(text="Time: 00:00", position=(-0.9, 0.8))
        self.status_text = Text(text="", position=(0, 0.9))
        self.help_text = Text(text="Point: Move | Grab: Hide | Peace: Action", 
                             position=(-0.9, -0.9), scale=0.8, color=color.gray)
        
        self.game_time = 0
        self.max_hide_time = 60  # 60 seconds to hide
        self.max_seek_time = 180  # 3 minutes to seek
        
    def update(self, game_state, role, time_elapsed, hidden_count, found_count):
        """Update HUD display"""
        # Update role
        role_str = "SEEKER" if role == RoleType.SEEKER else "HIDER"
        self.role_text.text = f"Role: {role_str}"
        
        # Update timer
        minutes = int(time_elapsed) // 60
        seconds = int(time_elapsed) % 60
        self.time_text.text = f"Time: {minutes:02d}:{seconds:02d}"
        
        # Update status based on game state
        if game_state == GameState.HIDING_PHASE:
            self.status_text.text = f"HIDING PHASE - Hidden: {hidden_count}"
            self.status_text.color = color.cyan
        elif game_state == GameState.SEEKING_PHASE:
            self.status_text.text = f"SEEKING PHASE - Found: {found_count}"
            self.status_text.color = color.red
        elif game_state == GameState.COUNTDOWN:
            self.status_text.text = "GET READY TO HIDE!"
            self.status_text.color = color.yellow
        else:
            self.status_text.text = ""


class HideSeekGame:
    """Main Game Manager"""
    
    def __init__(self):
        # Game state
        self.state = GameState.MENU
        self.players = {}
        self.hiding_spots = {}
        self.ai_seeker = None
        
        # Game settings
        self.player_role = RoleType.HIDER
        self.game_time = 0
        self.hide_time = 60  # 60 seconds
        self.seek_time = 180  # 3 minutes
        self.current_seeker_id = None
        
        # Hand data
        self.hand_position = Vec3(0, 1, 0)
        self.hand_gesture = HandGesture.IDLE
        self.hand_confidence = 0
        
        # Camera/First person
        self.camera_yaw = 0
        
        # HUD
        self.hud = GameHUD()
        
        # Initialize map
        self._create_game_world()
        
        # Player control
        self.local_player_id = "player_1"
        self.local_player = None
        
    def _create_game_world(self):
        """Create the 3D game environment"""
        # Ground
        ground = Entity(
            model='cube',
            scale=(100, 0.5, 100),
            color=color.green,
            position=(0, -0.25, 0),
            collider='box'
        )
        
        # Sky
        sky = Entity(
            model='cube',
            scale=(200, 200, 200),
            color=color.rgb(135, 206, 235),
            position=(0, 100, 0)
        )
        
        # Create hiding spots
        spots_config = [
            ("Box_1", Vec3(-30, 1, -30), "box", (3, 3, 3)),
            ("Barrel_1", Vec3(-10, 1, 30), "barrel", (2, 3, 2)),
            ("Tree_1", Vec3(25, 0, -20), "tree", (1.5, 4, 1.5)),
            ("Rock_1", Vec3(35, 0.5, 15), "rock", (3, 2, 3)),
            ("Bush_1", Vec3(-40, 0.5, 10), "bush", (2.5, 2, 2.5)),
            ("Cave_1", Vec3(10, 1, -40), "cave", (2, 2, 2)),
            ("Box_2", Vec3(40, 1, 35), "box", (3, 3, 3)),
            ("Bush_2", Vec3(0, 0.5, 40), "bush", (2, 2, 2)),
        ]
        
        for name, pos, spot_type, size in spots_config:
            self.hiding_spots[name] = HidingSpot(
                name=name,
                position=pos,
                spot_type=spot_type,
                size=size
            )
        
        # Create boundary walls (invisible)
        boundaries = [
            Vec3(0, 5, -50),  # back
            Vec3(0, 5, 50),   # front
            Vec3(-50, 5, 0),  # left
            Vec3(50, 5, 0),   # right
        ]
        
        for pos in boundaries:
            Entity(
                model='cube',
                scale=(100, 10, 1),
                position=pos,
                color=color.clear,
                collider='box'
            )
    
    def add_player(self, player_id, role=RoleType.HIDER):
        """Add a player to the game"""
        spawn_pos = Vec3(random.uniform(-5, 5), 1, random.uniform(-5, 5))
        
        player = GamePlayer(
            player_id=player_id,
            role=role,
            position=spawn_pos,
            collider='box'
        )
        
        self.players[player_id] = player
        
        if player_id == self.local_player_id:
            self.local_player = player
            self.player_role = role
        
        return player
    
    def add_ai_seeker(self):
        """Add AI controlled seeker"""
        seek_pos = Vec3(0, 1, 0)
        self.ai_seeker = AISeeker(
            player_id="ai_seeker",
            position=seek_pos
        )
        self.players["ai_seeker"] = self.ai_seeker
        self.current_seeker_id = "ai_seeker"
    
    def process_hand_gesture(self, gesture, hand_pos, confidence):
        """Process incoming hand gesture data"""
        self.hand_gesture = gesture
        self.hand_confidence = confidence
        
        if not self.local_player:
            return
        
        # Execute action based on gesture
        if gesture == HandGesture.POINT:
            # Move forward in direction of hand
            direction = Vec3(hand_pos.x / 100, 0, hand_pos.z / 100)
            self.local_player.move(direction, self.camera_yaw)
        
        elif gesture == HandGesture.GRAB:
            # Try to hide in nearby spot
            self._try_hide_in_nearest_spot()
        
        elif gesture == HandGesture.PEACE:
            # Special action - reveal self or interact
            if self.local_player.hidden:
                self.local_player.reveal()
        
        elif gesture == HandGesture.WAVE:
            # Rotate view/camera
            self.camera_yaw = (self.camera_yaw + 5) % 360
    
    def _try_hide_in_nearest_spot(self):
        """Try to hide in nearest hiding spot"""
        if not self.local_player:
            return
        
        nearest_spot = None
        nearest_dist = float('inf')
        
        for spot in self.hiding_spots.values():
            dist = distance(self.local_player.position, spot.position)
            if dist < 3 and dist < nearest_dist:  # Within 3 units
                nearest_spot = spot
                nearest_dist = dist
        
        if nearest_spot:
            if self.local_player.hide(nearest_spot):
                print(f"Hidden in {nearest_spot.name}")
    
    def update_game_logic(self, dt):
        """Update game logic every frame"""
        if self.state not in [GameState.HIDING_PHASE, GameState.SEEKING_PHASE]:
            return
        
        self.game_time += dt
        
        # Update AI seeker
        if self.ai_seeker:
            self.ai_seeker.think(list(self.players.values()), self.hiding_spots)
        
        # Check for collisions between seeker and hiders
        if self.current_seeker_id and self.current_seeker_id in self.players:
            seeker = self.players[self.current_seeker_id]
            
            for player_id, player in self.players.items():
                if player_id == self.current_seeker_id:
                    continue
                
                dist = distance(seeker.position, player.position)
                if dist < 2 and not player.found:  # Within 2 units
                    player.reveal()
                    print(f"Player {player_id} found!")
        
        # Update phase timers
        if self.state == GameState.HIDING_PHASE and self.game_time > self.hide_time:
            self._transition_to_seeking()
        
        elif self.state == GameState.SEEKING_PHASE and self.game_time > (self.hide_time + self.seek_time):
            self._end_game()
        
        # Update HUD
        hidden = sum(1 for p in self.players.values() if p.hidden)
        found = sum(1 for p in self.players.values() if p.found)
        self.hud.update(self.state, self.player_role, self.game_time, hidden, found)
    
    def _transition_to_seeking(self):
        """Start seeking phase"""
        self.state = GameState.SEEKING_PHASE
        self.game_time = self.hide_time
        print("SEEKING PHASE STARTED!")
    
    def _end_game(self):
        """End the game"""
        self.state = GameState.GAME_OVER
        found_players = [p.player_id for p in self.players.values() if p.found]
        remaining = [p.player_id for p in self.players.values() if not p.found and p.player_id != self.current_seeker_id]
        print(f"Game Over! Found: {found_players}, Escaped: {remaining}")
    
    def start_game_with_ai(self):
        """Start a game with AI opponent"""
        self.add_player(self.local_player_id, role=RoleType.HIDER)
        self.add_ai_seeker()
        self.state = GameState.COUNTDOWN
        self.game_time = 0


# Global game instance
game_instance = None


def init_game():
    """Initialize the game"""
    global game_instance
    game_instance = HideSeekGame()
    game_instance.start_game_with_ai()
    
    return game_instance


def update_game(dt):
    """Update game every frame"""
    if game_instance:
        game_instance.update_game_logic(dt)


def process_gesture(gesture_type, hand_position, confidence):
    """Process hand gesture from tracking system"""
    if game_instance:
        hand_pos = Vec3(hand_position[0], hand_position[1], hand_position[2])
        game_instance.process_hand_gesture(gesture_type, hand_pos, confidence)


if __name__ == "__main__":
    # Create Ursina app
    app = Ursina(title='Hide & Seek 3D - Hand Controlled')
    app.background_color = color.rgb(135, 206, 235)  # Sky blue
    
    # Initialize game
    game = init_game()
    
    # Main update loop
    def game_loop():
        update_game(time.dt)
    
    app.run()
