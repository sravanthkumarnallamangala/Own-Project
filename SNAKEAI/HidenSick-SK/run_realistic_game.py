#!/usr/bin/env python3
"""
Realistic Hide & Seek Game - Human Character Models
Features:
- Realistic human character proportions and appearance
- Detailed game environment with buildings and trees
- Hand gesture control
"""

import sys
import queue
import time

print("="*70)
print("REALISTIC HIDE & SEEK - HUMAN CHARACTER MODELS")
print("="*70)
print("\nLoading realistic game with human characters:")
print("✓ Realistic human character models with proportions")
print("✓ Detailed torso, arms, legs, and head")
print("✓ Eyes and facial features")
print("✓ Realistic buildings with windows")
print("✓ Natural trees for hiding")
print("✓ Hand gesture control")
print("\n" + "="*70 + "\n")

try:
    from realistic_game import init_game, process_gesture, HandGesture
    from advanced_hand_tracker import HandTrackerThread, GestureType
    from ursina import Ursina, color, application
    
    print("Initializing...")
    print("✓ Realistic game engine loaded")
    print("✓ Hand tracking system loaded\n")
    
    # Create app
    print("Creating 3D rendering engine...")
    app = Ursina(
        title='Realistic Hide & Seek - Human Characters',
        fullscreen=False,
        fps_counter='top-left'
    )
    print("✓ Engine initialized")
    
    app.background_color = color.cyan
    
    # Show main menu first
    print("Creating main menu...")
    from realistic_game import MainMenu
    menu = MainMenu()

    gesture_queue = queue.Queue()
    position_queue = queue.Queue()
    # Start MediaPipe hand tracker thread and feed the queues
    tracker_thread = HandTrackerThread(gesture_queue, position_queue)
    tracker_thread.start()
    print("✓ HandTrackerThread started (MediaPipe input)")

    # Wait for Play selection via a task
    print("Waiting for Play from menu...")
    print("\nFeatures:")
    print("  👤 Realistic human character models")
    print("  👁️  Eyes, facial features, hands, feet")
    print("  🏃 Walking animation with arm/leg swing")
    print("  👻 Hide transformation")
    print("  🏢 Realistic buildings with windows")
    print("  🌳 Natural trees for hiding")
    print("\nControls (Hand Gestures):")
    print("  🖐️  POINT (index up)    → Move Forward")
    print("  🖐️  PEACE (V-sign)      → Move Backward")
    print("  🖐️  WAVE (wave hand)    → Rotate Camera")
    print("  🖐️  GRAB (fist)         → Hide")
    print("  ⌨️  ESC                 → Exit\n")
    
    print(f"Character Style: Realistic Human Models")
    print(f"Environment: Buildings, Trees, Open Field")
    print("="*70 + "\n")
    
    # menu polling task: initialize game when Play is pressed
    def menu_poll(task):
        try:
            if menu.play_selected:
                # hide menu and init game
                try:
                    menu.hide()
                except:
                    pass
                print("Creating game world with realistic characters...")
                global game
                game = init_game()
                print("✓ Game world ready\n")
                # transfer to game_update loop
                application.base.taskMgr.remove(task)
                application.base.taskMgr.add(game_update)
                return task.done
        except Exception:
            pass
        return task.cont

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
        
        game.update(0.016)
        return task.cont
    
    application.base.taskMgr.add(menu_poll)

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
