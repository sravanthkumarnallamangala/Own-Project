#!/usr/bin/env python3
"""
Animated Voxel Hide & Seek - Blockman/Minecraft Style
Features:
- Pixelated/Voxel blocky characters
- Smooth animated movements (walking, hiding, attacking)
- Animated character transformation
- Blocky environment (Blockman style)
- Hand gesture control with animations
"""

import sys
import queue
import time

print("="*70)
print("ANIMATED VOXEL HIDE & SEEK - BLOCKMAN STYLE")
print("="*70)
print("\nLoading animated voxel-based game:")
print("✓ Pixelated/Voxel character models (Blockman style)")
print("✓ Animated walking, hiding, and attacking")
print("✓ Character body blocks and animation rigs")
print("✓ Blocky buildings and voxel trees")
print("✓ Smooth animation transitions")
print("✓ Hand gesture control with animated feedback")
print("\n" + "="*70 + "\n")

try:
    from animated_voxel_game import init_game, process_gesture, HandGesture
    from advanced_hand_tracker import HandTrackerThread, GestureType
    from ursina import Ursina, color, application
    
    print("Initializing...")
    print("✓ Voxel game engine loaded")
    print("✓ Hand tracking system loaded")
    print("✓ Animation controller loaded\n")
    
    # Create app
    print("Creating 3D rendering engine...")
    app = Ursina(
        title='Animated Voxel Hide & Seek - BlockMan Style',
        fullscreen=False,
        fps_counter='top-left'
    )
    print("✓ Engine initialized")
    
    app.background_color = color.cyan
    
    # Initialize game
    print("Creating voxel world...")
    game = init_game()
    print("✓ Game world ready\n")
    
    gesture_queue = queue.Queue()
    position_queue = queue.Queue()
    # Start MediaPipe hand tracker thread and feed the queues
    tracker_thread = HandTrackerThread(gesture_queue, position_queue)
    tracker_thread.start()
    print("✓ HandTrackerThread started (MediaPipe input)")
    
    print("="*70)
    print("GAME READY - ANIMATED VOXEL MODE!")
    print("="*70)
    print("\nFeatures:")
    print("  🎮 Blocky pixelated character animations")
    print("  👕 Animated body parts (legs, arms, head)")
    print("  🚶 Smooth walking and movement animations")
    print("  👻 Hide transformation animation")
    print("  💥 Attack/shoot punch animation")
    print("\nControls (Hand Gestures):")
    print("  🖐️  POINT (index up)    → Move Forward (walking animation)")
    print("  🖐️  PEACE (V-sign)      → Move Backward")
    print("  🖐️  WAVE (wave hand)    → Rotate Camera")
    print("  🖐️  GRAB (fist)         → Hide (transformation animation)")
    print("  🖐️  PALM (open)         → Shoot (punch animation)")
    print("  ⌨️  ESC                 → Exit\n")
    
    print(f"Character Style: Pixelated/Voxel (Blockman)")
    print(f"Animations: Walking bobbing, limb swinging, transformation")
    print("="*70 + "\n")
    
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
        
        game.update_game_logic(0.016)
        return task.cont
    
    application.base.taskMgr.add(game_update)
    
    print("Launching game window...\n")
    app.run()
    # Stop hand tracker thread on exit
    try:
        tracker_thread.running = False
        tracker_thread.join(timeout=1.0)
    except:
        pass
    
    print("\nGame closed!")
    
except ImportError as e:
    print(f"\n❌ Import error: {e}")
    sys.exit(1)
except Exception as e:
    print(f"\n❌ Error: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
