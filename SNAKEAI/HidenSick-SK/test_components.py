#!/usr/bin/env python3
"""
Hide & Seek 3D - Component Test Suite
Tests individual game components without running full game
"""

import sys
import time
import subprocess


class ComponentTester:
    """Test individual game components"""
    
    def __init__(self):
        self.passed = 0
        self.failed = 0
        self.skipped = 0
        
    def test_imports(self):
        """Test that all modules can be imported"""
        print("\n" + "="*60)
        print("TEST 1: Module Imports")
        print("="*60)
        
        modules = [
            ('cv2', 'OpenCV'),
            ('mediapipe', 'MediaPipe'),
            ('numpy', 'NumPy'),
            ('ursina', 'Ursina'),
            ('pygame', 'PyGame'),
        ]
        
        for module, name in modules:
            try:
                __import__(module)
                print(f"  ✓ {name:20} - OK")
                self.passed += 1
            except ImportError as e:
                print(f"  ✗ {name:20} - FAILED: {e}")
                self.failed += 1
    
    def test_hand_tracker(self):
        """Test hand tracking module"""
        print("\n" + "="*60)
        print("TEST 2: Hand Tracker Module")
        print("="*60)
        
        try:
            from advanced_hand_tracker import HandTracker, GestureType
            print("  ✓ Module imported successfully")
            self.passed += 1
            
            # Test gesture types
            print(f"  ✓ GestureType enum: {GestureType.IDLE.name}")
            self.passed += 1
            
            # Test HandTracker instantiation
            tracker = HandTracker()
            print("  ✓ HandTracker instantiated")
            self.passed += 1
            
        except Exception as e:
            print(f"  ✗ Error: {e}")
            self.failed += 3
    
    def test_game_config(self):
        """Test game configuration"""
        print("\n" + "="*60)
        print("TEST 3: Game Configuration")
        print("="*60)
        
        try:
            from game_config import GameConfig, DifficultyConfig, GestureConfig
            print("  ✓ Config modules imported")
            self.passed += 1
            
            # Test config initialization
            config = GameConfig()
            print("  ✓ GameConfig created")
            self.passed += 1
            
            # Test getting values
            width = config.get('graphics', 'width')
            print(f"  ✓ Config value retrieved: width={width}")
            self.passed += 1
            
            # Test difficulty presets
            easy_preset = DifficultyConfig.get_preset('easy')
            print(f"  ✓ Difficulty preset: easy_speed={easy_preset['ai_speed']}")
            self.passed += 1
            
            # Test gesture config
            point_gesture = GestureConfig.get_gesture('point')
            print(f"  ✓ Gesture config: {point_gesture['name']}")
            self.passed += 1
            
        except Exception as e:
            print(f"  ✗ Error: {e}")
            self.failed += 5
    
    def test_game_engine(self):
        """Test game engine components"""
        print("\n" + "="*60)
        print("TEST 4: Game Engine")
        print("="*60)
        
        try:
            from advanced_game_3d import (
                GameState, RoleType, HandGesture, 
                HidingSpot, GamePlayer, AISeeker
            )
            print("  ✓ Game engine classes imported")
            self.passed += 1
            
            # Test enums
            print(f"  ✓ GameState: {GameState.MENU.name}")
            print(f"  ✓ RoleType: {RoleType.HIDER.name}")
            print(f"  ✓ HandGesture: {HandGesture.POINT.name}")
            self.passed += 3
            
        except Exception as e:
            print(f"  ✗ Error: {e}")
            self.failed += 4
    
    def test_camera_access(self):
        """Test camera access"""
        print("\n" + "="*60)
        print("TEST 5: Camera Access")
        print("="*60)
        
        try:
            import cv2
            cap = cv2.VideoCapture(0)
            
            if cap.isOpened():
                print("  ✓ Camera detected and opened")
                self.passed += 1
                
                # Try to read frame
                ret, frame = cap.read()
                if ret:
                    print(f"  ✓ Frame captured: {frame.shape}")
                    self.passed += 1
                else:
                    print("  ⚠ Could not read frame")
                    self.skipped += 1
                
                cap.release()
            else:
                print("  ⚠ Camera not available (this is OK for offline testing)")
                self.skipped += 1
                
        except Exception as e:
            print(f"  ⚠ Camera test skipped: {e}")
            self.skipped += 1
    
    def test_gesture_recognition(self):
        """Test gesture recognition logic"""
        print("\n" + "="*60)
        print("TEST 6: Gesture Recognition")
        print("="*60)
        
        try:
            from advanced_hand_tracker import HandTracker, GestureType
            
            tracker = HandTracker()
            print("  ✓ HandTracker created")
            self.passed += 1
            
            # Test finger state detection (mock landmarks)
            mock_landmarks = [
                {'x': 0.5, 'y': 0.5, 'z': 0},  # 0: wrist
                {'x': 0.6, 'y': 0.4, 'z': 0},  # 1-4: thumb
                {'x': 0.6, 'y': 0.4, 'z': 0},
                {'x': 0.6, 'y': 0.4, 'z': 0},
                {'x': 0.6, 'y': 0.4, 'z': 0},
                {'x': 0.6, 'y': 0.5, 'z': 0},
                {'x': 0.6, 'y': 0.6, 'z': 0},  # 5-9: index
                {'x': 0.6, 'y': 0.6, 'z': 0},
                {'x': 0.6, 'y': 0.3, 'z': 0},
                {'x': 0.6, 'y': 0.5, 'z': 0},
                {'x': 0.6, 'y': 0.6, 'z': 0},  # 10-14: middle
                {'x': 0.6, 'y': 0.6, 'z': 0},
                {'x': 0.6, 'y': 0.3, 'z': 0},
                {'x': 0.6, 'y': 0.5, 'z': 0},
                {'x': 0.6, 'y': 0.6, 'z': 0},  # 15-19: ring
                {'x': 0.6, 'y': 0.6, 'z': 0},
                {'x': 0.6, 'y': 0.3, 'z': 0},
                {'x': 0.6, 'y': 0.5, 'z': 0},
                {'x': 0.6, 'y': 0.6, 'z': 0},  # 20: pinky
                {'x': 0.6, 'y': 0.6, 'z': 0},
                {'x': 0.6, 'y': 0.3, 'z': 0},
            ]
            
            # Test gesture detection
            gesture, confidence = tracker.detect_gesture(mock_landmarks)
            print(f"  ✓ Gesture detected: {gesture.name} (confidence: {confidence:.2f})")
            self.passed += 1
            
            # Test hand position extraction
            position = tracker.get_hand_position(mock_landmarks)
            print(f"  ✓ Hand position extracted: {position}")
            self.passed += 1
            
        except Exception as e:
            print(f"  ✗ Error: {e}")
            self.failed += 3
    
    def test_file_structure(self):
        """Test required files exist"""
        print("\n" + "="*60)
        print("TEST 7: File Structure")
        print("="*60)
        
        import os
        
        required_files = [
            ('advanced_game_3d.py', 'Game engine'),
            ('advanced_hand_tracker.py', 'Hand tracking'),
            ('game_launcher.py', 'Game launcher'),
            ('game_config.py', 'Configuration'),
            ('quick_start.py', 'Quick start'),
            ('requirements.txt', 'Dependencies'),
            ('README.md', 'Documentation'),
            ('SETUP_INSTALLATION.md', 'Setup guide'),
        ]
        
        for filename, description in required_files:
            if os.path.exists(filename):
                size = os.path.getsize(filename)
                print(f"  ✓ {filename:30} ({size:,} bytes)")
                self.passed += 1
            else:
                print(f"  ✗ {filename:30} - NOT FOUND")
                self.failed += 1
    
    def test_system_info(self):
        """Display system information"""
        print("\n" + "="*60)
        print("TEST 8: System Information")
        print("="*60)
        
        try:
            import platform
            import psutil
            
            # Python version
            python_version = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
            print(f"  Python:     {python_version}")
            
            # OS information
            os_name = platform.system()
            os_version = platform.release()
            print(f"  OS:         {os_name} {os_version}")
            
            # CPU information
            cpu_count = psutil.cpu_count()
            cpu_freq = psutil.cpu_freq().current if psutil.cpu_freq() else "Unknown"
            print(f"  CPU Cores:  {cpu_count}")
            print(f"  CPU Freq:   {cpu_freq} MHz")
            
            # Memory information
            memory = psutil.virtual_memory()
            print(f"  RAM Total:  {memory.total / (1024**3):.1f} GB")
            print(f"  RAM Free:   {memory.available / (1024**3):.1f} GB")
            
            # Disk space
            disk = psutil.disk_usage('/')
            print(f"  Disk Free:  {disk.free / (1024**3):.1f} GB")
            
            self.passed += 1
            
        except ImportError:
            print("  ⚠ psutil not installed (skipping detailed system info)")
            self.skipped += 1
        except Exception as e:
            print(f"  ✗ Error: {e}")
            self.failed += 1
    
    def run_all_tests(self):
        """Run all component tests"""
        print("\n")
        print("╔" + "="*58 + "╗")
        print("║" + " "*58 + "║")
        print("║" + "  HIDE & SEEK 3D - COMPONENT TEST SUITE".center(58) + "║")
        print("║" + " "*58 + "║")
        print("╚" + "="*58 + "╝")
        
        self.test_imports()
        self.test_hand_tracker()
        self.test_game_config()
        self.test_game_engine()
        self.test_camera_access()
        self.test_gesture_recognition()
        self.test_file_structure()
        self.test_system_info()
        
        return self.print_summary()
    
    def print_summary(self):
        """Print test summary"""
        print("\n" + "="*60)
        print("TEST SUMMARY")
        print("="*60)
        
        total = self.passed + self.failed + self.skipped
        
        print(f"\n  Passed:  {self.passed:3d}")
        print(f"  Failed:  {self.failed:3d}")
        print(f"  Skipped: {self.skipped:3d}")
        print(f"  ─────────────")
        print(f"  Total:   {total:3d}")
        
        if self.failed == 0:
            if self.passed >= total - 1:
                print("\n✅ ALL TESTS PASSED!")
                print("\nYou're ready to play!")
                print("Command: python game_launcher.py")
            else:
                print("\n✅ TESTS PASSED (Some components skipped)")
                print("\nChecking for critical issues...")
                return True
        else:
            print(f"\n⚠️  {self.failed} TEST(S) FAILED")
            print("\nRun: pip install -r requirements.txt")
            print("Then run this test again.")
            return False
        
        return True


def main():
    """Main entry point"""
    import argparse
    
    parser = argparse.ArgumentParser(
        description="Hide & Seek 3D - Component Tests"
    )
    parser.add_argument(
        '--verbose',
        action='store_true',
        help='Show detailed output'
    )
    parser.add_argument(
        '--quick',
        action='store_true',
        help='Run only critical tests'
    )
    
    args = parser.parse_args()
    
    tester = ComponentTester()
    success = tester.run_all_tests()
    
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
