#!/usr/bin/env python3
"""
Hide & Seek Games - Main Game Launcher
Choose between different game versions and play styles
"""

import os
import sys
import subprocess
import time

def clear_screen():
    """Clear console screen"""
    os.system('cls' if os.name == 'nt' else 'clear')

def display_menu():
    """Display main game menu"""
    clear_screen()
    print("="*70)
    print(" 🎮 HIDE & SEEK GAMES - COMPLETE LAUNCHER 🎮")
    print("="*70)
    print("\n✨ SELECT YOUR GAME:\n")
    print("  ⭐ SUPER ULTIMATE (ALL FEATURES) ⭐")
    print("     - Flying/Gravity maps (zero-g gameplay)")
    print("     - 20+ hiding spot types + animations")
    print("     - 3 game modes (Classic, Flying, Speed)")
    print("     - Scoring/Rewards system")
    print("     - Full animation system (walk, jump, dance)")
    print("     - Hand gesture control")
    print()
    print("  🎮 ULTIMATE GAME (Reference Game Features)")
    print("     - Hiders transform into map objects")
    print("     - Seekers shoot to find hiders")
    print("     - Multiple maps (Industrial, Forest, City)")
    print("     - Escape zones and survival timer")
    print()
    print("  1️⃣  ANIMATED VOXEL GAME (Blockman Style)")
    print("     - Pixelated/voxel blocky characters")
    print("     - Smooth walking, hiding, and shooting animations")
    print("     - Animated character transformations")
    print()
    print("  2️⃣  REALISTIC GAME (Human Characters)")
    print("     - Realistic human character models")
    print("     - Eyes, hands, feet, proper proportions")
    print("     - Realistic buildings and trees")
    print()
    print("  3️⃣  PUBG-STYLE GAME (Detailed Environments)")
    print("     - Buildings with multiple rooms")
    print("     - Houses, bedrooms, kitchens")
    print("     - Dense forests, vehicles, escape zones")
    print()
    print("  4️⃣  ENHANCED GAME (Classic Hide & Seek)")
    print("     - Multiple maps")
    print("     - Projectile shooting mechanics")
    print("     - AI seeker opponent")
    print()
    print("  0️⃣  EXIT")
    print()
    print("="*70)
    print()

def run_game(game_path, game_name):
    """Run a game launcher script"""
    print(f"\n🎮 Starting {game_name}...")
    print("="*70)
    
    try:
        result = subprocess.run(
            [sys.executable, game_path],
            cwd=os.path.dirname(game_path),
            capture_output=False
        )
        if result.returncode != 0:
            print(f"\n⚠️ Game exited with code {result.returncode}")
        else:
            print(f"\n✓ Game closed successfully")
    except Exception as e:
        print(f"\n❌ Error running game: {e}")
    
    input("\nPress ENTER to return to menu...")

def main():
    """Main launcher loop"""
    while True:
        display_menu()
        
        choice = input("Select game (0-4, 's' for SUPER, 'u' for Ultimate): ").strip().lower()
        
        if choice == "s":
            game_path = "C:\\Users\\Welcome\\Desktop\\SNAKEAI\\HidenSick-SK\\run_super_ultimate_game.py"
            if os.path.exists(game_path):
                run_game(game_path, "SUPER ULTIMATE HIDE & SEEK")
            else:
                print(f"\n❌ Game not found: {game_path}")
                input("\nPress ENTER to return to menu...")
        
        elif choice == "u":
            game_path = "C:\\Users\\Welcome\\Desktop\\SNAKEAI\\HidenSick-SK\\run_ultimate_game.py"
            if os.path.exists(game_path):
                run_game(game_path, "ULTIMATE HIDE & SEEK GAME")
            else:
                print(f"\n❌ Game not found: {game_path}")
                input("\nPress ENTER to return to menu...")
        
        elif choice == "1":
            game_path = "C:\\Users\\Welcome\\Desktop\\SNAKEAI\\HidenSick-SK\\run_voxel_game.py"
            if os.path.exists(game_path):
                run_game(game_path, "ANIMATED VOXEL GAME")
            else:
                print(f"\n❌ Game not found: {game_path}")
                input("\nPress ENTER to return to menu...")
        
        elif choice == "2":
            game_path = "C:\\Users\\Welcome\\Desktop\\SNAKEAI\\HidenSick-SK\\run_realistic_game.py"
            if os.path.exists(game_path):
                run_game(game_path, "REALISTIC GAME")
            else:
                print(f"\n❌ Game not found: {game_path}")
                input("\nPress ENTER to return to menu...")
        
        elif choice == "3":
            game_path = "C:\\Users\\Welcome\\Desktop\\SNAKEAI\\HidenSick-SK\\run_pubg_game.py"
            if os.path.exists(game_path):
                run_game(game_path, "PUBG-STYLE GAME")
            else:
                print(f"\n❌ Game not found: {game_path}")
                input("\nPress ENTER to return to menu...")
        
        elif choice == "4":
            game_path = "C:\\Users\\Welcome\\Desktop\\SNAKEAI\\HidenSick-SK\\enhanced_game.py"
            if os.path.exists(game_path):
                run_game(game_path, "ENHANCED GAME")
            else:
                print(f"\n❌ Game not found: {game_path}")
                input("\nPress ENTER to return to menu...")
        
        elif choice == "0":
            clear_screen()
            print("="*70)
            print("Thank you for playing! 🎮")
            print("="*70)
            sys.exit(0)
        
        else:
            print("\n❌ Invalid choice! Please select 0-4, 's', or 'u'")
            time.sleep(2)

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        clear_screen()
        print("\n✓ Game launcher closed")
        sys.exit(0)
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
