#!/usr/bin/env python3
"""
ULTIMATE HIDE & SEEK GAME 
Exact features from reference game: https://play.google.com/store/apps/details?id=com.sandboxol.indiegame.hideandseek
- Hiders transform into map objects
- Seekers shoot to find hiders  
- Multiple maps (Industrial, Forest, City)
- Escape zones
- Survival timer
- Asymmetrical gameplay
"""

import sys
import queue
import time

print("="*70)
print(" ULTIMATE HIDE & SEEK GAME - REFERENCE GAME FEATURES")
print("="*70)
print("\nFeatures from Google Play Store reference game:\n")
print("✓ Hiders transform into map objects (barrel, crate, plant, trash)")
print("✓ Seekers shoot to find hidden hiders")
print("✓ Multiple maps (Industrial, Forest, City)")
print("✓ Escape zones for hiders to win")
print("✓ Survival timer (hide 40s, seek 120s)")
print("✓ Asymmetrical multiplayer gameplay")
print("✓ Stylized/Pixelated graphics")
print("✓ Hand gesture control")
print("\n" + "="*70 + "\n")

try:
    from ultimate_game import init_game, process_gesture, HandGesture
    from advanced_hand_tracker import HandTrackerThread, GestureType
    from ursina import Ursina, color, application
    
    print("Initializing game engine...")
    print("✓ Ultimate game loaded")
    print("✓ Hand tracking ready\n")
    
    # Create app
    print("Creating 3D environment...")
    app = Ursina(
        title='ULTIMATE HIDE & SEEK - Reference Game Features',
        fullscreen=False,
        fps_counter='top-left'
    )
    print("✓ Engine initialized")
    
    app.background_color = color.cyan
    
    # Initialize game
    print("Loading game map...")
    game = init_game(map_name="industrial")
    print("✓ Game ready\n")
    
    print("="*70)
    print("ULTIMATE HIDE & SEEK - GAME START!")
    print("="*70)
    print("\n📋 GAME RULES (Same as Reference Game):")
    print("  🎮 HIDERS:")
    print("     • Transform into map objects to hide")
    print("     • Survive until time runs out OR")
    print("     • Reach escape zone to win")
    print("\n  🎯 SEEKERS:")
    print("     • Find all hiders")
    print("     • Shoot hiders to catch them")
    print("     • Win when all hiders caught")
    print("\n🗺️  MAPS: Industrial (barrels, crates), Forest (plants), City (buildings)")
    print("\n⏱️  TIMERS:")
    print("   Countdown: 10s → Hiding: 40s → Seeking: 120s")
    print("\n👐 HAND GESTURES:")
    print("   POINT → Move Forward | PEACE → Move Back | WAVE → Rotate")
    print("   GRAB → Transform | PALM → Shoot")
    print("\n" + "="*70 + "\n")
    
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
    
    gesture_queue = queue.Queue()
    position_queue = queue.Queue()
    # Start MediaPipe hand tracker thread and feed the queues
    tracker_thread = HandTrackerThread(gesture_queue, position_queue)
    tracker_thread.start()
    print("✓ HandTrackerThread started (MediaPipe input)")
    
    application.base.taskMgr.add(game_update)
    
    print("🚀 Launching game window...\n")
    app.run()
    # Stop hand tracker thread on exit
    try:
        tracker_thread.running = False
        tracker_thread.join(timeout=1.0)
    except:
        pass
    
    print("\n" + "="*70)
    print("Game ended!")
    if hasattr(game, 'game_over_reason'):
        print(f"Result: {game.game_over_reason}")
    print("="*70)
    
except ImportError as e:
    print(f"\n❌ Import error: {e}")
    sys.exit(1)
except Exception as e:
    print(f"\n❌ Error: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
