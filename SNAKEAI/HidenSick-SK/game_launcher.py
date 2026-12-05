"""
Hide & Seek 3D - Hand Gesture Controlled Game
Main Launcher & Integration Point

Features:
- Hand gesture control system
- 3D game environment
- AI opponent
- Game modes
- Real-time rendering
"""

import threading
import queue
import time
import sys
from ursina import Ursina, color, application


class GameUI:
    """Game UI/Menu System"""
    
    def __init__(self):
        self.current_menu = "main"
        self.settings = {
            'hand_tracking': True,
            'game_mode': 'ai',
            'difficulty': 'normal',
            'sound_enabled': True,
            'fps_cap': 60
        }
        
    def show_main_menu(self):
        """Display main menu"""
        print("\n" + "="*50)
        print("  HIDE & SEEK 3D - HAND GESTURE CONTROLLED")
        print("="*50)
        print("\n1. Start Game (vs AI)")
        print("2. Settings")
        print("3. Tutorial")
        print("4. About")
        print("5. Exit\n")
        
        choice = input("Choose an option (1-5): ").strip()
        return choice
    
    def show_settings_menu(self):
        """Display settings menu"""
        print("\n" + "="*50)
        print("  SETTINGS")
        print("="*50)
        print(f"\n1. Hand Tracking: {'ON' if self.settings['hand_tracking'] else 'OFF'}")
        print(f"2. Game Mode: {self.settings['game_mode']}")
        print(f"3. Difficulty: {self.settings['difficulty']}")
        print(f"4. Sound: {'ON' if self.settings['sound_enabled'] else 'OFF'}")
        print(f"5. FPS Cap: {self.settings['fps_cap']}")
        print("6. Back\n")
        
        choice = input("Choose an option (1-6): ").strip()
        return choice
    
    def show_tutorial(self):
        """Display tutorial"""
        print("\n" + "="*50)
        print("  TUTORIAL - HAND GESTURES")
        print("="*50)
        print("""
GAME OBJECTIVE:
- Hide from the AI Seeker!
- You have 60 seconds to find a hiding spot
- After 60 seconds, the seeker starts hunting
- Survive 3 minutes without being found to win!

HAND GESTURES:

1. POINT (Index finger extended)
   - Move in the direction of your hand
   - Look around as you point

2. GRAB (All fingers closed - fist)
   - Hide in nearby hiding spot
   - Must be within 3 units of the spot
   - Only works during hiding phase

3. PEACE SIGN (Index + Middle fingers extended)
   - Unhide / Reveal yourself
   - Useful for escaping bad hiding spots

4. THUMBS UP (Thumb only extended)
   - Confirm / Ready action
   - Use to start game

5. PALM OPEN (All fingers extended, hand open)
   - Run faster
   - Costs stamina

6. WAVE (Lateral hand movement)
   - Rotate camera/view
   - Look around without moving

TIPS:
- Hide early - don't wait until the last second!
- Choose spots near obstacles for escaping
- Listen for seeker footsteps
- Some spots are better than others
- Stay still when hidden - movement reveals you!

Press Enter to continue...
        """)
        input()
    
    def show_about(self):
        """Display about screen"""
        print("\n" + "="*50)
        print("  HIDE & SEEK 3D")
        print("="*50)
        print("""
Version: 1.0.0
A hand-gesture controlled 3D hide and seek game.

Engine: Ursina (Python 3D Game Engine)
Hand Tracking: MediaPipe
Graphics: Panda3D

Controls: Hand Gestures via Webcam
Developed: 2025

© 2025 All Rights Reserved

Press Enter to continue...
        """)
        input()


class GameLauncher:
    """Main game launcher"""
    
    def __init__(self):
        self.ui = GameUI()
        self.running = True
        
    def run_main_loop(self):
        """Run the main menu loop"""
        while self.running:
            choice = self.ui.show_main_menu()
            
            if choice == "1":
                self.start_game()
            elif choice == "2":
                self.show_settings()
            elif choice == "3":
                self.ui.show_tutorial()
            elif choice == "4":
                self.ui.show_about()
            elif choice == "5":
                self.quit_game()
            else:
                print("Invalid choice. Please try again.")
    
    def show_settings(self):
        """Show settings menu"""
        while True:
            choice = self.ui.show_settings_menu()
            
            if choice == "1":
                self.ui.settings['hand_tracking'] = not self.ui.settings['hand_tracking']
                print(f"Hand Tracking: {'ON' if self.ui.settings['hand_tracking'] else 'OFF'}")
                time.sleep(1)
            
            elif choice == "2":
                modes = ['ai', 'pvp', 'spectate']
                for i, mode in enumerate(modes, 1):
                    print(f"{i}. {mode.upper()}")
                mode_choice = input("Choose mode: ").strip()
                if 1 <= int(mode_choice) <= len(modes):
                    self.ui.settings['game_mode'] = modes[int(mode_choice)-1]
                    print(f"Game Mode set to {self.ui.settings['game_mode'].upper()}")
                time.sleep(1)
            
            elif choice == "3":
                difficulties = ['easy', 'normal', 'hard']
                for i, diff in enumerate(difficulties, 1):
                    print(f"{i}. {diff.upper()}")
                diff_choice = input("Choose difficulty: ").strip()
                if 1 <= int(diff_choice) <= len(difficulties):
                    self.ui.settings['difficulty'] = difficulties[int(diff_choice)-1]
                    print(f"Difficulty set to {self.ui.settings['difficulty'].upper()}")
                time.sleep(1)
            
            elif choice == "4":
                self.ui.settings['sound_enabled'] = not self.ui.settings['sound_enabled']
                print(f"Sound: {'ON' if self.ui.settings['sound_enabled'] else 'OFF'}")
                time.sleep(1)
            
            elif choice == "5":
                fps_options = [30, 60, 120, 240]
                for i, fps in enumerate(fps_options, 1):
                    print(f"{i}. {fps} FPS")
                fps_choice = input("Choose FPS cap: ").strip()
                if 1 <= int(fps_choice) <= len(fps_options):
                    self.ui.settings['fps_cap'] = fps_options[int(fps_choice)-1]
                    print(f"FPS cap set to {self.ui.settings['fps_cap']}")
                time.sleep(1)
            
            elif choice == "6":
                break
    
    def start_game(self):
        """Start the game"""
        print("\n" + "="*50)
        print("  STARTING GAME...")
        print("="*50 + "\n")
        
        print("Initializing game engine...")
        print("Game started! Controls:")
        print("- Use hand gestures to control player")
        print("- Press ESC to return to menu\n")
        
        # Import game modules only when starting
        try:
            from advanced_game_3d import init_game, process_gesture, HandGesture
            from advanced_hand_tracker import HandTrackerThread, GestureType
            
            # Create Ursina app FIRST
            app = Ursina(
                title='Hide & Seek 3D - Hand Controlled',
                fullscreen=False,
                fps_counter='top-left'
            )
            app.background_color = color.blue
            
            # NOW initialize the game
            game = init_game()
            
            # Setup hand tracking if needed
            gesture_queue = queue.Queue()
            position_queue = queue.Queue()
            tracking_thread = None
            
            if self.ui.settings['hand_tracking']:
                try:
                    tracking_thread = HandTrackerThread(gesture_queue, position_queue)
                    tracking_thread.start()
                    print("Hand tracking started...")
                except Exception as e:
                    print(f"Warning: Hand tracking failed: {e}")
            
            # Update function for game loop
            def game_update():
                try:
                    gesture, confidence = gesture_queue.get_nowait()
                    try:
                        hand_pos = position_queue.get_nowait()
                    except:
                        hand_pos = [0, 0, 0]
                    
                    # Convert gesture
                    gesture_map = {
                        GestureType.IDLE: HandGesture.IDLE,
                        GestureType.POINT: HandGesture.POINT,
                        GestureType.GRAB: HandGesture.GRAB,
                        GestureType.PEACE: HandGesture.PEACE,
                        GestureType.THUMBS_UP: HandGesture.THUMBS_UP,
                        GestureType.WAVE: HandGesture.WAVE,
                        GestureType.PALM_OPEN: HandGesture.MOVE,
                    }
                    
                    game_gesture = gesture_map.get(gesture, HandGesture.IDLE)
                    process_gesture(game_gesture, hand_pos, confidence)
                except queue.Empty:
                    pass
                except Exception:
                    pass
                
                # Update game
                game.update_game_logic(time.dt)
            
            # Add update task
            application.base.taskMgr.add(game_update)
            
            # Run game
            app.run()
            
            # Cleanup
            if tracking_thread:
                tracking_thread.stop()
            
        except ImportError as e:
            print(f"Error: Could not import game modules: {e}")
            print("Make sure all dependencies are installed:")
            print("  pip install -r requirements.txt")
            time.sleep(3)
        except Exception as e:
            print(f"Error starting game: {e}")
            import traceback
            traceback.print_exc()
            time.sleep(3)
    
    def quit_game(self):
        """Quit the game"""
        print("\nThank you for playing Hide & Seek 3D!")
        print("Goodbye!")
        self.running = False


def main():
    """Main entry point"""
    print("\n" + "="*50)
    print("  HIDE & SEEK 3D - HAND GESTURE GAME")
    print("  Creating a real 3D hide and seek experience")
    print("="*50 + "\n")
    
    launcher = GameLauncher()
    
    try:
        launcher.run_main_loop()
    except KeyboardInterrupt:
        print("\n\nGame interrupted by user.")
        launcher.quit_game()
    except Exception as e:
        print(f"\nError: {e}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()
