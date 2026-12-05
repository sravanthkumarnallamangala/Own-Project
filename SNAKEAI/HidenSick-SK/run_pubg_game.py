#!/usr/bin/env python3
"""
PUBG-Style Hide & Seek 3D Game with Detailed Environments
Features:
- Detailed buildings with multiple rooms and floors
- Houses with interior/exterior spaces
- Dense forests with trees
- Urban city with skyscrapers
- Vehicles for hiding
- Hand gesture control (MediaPipe)
"""

import sys
import threading
import queue
import time

print("="*70)
print("PUBG-STYLE HIDE & SEEK 3D - DETAILED ENVIRONMENTS")
print("="*70)
print("\nLoading game with realistic PUBG-style environments:")
print("✓ Urban City Map - Skyscrapers, offices, parked cars")
print("✓ Suburban Map - Houses, trees, residential areas")
print("✓ Dense Forest Map - Tall trees, natural hiding spots")
print("✓ Detailed Buildings - Multiple floors, rooms, windows")
print("✓ Houses - Bedrooms, living rooms, kitchens")
print("✓ Vehicles - Cars, trucks for hiding")
print("✓ Hand Gesture Control (MediaPipe)")
print("\n" + "="*70 + "\n")

try:
    from pubg_style_game import init_game, process_gesture, HandGesture, GameState, RoleType
    from advanced_hand_tracker import HandTrackerThread, GestureType
    from ursina import Ursina, color, application
    
    print("Checking imports...")
    print("✓ PUBG-style game engine loaded")
    print("✓ Hand tracking system loaded")
    print("✓ Ursina engine ready\n")
    
    # Create Ursina app
    print("Initializing 3D engine...")
    app = Ursina(
        title='PUBG-Style Hide & Seek 3D',
        fullscreen=False,
        fps_counter='top-left'
    )
    print("✓ Ursina app created")
    
    app.background_color = color.cyan
    print("✓ Graphics initialized\n")
    
    # Initialize the game
    print("Creating detailed game world...")
    game = init_game()
    print("✓ Game world created")
    print(f"✓ Map loaded: {game.current_map.name}")
    print("✓ Buildings, houses, trees, and vehicles placed\n")
    
    gesture_queue = queue.Queue()
    position_queue = queue.Queue()
    # Start MediaPipe hand tracker thread and feed the queues
    tracker_thread = HandTrackerThread(gesture_queue, position_queue)
    tracker_thread.start()
    print("✓ HandTrackerThread started (MediaPipe input)")
    
    print("="*70)
    print("GAME READY!")
    print("="*70)
    print("\nHand Gesture Controls:")
    print("  🖐️  POINT (index finger)    → Move Forward")
    print("  🖐️  PEACE (V-sign)          → Move Backward")
    print("  🖐️  WAVE (wave hand)        → Rotate Camera")
    print("  🖐️  GRAB (closed fist)      → Hide")
    print("  🖐️  PALM (open hand)        → Shoot (Seeker)")
    print("  ⌨️  ESC                     → Exit Game\n")
    
    print(f"Current Role: {'🔍 SEEKER' if game.player_role == RoleType.SEEKER else '👻 HIDER'}")
    print(f"Map: {game.current_map.name}")
    print(f"Hiding Time: {game.hiding_time}s | Seeking Time: {game.seeking_time}s")
    print("\n" + "="*70 + "\n")
    
    # Game update function
    def game_update(task):
        try:
            gesture, confidence = gesture_queue.get_nowait()
            try:
                hand_pos = position_queue.get_nowait()
            except:
                hand_pos = [0, 0, 0]
            
            gesture_map = {
                GestureType.IDLE: HandGesture.IDLE,
                GestureType.POINT: HandGesture.POINT,
                GestureType.GRAB: HandGesture.GRAB,
                GestureType.PEACE: HandGesture.PEACE,
                GestureType.THUMBS_UP: HandGesture.THUMBS_UP,
                GestureType.WAVE: HandGesture.WAVE,
                GestureType.PALM_OPEN: HandGesture.SHOOT,
            }
            
            game_gesture = gesture_map.get(gesture, HandGesture.IDLE)
            process_gesture(game_gesture, hand_pos, confidence)
        except queue.Empty:
            pass
        except Exception:
            pass
        
        # Update game
        game.update_game_logic(0.016)
        
        return task.cont
    
    # Add update task
    application.base.taskMgr.add(game_update)
    
    # Run game
    print("Launching game window...\n")
    app.run()
    # Stop hand tracker thread on exit
    try:
        tracker_thread.running = False
        tracker_thread.join(timeout=1.0)
    except:
        pass
    
    print("\nGame closed. Thank you for playing!")
    
except ImportError as e:
    print(f"\n❌ Error importing modules: {e}")
    print("\nMake sure all dependencies are installed:")
    print("  pip install -r requirements.txt")
    sys.exit(1)
except Exception as e:
    print(f"\n❌ Error starting game: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
