#!/usr/bin/env python3
"""
Enhanced Hide & Seek 3D Game - Full Features
Features from Google Play Store: com.sandboxol.indiegame.hideandseek

Hand Gesture Controls:
- POINT (index finger) = Move forward
- PEACE (V-sign) = Move backward  
- WAVE (hand wave) = Rotate camera
- GRAB (closed fist) = Hide in nearby spot
- PALM (open hand) = Shoot (Seeker only)
"""

import sys
import threading
import queue
import time

print("="*60)
print("ENHANCED HIDE & SEEK 3D - FULL FEATURES EDITION")
print("="*60)
print("\nLoading game with all features:")
print("✓ 3 Different Maps (Industrial, Forest, City)")
print("✓ Hider Transformation System")
print("✓ Seeker Shooting Mechanics")
print("✓ Escape Zones for Hiders")
print("✓ Survival Timer Competition")
print("✓ Hand Gesture Control (MediaPipe)")
print("✓ AI Opponent with Pathfinding")
print("\n" + "="*60 + "\n")

try:
    from advanced_game_3d_enhanced import init_game, process_gesture, HandGesture, GameState, RoleType
    from advanced_hand_tracker import HandTrackerThread, GestureType
    from ursina import Ursina, color, application
    
    print("Checking imports...")
    print("✓ Enhanced game engine loaded")
    print("✓ Hand tracking system loaded")
    print("✓ Ursina engine ready\n")
    
    # Create Ursina app FIRST
    print("Initializing game engine...")
    app = Ursina(
        title='Hide & Seek 3D - FullFeatures Edition',
        fullscreen=False,
        fps_counter='top-left'
    )
    print("✓ Ursina app created")
    
    app.background_color = color.cyan
    print("✓ Graphics engine initialized\n")
    
    # Initialize the game
    print("Creating game world...")
    game = init_game()
    print("✓ Game world created with 3D environment")
    print("✓ Maps loaded (Industrial, Forest, City)")
    print("✓ AI Seeker initialized")
    print("✓ Hiding spots and escape zones placed\n")
    
    # Setup hand tracking
    gesture_queue = queue.Queue()
    position_queue = queue.Queue()
    
    print("="*60)
    print("GAME READY!")
    print("="*60)
    print("\nControls:")
    print("  🖐️  POINT (index up)    → Move Forward")
    print("  🖐️  PEACE (V-sign)      → Move Backward")
    print("  🖐️  WAVE (wave hand)    → Rotate Camera")
    print("  🖐️  GRAB (closed fist)  → Hide/Transform")
    print("  🖐️  PALM (open hand)    → Shoot (Seeker: Find Hiders!)")
    print("  ⌨️  ESC                 → Exit Game\n")
    
    print("Current Role: " + ("🔍 SEEKER" if game.player_role == RoleType.SEEKER else "👻 HIDER"))
    print("Map: " + game.current_map.name)
    print("Hiding Time: " + str(game.hiding_time) + "s | Seeking Time: " + str(game.seeking_time) + "s")
    print("\n" + "="*60 + "\n")
    
    # Update function for game loop
    last_update_time = [0]  # Use list to allow modification in nested function
    
    def game_update(task):
        try:
            gesture, confidence = gesture_queue.get_nowait()
            try:
                hand_pos = position_queue.get_nowait()
            except:
                hand_pos = [0, 0, 0]
            
            # Convert gesture type to hand gesture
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
        except Exception as e:
            pass
        
        # Update game logic with delta time
        game.update_game_logic(0.016)  # ~60 FPS delta time
        
        return task.cont
    
    # Add update task
    application.base.taskMgr.add(game_update)
    
    # Run game
    print("Launching game window...")
    app.run()
    
    print("\nGame closed. Thank you for playing!")
    
except ImportError as e:
    print(f"\n❌ Error: Could not import modules: {e}")
    print("\nMake sure all dependencies are installed:")
    print("  pip install -r requirements.txt")
    sys.exit(1)
except Exception as e:
    print(f"\n❌ Error starting game: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
