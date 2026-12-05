"""
Hide & Seek 3D - Mobile Style Game
Like the popular mobile game from Play Store
Features:
- Multiple 3D maps with various hiding spots
- AI Seeker with smart pathfinding
- Timer system (60s hide, 180s seek)
- Score and ranking system
- Multiple character skins
- Hand gesture orfrom keyboard controls
"""

from ursina import *
from ursina.prefabs.first_person_controller import FirstPersonController
import random
import math
import time


# ============== GAME CONFIGURATION ==============
class GameConfig:
    """Game settings and configuration"""
    HIDE_TIME = 60  # Seconds to hide
    SEEK_TIME = 180  # Seconds to seek
    MAP_SIZE = 100
    PLAYER_SPEED = 5
    SEEKER_SPEED = 4
    DETECTION_RANGE = 3.0
    HIDE_RANGE = 3.0


# ============== GAME STATES ==============
class GameState:
    MENU = 0
    READY = 1
    HIDING = 2
    SEEKING = 3
    FOUND = 4
    GAME_OVER = 5


# ============== CHARACTER SKINS ==============
class CharacterSkins:
    """Available player skins"""
    SKINS = {
        'default': color.azure,
        'red': color.red,
        'blue': color.blue,
        'green': color.green,
        'yellow': color.yellow,
        'purple': color.magenta,
        'orange': color.orange,
        'pink': color.rgb(255, 192, 203),
    }


# ============== HIDING SPOTS ==============
class HidingSpot(Entity):
    """Interactive hiding spot in the game"""
    
    def __init__(self, position, spot_type, name, **kwargs):
        super().__init__(**kwargs)
        self.name = name
        self.spot_type = spot_type
        self.position = position
        self.is_occupied = False
        self.occupant_id = None
        
        self._create_model(spot_type)
    
    def _create_model(self, spot_type):
        """Create 3D model based on spot type"""
        if spot_type == 'box':
            self.model = 'cube'
            self.color = color.rgb(139, 69, 19)  # Brown
            self.scale = (2, 2, 2)
            self.collider = 'box'
            
        elif spot_type == 'barrel':
            self.model = 'cylinder'
            self.color = color.rgb(100, 80, 60)
            self.scale = (1.5, 2.5, 1.5)
            self.collider = 'cylinder'
            
        elif spot_type == 'tree':
            # Trunk
            trunk = Entity(model='cylinder', color=color.rgb(101, 67, 33),
                         scale=(1, 4, 1), position=(0, 0, 0))
            # Leaves
            leaves = Entity(model='sphere', color=color.rgb(34, 139, 34),
                          scale=(3, 2.5, 3), position=(0, 3, 0))
            self.model = None
            self.collider = 'box'
            
        elif spot_type == 'rock':
            self.model = 'sphere'
            self.color = color.gray
            self.scale = (2.5, 1.5, 2.5)
            self.collider = 'sphere'
            
        elif spot_type == 'bush':
            self.model = 'sphere'
            self.color = color.rgb(34, 139, 34)
            self.scale = (1.5, 1.2, 1.5)
            self.collider = 'sphere'
            
        elif spot_type == 'cave':
            self.model = 'cube'
            self.color = color.rgb(50, 50, 50)
            self.scale = (4, 2.5, 3)
            self.collider = 'box'
            
        elif spot_type == 'house':
            # House structure
            self.model = 'cube'
            self.color = color.rgb(240, 240, 240)
            self.scale = (5, 4, 5)
            self.collider = 'box'
            
        elif spot_type == 'car':
            self.model = 'cube'
            self.color = color.rgb(200, 50, 50)
            self.scale = (3, 1.5, 1.5)
            self.collider = 'box'
            
        elif spot_type == 'truck':
            self.model = 'cube'
            self.color = color.rgb(70, 130, 180)
            self.scale = (4, 2, 1.8)
            self.collider = 'box'
    
    def can_hide(self):
        return not self.is_occupied
    
    def hide_player(self, player_id):
        if self.can_hide():
            self.is_occupied = True
            self.occupant_id = player_id
            return True
        return False
    
    def reveal_player(self):
        self.is_occupied = False
        self.occupant_id = None


# ============== PLAYER ==============
class Player(Entity):
    """Player character"""
    
    def __init__(self, player_id, role, position, skin='default', **kwargs):
        super().__init__(**kwargs)
        self.player_id = player_id
        self.role = role  # 'hider' or 'seeker'
        self.position = position
        self.skin = skin
        self.is_hidden = False
        self.is_found = False
        self.score = 0
        self.hide_spot = None
        
        self._create_model()
    
    def _create_model(self):
        """Create player 3D model"""
        # Body
        self.model = 'cube'
        self.color = CharacterSkins.SKINS.get(self.skin, color.azure)
        self.scale = (0.8, 1.8, 0.8)
        self.collider = 'box'
        
        # Head
        self.head = Entity(
            parent=self,
            model='sphere',
            color=self.color,
            scale=(0.5, 0.5, 0.5),
            position=(0, 1.1, 0)
        )
        
        # Eyes
        eye_color = color.white
        eye_left = Entity(parent=self.head, model='sphere', color=eye_color,
                         scale=(0.15, 0.15, 0.1), position=(-0.15, 0.1, 0.2))
        eye_right = Entity(parent=self.head, model='sphere', color=eye_color,
                          scale=(0.15, 0.15, 0.1), position=(0.15, 0.1, 0.2))
        
        # Pupils
        Entity(parent=eye_left, model='sphere', color=color.black,
              scale=(0.08, 0.08, 0.08), position=(0, 0, 0.05))
        Entity(parent=eye_right, model='sphere', color=color.black,
              scale=(0.08, 0.08, 0.08), position=(0, 0, 0.05))
    
    def hide(self, spot):
        """Hide in a spot"""
        if spot.hide_player(self.player_id):
            self.is_hidden = True
            self.hide_spot = spot
            self.alpha = 0.3
            self.visible = False
            return True
        return False
    
    def reveal(self):
        """Come out of hiding"""
        if self.hide_spot:
            self.hide_spot.reveal_player()
        self.is_hidden = False
        self.is_found = True
        self.alpha = 1.0
        self.visible = True
        self.hide_spot = None


# ============== AI SEEKER ==============
class AISeeker(Entity):
    """AI-controlled seeker with smart pathfinding"""
    
    def __init__(self, position, **kwargs):
        super().__init__(**kwargs)
        self.position = position
        self.speed = GameConfig.SEEKER_SPEED
        self.detection_range = GameConfig.DETECTION_RANGE
        self.target_position = None
        self.patrol_points = []
        self.current_patrol = 0
        self.last_known_position = None
        self.search_timer = 0
        
        self._create_model()
        self._generate_patrol_points()
    
    def _create_model(self):
        """Create seeker model (red to stand out)"""
        self.model = 'cube'
        self.color = color.red
        self.scale = (1, 2, 1)
        self.collider = 'box'
        
        # Evil eyes
        eye_left = Entity(parent=self, model='sphere', color=color.yellow,
                         scale=(0.2, 0.2, 0.1), position=(-0.2, 0.5, 0.5))
        eye_right = Entity(parent=self, model='sphere', color=color.yellow,
                          scale=(0.2, 0.2, 0.1), position=(0.2, 0.5, 0.5))
        
        # Angry eyebrows
        Entity(parent=self, model='cube', color=color.black,
              scale=(0.3, 0.08, 0.05), position=(-0.2, 0.7, 0.52))
        Entity(parent=self, model='cube', color=color.black,
              scale=(0.3, 0.08, 0.05), position=(0.2, 0.7, 0.52))
    
    def _generate_patrol_points(self):
        """Generate patrol path around the map"""
        points = []
        for x in range(-40, 41, 20):
            for z in range(-40, 41, 20):
                points.append(Vec3(x, 1, z))
        self.patrol_points = points
    
    def think(self, hiders, hiding_spots, dt):
        """AI decision making"""
        # Check if any hider is visible
        for hider in hiders:
            if hider.is_found:
                continue
                
            dist = distance(self.position, hider.position)
            
            # Can see hider
            if dist < self.detection_range and not hider.is_hidden:
                self.last_known_position = hider.position
                self._move_toward(hider.position, dt)
                return
        
        # Check for hidden players nearby
        for spot in hiding_spots:
            if spot.is_occupied:
                dist = distance(self.position, spot.position)
                if dist < self.detection_range * 1.5:
                    # Found someone hiding!
                    hider = None
                    for h in hiders:
                        if h.hide_spot == spot:
                            hider = h
                            break
                    if hider:
                        hider.reveal()
                        print(f"Found {hider.player_id}!")
                    return
        
        # Patrol behavior
        self.search_timer += dt
        if self.search_timer > 2:
            self.search_timer = 0
            
            # Move to next patrol point
            if self.current_patrol < len(self.patrol_points) - 1:
                self.current_patrol += 1
            else:
                self.current_patrol = 0
            
            self.target_position = self.patrol_points[self.current_patrol]
        
        # Move toward target
        if self.target_position:
            self._move_toward(self.target_position, dt)
    
    def _move_toward(self, target, dt):
        """Move toward target position"""
        direction = Vec3(target) - Vec3(self.position)
        direction.y = 0  # Keep on ground
        if length(direction) > 0.5:
            direction = normalize(direction)
            self.position += direction * self.speed * dt


# ============== GAME WORLD ==============
class GameWorld:
    """Main game world"""
    
    def __init__(self):
        self.state = GameState.MENU
        self.hiding_spots = []
        self.hiders = []
        self.seeker = None
        self.game_time = 0
        self.score = 0
        self.maps = ['forest', 'city', 'desert']
        self.current_map = 'forest'
        
        self._create_world()
        self._create_ui()
    
    def _create_world(self):
        """Create the 3D environment"""
        # Ground
        self.ground = Entity(
            model='cube',
            scale=(GameConfig.MAP_SIZE, 0.5, GameConfig.MAP_SIZE),
            color=color.green,
            position=(0, -0.25, 0),
            collider='box'
        )
        
        # Sky
        self.sky = Entity(
            model='cube',
            scale=(200, 200, 200),
            color=color.rgb(135, 206, 235),
            position=(0, 100, 0)
        )
        
        # Create hiding spots based on map
        self._create_map(self.current_map)
    
    def _create_map(self, map_name):
        """Create specific map with hiding spots"""
        # Clear existing spots
        for spot in self.hiding_spots:
            destroy(spot)
        self.hiding_spots = []
        
        if map_name == 'forest':
            spots = [
                # Trees
                ('Tree_1', Vec3(-30, 2, -30), 'tree'),
                ('Tree_2', Vec3(-15, 2, -20), 'tree'),
                ('Tree_3', Vec3(20, 2, -25), 'tree'),
                ('Tree_4', Vec3(35, 2, 10), 'tree'),
                ('Tree_5', Vec3(-40, 2, 15), 'tree'),
                # Bushes
                ('Bush_1', Vec3(-25, 0.5, 10), 'bush'),
                ('Bush_2', Vec3(15, 0.5, 30), 'bush'),
                ('Bush_3', Vec3(30, 0.5, -15), 'bush'),
                # Rocks
                ('Rock_1', Vec3(10, 0.5, -35), 'rock'),
                ('Rock_2', Vec3(-35, 0.5, -10), 'rock'),
                # Boxes
                ('Box_1', Vec3(-20, 1, 25), 'box'),
                ('Box_2', Vec3(25, 1, 20), 'box'),
                # Cave
                ('Cave_1', Vec3(40, 1, -40), 'cave'),
            ]
            
        elif map_name == 'city':
            spots = [
                # Houses
                ('House_1', Vec3(-30, 2, -30), 'house'),
                ('House_2', Vec3(30, 2, -30), 'house'),
                ('House_3', Vec3(-30, 2, 30), 'house'),
                ('House_4', Vec3(30, 2, 30), 'house'),
                # Cars
                ('Car_1', Vec3(-15, 0.75, 0), 'car'),
                ('Car_2', Vec3(15, 0.75, 10), 'car'),
                ('Car_3', Vec3(0, 0.75, -20), 'car'),
                # Trucks
                ('Truck_1', Vec3(25, 1, -15), 'truck'),
                ('Truck_2', Vec3(-25, 1, 15), 'truck'),
                # Boxes
                ('Box_1', Vec3(10, 1, 25), 'box'),
                ('Box_2', Vec3(-10, 1, -25), 'box'),
                # Barrels
                ('Barrel_1', Vec3(20, 1.25, 5), 'barrel'),
                ('Barrel_2', Vec3(-20, 1.25, -5), 'barrel'),
            ]
            
        else:  # desert
            spots = [
                # Rocks
                ('Rock_1', Vec3(-30, 0.5, -30), 'rock'),
                ('Rock_2', Vec3(30, 0.5, -30), 'rock'),
                ('Rock_3', Vec3(-30, 0.5, 30), 'rock'),
                ('Rock_4', Vec3(30, 0.5, 30), 'rock'),
                ('Rock_5', Vec3(0, 0.5, 0), 'rock'),
                # Caves
                ('Cave_1', Vec3(-40, 1, 0), 'cave'),
                ('Cave_2', Vec3(40, 1, 0), 'cave'),
                # Bushes
                ('Bush_1', Vec3(-20, 0.5, -15), 'bush'),
                ('Bush_2', Vec3(20, 0.5, 15), 'bush'),
                # Boxes
                ('Box_1', Vec3(0, 1, 35), 'box'),
                ('Box_2', Vec3(0, 1, -35), 'box'),
            ]
        
        # Create spot entities
        for name, pos, spot_type in spots:
            spot = HidingSpot(position=pos, spot_type=spot_type, name=name)
            self.hiding_spots.append(spot)
        
        # Create boundary walls
        for pos in [Vec3(0, 5, -50), Vec3(0, 5, 50), 
                   Vec3(-50, 5, 0), Vec3(50, 5, 0)]:
            Entity(
                model='cube',
                scale=(100, 10, 1),
                position=pos,
                color=color.clear,
                collider='box'
            )
    
    def _create_ui(self):
        """Create game UI"""
        # Title
        self.title_text = Text(
            text='HIDE & SEEK 3D',
            position=(-0.35, 0.4),
            scale=2,
            color=color.yellow
        )
        
        # Instructions
        self.instruction_text = Text(
            text='Press SPACE to Start\nUse WASD to move\nH to hide\nESC to quit',
            position=(-0.3, 0.1),
            scale=1,
            color=color.white
        )
        
        # Timer (hidden in menu)
        self.timer_text = Text(
            text='',
            position=(-0.1, 0.45),
            scale=1.5,
            color=color.red
        )
        
        # Status
        self.status_text = Text(
            text='',
            position=(-0.2, 0.35),
            scale=1,
            color=color.cyan
        )
        
        # Score
        self.score_text = Text(
            text='',
            position=(-0.9, 0.45),
            scale=1,
            color=color.green
        )
        
        # Role display
        self.role_text = Text(
            text='',
            position=(-0.9, 0.35),
            scale=1,
            color=color.orange
        )
        
        # Hide this UI in menu
        self._show_menu_ui()
    
    def _show_menu_ui(self):
        """Show menu UI elements"""
        self.title_text.enabled = True
        self.instruction_text.enabled = True
        self.timer_text.enabled = False
        self.status_text.enabled = False
        self.score_text.enabled = False
        self.role_text.enabled = False
    
    def _show_game_ui(self):
        """Show game UI elements"""
        self.title_text.enabled = False
        self.instruction_text.enabled = False
        self.timer_text.enabled = True
        self.status_text.enabled = True
        self.score_text.enabled = True
        self.role_text.enabled = True
    
    def start_game(self):
        """Start a new game"""
        # Clear existing players
        for hider in self.hiders:
            destroy(hider)
        if self.seeker:
            destroy(self.seeker)
        
        self.hiders = []
        
        # Create hider
        spawn_pos = Vec3(random.uniform(-5, 5), 1, random.uniform(-5, 5))
        hider = Player('Player_1', 'hider', spawn_pos, skin='default')
        self.hiders.append(hider)
        
        # Create AI seeker
        seek_pos = Vec3(0, 1, 0)
        self.seeker = AISeeker(seek_pos)
        
        # Reset game state
        self.game_time = 0
        self.score = 0
        self.state = GameState.READY
        
        # Show game UI
        self._show_game_ui()
        
        # Countdown
        self.status_text.text = "GET READY..."
        self.role_text.text = "Role: HIDER"
        
        # Start hiding phase after countdown
        invoke(self._start_hiding, delay=3)
    
    def _start_hiding(self):
        """Start hiding phase"""
        self.state = GameState.HIDING
        self.status_text.text = f"HIDE! Time: {GameConfig.HIDE_TIME}s"
    
    def _start_seeking(self):
        """Start seeking phase"""
        self.state = GameState.SEEKING
        self.status_text.text = f"SEEK! Time: {GameConfig.SEEK_TIME}s"
        self.role_text.text = "Role: HIDER"
    
    def update(self, dt):
        """Update game every frame"""
        if self.state not in [GameState.HIDING, GameState.SEEKING]:
            return
        
        self.game_time += dt
        
        # Update timer display
        if self.state == GameState.HIDING:
            remaining = max(0, GameConfig.HIDE_TIME - self.game_time)
            self.timer_text.text = f"Hide: {int(remaining)}s"
            
            if remaining <= 0:
                self._start_seeking()
                
        elif self.state == GameState.SEEKING:
            remaining = max(0, GameConfig.SEEK_TIME - (self.game_time - GameConfig.HIDE_TIME))
            self.timer_text.text = f"Seek: {int(remaining)}s"
            
            # Check if player found
            if self.hiders and self.hiders[0].is_found:
                self._game_over(False)
            
            if remaining <= 0:
                self._game_over(True)
        
        # Update AI seeker
        if self.seeker and self.state == GameState.SEEKING:
            self.seeker.think(self.hiders, self.hiding_spots, dt)
            
            # Check collision with hiders
            for hider in self.hiders:
                if not hider.is_found and distance(self.seeker.position, hider.position) < 2:
                    hider.reveal()
    
    def hide_player(self):
        """Player tries to hide"""
        if self.state != GameState.HIDING:
            return
        
        hider = self.hiders[0]
        if hider.is_hidden:
            hider.reveal()
            self.status_text.text = "You revealed yourself!"
            return
        
        # Find nearest hiding spot
        nearest_spot = None
        nearest_dist = float('inf')
        
        for spot in self.hiding_spots:
            dist = distance(hider.position, spot.position)
            if dist < GameConfig.HIDE_RANGE and dist < nearest_dist:
                nearest_spot = spot
                nearest_dist = dist
        
        if nearest_spot and hider.hide(nearest_spot):
            self.status_text.text = f"Hidden in {nearest_spot.name}!"
            self.score += 100
            self.score_text.text = f"Score: {self.score}"
    
    def _game_over(self, player_won):
        """Game over"""
        self.state = GameState.GAME_OVER
        
        if player_won:
            self.status_text.text = "YOU WON!\nStayed hidden!"
            self.score += 1000
        else:
            self.status_text.text = "GAME OVER!\nYou were found!"
        
        self.score_text.text = f"Final Score: {self.score}"
        
        # Return to menu after delay
        invoke(self._return_to_menu, delay=5)
    
    def _return_to_menu(self):
        """Return to menu"""
        self.state = GameState.MENU
        self._show_menu_ui()
        
        # Clean up
        for hider in self.hiders:
            destroy(hider)
        if self.seeker:
            destroy(self.seeker)


# ============== MAIN GAME CLASS ==============
class HideAndSeekGame:
    """Main game application"""
    
    def __init__(self):
        # Create Ursina app
        self.app = Ursina(
            title='Hide & Seek 3D - Mobile Style',
            fullscreen=False,
            fps_counter='top-left'
        )
        self.app.background_color = color.rgb(135, 206, 235)
        
        # Create camera
        self.camera = EditorCamera()
        self.camera.position = (0, 50, -50)
        self.camera.rotation = (45, 0, 0)
        
        # Create player camera (first person)
        self.player_camera = FirstPersonController()
        self.player_camera.position = (0, 2, 0)
        self.player_camera.enabled = False
        
        # Create game world
        self.world = GameWorld()
        
        # Input handling
        self.app.input = self._handle_input
        
        # Update loop
        self.app.update = self._update
        
        # Running state
        self.running = True
    
    def _handle_input(self, key):
        """Handle keyboard input"""
        if self.world.state == GameState.MENU:
            if key == 'space':
                self.world.start_game()
                self.player_camera.enabled = True
                self.camera.enabled = False
                
        elif self.world.state in [GameState.HIDING, GameState.SEEKING]:
            if key == 'h':
                self.world.hide_player()
            if key == 'escape':
                self.world._return_to_menu()
                self.player_camera.enabled = False
                self.camera.enabled = True
                
        elif self.world.state == GameState.GAME_OVER:
            if key == 'space':
                self.world.start_game()
    
    def _update(self):
        """Update game"""
        # Update player position from camera
        if self.player_camera.enabled and self.world.hiders:
            hider = self.world.hiders[0]
            if not hider.is_hidden:
                hider.position = self.player_camera.position
        
        # Update world
        self.world.update(time.dt)
    
    def run(self):
        """Run the game"""
        self.app.run()


# ============== ENTRY POINT ==============
if __name__ == "__main__":
    game = HideAndSeekGame()
    game.run()
