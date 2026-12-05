"""
Hide & Seek Game - Main Entry Point
Integrates hand tracking with game logic
"""

import cv2
import mediapipe as mp
import threading
import queue
import sys
import time
import argparse
import subprocess
import os


class HandTrackingGame:
    def __init__(self):
        # Queue for passing hand data from camera thread to game thread
        self.hand_data_queue = queue.Queue()
        
        # Running flag
        self.running = True
        self.host = '127.0.0.1'
        
    def get_hand_data_callback(self):
        """Callback function to get hand data from queue"""
        def inner():
            try:
                return self.hand_data_queue.get_nowait()
            except queue.Empty:
                return None
        return inner

    def camera_thread(self):
        """Separate thread for camera processing - tracks hand position and gestures"""
        print("Camera thread started...")
        
        # Initialize camera
        cap = cv2.VideoCapture(0)
        
        if not cap.isOpened():
            print("ERROR: Could not open camera!")
            return
            
        # Set resolution  
        cap.set(3, 1280)  # width  
        cap.set(4, 720)  # height
        
        # Initialize MediaPipe
        mp_hands = mp.solutions.hands
        hands = mp_hands.Hands(max_num_hands=1, min_detection_confidence=0.7)
        mp_drawing = mp.solutions.drawing_utils
        
        print("Camera opened successfully!")
        print("Move your hand to control the player!")
        
        while self.running:
            try:
                ret, frame = cap.read()
                if not ret:
                    continue
                
                # Flip horizontally 
                frame = cv2.flip(frame, 1)
                
                # Convert to RGB 
                rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                
                # Process hands
                results = hands.process(rgb_frame)
                
                # Default hand data
                hand_data = {
                    "gesture": "IDLE",
                    "position": None,  # (x, y) normalized 0-1
                    "is_visible": False
                }
                
                if results.multi_hand_landmarks:   
                    for hand_landmarks in results.multi_hand_landmarks:    
                        # Get hand position (index finger tip)
                        index_tip = hand_landmarks.landmark[8]
                        hand_data["position"] = (index_tip.x, index_tip.y)
                        hand_data["is_visible"] = True
                        
                        # Detect gesture
                        hand_data["gesture"] = self.detect_gesture(hand_landmarks.landmark)
                        
                        # Draw hand landmarks on frame
                        mp_drawing.draw_landmarks(
                            frame, 
                            hand_landmarks, 
                            mp_hands.HAND_CONNECTIONS,
                            mp_drawing.DrawingSpec(color=(0, 255, 0), thickness=2, circle_radius=3),
                            mp_drawing.DrawingSpec(color=(0, 0, 255), thickness=2, circle_radius=2)
                        )
                        
                        # Draw position indicator
                        h, w, _ = frame.shape
                        px = int(index_tip.x * w)
                        py = int(index_tip.y * h)
                        cv2.circle(frame, (px, py), 20, (0, 255, 255), -1)
                        cv2.putText(frame, "YOU", (px - 20, py - 30), 
                                   cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)

                # Put hand data in queue
                self.hand_data_queue.put(hand_data)
                
                # Display gesture and instructions on camera preview
                cv2.putText(frame, f"Gesture: {hand_data['gesture']}", (50, 50), 
                           cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
                cv2.putText(frame, "Move hand to control player!", (50, 80), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 0), 2)
                cv2.putText(frame, "Close fist = HIDE | Open hand = MOVE", (50, 110), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.6, (200, 200, 200), 1)
                
                cv2.imshow('Hand Tracking - Move your hand!', frame)
                
                # Check for ESC key
                if cv2.waitKey(1) & 0xFF == 27:
                    self.running = False
                    break
                    
            except Exception as e:      
                print(f"Error in camera: {e}")       
                break   

        cap.release()    
        cv2.destroyAllWindows()    

    def detect_gesture(self, landmarks):
        """Detect gesture from landmarks"""
        if not landmarks:
            return "IDLE"
        
        thumb_tip = landmarks[4]
        index_tip = landmarks[8]
        middle_tip = landmarks[12]
        ring_tip = landmarks[16]
        pinky_tip = landmarks[20]

        index_pip = landmarks[6]
        middle_pip = landmarks[10]
        ring_pip = landmarks[14]
        pinky_pip = landmarks[18]

        fingers = []

        # Thumb (horizontal check)
        fingers.append(1 if thumb_tip.x > landmarks[3].x else 0)
        
        # Other fingers (vertical check)
        fingers.append(1 if index_tip.y < index_pip.y else 0)
        fingers.append(1 if middle_tip.y < middle_pip.y else 0)
        fingers.append(1 if ring_tip.y < ring_pip.y else 0)
        fingers.append(1 if pinky_tip.y < pinky_pip.y else 0)

        open_fingers = sum(fingers)

        if open_fingers == 0:
            return "HIDE"  # Closed fist = hide
        elif open_fingers >= 4:
            return "MOVE"  # Open hand = move
        elif open_fingers == 1 and fingers[1] == 1:
            return "SEEK"  # Index finger = seek
        elif open_fingers == 2 and fingers[0] == 1 and fingers[1] == 1:
            return "THUMBS_UP"  # Thumbs up = bonus
        else:
            return "IDLE"

    def run_game_with_hand_tracking(self):
        """Run the game with hand position tracking"""
        print("Starting Hide & Seek Game with Hand Tracking...")
        print("Move your hand to control the player!")
        print("Press ESC in camera window to quit")
        
        # Start camera thread
        cam_thread = threading.Thread(target=self.camera_thread, daemon=True)
        cam_thread.start()
        
        # Wait for camera to initialize
        time.sleep(1)
        
        # Import and run game with hand position tracking
        sys.path.insert(0, ".")
        from game_3d import Game
        
        game = Game(host=self.host)
        game.run_with_hand_tracking(self.get_hand_data_callback())

    def run_game_keyboard_only(self):
        """Run the game with keyboard only (for testing without camera)"""
        print("Starting Hide & Seek Game (keyboard mode)...")
        print("Controls:")
        print("- WASD: MOVE")
        print("- H: HIDE")
        print("- E: TAG (as Seeker)")
        print("- V: CHANGE SKIN (costs 5 coins)")
        print("- Mouse: Look around")
        
        sys.path.insert(0, ".")
        from game_3d import Game
        
        game = Game(host=self.host)
        game.run()


def main():
    parser = argparse.ArgumentParser(description="Hide & Seek 3D Multiplayer Game")
    parser.add_argument('--menu', action='store_true', help='Show interactive runner-selection menu')
    parser.add_argument('--mode', type=str, default='client', choices=['client', 'server'], help='Run as a client or server')
    parser.add_argument('--host', type=str, default='127.0.0.1', help='Server IP address to connect to (for client)')
    parser.add_argument('--no-camera', action='store_true', help='Run client with keyboard controls only')
    args = parser.parse_args()
    if args.menu:
        # Interactive runner selection menu
        def run_script(cmd_list, use_shell=False):
            try:
                subprocess.run(cmd_list, check=True, shell=use_shell)
            except subprocess.CalledProcessError as e:
                print(f"Runner exited with code: {e.returncode}")

        scripts = [
            ("Hand-tracking client (camera)", lambda: HandTrackingGame().run_game_with_hand_tracking()),
            ("Keyboard-only client", lambda: HandTrackingGame().run_game_keyboard_only()),
            ("Realistic runner (run_realistic_game.py)", lambda: run_script([sys.executable, "run_realistic_game.py"])),
            ("Voxel runner (run_voxel_game.py)", lambda: run_script([sys.executable, "run_voxel_game.py"])),
            ("Ultimate runner (run_ultimate_game.py)", lambda: run_script([sys.executable, "run_ultimate_game.py"])),
            ("Super Ultimate runner (run_super_ultimate_game.py)", lambda: run_script([sys.executable, "run_super_ultimate_game.py"])),
            ("PUBG-style runner (run_pubg_game.py)", lambda: run_script([sys.executable, "run_pubg_game.py"])),
            ("Build Windows executable (build_windows.bat)", lambda: run_script([".\\build_windows.bat"], use_shell=True)),
        ]

        while True:
            print('\nSelect a runner to launch:')
            for i, (name, _) in enumerate(scripts, start=1):
                print(f"  {i}. {name}")
            print("  0. Exit")

            try:
                choice = int(input("Enter number: "))
            except Exception:
                print("Invalid input")
                continue

            if choice == 0:
                print("Exiting menu.")
                break
            if 1 <= choice <= len(scripts):
                _, action = scripts[choice - 1]
                print(f"Launching: {scripts[choice - 1][0]}")
                action()
            else:
                print("Invalid choice")
        return

    if args.mode == 'server':
        from server import GameServer
        server = GameServer(host='0.0.0.0')
        server.run()
    else: # client mode
        app = HandTrackingGame()
        app.host = args.host
        
        try:
            if args.no_camera:
                app.run_game_keyboard_only()
            else:
                app.run_game_with_hand_tracking()
        except KeyboardInterrupt:
            print("\nExiting...")
        except Exception as e:
            print(f"An error occurred: {e}")
        finally:
            app.running = False
            cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
