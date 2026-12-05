#!/usr/bin/env python3
"""
Quick test of the 3D hide and seek game
"""
import sys
import threading
import queue
import time

print("Starting game test...")
print("=" * 50)

try:
    from advanced_game_3d import init_game, process_gesture, HandGesture
    from advanced_hand_tracker import HandTrackerThread, GestureType
    from ursina import Ursina, color, application
    
    print("✓ All imports successful")
    
    # Create Ursina app FIRST
    print("Creating Ursina app...")
    app = Ursina(
        title='Hide & Seek 3D - Hand Controlled',
        fullscreen=False,
        fps_counter='top-left'
    )
    print("✓ Ursina app created")
    
    app.background_color = color.blue
    print("✓ Background color set")
    
    # Initialize the game
    print("Initializing game...")
    game = init_game()
    print("✓ Game initialized")
    
    # Setup hand tracking
    gesture_queue = queue.Queue()
    position_queue = queue.Queue()
    
    print("Game is ready! Controls:")
    print("- Use hand gestures to control player")
    print("- Point gesture to move forward")
    print("- Grab gesture to move backward")
    print("- Peace gesture to hide/unhide")
    print("- Wave gesture to rotate view")
    print("- Press ESC to exit\n")
    
    # Update function for game loop
    def game_update(task):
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
        except Exception as e:
            pass
        
        # Update game
        game.update_game_logic(time.dt)
        
        return task.cont
    
    # Add update task
    application.base.taskMgr.add(game_update)
    
    # Run game
    print("Running game...")
    app.run()
    
except Exception as e:
    print(f"\n✗ Error: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
