"""
Hide & Seek 3D - Ursina Engine Implementation
Enhanced UI and Gameplay matching mobile reference
"""

from ursina import *
from ursina.prefabs.first_person_controller import FirstPersonController
import socket
import pickle
import threading
import time

# Global app variable
app = None

SKIN_COLORS = [color.azure, color.green, color.purple, color.pink, color.orange]

SPOT_PROPS = {
    "box": {"model": 'cube', "color": color.rgb(139, 69, 19), "scale": (1.5, 1.5, 1.5)},
    "barrel": {"model": 'cylinder', "color": color.rgb(100, 80, 60), "scale": (1.2, 1.8, 1.2)},
    "tree": {"model": 'cube', "color": color.rgb(34, 139, 34), "scale": (1, 6, 1)},
    "rock": {"model": 'sphere', "color": color.gray, "scale": (2, 1.2, 2)},
    "fence": {"model": 'cube', "color": color.rgb(101, 67, 33), "scale": (4, 1.5, 0.2)},
    "bench": {"model": 'cube', "color": color.rgb(80, 50, 20), "scale": (2.5, 0.8, 1)},
    "lamp_post": {"model": 'cylinder', "color": color.dark_gray, "scale": (0.3, 5, 0.3)},
    "bush": {"model": 'sphere', "color": color.rgb(0, 100, 0), "scale": (2.5, 2, 2.5)}
}

class HidingSpot(Entity):
    def __init__(self, position, type_name):
        props = SPOT_PROPS.get(type_name, {"model": 'cube', "color": color.white, "scale": (1, 1, 1)})
        super().__init__(
            position=position,
            collider='box',
            model=props['model'],
            color=props['color'],
            scale=props['scale']
        )
        self.type_name = type_name
        if type_name == "tree":
            Entity(parent=self, model='cube', color=color.green, scale=(3, 0.5, 3), y=0.5)
        elif type_name == "lamp_post":
            Entity(parent=self, model='cube', color=color.yellow, scale=(2, 0.5, 2), y=0.5)

class Network:
    def __init__(self, host, port):
        self.client = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        self.host = host
        self.port = port
        self.addr = (self.host, self.port)
        self.initial_data = self.connect()

    def connect(self):
        try:
            self.client.connect(self.addr)
            return pickle.loads(self.client.recv(8192))
        except Exception as e:
            print(f"Connection error: {e}")
            return None

    def send(self, data):
        try:
            self.client.send(pickle.dumps(data))
            return pickle.loads(self.client.recv(8192))
        except socket.error as e:
            print(f"Network error: {e}")
            return None

class NetworkPlayer(Entity):
    def __init__(self, player_id, is_seeker=False, skin_id=0, **kwargs):
        super().__init__(**kwargs)
        self.player_id = player_id
        self.is_seeker = is_seeker
        self.skin_id = skin_id
        self.found = False
        self.hiding_type = None
        self.last_pos = self.position
        self.footprint_timer = 0
        
        self.visual = Entity(parent=self, model='cube', scale=(1, 2, 1), texture='white_cube')
        self.color = color.red if self.is_seeker else SKIN_COLORS[self.skin_id % len(SKIN_COLORS)]
        self.visual.color = self.color

        # Eyes
        self.eyes = [
            Entity(parent=self.visual, model='cube', color=color.black, scale=(0.2, 0.1, 0.1), position=(0.2, 0.3, 0.5)),
            Entity(parent=self.visual, model='cube', color=color.black, scale=(0.2, 0.1, 0.1), position=(-0.2, 0.3, 0.5))
        ]

    def update(self):
        # Spawn footprints if moving
        if not self.found and not self.hiding_type:
            dist = distance(self.position, self.last_pos)
            if dist > 0.01:
                self.footprint_timer += time.dt
                if self.footprint_timer > 0.3:
                    Footprint(position=self.position, color=self.visual.color)
                    self.footprint_timer = 0
            self.last_pos = self.position

    def update_state(self, data):
        self.is_seeker = data.get('is_seeker', False)
        self.found = data.get('found', False)
        self.skin_id = data.get('skin_id', 0)
        new_hiding_type = data.get('hiding_type')
        is_hidden = data.get('hidden', False)

        if self.found:
            self.visual.color = color.gray
            self.visual.alpha = 0.6
        else:
            self.visual.color = color.red if self.is_seeker else SKIN_COLORS[self.skin_id % len(SKIN_COLORS)]
            self.visual.alpha = 1

        # Handle Prop Hunt transformation
        if is_hidden and new_hiding_type in SPOT_PROPS:
            if self.hiding_type != new_hiding_type:
                self.hiding_type = new_hiding_type
                props = SPOT_PROPS[new_hiding_type]
                self.visual.model = props['model']
                self.visual.scale = props['scale']
                self.visual.color = props['color']
                for eye in self.eyes: eye.enabled = False
        elif not is_hidden and self.hiding_type is not None:
            self.hiding_type = None
            self.visual.model = 'cube'
            self.visual.scale = (1, 2, 1)
            for eye in self.eyes: eye.enabled = True

        self.position = data['pos']
        self.rotation = data['rot']
        self.visible = True # Always visible for seeker now, but with prop model

class AIPlayer(Entity):
    def __init__(self, **kwargs):
        super().__init__(
            model='cube',
            color=color.black,
            scale=(1.2, 2.2, 1.2),
            texture='white_cube',
            **kwargs
        )
        Entity(parent=self, model='cube', color=color.red, scale=(1.1, 1.1, 1.1), alpha=0.3)
        Entity(parent=self, model='cube', color=color.red, scale=(0.3, 0.2, 0.1), position=(0.2, 0.5, 0.5))
        Entity(parent=self, model='cube', color=color.red, scale=(0.3, 0.2, 0.1), position=(-0.2, 0.5, 0.5))

class Coin(Entity):
    def __init__(self, coin_id, position):
        super().__init__(
            model='sphere',
            color=color.gold,
            scale=(0.5, 0.5, 0.5),
            position=position,
            collider='sphere'
        )
        self.coin_id = coin_id
        self.texture = 'white_cube'
        
    def update(self):
        self.rotation_y += 100 * time.dt

class Footprint(Entity):
    def __init__(self, position, color):
        super().__init__(
            model='circle',
            color=color,
            scale=(0.3, 0.3),
            position=position,
            rotation_x=90,
            y=0.05,
            alpha=0.6
        )
        self.fade_out(duration=3)
        destroy(self, delay=3)

class Player3D(FirstPersonController):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.hidden = False
        self.hiding_spot = None
        self.hand_callback = None
        self.gesture = "IDLE"
        self.speed = 8
        self.cursor.visible = False
        self.is_seeker = False
        self.found = False
        self.tag_to_send = None
        self.coin_to_collect = None
        self.coins = 0
        self.skin_id = 0
        self.change_skin_request = False
        self.hiding_type = None
        self.footprint_timer = 0
        
    def update(self):
        super().update()
        
        if self.hand_callback:
            data = self.hand_callback()
            if data:
                self.gesture = data.get("gesture", "IDLE")
                if self.gesture == "HIDE":
                    self.try_hide()
                elif self.gesture == "MOVE":
                    if self.hidden:
                        self.unhide()
                    self.position += self.forward * time.dt * self.speed
                elif self.gesture == "SEEK":
                    if self.hidden:
                        self.unhide()
        
        if held_keys['h']:
            self.try_hide()
            
        # Spawning footprints
        if not self.hidden and not self.found and self.grounded and (held_keys['w'] or held_keys['a'] or held_keys['s'] or held_keys['d'] or self.gesture == "MOVE"):
            self.footprint_timer += time.dt
            if self.footprint_timer > 0.3:
                Footprint(position=self.position, color=self.color)
                self.footprint_timer = 0

        self.check_for_coins()

    def check_for_coins(self):
        if self.found or self.is_seeker:
            return
        hit_info = raycast(self.camera_pivot.world_position, self.camera_pivot.forward, distance=3, ignore=(self,))
        if hit_info.hit and isinstance(hit_info.entity, Coin) and hit_info.entity.enabled:
            self.coin_to_collect = hit_info.entity.coin_id
            hit_info.entity.enabled = False
            
    def input(self, key):
        super().input(key)
        if self.is_seeker and key == 'e':
            self.tag()
        if key == 'v' and not self.is_seeker:
            self.change_skin_request = True

    def tag(self):
        hit_info = raycast(self.camera_pivot.world_position, self.camera_pivot.forward, distance=5, ignore=(self,))
        if hit_info.hit and isinstance(hit_info.entity, NetworkPlayer):
            self.tag_to_send = hit_info.entity.player_id

    def try_hide(self):
        if self.hidden or self.found or self.is_seeker:
            return
        hit_info = raycast(self.camera_pivot.world_position, self.camera_pivot.forward, distance=4, ignore=(self,))
        if hit_info.hit and isinstance(hit_info.entity, HidingSpot):
            self.hidden = True
            self.hiding_spot = hit_info.entity
            self.hiding_type = hit_info.entity.type_name
            self.original_position = self.position
            self.position = hit_info.entity.position
            self.speed = 0
            self.gravity = 0
            Text(text="HIDDEN!", scale=2, origin=(0,0), color=color.green, duration=1)
            
    def unhide(self):
        self.hidden = False
        self.hiding_spot = None
        self.hiding_type = None
        self.speed = 8
        self.gravity = 1

class Game:
    def __init__(self, host='127.0.0.1', port=5555):
        global app
        app = Ursina()
        window.title = "Hide & Seek Pro"
        window.borderless = False
        window.fullscreen = False
        
        self.network = Network(host, port)
        if not self.network.initial_data:
            print("Could not connect to server.")
            application.quit()
            return
            
        self.player_id = self.network.initial_data['player_id']
        self.map_data = self.network.initial_data['map_data']
        self.initial_coins = self.network.initial_data.get('coins', [])
        
        self.other_players = {}
        self.coins_entities = {}
        self.ai_seeker_entity = None

        Sky()
        # Better Lighting
        self.light = DirectionalLight()
        self.light.look_at(Vec3(1, -1, 1))
        AmbientLight(color=color.rgba(100, 100, 100, 0.1))

        Entity(model='plane', scale=(100, 1, 100), color=color.rgb(34, 139, 34), texture='grass', collider='box')
        
        wall_color = color.rgb(100, 100, 100)
        Entity(model='cube', scale=(100, 10, 1), position=(0, 5, 50), color=wall_color, collider='box', texture='brick')
        Entity(model='cube', scale=(100, 10, 1), position=(0, 5, -50), color=wall_color, collider='box', texture='brick')
        Entity(model='cube', scale=(1, 10, 100), position=(50, 5, 0), color=wall_color, collider='box', texture='brick')
        Entity(model='cube', scale=(1, 10, 100), position=(-50, 5, 0), color=wall_color, collider='box', texture='brick')
        
        self.spots = []
        for spot_data in self.map_data:
            self.spots.append(HidingSpot(position=spot_data['pos'], type_name=spot_data['type']))
            
        for coin_data in self.initial_coins:
            if not coin_data['collected']:
                self.coins_entities[coin_data['id']] = Coin(coin_id=coin_data['id'], position=coin_data['pos'])

        self.player = Player3D(position=(0, 2, 0))
        
        # UI Setup
        self.setup_ui()

        # Network Thread
        self.network_thread = threading.Thread(target=self.update_network, daemon=True)
        self.network_thread.start()

    def setup_ui(self):
        # Top Bar
        self.top_bar = Entity(parent=camera.ui, model='quad', scale=(2, 0.1), position=(0, 0.45), color=color.black66)
        self.coin_text = Text(text="COINS: 0", position=(0.6, 0.47), scale=1.5, color=color.gold)
        self.points_text = Text(text="POINTS: 0", position=(0.6, 0.43), scale=1.2, color=color.white)
        self.round_text = Text(text="ROUND 1", position=(-0.1, 0.47), scale=1.5, color=color.cyan)
        self.game_state_text = Text(text="WAITING...", origin=(0, -4), scale=2, color=color.white)
        
        # Mini-map Container
        self.minimap = Entity(parent=camera.ui, model='quad', scale=(0.25, 0.25), position=(0.75, 0.25), color=color.black33)
        self.player_dot = Entity(parent=self.minimap, model='circle', scale=(0.05, 0.05), color=color.yellow)
        
        # Mobile-style Joystick Visual
        self.joystick_base = Entity(parent=camera.ui, model='circle', scale=(0.2, 0.2), position=(-0.7, -0.3), color=color.black33)
        self.joystick_knob = Entity(parent=self.joystick_base, model='circle', scale=(0.5, 0.5), color=color.white33)

        # Hide Button (Visual for Mobile feel)
        self.hide_btn = Button(text='HIDE', scale=(0.15, 0.07), position=(0.7, -0.35), color=color.green, pressed_color=color.lime)
        self.hide_btn.on_click = self.player.try_hide

    def update(self):
        # Update mini-map player dot
        self.player_dot.x = self.player.x / 100 * 2
        self.player_dot.y = self.player.z / 100 * 2

        # Update Joystick Visual
        move_dir = Vec2(held_keys['d'] - held_keys['a'], held_keys['w'] - held_keys['s']).normalized()
        self.joystick_knob.position = move_dir * 0.3

    def update_network(self):
        while True:
            player_data = {
                'pos': self.player.position,
                'rot': self.player.rotation,
                'hidden': self.player.hidden,
                'hiding_type': self.player.hiding_type,
                'tag_attempt': self.player.tag_to_send,
                'coin_collect': self.player.coin_to_collect,
                'change_skin': self.player.change_skin_request
            }
            self.player.tag_to_send = None
            self.player.coin_to_collect = None
            self.player.change_skin_request = False
            
            game_data = self.network.send(player_data)
            
            if game_data:
                # Update coins
                server_coins = game_data.get('coins', [])
                for coin_data in server_coins:
                    cid = coin_data['id']
                    if coin_data['collected'] and cid in self.coins_entities:
                        destroy(self.coins_entities[cid])
                        del self.coins_entities[cid]
                    elif not coin_data['collected'] and cid not in self.coins_entities:
                        self.coins_entities[cid] = Coin(coin_id=cid, position=coin_data['pos'])

                # Update AI Seeker
                ai_data = game_data.get('ai_seeker')
                if ai_data and ai_data['enabled']:
                    if not self.ai_seeker_entity:
                        self.ai_seeker_entity = AIPlayer(position=ai_data['pos'])
                    else:
                        self.ai_seeker_entity.position = ai_data['pos']
                elif self.ai_seeker_entity:
                    destroy(self.ai_seeker_entity)
                    self.ai_seeker_entity = None

                # Update Players
                p_id_list = list(game_data['players'].keys())
                for pid, pdata in game_data['players'].items():
                    if pid == self.player_id:
                        self.player.is_seeker = pdata.get('is_seeker', False)
                        self.player.found = pdata.get('found', False)
                        self.player.coins = pdata.get('coins', 0)
                        self.player.skin_id = pdata.get('skin_id', 0)
                        
                        if self.player.found:
                            self.player.color = color.gray
                        elif self.player.is_seeker:
                            self.player.color = color.orange
                        else:
                            self.player.color = SKIN_COLORS[self.player.skin_id % len(SKIN_COLORS)]
                        continue
                    
                    if pid not in self.other_players:
                        self.other_players[pid] = NetworkPlayer(player_id=pid, position=pdata['pos'], is_seeker=pdata.get('is_seeker', False))
                    self.other_players[pid].update_state(pdata)

                for pid in list(self.other_players.keys()):
                    if pid not in p_id_list:
                        destroy(self.other_players[pid])
                        del self.other_players[pid]
                
                # UI Update
                state = game_data['game_state']
                time_val = game_data['time']
                round_num = game_data.get('round', 1)
                points = game_data['players'][self.player_id].get('points', 0)
                
                invoke(self.update_ui_text, state, time_val, round_num, points, delay=0)

            time.sleep(1/30)

    def update_ui_text(self, state, time_val, round_num, points):
        self.coin_text.text = f"COINS: {self.player.coins}"
        self.points_text.text = f"POINTS: {points}"
        self.round_text.text = f"ROUND {round_num}"
        
        if state == "WAITING":
            self.game_state_text.text = "WAITING FOR PLAYERS..."
        elif state == "COUNTDOWN":
            self.game_state_text.text = f"STARTING IN: {int(time_val)}"
        elif state == "PLAYING":
            self.game_state_text.text = f"TIME: {int(time_val)}"
        elif state == "FINISHED":
            self.game_state_text.text = "GAME OVER!"

    def run(self):
        app.run()

    def run_with_hand_tracking(self, callback):
        self.player.hand_callback = callback
        app.run()
