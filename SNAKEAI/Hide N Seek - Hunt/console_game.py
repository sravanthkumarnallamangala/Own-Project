#!/usr/bin/env python3
"""
Hide N Seek - Hunt | Console/Terminal Version
Demonstrating game logic with text output
"""

import random
import math
import time
from typing import List, Tuple

class ConsoleSeekerAI:
    """AI opponent that patrols and chases the player."""
    def __init__(self, x: int, y: int, name: str = "Seeker"):
        self.x = x
        self.y = y
        self.name = name
        self.target_x = x
        self.target_y = y
        self.vision_radius = 20
        self.speed = 2
        self.alerted = False
        self.patrol_counter = 0

    def update(self, player_x: int, player_y: int, bounds: Tuple[int, int], hidden: bool):
        """Update seeker AI."""
        dist_to_player = math.sqrt((self.x - player_x) ** 2 + (self.y - player_y) ** 2)
        
        # If player is visible and close, chase
        if dist_to_player <= self.vision_radius and not hidden:
            self.target_x = player_x
            self.target_y = player_y
            self.alerted = True
            self.speed = 3
        else:
            # Patrol mode: wander randomly
            if self.patrol_counter <= 0:
                self.target_x = random.randint(0, bounds[0])
                self.target_y = random.randint(0, bounds[1])
                self.patrol_counter = random.randint(5, 15)
            self.alerted = False
            self.speed = 1
            self.patrol_counter -= 1

        # Move toward target
        dx = self.target_x - self.x
        dy = self.target_y - self.y
        dist = math.sqrt(dx**2 + dy**2)
        if dist > 0.1:
            self.x += (dx / dist) * self.speed
            self.y += (dy / dist) * self.speed

    def distance_to(self, x: int, y: int) -> float:
        """Calculate distance to a point."""
        return math.sqrt((self.x - x) ** 2 + (self.y - y) ** 2)

    def __str__(self):
        status = "🔴 ALERTED" if self.alerted else "⚪ Patrol"
        return f"{self.name} [{status}] at ({self.x:.1f}, {self.y:.1f})"


class ConsoleHidingSpot:
    """A location where the player can hide."""
    def __init__(self, x: int, y: int, r: float, name: str = "Spot"):
        self.x = x
        self.y = y
        self.radius = r
        self.name = name

    def contains(self, px: int, py: int) -> bool:
        """Check if point is inside this hiding spot."""
        return math.sqrt((px - self.x) ** 2 + (py - self.y) ** 2) <= self.radius

    def distance_to(self, x: int, y: int) -> float:
        return math.sqrt((self.x - x) ** 2 + (self.y - y) ** 2)


class HideSeekConsoleGame:
    """Console version of Hide N Seek game."""
    
    def __init__(self):
        self.width = 80
        self.height = 20
        self.player_x = 10.0
        self.player_y = 10.0
        self.hidden = False
        self.caught = False
        self.mode = None
        self.time_left = 30  # 30 seconds for console demo
        self.score = 0
        self.turn = 0
        
        # AI Seekers
        self.seekers = [
            ConsoleSeekerAI(70, 5, "Seeker 1"),
            ConsoleSeekerAI(70, 15, "Seeker 2"),
        ]
        
        # Hiding spots
        self.hiding_spots = [
            ConsoleHidingSpot(40, 10, 5, "🏕️ Tent"),
            ConsoleHidingSpot(20, 5, 4, "📦 Box"),
            ConsoleHidingSpot(50, 15, 6, "🌲 Tree"),
        ]
        
        # Seek mode
        self.hidden_players = []
        self.found_count = 0

    def show_menu(self):
        """Display main menu."""
        print("\n" + "="*60)
        print("🎮  HIDE N SEEK - HUNT  🎮")
        print("="*60)
        print("\n[1] HIDE MODE - Evade seekers, hide in spots, survive!")
        print("[2] SEEK MODE - Find all hidden opponents!")
        print("[3] EXIT\n")
        choice = input("Choose mode (1-3): ").strip()
        return choice

    def start_hide_mode(self):
        """Start HIDE mode gameplay."""
        self.mode = 'hide'
        self.player_x = 10.0
        self.player_y = 10.0
        self.hidden = False
        self.caught = False
        self.time_left = 30
        self.score = 0
        self.turn = 0
        
        print("\n" + "="*60)
        print("🏃 HIDE MODE STARTED!")
        print("="*60)
        print("Survive for 30 seconds without being caught!")
        print("Commands: w/a/s/d (move), h (hide in spot)")
        print("="*60 + "\n")
        
        self.play_hide_mode()

    def start_seek_mode(self):
        """Start SEEK mode gameplay."""
        self.mode = 'seek'
        self.time_left = 30
        self.score = 0
        self.turn = 0
        
        # Place hidden players in random spots
        self.hidden_players = []
        spots_sample = random.sample(self.hiding_spots, 2)
        for spot in spots_sample:
            self.hidden_players.append({'spot': spot, 'found': False})
        
        print("\n" + "="*60)
        print("🔍 SEEK MODE STARTED!")
        print("="*60)
        print(f"Find {len(self.hidden_players)} hidden opponents in 30 seconds!")
        print("Commands: w/a/s/d (move), e (examine spot)")
        print("="*60 + "\n")
        
        self.play_seek_mode()

    def play_hide_mode(self):
        """Main HIDE mode game loop."""
        while self.time_left > 0 and not self.caught:
            self.render_hide()
            
            # Player input
            cmd = input("Command (w/a/s/d/h/q): ").strip().lower()
            
            if cmd == 'q':
                return
            elif cmd == 'w':
                self.player_y = max(0, self.player_y - 2)
            elif cmd == 's':
                self.player_y = min(self.height, self.player_y + 2)
            elif cmd == 'a':
                self.player_x = max(0, self.player_x - 2)
            elif cmd == 'd':
                self.player_x = min(self.width, self.player_x + 2)
            elif cmd == 'h':
                # Try to hide in a nearby spot
                for spot in self.hiding_spots:
                    if spot.contains(int(self.player_x), int(self.player_y)):
                        self.hidden = True
                        print(f"✅ HIDDEN in {spot.name}!")
                        break
                else:
                    print("❌ Not in a hiding spot!")
                continue
            
            # Check if still in hiding spot
            self.hidden = any(spot.contains(int(self.player_x), int(self.player_y)) for spot in self.hiding_spots)
            
            # Update AI
            for seeker in self.seekers:
                seeker.update(int(self.player_x), int(self.player_y), (self.width, self.height), self.hidden)
            
            # Check if caught
            for seeker in self.seekers:
                if seeker.distance_to(self.player_x, self.player_y) < 3:
                    self.caught = True
                    break
            
            # Decrement time
            self.time_left -= 1
            self.score = 30 - self.time_left
            self.turn += 1
        
        # Game over
        if self.caught:
            print("\n❌ CAUGHT! Game Over!")
        else:
            print(f"\n✅ SURVIVED! Final Score: {self.score}")

    def play_seek_mode(self):
        """Main SEEK mode game loop."""
        while self.time_left > 0 and self.found_count < len(self.hidden_players):
            self.render_seek()
            
            # Player input
            cmd = input("Command (w/a/s/d/e/q): ").strip().lower()
            
            if cmd == 'q':
                return
            elif cmd == 'w':
                self.player_y = max(0, self.player_y - 2)
            elif cmd == 's':
                self.player_y = min(self.height, self.player_y + 2)
            elif cmd == 'a':
                self.player_x = max(0, self.player_x - 2)
            elif cmd == 'd':
                self.player_x = min(self.width, self.player_x + 2)
            elif cmd == 'e':
                # Examine nearby spot
                for hp in self.hidden_players:
                    spot = hp['spot']
                    if spot.distance_to(int(self.player_x), int(self.player_y)) < 8:
                        if not hp['found']:
                            hp['found'] = True
                            self.found_count += 1
                            print(f"✅ FOUND hidden player in {spot.name}!")
                            self.score += 10
                        break
                else:
                    print("❌ No one nearby to find!")
                continue
            
            self.time_left -= 1
            self.turn += 1
        
        # Game over
        if self.found_count == len(self.hidden_players):
            print(f"\n✅ FOUND ALL! Final Score: {self.found_count * 10 + self.time_left}")
        else:
            print(f"\n❌ Time up! Found {self.found_count}/{len(self.hidden_players)}")

    def render_hide(self):
        """Render HIDE mode game state."""
        print("\n" + "="*60)
        print(f"HIDE MODE | Time: {self.time_left}s | Score: {self.score} | {'HIDDEN ✅' if self.hidden else 'EXPOSED ❌'}")
        print("="*60)
        print(f"Player at ({self.player_x:.0f}, {self.player_y:.0f})")
        print("\nSeekers:")
        for seeker in self.seekers:
            dist = seeker.distance_to(self.player_x, self.player_y)
            print(f"  {seeker} | Distance: {dist:.1f}")
        print("\nHiding Spots:")
        for spot in self.hiding_spots:
            dist = spot.distance_to(int(self.player_x), int(self.player_y))
            print(f"  {spot.name} at ({spot.x}, {spot.y}) | Distance: {dist:.1f}")

    def render_seek(self):
        """Render SEEK mode game state."""
        print("\n" + "="*60)
        print(f"SEEK MODE | Time: {self.time_left}s | Found: {self.found_count}/{len(self.hidden_players)} | Score: {self.score}")
        print("="*60)
        print(f"You at ({self.player_x:.0f}, {self.player_y:.0f})")
        print("\nLocations to Search:")
        for i, spot in enumerate(self.hiding_spots, 1):
            dist = spot.distance_to(int(self.player_x), int(self.player_y))
            found_here = any(hp['spot'] == spot and hp['found'] for hp in self.hidden_players)
            status = "✅ FOUND" if found_here else "🔍 Hidden"
            occupied = any(hp['spot'] == spot for hp in self.hidden_players)
            if occupied:
                print(f"  [{i}] {spot.name} at ({spot.x}, {spot.y}) | Distance: {dist:.1f} | {status}")

    def run(self):
        """Main game loop."""
        while True:
            choice = self.show_menu()
            
            if choice == '1':
                self.start_hide_mode()
            elif choice == '2':
                self.start_seek_mode()
            elif choice == '3':
                print("\n👋 Thanks for playing!")
                break
            else:
                print("❌ Invalid choice!")


def main():
    """Entry point."""
    print("\n")
    print("  ███╗   ███╗██╗   ██╗███████╗██╗      ██╗███████╗██╗   ██╗██████╗ ███████╗")
    print("  ████╗ ████║██║   ██║╚════██║██║      ██║██╚════╝██║   ██║██╔══██╗██╚════╝")
    print("  ██╔████╔██║██║   ██║    ██╔╝██║      ██║█████╗  ██║   ██║██║  ██║█████╗  ")
    print("  ██║╚██╔╝██║██║   ██║   ██╔╝ ██║      ██║██╚══╝  ██║   ██║██║  ██║██╚══╝  ")
    print("  ██║ ╚═╝ ██║╚██████╔╝███████╗███████╗██║███████╗╚██████╔╝██████╔╝███████╗")
    print("  ╚═╝     ╚═╝ ╚═════╝ ╚══════╝╚══════╝╚═╝╚══════╝ ╚═════╝ ╚═════╝ ╚══════╝")
    print("\n")
    
    game = HideSeekConsoleGame()
    game.run()


if __name__ == "__main__":
    main()
