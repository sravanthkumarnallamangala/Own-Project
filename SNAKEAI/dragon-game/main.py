from game.dragon_game import run_game

if __name__ == "__main__":
    print("🐉 Dragon Battle - Hand Gesture Control Game")
    print("="*50)
    print("Controls:")
    print("  - Hand: Move finger to control, Pinch to fire")
    print("  - Keyboard: WASD to move, SPACE to fire")
    print("  - ESC: Pause")
    print("="*50)
    print("\nStarting game...")
    run_game()
