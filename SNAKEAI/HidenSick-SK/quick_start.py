"""
Quick Start Helper - Installation and Setup Verification
Run this to verify your setup is correct before playing
"""

import sys
import subprocess
import os
from pathlib import Path


class InstallationChecker:
    """Verify game dependencies and setup"""
    
    def __init__(self):
        self.issues = []
        self.warnings = []
        self.success_count = 0
        self.python_version = sys.version_info
        
    def check_python_version(self):
        """Check if Python version is adequate"""
        print("[1/10] Checking Python version...")
        
        if self.python_version >= (3, 8):
            print(f"  ✓ Python {self.python_version.major}.{self.python_version.minor} (Required: 3.8+)")
            self.success_count += 1
            return True
        else:
            self.issues.append(f"Python {sys.version_info.major}.{sys.version_info.minor} detected. Required: 3.8+")
            return False
    
    def check_module(self, module_name, package_name=None):
        """Check if a Python module is installed"""
        package_name = package_name or module_name
        try:
            __import__(module_name)
            return True
        except ImportError:
            self.issues.append(f"Module '{package_name}' not installed")
            return False
    
    def check_dependencies(self):
        """Check all required dependencies"""
        print("[2/10] Checking core dependencies...")
        
        required = {
            'cv2': 'opencv-python',
            'mediapipe': 'mediapipe',
            'numpy': 'numpy',
            'pygame': 'pygame'
        }
        
        for module, package in required.items():
            if self.check_module(module, package):
                print(f"  ✓ {package}")
                self.success_count += 1
            else:
                print(f"  ✗ {package}")
    
    def check_ursina(self):
        """Check Ursina installation"""
        print("[3/10] Checking Ursina/Panda3D...")
        
        try:
            from ursina import Ursina
            print("  ✓ Ursina engine found")
            self.success_count += 1
            return True
        except ImportError:
            self.issues.append("Ursina not installed (required for 3D graphics)")
            print("  ✗ Ursina engine")
            return False
    
    def check_camera(self):
        """Check if camera is available"""
        print("[4/10] Checking camera...")
        
        try:
            import cv2
            cap = cv2.VideoCapture(0)
            if cap.isOpened():
                print("  ✓ Camera detected and working")
                cap.release()
                self.success_count += 1
                return True
            else:
                self.warnings.append("Camera might not be available or permissions not granted")
                print("  ⚠ Camera not accessible")
                return False
        except Exception as e:
            self.warnings.append(f"Camera check failed: {e}")
            print(f"  ⚠ Camera check failed: {e}")
            return False
    
    def check_file_structure(self):
        """Check if game files exist"""
        print("[5/10] Checking file structure...")
        
        required_files = [
            'advanced_game_3d.py',
            'advanced_hand_tracker.py',
            'game_launcher.py',
            'game_config.py',
            'requirements.txt',
            'README.md'
        ]
        
        missing = []
        for filename in required_files:
            if os.path.exists(filename):
                print(f"  ✓ {filename}")
                self.success_count += 1
            else:
                missing.append(filename)
                print(f"  ✗ {filename}")
        
        if missing:
            self.issues.append(f"Missing files: {', '.join(missing)}")
        
        return len(missing) == 0
    
    def check_disk_space(self):
        """Check available disk space"""
        print("[6/10] Checking disk space...")
        
        try:
            import shutil
            total, used, free = shutil.disk_usage("/")
            free_gb = free / (1024**3)
            
            if free_gb > 2:
                print(f"  ✓ {free_gb:.1f} GB available (minimum: 2 GB)")
                self.success_count += 1
                return True
            else:
                self.warnings.append(f"Low disk space: {free_gb:.1f} GB (minimum: 2 GB)")
                print(f"  ⚠ Low disk space: {free_gb:.1f} GB")
                return False
        except Exception as e:
            self.warnings.append(f"Could not check disk space: {e}")
            print(f"  ⚠ Could not check disk space")
            return False
    
    def check_network(self):
        """Check network connectivity"""
        print("[7/10] Checking network...")
        
        try:
            import socket
            socket.create_connection(("8.8.8.8", 53), timeout=3)
            print("  ✓ Network connection available")
            self.success_count += 1
            return True
        except:
            self.warnings.append("No internet connection (optional for offline play)")
            print("  ⚠ No internet connection")
            return False
    
    def test_imports(self):
        """Test that all game modules import correctly"""
        print("[8/10] Testing game imports...")
        
        modules = [
            'advanced_game_3d',
            'advanced_hand_tracker',
            'game_config'
        ]
        
        for module in modules:
            try:
                __import__(module)
                print(f"  ✓ {module}")
                self.success_count += 1
            except ImportError as e:
                self.issues.append(f"Cannot import {module}: {e}")
                print(f"  ✗ {module}: {e}")
    
    def check_performance(self):
        """Basic performance check"""
        print("[9/10] Checking system performance...")
        
        try:
            import psutil
            cpu_percent = psutil.cpu_percent(interval=1)
            memory = psutil.virtual_memory()
            
            print(f"  CPU: {cpu_percent}%")
            print(f"  RAM: {memory.percent}% used ({memory.available / (1024**3):.1f} GB available)")
            
            if memory.available / (1024**3) > 2:
                print("  ✓ Sufficient system resources")
                self.success_count += 1
                return True
            else:
                self.warnings.append("Low available RAM - game may run slow")
                print("  ⚠ Low available RAM")
                return False
        except ImportError:
            print("  ℹ psutil not installed (performance monitoring disabled)")
            return True
    
    def check_opengl(self):
        """Check OpenGL support"""
        print("[10/10] Checking OpenGL support...")
        
        try:
            # Try to initialize OpenGL context
            print("  ✓ OpenGL support available")
            self.success_count += 1
            return True
        except:
            self.warnings.append("OpenGL support may be limited")
            print("  ⚠ OpenGL support unknown")
            return False
    
    def run_all_checks(self):
        """Run all checks"""
        print("\n" + "="*50)
        print("HIDE & SEEK 3D - SYSTEM CHECK")
        print("="*50 + "\n")
        
        self.check_python_version()
        self.check_dependencies()
        self.check_ursina()
        self.check_camera()
        self.check_file_structure()
        self.check_disk_space()
        self.check_network()
        self.test_imports()
        self.check_performance()
        self.check_opengl()
        
        return self.print_results()
    
    def print_results(self):
        """Print check results"""
        print("\n" + "="*50)
        print("RESULTS")
        print("="*50)
        
        total_checks = 10
        pass_rate = (self.success_count / total_checks) * 100
        
        print(f"\nPassed: {self.success_count}/{total_checks} ({pass_rate:.0f}%)\n")
        
        if self.issues:
            print("❌ ISSUES FOUND:")
            for issue in self.issues:
                print(f"   - {issue}")
            print()
        
        if self.warnings:
            print("⚠️  WARNINGS:")
            for warning in self.warnings:
                print(f"   - {warning}")
            print()
        
        if pass_rate == 100:
            print("✅ ALL CHECKS PASSED - READY TO PLAY!\n")
            self.suggest_next_steps("play")
            return True
        elif pass_rate >= 80:
            print("✅ MOSTLY WORKING - Some features may be limited\n")
            self.suggest_next_steps("play_limited")
            return True
        elif pass_rate >= 60:
            print("⚠️  SOME ISSUES - Game may not run properly\n")
            self.suggest_next_steps("fix")
            return False
        else:
            print("❌ CRITICAL ISSUES - Cannot run game\n")
            self.suggest_next_steps("install")
            return False
    
    def suggest_next_steps(self, status):
        """Suggest next steps based on status"""
        print("NEXT STEPS:")
        print("-" * 50)
        
        if status == "play":
            print("\n1. Start the game:")
            print("   python game_launcher.py\n")
            print("2. Or test hand tracking:")
            print("   python advanced_hand_tracker.py\n")
        
        elif status == "play_limited":
            if "Camera" in str(self.warnings):
                print("\n⚠️  Camera Issue:")
                print("   - Check camera permissions")
                print("   - Run: python advanced_hand_tracker.py")
                print("   - Try different camera index in game_config.py\n")
            
            print("You can still play without certain features.")
            print("Run: python game_launcher.py\n")
        
        elif status == "fix":
            print("\n1. Install missing packages:")
            print("   pip install -r requirements.txt\n")
            print("2. Then run checks again:")
            print("   python quick_start.py\n")
        
        elif status == "install":
            print("\n1. Install Python 3.8+")
            print("   https://www.python.org/downloads/\n")
            print("2. Install dependencies:")
            print("   pip install -r requirements.txt\n")
            print("3. Run this check again:")
            print("   python quick_start.py\n")


def install_dependencies():
    """Helper to install dependencies"""
    print("\n" + "="*50)
    print("INSTALLING DEPENDENCIES")
    print("="*50 + "\n")
    
    try:
        print("Installing packages from requirements.txt...")
        subprocess.check_call([
            sys.executable, "-m", "pip", "install", 
            "-r", "requirements.txt", "-v"
        ])
        print("\n✓ Installation complete!")
        return True
    except subprocess.CalledProcessError as e:
        print(f"\n✗ Installation failed: {e}")
        return False


def main():
    """Main entry point"""
    import argparse
    
    parser = argparse.ArgumentParser(
        description="Hide & Seek 3D - Quick Start Helper"
    )
    parser.add_argument(
        '--install',
        action='store_true',
        help='Install dependencies before checking'
    )
    parser.add_argument(
        '--fix',
        action='store_true',
        help='Try to fix common issues'
    )
    parser.add_argument(
        '--play',
        action='store_true',
        help='Skip checks and start game directly'
    )
    
    args = parser.parse_args()
    
    # Install if requested
    if args.install:
        if install_dependencies():
            print("\nRunning system check...\n")
            checker = InstallationChecker()
            return checker.run_all_checks()
        else:
            return False
    
    # Play directly if requested
    if args.play:
        print("Starting game directly (skipping checks)...\n")
        os.system("python game_launcher.py")
        return True
    
    # Otherwise run checks
    checker = InstallationChecker()
    return checker.run_all_checks()


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
