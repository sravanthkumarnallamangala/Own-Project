"""
Hide & Seek 3D - Game Server
Manages game state and client connections.
"""

import socket
import threading
import pickle
import random
import time

class GameServer:
    def __init__(self, host='0.0.0.0', port=5555):
        self.host = host
        self.port = port
        self.server_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        self.server_socket.bind((self.host, self.port))
        
        self.clients = {} # conn: player_id
        self.players_data = {} # player_id: data
        self.player_id_counter = 0
        
        # Game state
        self.map_data = self.generate_map()
        self.coins = self.generate_coins()
        self.game_state = "WAITING" # WAITING, COUNTDOWN, PLAYING, FINISHED
        self.seeker_id = None
        self.winner = None
        self.countdown = 10
        self.game_time = 120 # 2 minutes
        self.hiders_remaining = 0
        self.game_end_time = 0
        self.ai_seeker_pos = [0, 2, 0]
        self.ai_seeker_enabled = False
        self.round_number = 1
        
        print(f"Server started on {self.host}:{self.port}")

    def generate_map(self):
        spots = []
        random.seed(123) 
        for i in range(60): 
            x = random.randint(-45, 45)
            z = random.randint(-45, 45)
            type_name = random.choice(["box", "barrel", "tree", "rock", "fence", "bench", "lamp_post", "bush"])
            spots.append({'pos': (x, 1, z), 'type': type_name})
        return spots

    def generate_coins(self):
        coins = []
        for i in range(30):
            x = random.randint(-45, 45)
            z = random.randint(-45, 45)
            coins.append({'id': i, 'pos': (x, 1, z), 'collected': False})
        return coins

    def client_thread(self, conn, player_id):
        initial_data = {
            'player_id': player_id,
            'map_data': self.map_data,
            'coins': self.coins
        }
        conn.sendall(pickle.dumps(initial_data))
        
        while True:
            try:
                data = conn.recv(4096)
                if not data:
                    break
                
                client_data = pickle.loads(data)
                
                # Handle tag attempts from seeker
                if 'tag_attempt' in client_data and client_data['tag_attempt'] is not None:
                    self.handle_tag_attempt(player_id, client_data['tag_attempt'])
                
                # Handle coin collection
                if 'coin_collect' in client_data and client_data['coin_collect'] is not None:
                    self.handle_coin_collect(player_id, client_data['coin_collect'])
                
                # Handle skin change
                if client_data.get('change_skin'):
                    self.handle_skin_change(player_id)
                
                # Update player data
                self.players_data[player_id].update(client_data)
                
                reply = {
                    'players': self.players_data,
                    'game_state': self.game_state,
                    'seeker_id': self.seeker_id,
                    'time': self.countdown if self.game_state == "COUNTDOWN" else self.game_time,
                    'winner': self.winner,
                    'coins': self.coins,
                    'ai_seeker': {'pos': self.ai_seeker_pos, 'enabled': self.ai_seeker_enabled},
                    'round': self.round_number
                }
                conn.sendall(pickle.dumps(reply))
                
            except (ConnectionResetError, EOFError, pickle.UnpicklingError):
                break
        
        print(f"Client {player_id} disconnected.")
        if player_id in self.players_data:
            del self.players_data[player_id]
        if conn in self.clients:
            del self.clients[conn]
        conn.close()

    def handle_tag_attempt(self, seeker_id, tagged_id):
        if self.game_state != "PLAYING" or seeker_id != self.seeker_id:
            return

        if tagged_id in self.players_data and not self.players_data[tagged_id]['is_seeker'] and not self.players_data[tagged_id].get('found', False):
            seeker_pos = self.players_data[seeker_id]['pos']
            hider_pos = self.players_data[tagged_id]['pos']
            
            dist = ((seeker_pos[0] - hider_pos[0])**2 + 
                    (seeker_pos[1] - hider_pos[1])**2 + 
                    (seeker_pos[2] - hider_pos[2])**2)**0.5

            if dist < 5: 
                self.players_data[tagged_id]['found'] = True
                self.hiders_remaining -= 1
                self.players_data[seeker_id]['points'] = self.players_data[seeker_id].get('points', 0) + 50
                print(f"Player {seeker_id} found player {tagged_id}.")

    def handle_coin_collect(self, player_id, coin_id):
        if self.game_state != "PLAYING" or self.players_data[player_id].get('found', False):
            return
            
        if 0 <= coin_id < len(self.coins) and not self.coins[coin_id]['collected']:
            p_pos = self.players_data[player_id]['pos']
            c_pos = self.coins[coin_id]['pos']
            
            dist = ((p_pos[0] - c_pos[0])**2 + 
                    (p_pos[1] - c_pos[1])**2 + 
                    (p_pos[2] - c_pos[2])**2)**0.5
            
            if dist < 3:
                self.coins[coin_id]['collected'] = True
                self.players_data[player_id]['coins'] = self.players_data[player_id].get('coins', 0) + 1
                self.players_data[player_id]['points'] = self.players_data[player_id].get('points', 0) + 10
                print(f"Player {player_id} collected coin {coin_id}.")

    def handle_skin_change(self, player_id):
        if self.players_data[player_id].get('coins', 0) >= 5:
            self.players_data[player_id]['coins'] -= 5
            current_skin = self.players_data[player_id].get('skin_id', 0)
            self.players_data[player_id]['skin_id'] = (current_skin + 1) % 5

    def reset_game(self):
        self.game_state = "WAITING"
        self.seeker_id = None
        self.winner = None
        self.coins = self.generate_coins() 
        for pid in self.players_data:
            self.players_data[pid]['is_seeker'] = False
            self.players_data[pid]['found'] = False
        print("Game reset.")

    def update_ai_seeker(self):
        target = None
        min_dist = float('inf')
        
        for pid, pdata in self.players_data.items():
            if not pdata.get('is_seeker') and not pdata.get('found') and not pdata.get('hidden'):
                dist = ((self.ai_seeker_pos[0] - pdata['pos'][0])**2 + 
                        (self.ai_seeker_pos[2] - pdata['pos'][2])**2)**0.5
                if dist < min_dist:
                    min_dist = dist
                    target = pdata['pos']
        
        if target:
            dir_x = target[0] - self.ai_seeker_pos[0]
            dir_z = target[2] - self.ai_seeker_pos[2]
            mag = (dir_x**2 + dir_z**2)**0.5
            if mag > 0:
                self.ai_seeker_pos[0] += (dir_x / mag) * 0.5 
                self.ai_seeker_pos[2] += (dir_z / mag) * 0.5
                
            if mag < 2:
                for pid, pdata in self.players_data.items():
                    if not pdata.get('is_seeker') and not pdata.get('found'):
                        dist = ((self.ai_seeker_pos[0] - pdata['pos'][0])**2 + 
                                (self.ai_seeker_pos[2] - pdata['pos'][2])**2)**0.5
                        if dist < 2:
                            pdata['found'] = True
                            self.hiders_remaining -= 1
                            print(f"AI found player {pid}!")

    def game_logic_thread(self):
        while True:
            if self.game_state == "WAITING" and len(self.players_data) >= 1: # Start even with 1 player for AI testing
                self.game_state = "COUNTDOWN"
                self.countdown = 10
                player_ids = list(self.players_data.keys())
                self.seeker_id = random.choice(player_ids)
                self.hiders_remaining = len(player_ids) - 1
                if len(player_ids) == 1:
                    self.hiders_remaining = 1
                    self.players_data[player_ids[0]]['is_seeker'] = False # Player is hider
                    self.seeker_id = "AI"
                else:
                    for pid in player_ids:
                        self.players_data[pid]['is_seeker'] = (pid == self.seeker_id)
                print("Game starting!")
            
            if self.game_state == "COUNTDOWN":
                if self.countdown > 0:
                    time.sleep(1)
                    self.countdown -= 1
                else:
                    self.game_state = "PLAYING"
                    self.game_time = 120
            
            if self.game_state == "PLAYING":
                if self.seeker_id == "AI" or len(self.players_data) < 2:
                    self.ai_seeker_enabled = True
                    self.update_ai_seeker()
                else:
                    self.ai_seeker_enabled = False

                if self.hiders_remaining <= 0:
                    self.game_state = "FINISHED"
                    self.winner = "SEEKER"
                    self.game_end_time = time.time() + 5 
                    self.round_number += 1
                elif self.game_time > 0:
                    time.sleep(1)
                    self.game_time -= 1
                else:
                    self.game_state = "FINISHED"
                    self.winner = "HIDERS"
                    self.game_end_time = time.time() + 5 
                    self.round_number += 1
                    for pid, pdata in self.players_data.items():
                        if not pdata.get('is_seeker') and not pdata.get('found'):
                            pdata['points'] = pdata.get('points', 0) + 100
            
            if self.game_state == "FINISHED" and time.time() > self.game_end_time:
                self.reset_game()
            
            time.sleep(0.1)

    def run(self):
        self.server_socket.listen()
        threading.Thread(target=self.game_logic_thread, daemon=True).start()
        
        while True:
            conn, addr = self.server_socket.accept()
            print(f"Connected to: {addr}")
            
            player_id = self.player_id_counter
            self.player_id_counter += 1
            
            self.clients[conn] = player_id
            self.players_data[player_id] = {
                'pos': (random.randint(-5, 5), 2, random.randint(-5, 5)), 
                'rot': (0, 0, 0), 
                'hidden': False, 
                'hiding_type': None,
                'is_seeker': False, 
                'found': False,
                'coins': 0,
                'points': 0,
                'skin_id': 0
            }
            
            thread = threading.Thread(target=self.client_thread, args=(conn, player_id))
            thread.start()

if __name__ == "__main__":
    server = GameServer()
    server.run()
