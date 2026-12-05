#!/usr/bin/env python3
"""
SUPER ULTIMATE HIDE & SEEK - ALL FEATURES GAME
Features:
- Flying/Gravity maps (zero gravity gameplay)
- 20+ hiding spot types and objects
- Scoring/Reward system (gain points)
- Full animation system (walk, jump, dance, hide)
- 3 Game Modes (Classic, Flying, Speed)
- Multi-level maps with elevation
- Hand gesture control
"""

import sys
import queue

print("="*70)
print(" SUPER ULTIMATE HIDE & SEEK - ALL FEATURES")
print("="*70)
print("\n✨ COMPLETE FEATURE SET:\n")
print("✓ Flying/Gravity maps (zero gravity gameplay)")
print("✓ 20+ Hiding Spot Types (barrel, crate, tower, building, etc)")
print("✓ Scoring/Reward System (earn points for actions)")
print("✓ Full Animation System (walk, jump, dance, hide, transform)")
print("✓ 3 Game Modes (Classic, Flying, Speed)")
print("✓ Multi-Level Maps (platforms at different heights)")
print("✓ Full Hand Gesture Control")
print("\n" + "="*70 + "\n")

try:
    from super_ultimate_game import init_game, process_gesture, GameMode, HandGesture
    from advanced_hand_tracker import HandTrackerThread, GestureType
    from ursina import Ursina, color, application
    
    print("Initializing SUPER ULTIMATE game engine...")
    print("✓ Game engine loaded")
    print("✓ Hand tracking ready\n")
    
    # Ask for game mode
    print("SELECT GAME MODE:")
    print("  1 - Classic Mode (traditional hide & seek)")
    print("  2 - Flying Mode (zero gravity, floating platforms)")
    print("  3 - Speed Mode (fast-paced, tight map)")
    print()
    
    mode_choice = input("Select mode (1-3, default 1): ").strip() or "1"
    
    mode_map = {
        "1": GameMode.CLASSIC,
        "2": GameMode.FLYING,
        "3": GameMode.SPEED,
    }
    
    selected_mode = mode_map.get(mode_choice, GameMode.CLASSIC)
    
    # Create app
    print(f"\nCreating 3D environment ({selected_mode.name} mode)...")
    app = Ursina(
        title=f'SUPER ULTIMATE HIDE & SEEK - {selected_mode.name} Mode',
        fullscreen=False,
        fps_counter='top-left'
    )
    print("✓ Engine initialized")
    
    app.background_color = color.cyan
    
    # Initialize game
    print("Creating game world...")
    game = init_game(selected_mode)
    print("✓ Game ready\n")
    
    print("="*70)
    print(f"GAME START - {selected_mode.name.upper()} MODE!")
    print("="*70)
    print("\n🎮 GAMEPLAY:")
    print("  HIDERS:")
    print("  • Transform into 20+ object types to hide")
    print("  • Survive timer or reach escape zone")
    print("  • Earn points for staying hidden")
    print("\n  SEEKERS:")
    print("  • Find and shoot all hiders")
    print("  • Earn points for catching hiders")
    print("  • Must find everyone before time ends")
    
    print("\n✨ ANIMATIONS:")
    print("  - Walking with arm/leg swing")
    print("  - Jumping (THUMBS_UP gesture)")
    print("  - Dancing")
    print("  - Transformation into objects")
    print("  - Smooth hiding animation")
    
    print("\n🎯 HIDING SPOTS (20+ types):")
    print("  Barrel, Crate, Stone, Plant, Trash, Pillar, Tower,")
    print("  Building, Wall, Arch, Bush, Rock, Fence, Platform,")
    print("  Fountain, Statue, Log, Bridge, and more!")
    
    if selected_mode == GameMode.FLYING:
        print("\n🚀 FLYING MODE SPECIAL:")
        print("  • Zero gravity - can fly freely")
        print("  • Floating platforms at different heights")
        print("  • Escape zone in the sky")
    elif selected_mode == GameMode.SPEED:
        print("\n⚡ SPEED MODE SPECIAL:")
        print("  • Faster gameplay")
        print("  • Compact map")
        print("  • Close escape zone")
        print("  • Intense hide and seek!")
    
    print("\n👐 HAND GESTURES:")
    print("   POINT → Move Forward | PEACE → Move Back | WAVE → Turn")
    print("   GRAB → Transform | THUMBS → Jump | PALM → Shoot")
    print("\n📊 SCORING:")
    print("   Transform: +5pts | Jump: +2pts | Transform obj: +5pts")
    print("   Escape: +50pts | Caught: -10pts | Catch hider: +10pts")
    print("\n" + "="*70 + "\n")
    
    gesture_queue = queue.Queue()
    position_queue = queue.Queue()
    # Start MediaPipe hand tracker thread and feed the queues
    tracker_thread = HandTrackerThread(gesture_queue, position_queue)
    tracker_thread.start()
    print("✓ HandTrackerThread started (MediaPipe input)")
    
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
    print("GAME ENDED!")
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
