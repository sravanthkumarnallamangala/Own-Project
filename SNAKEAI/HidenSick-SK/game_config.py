"""
Game Configuration & Settings
Centralized configuration for the Hide & Seek game
"""

import json
import os
from pathlib import Path


class GameConfig:
    """Game configuration manager"""
    
    # Default configuration
    DEFAULTS = {
        # Graphics Settings
        "graphics": {
            "width": 1280,
            "height": 720,
            "fullscreen": False,
            "vsync": True,
            "shadow_mapping": True,
            "anti_aliasing": "fxaa"
        },
        
        # Hand Tracking Settings
        "hand_tracking": {
            "enabled": True,
            "camera_index": 0,
            "detection_confidence": 0.7,
            "tracking_confidence": 0.5,
            "max_hands": 1,
            "smoothing_window": 5,
            "draw_landmarks": True,
            "show_fps": True
        },
        
        # Game Settings
        "game": {
            "hide_duration": 60,  # Seconds
            "seek_duration": 180,  # Seconds
            "max_players": 4,
            "ai_difficulty": "normal",  # easy, normal, hard
            "ai_detection_range": 15,
            "ai_speed_multiplier": 1.0
        },
        
        # Audio Settings
        "audio": {
            "enabled": True,
            "master_volume": 0.8,
            "music_volume": 0.6,
            "sfx_volume": 0.8,
            "voice_chat": False
        },
        
        # Network Settings
        "network": {
            "enabled": False,
            "host": "127.0.0.1",
            "port": 5000,
            "max_connections": 4,
            "timeout": 30
        },
        
        # Debug Settings
        "debug": {
            "enabled": False,
            "show_hud": True,
            "show_ai_vision": False,
            "show_collision_boxes": False,
            "log_level": "info"  # debug, info, warning, error
        },
        
        # Performance Settings
        "performance": {
            "fps_cap": 60,
            "enable_physics": True,
            "physics_quality": "medium",  # low, medium, high
            "culling_enabled": True,
            "lod_enabled": True
        }
    }
    
    def __init__(self, config_file=None):
        """Initialize configuration"""
        self.config_file = config_file or "game_config.json"
        self.config = self.DEFAULTS.copy()
        self.load_config()
    
    def load_config(self):
        """Load configuration from file"""
        if os.path.exists(self.config_file):
            try:
                with open(self.config_file, 'r') as f:
                    saved_config = json.load(f)
                self.config.update(saved_config)
                print(f"Configuration loaded from {self.config_file}")
            except Exception as e:
                print(f"Error loading config: {e}. Using defaults.")
        else:
            print("No config file found. Using defaults.")
    
    def save_config(self):
        """Save configuration to file"""
        try:
            with open(self.config_file, 'w') as f:
                json.dump(self.config, f, indent=4)
            print(f"Configuration saved to {self.config_file}")
        except Exception as e:
            print(f"Error saving config: {e}")
    
    def get(self, section, key=None, default=None):
        """Get configuration value"""
        if key is None:
            return self.config.get(section, default)
        
        section_config = self.config.get(section, {})
        return section_config.get(key, default)
    
    def set(self, section, key, value):
        """Set configuration value"""
        if section not in self.config:
            self.config[section] = {}
        
        self.config[section][key] = value
    
    def get_all(self, section):
        """Get all values in a section"""
        return self.config.get(section, {})
    
    def print_config(self):
        """Print current configuration"""
        print("\n" + "="*50)
        print("CURRENT CONFIGURATION")
        print("="*50)
        
        for section, values in self.config.items():
            print(f"\n[{section.upper()}]")
            if isinstance(values, dict):
                for key, value in values.items():
                    print(f"  {key}: {value}")
            else:
                print(f"  {values}")


class DifficultyConfig:
    """AI difficulty presets"""
    
    PRESETS = {
        "easy": {
            "ai_speed": 0.7,
            "detection_range": 10,
            "reaction_time": 1.0,
            "search_pattern": "random",
            "memory_duration": 10,
            "prediction_enabled": False
        },
        
        "normal": {
            "ai_speed": 1.0,
            "detection_range": 15,
            "reaction_time": 0.5,
            "search_pattern": "grid",
            "memory_duration": 30,
            "prediction_enabled": True
        },
        
        "hard": {
            "ai_speed": 1.3,
            "detection_range": 20,
            "reaction_time": 0.2,
            "search_pattern": "intelligent",
            "memory_duration": 60,
            "prediction_enabled": True,
            "use_hearing": True
        }
    }
    
    @classmethod
    def get_preset(cls, difficulty):
        """Get difficulty preset"""
        return cls.PRESETS.get(difficulty.lower(), cls.PRESETS["normal"])


class GestureConfig:
    """Hand gesture configuration"""
    
    GESTURES = {
        # Pointing gesture
        "point": {
            "name": "POINT",
            "description": "Move Forward",
            "key_fingers": [1, 0, 0, 0, 0],  # Index extended
            "action": "MOVE",
            "speed_multiplier": 1.0
        },
        
        # Grab gesture
        "grab": {
            "name": "GRAB",
            "description": "Hide/Interact",
            "key_fingers": [0, 0, 0, 0, 0],  # All closed
            "action": "HIDE",
            "cooldown": 0.5
        },
        
        # Peace sign
        "peace": {
            "name": "PEACE",
            "description": "Unhide/Reveal",
            "key_fingers": [0, 1, 1, 0, 0],  # Index + middle
            "action": "REVEAL",
            "cooldown": 1.0
        },
        
        # Thumbs up
        "thumbs_up": {
            "name": "THUMBS_UP",
            "description": "Confirm/Ready",
            "key_fingers": [1, 0, 0, 0, 0],  # Thumb only
            "action": "CONFIRM",
            "cooldown": 0.2
        },
        
        # Palm open
        "palm": {
            "name": "PALM_OPEN",
            "description": "Run/Sprint",
            "key_fingers": [1, 1, 1, 1, 1],  # All extended
            "action": "SPRINT",
            "speed_multiplier": 1.5
        },
        
        # Wave
        "wave": {
            "name": "WAVE",
            "description": "Rotate View",
            "movement": "lateral",
            "action": "ROTATE",
            "rotation_speed": 5.0
        }
    }
    
    @classmethod
    def get_gesture(cls, gesture_name):
        """Get gesture configuration"""
        return cls.GESTURES.get(gesture_name.lower(), {})
    
    @classmethod
    def get_action(cls, gesture_name):
        """Get action for gesture"""
        gesture = cls.get_gesture(gesture_name)
        return gesture.get("action", "IDLE")


# Global config instance
_config_instance = None


def get_config():
    """Get or create global config instance"""
    global _config_instance
    if _config_instance is None:
        _config_instance = GameConfig()
    return _config_instance


# Presets for different hardware
HARDWARE_PRESETS = {
    "low": {
        "graphics": {
            "width": 640,
            "height": 480,
            "shadow_mapping": False,
            "anti_aliasing": "none"
        },
        "performance": {
            "fps_cap": 30,
            "physics_quality": "low",
            "lod_enabled": True
        }
    },
    
    "medium": {
        "graphics": {
            "width": 1280,
            "height": 720,
            "shadow_mapping": True,
            "anti_aliasing": "fxaa"
        },
        "performance": {
            "fps_cap": 60,
            "physics_quality": "medium"
        }
    },
    
    "high": {
        "graphics": {
            "width": 1920,
            "height": 1080,
            "shadow_mapping": True,
            "anti_aliasing": "msaa4x"
        },
        "performance": {
            "fps_cap": 120,
            "physics_quality": "high"
        }
    }
}


def apply_hardware_preset(config, preset_name):
    """Apply hardware preset to config"""
    preset = HARDWARE_PRESETS.get(preset_name.lower())
    if preset:
        for section, values in preset.items():
            if section in config.config:
                config.config[section].update(values)
        return True
    return False


if __name__ == "__main__":
    # Example usage
    config = get_config()
    
    print("Game Configuration Manager")
    print("="*50)
    
    # Print default config
    config.print_config()
    
    # Save default config
    config.save_config()
    
    # Test difficulty
    print("\n" + "="*50)
    print("AI DIFFICULTY PRESETS")
    print("="*50)
    for difficulty in ["easy", "normal", "hard"]:
        preset = DifficultyConfig.get_preset(difficulty)
        print(f"\n{difficulty.upper()}:")
        for key, value in preset.items():
            print(f"  {key}: {value}")
    
    # Test gestures
    print("\n" + "="*50)
    print("GESTURE CONFIGURATIONS")
    print("="*50)
    for gesture_name, gesture_config in GestureConfig.GESTURES.items():
        print(f"\n{gesture_config['name']}:")
        print(f"  Description: {gesture_config['description']}")
        print(f"  Action: {gesture_config.get('action', 'N/A')}")
